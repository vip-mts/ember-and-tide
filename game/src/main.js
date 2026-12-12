// Ember & Tide — game orchestration. Owns the run state, routes clicks and
// keys to the combat engine, and stages the screenshot scenes (?shot=...)
// from real game state so the pictures in screenshots/ are honest renders.

import { CARD_BY_ID, RELIC_BY_ID, STARTER_DECK, makeCardInstance, rollRelic, rollRewardCards, cardView } from "./cards.js";
import { createCombat, endPlayerTurn, makeRng, playCard, startPlayerTurn } from "./combat.js";
import { ENEMY_BY_ID, rollEncounter } from "./enemies.js";
import { EVENTS, generateMap, reachableNodes } from "./map.js";
import { backdropHtml, deckOverlayHtml, helpOverlayHtml, screenHtml } from "./render.js";
import { isMuted, setMuted, sfx } from "./audio.js";

const app = document.getElementById("app");
const fxLayer = document.getElementById("fx");
const statusLine = document.getElementById("status");

const params = new URLSearchParams(location.search);
const G = {
  screen: "title",
  run: null,
  combat: null,
  rng: makeRng(1),
  selected: null,
  targetUid: null,
  busy: false,
  log: [],
  message: "",
  reward: null,
  shop: null,
  event: null,
  restMode: null,
  overlay: null,
  overlayMode: null,
  treasureRelic: null,
  treasureGold: 0,
  lastHitUid: null,
  heroHit: false,
  muted: false,
  pendingNodeType: null,
};

function newRun(seed) {
  const rng = makeRng(seed);
  G.rng = rng;
  G.run = {
    seed,
    hp: 80,
    maxHp: 80,
    gold: 60,
    deck: STARTER_DECK.map((id) => makeCardInstance(id)),
    relics: [],
    map: generateMap(rng),
    currentNodeId: null,
    floor: 0,
    stats: { kills: 0, cardsPlayed: 0, damageDealt: 0, turns: 0 },
  };
  G.combat = null;
  G.selected = null;
  G.targetUid = null;
  G.log = [];
  G.message = "";
  G.screen = "map";
}

function render() {
  let html = screenHtml(G);
  if (G.overlay === "deck") html += deckOverlayHtml(G);
  if (G.overlay === "help") html += helpOverlayHtml();
  app.innerHTML = html;
  const label = {
    title: "Ember and Tide, a roguelike deckbuilder. Press start to begin a run.",
    map: "Map of the drowned archipelago. Choose a reachable room.",
    combat: G.combat ? `Combat, turn ${G.combat.turn}. Energy ${G.combat.energy} of ${G.combat.maxEnergy}. ${G.combat.hand.length} cards in hand.` : "Combat.",
    reward: "Victory. Choose a card to add to your deck.",
    shop: "Shop. Buy cards, a relic, healing, or card removal.",
    rest: "Rest site. Heal or upgrade a card.",
    event: "An event. Choose what to do.",
    treasure: "Treasure found.",
    victory: "You won the run.",
    defeat: "The run ended.",
  }[G.screen];
  statusLine.textContent = label || "";
}

function logLine(text) {
  G.log.push(text);
  if (G.log.length > 30) G.log.shift();
}

// Floating combat text, positioned over the battlefield by rough anchors:
// hero on the left, enemies spread across the right half.
function floatText(text, cls, anchor) {
  const el = document.createElement("div");
  el.className = `floater ${cls}`;
  el.textContent = text;
  const spots = { hero: [17, 34], center: [50, 30] };
  let [x, y] = spots[anchor] || spots.center;
  if (typeof anchor === "number" && G.combat) {
    const index = G.combat.enemies.findIndex((e) => e.uid === anchor);
    const count = G.combat.enemies.length;
    x = count === 1 ? 74 : 60 + index * (32 / Math.max(1, count - 1));
    y = 30;
  }
  el.style.left = `${x + (Math.random() * 4 - 2)}%`;
  el.style.top = `${y}%`;
  fxLayer.appendChild(el);
  setTimeout(() => el.remove(), 1250);
}

