// The turn engine. Combat state is plain data; every action mutates it and
// returns a list of events (damage numbers, blocks, deaths) that the
// renderer turns into floating text, shakes and sounds. Keeping the engine
// free of DOM code means the same rules drive real play and the staged
// screenshot scenes.

import { cardView } from "./cards.js";
import { ENEMY_BY_ID, rollIntent, scaleForFloor } from "./enemies.js";

let nextEnemyUid = 1;

export function createCombat(run, enemyIds, kind, rng) {
  const { hpMul, dmgAdd } = scaleForFloor(run.floor, kind);
  const enemies = enemyIds.map((defId) => {
    const def = ENEMY_BY_ID[defId];
    const base = def.hp[0] + Math.floor(rng() * (def.hp[1] - def.hp[0] + 1));
    const maxHp = Math.round(base * (def.boss ? 1 : hpMul));
    return {
      uid: nextEnemyUid++,
      defId,
      name: def.name,
      art: def.art,
      blurb: def.blurb,
      boss: !!def.boss,
      elite: !!def.elite,
      hp: maxHp,
      maxHp,
      block: 0,
      status: { scorch: 0, expose: 0, fray: 0, might: 0 },
      intent: null,
      lastMove: null,
      sameMoveStreak: 0,
      dmgAdd: def.boss ? 0 : dmgAdd,
    };
  });

  const combat = {
    kind,
    enemies,
    drawPile: shuffle(rng, run.deck.map((c) => ({ ...c }))),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    energy: 0,
    maxEnergy: 3,
    heroBlock: 0,
    heroStatus: { might: 0, fray: 0, thorns: 0, regen: 0, ember: 0 },
    turn: 0,
    over: false,
    won: false,
    firstAttackUsed: false,
    log: [],
  };

  // Relic hooks that fire as the fight opens.
  if (run.relics.includes("ember-heart")) combat.heroStatus.might += 1;
  if (run.relics.includes("tide-pearl")) combat.heroBlock += 8;
  if (run.relics.includes("thorn-brooch")) combat.heroStatus.thorns += 2;
  if (run.relics.includes("moth-charm")) for (const e of enemies) e.status.fray += 1;

  for (const enemy of enemies) enemy.intent = rollIntent(rng, enemy);
  return combat;
}

export function startPlayerTurn(run, combat, rng) {
  const events = [];
  combat.turn += 1;
  combat.heroBlock = 0;
  combat.maxEnergy = 3 + combat.heroStatus.ember + (run.relics.includes("sunken-crown") ? 1 : 0);
  combat.energy = combat.maxEnergy;
  if (combat.heroStatus.regen > 0 && run.hp > 0) {
    const healed = Math.min(combat.heroStatus.regen, run.maxHp - run.hp);
    run.hp += healed;
    if (healed > 0) events.push({ kind: "heal", target: "hero", n: healed });
  }
  let drawCount = 5;
  if (combat.turn === 1 && run.relics.includes("brass-compass")) drawCount += 1;
  drawCards(combat, drawCount, rng, events);
  events.push({ kind: "turn", n: combat.turn });
  return events;
}

export function drawCards(combat, count, rng, events = []) {
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) break;
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) break;
      combat.drawPile = shuffle(rng, combat.discardPile);
      combat.discardPile = [];
      events.push({ kind: "reshuffle" });
    }
    combat.hand.push(combat.drawPile.pop());
  }
  return events;
}

export function canPlay(combat, instance) {
  const view = cardView(instance);
  return !combat.over && combat.energy >= view.cost;
}