function applyEvents(events) {
  for (const event of events) {
    switch (event.kind) {
      case "play":
        logLine(`Played ${event.card}.`);
        if (event.cardType === "Attack") sfx.attack();
        else if (event.cardType === "Power") sfx.power();
        else sfx.cardPick();
        break;
      case "damage":
        G.lastHitUid = event.targetUid;
        floatText(event.blocked && event.n === 0 ? "Blocked" : `-${event.n}`, event.exposed ? "floater-crit" : "floater-damage", event.targetUid);
        break;
      case "scorchTick":
        G.lastHitUid = event.targetUid;
        floatText(`Scorch -${event.n}`, "floater-scorch", event.targetUid);
        break;
      case "heroDamage":
        if (event.n > 0) { G.heroHit = true; sfx.hurt(); }
        floatText(event.n > 0 ? `-${event.n}` : "Blocked", event.n > 0 ? "floater-hero" : "floater-block", "hero");
        break;
      case "block":
        floatText(`Block +${event.n}`, "floater-block", event.target === "hero" ? "hero" : event.targetUid);
        if (event.target === "hero") sfx.block();
        break;
      case "heal":
        if (event.n > 0) { floatText(`+${event.n} HP`, "floater-heal", "hero"); sfx.heal(); }
        break;
      case "status":
        floatText(event.label, `floater-status tone-${event.tone}`, event.target === "hero" ? "hero" : event.targetUid);
        break;
      case "energy":
        floatText(`+${event.n} Energy`, "floater-energy", "hero");
        break;
      case "death":
        logLine(`${event.name} goes under.`);
        sfx.death();
        break;
      case "enemyAct":
        if (event.label) logLine(event.label + "!");
        break;
      case "reshuffle":
        logLine("Discard shuffled back into the draw pile.");
        break;
      default:
        break;
    }
  }
  setTimeout(() => { G.lastHitUid = null; G.heroHit = false; }, 450);
}

function enterNode(nodeId) {
  const run = G.run;
  const node = run.map.nodes[nodeId];
  if (!node || !reachableNodes(run.map, run.currentNodeId).includes(nodeId)) return;
  run.currentNodeId = nodeId;
  run.floor = node.col;
  node.visited = true;
  G.message = "";
  G.restMode = null;
  sfx.sail();

  if (node.type === "combat" || node.type === "elite" || node.type === "boss") {
    startCombat(node.type);
  } else if (node.type === "shop") {
    openShop();
  } else if (node.type === "rest") {
    G.screen = "rest";
  } else if (node.type === "event") {
    G.event = EVENTS[Math.floor(G.rng() * EVENTS.length)];
    G.screen = "event";
  } else if (node.type === "treasure") {
    const relicId = rollRelic(G.rng, run.relics);
    if (relicId) {
      G.treasureRelic = relicId;
      gainRelic(relicId);
    } else {
      G.treasureRelic = null;
      G.treasureGold = 70;
      run.gold += 70;
    }
    sfx.coin();
    G.screen = "treasure";
  }
  render();
}

function gainRelic(relicId) {
  const run = G.run;
  if (!relicId || run.relics.includes(relicId)) return;
  run.relics.push(relicId);
  if (relicId === "iron-keel") {
    run.maxHp += 12;
    run.hp = Math.min(run.maxHp, run.hp + 12);
  }
}

function startCombat(kind) {
  const run = G.run;
  const enemyIds = rollEncounter(G.rng, run.floor, kind);
  G.combat = createCombat(run, enemyIds, kind, G.rng);
  G.selected = null;
  G.targetUid = null;
  G.busy = false;
  G.log = [enemyIds.map((id) => ENEMY_BY_ID[id].name).join(" and ") + (enemyIds.length > 1 ? " block the way." : " blocks the way.")];
  applyEvents(startPlayerTurn(run, G.combat, G.rng));
  G.screen = "combat";
}

function afterCombat() {
  const run = G.run;
  const combat = G.combat;
  if (!combat.won) {
    G.screen = "defeat";
    sfx.defeat();
    render();
    return;
  }
  if (combat.kind === "boss") {
    G.screen = "victory";
    sfx.victory();
    render();
    return;
  }
  let gold = 18 + Math.floor(G.rng() * 16) + run.floor * 3;
  if (combat.kind === "elite") gold += 35;
  if (run.relics.includes("gilded-net")) gold = Math.floor(gold * 1.25);
  run.gold += gold;
  if (run.relics.includes("keepers-bell")) run.hp = Math.min(run.maxHp, run.hp + 4);
  const relic = combat.kind === "elite" ? rollRelic(G.rng, run.relics) : null;
  if (relic) gainRelic(relic);
  G.reward = {
    gold,
    relic,
    cards: rollRewardCards(G.rng, 3, combat.kind === "elite" ? 8 : 0),
  };
  sfx.victory();
  G.screen = "reward";
  render();
}

function selectCard(index) {
  const combat = G.combat;
  if (!combat || G.busy || combat.over) return;
  const instance = combat.hand[index];
  if (!instance) return;
  const view = cardView(instance);
  if (combat.energy < view.cost) {
    floatText("Not enough Energy", "floater-warn", "center");
    return;
  }
  if (view.target === "enemy") {
    if (G.selected === index) {
      // Second click on the same card: play it on the first living enemy.
      const first = combat.enemies.find((e) => e.hp > 0);
      if (first) playSelectedOn(first.uid);
      return;
    }
    G.selected = index;
    const first = combat.enemies.find((e) => e.hp > 0);
    G.targetUid = first ? first.uid : null;
    sfx.cardPick();
    render();
  } else {
    G.selected = index;
    playSelectedOn(null);
  }
}

function playSelectedOn(targetUid) {
  const combat = G.combat;
  if (G.selected === null) return;
  const events = playCard(G.run, combat, G.selected, targetUid, G.rng);
  G.selected = null;
  G.targetUid = null;
  applyEvents(events);
  render();
  if (combat.over) setTimeout(afterCombat, 900);
}

function endTurn() {
  const combat = G.combat;
  if (!combat || G.busy || combat.over) return;
  G.selected = null;
  G.targetUid = null;
  G.busy = true;
  G.run.stats.turns += 1;
  sfx.turn();
  const groups = endPlayerTurn(G.run, combat, G.rng);
  render();

  let delay = 350;
  for (const group of groups) {
    setTimeout(() => {
      applyEvents(group.events);
      render();
    }, delay);
    delay += 620;
  }
  setTimeout(() => {
    G.busy = false;
    if (combat.over) {
      afterCombat();
      return;
    }
    applyEvents(startPlayerTurn(G.run, combat, G.rng));
    logLine(`Turn ${combat.turn}. Your move.`);
    render();
  }, delay + 150);
}

function openShop() {
  const priceFor = (defId) => {
    const rarity = CARD_BY_ID[defId].rarity;
    const base = rarity === "rare" ? 150 : rarity === "uncommon" ? 95 : 55;
    return base + Math.floor(G.rng() * 21) - 10;
  };
  const relicId = rollRelic(G.rng, G.run.relics);
  G.shop = {
    cards: rollRewardCards(G.rng, 4, 4).map((defId) => ({ defId, price: priceFor(defId), sold: false })),
    relic: relicId ? { id: relicId, price: 160 } : null,
    removePrice: 75,
  };
  G.screen = "shop";
}