// Play a card from hand. `targetUid` is required for single-target cards and
// ignored otherwise. Returns events for the renderer; check combat.over /
// combat.won afterwards.
export function playCard(run, combat, handIndex, targetUid, rng) {
  const instance = combat.hand[handIndex];
  if (!instance || combat.over) return [];
  const card = cardView(instance);
  if (combat.energy < card.cost) return [];
  const target = combat.enemies.find((e) => e.uid === targetUid && e.hp > 0);
  if (card.target === "enemy" && !target) return [];

  combat.energy -= card.cost;
  combat.hand.splice(handIndex, 1);
  run.stats.cardsPlayed += 1;
  const events = [{ kind: "play", card: card.displayName, cardType: card.type }];
  const fx = card.fx;
  const living = () => combat.enemies.filter((e) => e.hp > 0);

  if (card.type === "Attack" && run.relics.includes("glass-eye") && !combat.firstAttackUsed) {
    combat.firstAttackUsed = true;
    const first = target || living()[0];
    if (first) {
      first.status.expose += 2;
      events.push({ kind: "status", targetUid: first.uid, label: "Exposed 2", tone: "expose" });
    }
  }

  const attackPower = (base) => {
    let amount = base + combat.heroStatus.might;
    if (combat.heroStatus.fray > 0) amount = Math.floor(amount * 0.75);
    return Math.max(0, amount);
  };
  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits && target.hp > 0; h++) {
      damageEnemy(run, combat, target, attackPower(fx.dmg), events);
    }
  }
  if (fx.dmgAll) {
    for (const enemy of living()) {
      damageEnemy(run, combat, enemy, attackPower(fx.dmgAll), events);
    }
  }
  if (fx.block) {
    combat.heroBlock += fx.block;
    events.push({ kind: "block", target: "hero", n: fx.block });
  }
  if (fx.scorch && target && target.hp > 0) applyStatus(target, "scorch", fx.scorch, events);
  if (fx.scorchAll) for (const enemy of living()) applyStatus(enemy, "scorch", fx.scorchAll, events);
  if (fx.expose) {
    const targets = card.target === "all" ? living() : target && target.hp > 0 ? [target] : [];
    for (const enemy of targets) applyStatus(enemy, "expose", fx.expose, events);
  }
  if (fx.fray) {
    const targets = card.target === "all" ? living() : target && target.hp > 0 ? [target] : [];
    for (const enemy of targets) applyStatus(enemy, "fray", fx.fray, events);
  }
  if (fx.might) {
    combat.heroStatus.might += fx.might;
    events.push({ kind: "status", target: "hero", label: `Might +${fx.might}`, tone: "buff" });
  }
  if (fx.thorns) {
    combat.heroStatus.thorns += fx.thorns;
    events.push({ kind: "status", target: "hero", label: `Thorns ${combat.heroStatus.thorns}`, tone: "buff" });
  }
  if (fx.regen) {
    combat.heroStatus.regen += fx.regen;
    events.push({ kind: "status", target: "hero", label: `Regen ${combat.heroStatus.regen}`, tone: "buff" });
  }
  if (fx.ember) {
    combat.heroStatus.ember += fx.ember;
    events.push({ kind: "status", target: "hero", label: "Extra Energy each turn", tone: "buff" });
  }
  if (fx.energy) {
    combat.energy += fx.energy;
    events.push({ kind: "energy", n: fx.energy });
  }
  if (fx.heal) {
    const healed = Math.min(fx.heal, run.maxHp - run.hp);
    run.hp += healed;
    events.push({ kind: "heal", target: "hero", n: healed });
  }
  if (fx.draw) drawCards(combat, fx.draw, rng, events);

  if (card.exhaust || card.type === "Power") combat.exhaustPile.push(instance);
  else combat.discardPile.push(instance);

  checkCombatEnd(run, combat, events);
  return events;
}

function applyStatus(enemy, key, n, events) {
  enemy.status[key] += n;
  const label = { scorch: `Scorch ${enemy.status.scorch}`, expose: `Exposed ${enemy.status.expose}`, fray: `Frayed ${enemy.status.fray}` }[key];
  events.push({ kind: "status", targetUid: enemy.uid, label, tone: key });
}