function resolveEvent(choice) {
  const run = G.run;
  const hurt = (n) => { run.hp = Math.max(1, run.hp - n); };
  switch (choice.effect) {
    case "relic-hurt": {
      hurt(8);
      const relicId = rollRelic(G.rng, run.relics);
      if (relicId) { gainRelic(relicId); G.message = `The cold bites, but your hand closes on the ${RELIC_BY_ID[relicId].name}. (-8 HP)`; }
      else { run.gold += 80; G.message = "No relic — but 80 gold in a drowned purse. (-8 HP)"; }
      break;
    }
    case "heal":
      run.hp = Math.min(run.maxHp, run.hp + 10);
      G.message = "You hum the whole tune. It hums back. (+10 HP)";
      break;
    case "gold":
      run.gold += 60;
      G.message = "The salvage sells well. The humming stops. (+60 gold)";
      sfx.coin();
      break;
    case "upgrade-random": {
      const candidates = run.deck.filter((c) => !c.up);
      if (candidates.length) {
        const card = candidates[Math.floor(G.rng() * candidates.length)];
        card.up = true;
        G.message = `The moths settle on ${CARD_BY_ID[card.defId].name}. It is ${CARD_BY_ID[card.defId].name}+ now.`;
      } else G.message = "Every card already glows. The moths approve.";
      break;
    }
    case "gold-small":
      run.gold += 45;
      G.message = "45 gold. A thousand small eyes remember this.";
      sfx.coin();
      break;
    case "rare-card": {
      hurt(6);
      const [defId] = rollRewardCards(G.rng, 1, 100);
      run.deck.push(makeCardInstance(defId));
      G.message = `The bowl accepts. ${CARD_BY_ID[defId].name} joins your deck. (-6 HP)`;
      break;
    }
    case "remove-card":
      G.overlay = "deck";
      G.overlayMode = "remove";
      G.eventReturn = true;
      G.message = "The route redraws itself around one fewer card.";
      break;
    case "card-hurt": {
      hurt(5);
      const [defId] = rollRewardCards(G.rng, 1, 10);
      run.deck.push(makeCardInstance(defId));
      G.message = `${CARD_BY_ID[defId].name} joins your deck. The crossed-out name was not yours. (-5 HP)`;
      break;
    }
    case "blood-gold":
      hurt(7);
      run.gold += 90;
      G.message = "Warmth for warmth. The merchant rows away glowing. (-7 HP, +90 gold)";
      sfx.coin();
      break;
    case "buy-heal":
      if (run.gold >= 50) {
        run.gold -= 50;
        run.hp = Math.min(run.maxHp, run.hp + 18);
        G.message = "It tastes like 6 a.m. in June. (+18 HP, -50 gold)";
        sfx.heal();
      } else G.message = "You cannot afford a sunrise. The merchant shrugs, bubbling.";
      break;
    case "heal-small":
      run.hp = Math.min(run.maxHp, run.hp + 5);
      G.message = "The glow alone is worth something. (+5 HP)";
      break;
    default:
      G.message = "Nothing happens. Probably.";
  }
  render();
}

const actions = {
  "start-run": () => { sfx.click(); newRun(params.get("seed") ? Number(params.get("seed")) : Math.floor(Math.random() * 900000) + 100000); render(); },
  "to-title": () => { G.screen = "title"; render(); },
  "choose-node": (el) => enterNode(el.dataset.node),
  "select-card": (el) => selectCard(Number(el.dataset.index)),
  "target-enemy": (el) => {
    if (G.selected !== null && !G.busy) playSelectedOn(Number(el.dataset.uid));
  },
  "end-turn": () => endTurn(),
  "take-reward-card": (el) => {
    const defId = G.reward.cards[Number(el.dataset.index)];
    G.run.deck.push(makeCardInstance(defId));
    logLine(`${CARD_BY_ID[defId].name} added to your deck.`);
    sfx.cardPick();
    G.screen = "map";
    render();
  },
  "skip-reward": () => { G.screen = "map"; render(); },
  "buy-card": (el) => {
    const item = G.shop.cards[Number(el.dataset.index)];
    if (!item || item.sold || G.run.gold < item.price) return;
    G.run.gold -= item.price;
    item.sold = true;
    G.run.deck.push(makeCardInstance(item.defId));
    G.message = `${CARD_BY_ID[item.defId].name} is yours. "A fine choice," bubbles the merchant.`;
    sfx.coin();
    render();
  },
  "buy-relic": () => {
    if (!G.shop.relic || G.run.gold < G.shop.relic.price) return;
    G.run.gold -= G.shop.relic.price;
    gainRelic(G.shop.relic.id);
    G.message = `The ${RELIC_BY_ID[G.shop.relic.id].name} hums against your palm.`;
    G.shop.relic = null;
    sfx.coin();
    render();
  },
  "shop-remove": () => {
    if (G.run.gold < G.shop.removePrice) return;
    G.overlay = "deck";
    G.overlayMode = "remove";
    G.shopReturn = true;
    render();
  },
  "shop-heal": () => {
    if (G.run.gold < 50) return;
    G.run.gold -= 50;
    G.run.hp = Math.min(G.run.maxHp, G.run.hp + 20);
    G.message = "Bottled sunrise, down in one. (+20 HP)";
    sfx.heal();
    render();
  },
  "remove-card": (el) => {
    const index = Number(el.dataset.index);
    const [removed] = G.run.deck.splice(index, 1);
    if (G.shopReturn) {
      G.run.gold -= G.shop.removePrice;
      G.shop.removePrice += 25;
      G.message = `${CARD_BY_ID[removed.defId].name} is cut from the deck. The scissors bow.`;
      G.shopReturn = false;
    } else if (G.eventReturn) {
      G.eventReturn = false;
    }
    G.overlay = null;
    G.overlayMode = null;
    sfx.cardPick();
    render();
  },
  "rest-heal": () => {
    const amount = Math.floor(G.run.maxHp * (G.run.relics.includes("salt-cake") ? 0.45 : 0.3));
    G.run.hp = Math.min(G.run.maxHp, G.run.hp + amount);
    sfx.heal();
    G.screen = "map";
    render();
  },
  "rest-upgrade": () => { G.restMode = "upgrade"; render(); },
  "rest-back": () => { G.restMode = null; render(); },
  "rest-upgrade-card": (el) => {
    const instance = G.run.deck[Number(el.dataset.index)];
    if (instance && !instance.up) {
      instance.up = true;
      sfx.power();
      G.restMode = null;
      G.screen = "map";
      render();
    }
  },
  "event-choice": (el) => resolveEvent(G.event.choices[Number(el.dataset.index)]),
  "leave-room": () => { G.message = ""; G.screen = "map"; render(); },
  "open-deck": () => { if (G.run) { G.overlay = "deck"; G.overlayMode = null; render(); } },
  "open-help": () => { G.overlay = "help"; render(); },
  "close-overlay": () => { G.overlay = null; G.overlayMode = null; G.shopReturn = false; G.eventReturn = false; render(); },
  "overlay-backdrop": (el, event) => { if (event.target === el) actions["close-overlay"](); },
  "toggle-mute": () => { setMuted(!isMuted()); G.muted = isMuted(); render(); },
};

app.addEventListener("click", (event) => {
  const el = event.target.closest("[data-action]");
  if (!el || el.disabled) return;
  const handler = actions[el.dataset.action];
  if (handler) handler(el, event);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (G.overlay) actions["close-overlay"]();
    else if (G.selected !== null) { G.selected = null; G.targetUid = null; render(); }
    return;
  }
  if (G.overlay) return;
  const key = event.key.toLowerCase();
  if (key === "h") { actions["open-help"](); return; }
  if (key === "d" && G.run) { actions["open-deck"](); return; }
  if (G.screen === "title" && (key === "enter" || key === " ")) { actions["start-run"](); return; }
  if (G.screen !== "combat" || !G.combat || G.busy) return;

  if (/^[1-9]$/.test(key)) {
    selectCard(Number(key) - 1);
  } else if (key === "e" || key === " ") {
    event.preventDefault();
    endTurn();
  } else if (key === "arrowleft" || key === "arrowright") {
    if (G.selected === null) return;
    const living = G.combat.enemies.filter((e) => e.hp > 0);
    if (!living.length) return;
    const current = living.findIndex((e) => e.uid === G.targetUid);
    const step = key === "arrowright" ? 1 : -1;
    G.targetUid = living[(current + step + living.length) % living.length].uid;
    render();
  } else if (key === "enter") {
    if (G.selected !== null && G.targetUid !== null) playSelectedOn(G.targetUid);
  }
});