export function damageEnemy(run, combat, enemy, raw, events) {
  if (enemy.hp <= 0) return 0;
  let amount = raw;
  if (enemy.status.expose > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp = Math.max(0, enemy.hp - dealt);
  run.stats.damageDealt += dealt;
  events.push({ kind: "damage", targetUid: enemy.uid, n: dealt, blocked, exposed: enemy.status.expose > 0 });
  if (enemy.hp <= 0) {
    run.stats.kills += 1;
    events.push({ kind: "death", targetUid: enemy.uid, name: enemy.name });
  }
  return dealt;
}

export function damageHero(run, combat, raw, source, events) {
  let amount = raw;
  if (source && source.status.fray > 0) amount = Math.floor(amount * 0.75);
  const blocked = Math.min(combat.heroBlock, amount);
  combat.heroBlock -= blocked;
  const dealt = Math.max(0, amount - blocked);
  run.hp = Math.max(0, run.hp - dealt);
  events.push({ kind: "heroDamage", n: dealt, blocked, sourceUid: source ? source.uid : null });
  if (source && combat.heroStatus.thorns > 0 && dealt + blocked > 0 && source.hp > 0) {
    damageEnemy(run, combat, source, combat.heroStatus.thorns, events);
  }
  return dealt;
}

// End the player's turn: hand is discarded, then each living enemy acts on
// the intent it showed. Scorch ticks before an enemy moves. The caller
// animates the returned event groups one enemy at a time.
export function endPlayerTurn(run, combat, rng) {
  const groups = [];
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  if (combat.heroStatus.fray > 0) combat.heroStatus.fray -= 1;

  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0 || run.hp <= 0) continue;
    const events = [];

    if (enemy.status.scorch > 0) {
      const bonus = run.relics.includes("storm-lantern") ? 1 : 0;
      const burn = enemy.status.scorch + bonus;
      enemy.hp = Math.max(0, enemy.hp - burn);
      run.stats.damageDealt += burn;
      events.push({ kind: "scorchTick", targetUid: enemy.uid, n: burn });
      enemy.status.scorch = Math.max(0, enemy.status.scorch - 1);
      if (enemy.hp <= 0) {
        run.stats.kills += 1;
        events.push({ kind: "death", targetUid: enemy.uid, name: enemy.name });
        groups.push({ enemyUid: enemy.uid, events });
        continue;
      }
    }

    enemy.block = 0;
    const intent = enemy.intent;
    events.push({ kind: "enemyAct", enemyUid: enemy.uid, label: intent ? intent.label : "" });
    if (intent) {
      if (intent.kind === "attack") {
        damageHero(run, combat, intent.n + enemy.status.might, enemy, events);
      } else if (intent.kind === "attackMulti") {
        for (let h = 0; h < intent.hits && run.hp > 0 && enemy.hp > 0; h++) {
          damageHero(run, combat, intent.n + enemy.status.might, enemy, events);
        }
      } else if (intent.kind === "blockAttack") {
        enemy.block += intent.block;
        events.push({ kind: "block", targetUid: enemy.uid, n: intent.block });
        damageHero(run, combat, intent.n + enemy.status.might, enemy, events);
      } else if (intent.kind === "block") {
        enemy.block += intent.n;
        events.push({ kind: "block", targetUid: enemy.uid, n: intent.n });
      } else if (intent.kind === "buff") {
        enemy.status.might += intent.n;
        events.push({ kind: "status", targetUid: enemy.uid, label: `Might +${intent.n}`, tone: "buff" });
      } else if (intent.kind === "debuff") {
        combat.heroStatus.fray += intent.n;
        events.push({ kind: "status", target: "hero", label: `Frayed ${combat.heroStatus.fray}`, tone: "fray" });
      }
    }

    if (enemy.status.expose > 0) enemy.status.expose -= 1;
    if (enemy.status.fray > 0) enemy.status.fray -= 1;
    if (enemy.hp > 0) enemy.intent = rollIntent(rng, enemy);
    groups.push({ enemyUid: enemy.uid, events });
    if (run.hp <= 0) break;
  }

  checkCombatEnd(run, combat, []);
  return groups;
}

export function checkCombatEnd(run, combat, events) {
  if (combat.over) return;
  if (run.hp <= 0) {
    combat.over = true;
    combat.won = false;
    events.push({ kind: "defeat" });
  } else if (combat.enemies.every((e) => e.hp <= 0)) {
    combat.over = true;
    combat.won = true;
    events.push({ kind: "victory" });
  }
}

export function shuffle(rng, arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// A tiny deterministic RNG (mulberry32) so a seed always charts the same run.
export function makeRng(seed) {
  let state = seed >>> 0;
  return function rng() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