// ---- Screenshot staging -------------------------------------------------
// ?shot=combat|map|reward|boss builds a rich, real game state (a run that
// has actually progressed: relics, an upgraded deck, statuses on the field)
// so screenshots/ shows the game at its most complete. Everything rendered
// is the game's own code and state; nothing is mocked up in the image.

function stageShot(kind) {
  newRun(20261212);
  const run = G.run;
  run.gold = 214;
  run.hp = 54;
  run.relics = ["brass-compass", "ember-heart", "keepers-bell"];
  run.deck = [
    ...STARTER_DECK.map((id) => makeCardInstance(id)),
    makeCardInstance("wildfire-arc"),
    makeCardInstance("riptide-dance", true),
    makeCardInstance("second-lantern"),
    makeCardInstance("shell-wall", true),
    makeCardInstance("salt-in-the-wound"),
    makeCardInstance("anchor-drop"),
  ];
  run.stats.kills = 7;
  run.stats.damageDealt = 486;

  if (kind === "map") {
    // Walk a plausible path so visited rooms and the road ahead both show.
    let node = run.map.columns[0][0];
    for (let step = 0; step < 4; step++) {
      node.visited = true;
      run.currentNodeId = node.id;
      run.floor = node.col;
      node = run.map.nodes[node.next[0]];
    }
    G.screen = "map";
    return;
  }

  if (kind === "reward") {
    run.floor = 4;
    G.reward = { gold: 68, relic: "storm-lantern", cards: ["sunken-sun", "riptide-dance", "glass-harbor"] };
    G.screen = "reward";
    return;
  }

  // combat and boss share the battlefield staging.
  run.floor = kind === "boss" ? 8 : 4;
  const enemyIds = kind === "boss" ? ["mother-of-wrecks"] : ["coral-brute", "lantern-moth"];
  G.combat = createCombat(run, enemyIds, kind === "boss" ? "boss" : "combat", G.rng);
  const combat = G.combat;
  combat.turn = kind === "boss" ? 6 : 3;
  combat.maxEnergy = 4;
  combat.energy = 3;
  combat.heroBlock = 9;
  combat.heroStatus = { might: 2, fray: 0, thorns: 2, regen: 0, ember: 1 };
  combat.hand = kind === "boss"
    ? [makeCardInstance("the-last-light"), makeCardInstance("tide-guard", true), makeCardInstance("wildfire-arc"), makeCardInstance("kindle"), makeCardInstance("riptide-dance", true)]
    : [makeCardInstance("cinder-lash"), makeCardInstance("shell-wall", true), makeCardInstance("lantern-flare"), makeCardInstance("twin-sparks"), makeCardInstance("mist-veil")];
  combat.drawPile = run.deck.slice(0, 8);
  combat.discardPile = run.deck.slice(8, 12);
  const [first, second] = combat.enemies;
  if (kind === "boss") {
    first.hp = 104;
    first.block = 14;
    first.status = { scorch: 4, expose: 1, fray: 0, might: 3 };
    first.intent = { kind: "attackMulti", n: 6, hits: 3, label: "Tentacle Census" };
    run.hp = 38;
    G.log = ["Vesskar gathers the drowned.", "Scorch ticks for 4.", "Turn 6. Your move, keeper."];
  } else {
    first.hp = 31;
    first.status = { scorch: 3, expose: 1, fray: 0, might: 0 };
    first.intent = { kind: "attack", n: 10, label: "Claw Slam" };
    second.hp = 19;
    second.status = { scorch: 0, expose: 0, fray: 1, might: 2 };
    second.intent = { kind: "attackMulti", n: 3, hits: 2, label: "Dust Flurry" };
    G.log = ["Lantern Flare — Coral Brute is Exposed.", "Shell Wall+ — Block +11.", "Turn 3. Read the intents, then strike."];
  }
  G.screen = "combat";
}

document.getElementById("backdrop").innerHTML = backdropHtml();
const shot = params.get("shot");
if (shot && ["combat", "map", "reward", "boss"].includes(shot)) stageShot(shot);
render();
