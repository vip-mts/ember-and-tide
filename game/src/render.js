// Rendering: every screen is a pure function from game state to HTML.
// main.js owns the state and the click handling (one delegated listener
// reading data-action attributes), so this file never touches game rules.

import { CARD_BY_ID, RARITY, RELIC_BY_ID, cardView, describeFx } from "./cards.js";
import { intentIcon, intentText } from "./enemies.js";
import { NODE_TYPES, reachableNodes } from "./map.js";
import { backdropSvg, cardArtSvg, enemySvg, heroSvg, iconSvg } from "./art.js";

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export function hpBar(hp, maxHp, cls = "") {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  const tone = pct > 50 ? "hp-good" : pct > 25 ? "hp-mid" : "hp-low";
  return `<div class="hpbar ${cls}"><div class="hpfill ${tone}" style="width:${pct}%"></div><span class="hptext">${hp} / ${maxHp}</span></div>`;
}

export function statusChips(status, isHero = false) {
  const chips = [];
  const add = (icon, label, cls, title) => chips.push(`<span class="chip ${cls}" title="${esc(title)}">${iconSvg(icon, 13)} ${esc(label)}</span>`);
  if (status.scorch) add("flame", `Scorch ${status.scorch}`, "chip-scorch", "Takes this much damage at the start of its turn, then Scorch drops by 1.");
  if (status.expose) add("eye", `Exposed ${status.expose}`, "chip-expose", "Takes 50% more damage. Drops by 1 each turn.");
  if (status.fray) add("feather", `Frayed ${status.fray}`, "chip-fray", "Deals 25% less damage. Drops by 1 each turn.");
  if (status.might) add("arrow-up", `Might ${status.might}`, "chip-might", "Attacks deal this much extra damage.");
  if (isHero && status.thorns) add("thorn", `Thorns ${status.thorns}`, "chip-thorns", "Attackers take this much damage back.");
  if (isHero && status.regen) add("heart", `Regen ${status.regen}`, "chip-regen", "Heals this much at the start of your turn.");
  if (isHero && status.ember) add("lantern", `+${status.ember} Energy`, "chip-ember", "Extra energy every turn.");
  return chips.length ? `<div class="chips">${chips.join("")}</div>` : "";
}

export function cardHtml(instance, opts = {}) {
  const card = cardView(instance);
  const rarity = RARITY[card.rarity];
  const lines = describeFx(card.fx, card.target).map((l) => `<div>${esc(l)}</div>`).join("");
  const classes = [
    "card", `rarity-${card.rarity}`, `type-${card.type.toLowerCase()}`,
    opts.playable === false ? "card-unplayable" : "",
    opts.selected ? "card-selected" : "",
    opts.small ? "card-small" : "",
  ].join(" ");
  const style = opts.style ? ` style="${opts.style}"` : "";
  const action = opts.action ? ` data-action="${opts.action}"` : "";
  const data = opts.data ? ` ${opts.data}` : "";
  return `<button type="button" class="${classes}"${style}${action}${data} aria-label="${esc(card.displayName)}, cost ${card.cost}">
    <span class="card-cost">${card.cost}</span>
    <span class="card-name">${esc(card.displayName)}</span>
    <span class="card-art">${cardArtSvg(card)}</span>
    <span class="card-type"><i class="rarity-gem" style="background:${rarity.gem}"></i>${card.type} · ${rarity.label}${card.exhaust ? " · Exhaust" : ""}</span>
    <span class="card-text">${lines}</span>
    <span class="card-flavor">${esc(card.flavor)}</span>
    ${opts.keyHint ? `<span class="card-key">${opts.keyHint}</span>` : ""}
    ${opts.price !== undefined ? `<span class="card-price">${iconSvg("coin", 15, "#ffd76a")} ${opts.price} gold</span>` : ""}
  </button>`;
}

export function relicRow(run) {
  if (!run.relics.length) return `<span class="relic-none">No relics yet</span>`;
  return run.relics.map((id) => {
    const relic = RELIC_BY_ID[id];
    return `<span class="relic" title="${esc(relic.name)} — ${esc(relic.text)}">${iconSvg(relic.icon, 17, "#ffd76a")}<span>${esc(relic.name)}</span></span>`;
  }).join("");
}

export function topBar(G, label) {
  const run = G.run;
  return `<header class="topbar">
    <div class="brand">${iconSvg("lantern", 22, "#ffb84d")}<div><strong>EMBER &amp; TIDE</strong><small>${esc(label)}</small></div></div>
    <div class="top-stat hp-stat">${iconSvg("heart", 18, "#ff8fab")}<div>${hpBar(run.hp, run.maxHp, "hpbar-top")}</div></div>
    <div class="top-stat">${iconSvg("coin", 18, "#ffd76a")}<strong>${run.gold}</strong><small>gold</small></div>
    <button type="button" class="top-stat top-btn" data-action="open-deck" title="View your deck (D)">${iconSvg("deck", 18, "#a8e6e8")}<strong>${run.deck.length}</strong><small>deck</small></button>
    <div class="top-stat">${iconSvg("compass", 18, "#7fd4a8")}<strong>Room ${Math.min(run.floor + 1, 9)} / 9</strong><small>seed ${run.seed}</small></div>
    <div class="top-relics">${relicRow(run)}</div>
    <button type="button" class="icon-btn" data-action="toggle-mute" title="Sound on/off">${G.muted ? "Muted" : "Sound"}</button>
    <button type="button" class="icon-btn" data-action="open-help" title="How to play (H)">Help</button>
  </header>`;
}

export function titleHtml(G) {
  return `<section class="screen title-screen">
    <div class="title-hero">${heroSvg()}</div>
    <div class="title-copy">
      <p class="eyebrow">A ROGUELIKE DECKBUILDER</p>
      <h1>EMBER <span>&amp;</span> TIDE</h1>
      <p class="title-lede">You are <strong>Wren, keeper of the last lantern</strong>. Chart a course across a drowned archipelago, build a deck of fire and seawater, read every enemy's intent — and put out <strong>Vesskar, Mother of Wrecks</strong>, before she puts out you.</p>
      <div class="title-features">
        <span>${iconSvg("deck", 16, "#a8e6e8")} 32 cards, 12 relics</span>
        <span>${iconSvg("eye", 16, "#ffd76a")} Every intent shown</span>
        <span>${iconSvg("compass", 16, "#7fd4a8")} 9-room runs, new chart each time</span>
      </div>
      <div class="title-actions">
        <button type="button" class="btn btn-primary btn-big" data-action="start-run">Light the lantern — start run</button>
        <button type="button" class="btn btn-ghost" data-action="open-help">How to play</button>
      </div>
      <p class="title-note">Mouse or keyboard: <b>1–9</b> pick a card, <b>←/→</b> choose a target, <b>Enter</b> play it, <b>E</b> end turn, <b>D</b> deck.</p>
    </div>
  </section>`;
}

export function mapHtml(G) {
  const run = G.run;
  const map = run.map;
  const reachable = new Set(reachableNodes(map, run.currentNodeId));
  const edges = [];
  for (const node of Object.values(map.nodes)) {
    for (const nextId of node.next) {
      const target = map.nodes[nextId];
      const active = node.id === run.currentNodeId && reachable.has(nextId);
      const walked = node.visited && target.visited;
      edges.push(`<line x1="${node.x}" y1="${node.y}" x2="${target.x}" y2="${target.y}" class="map-edge ${active ? "edge-active" : ""} ${walked ? "edge-walked" : ""}"/>`);
    }
  }
  const nodes = Object.values(map.nodes).map((node) => {
    const type = NODE_TYPES[node.type];
    const isReachable = reachable.has(node.id);
    const isCurrent = node.id === run.currentNodeId;
    const cls = ["map-node", `node-${node.type}`, isReachable ? "node-reachable" : "", node.visited ? "node-visited" : "", isCurrent ? "node-current" : ""].join(" ");
    return `<button type="button" class="${cls}" style="left:${node.x / 10}%;top:${(node.y / 460) * 100}%;--node-color:${type.color}"
      ${isReachable ? `data-action="choose-node" data-node="${node.id}"` : "disabled"}
      title="${esc(node.name)} — ${type.label}: ${esc(type.hint)}">
      <span class="node-icon">${iconSvg(type.icon, node.type === "boss" ? 30 : 22, "#0b2233")}</span>
      <span class="node-label">${esc(node.name)}</span>
      <span class="node-type">${type.label}</span>
    </button>`;
  }).join("");
  const legend = Object.values(NODE_TYPES).map((t) =>
    `<span class="legend-item"><i style="background:${t.color}">${iconSvg(t.icon, 13, "#0b2233")}</i>${t.label}</span>`).join("");
  return `${topBar(G, "Chart your course")}
  <section class="screen map-screen">
    <div class="panel map-panel">
      <div class="panel-head"><h2>The Drowned Chart</h2><p>${run.currentNodeId ? "Choose the next room your lantern can reach." : "Pick a landing to begin the run. Every road ends at the Mother of Wrecks."}</p></div>
      <div class="map-chart">
        <svg class="map-edges" viewBox="0 0 1000 460" preserveAspectRatio="none">${edges.join("")}</svg>
        ${nodes}
      </div>
      <div class="map-legend">${legend}</div>
    </div>
    <aside class="panel side-panel">
      <h3>Wren's manifest</h3>
      <ul class="manifest">
        <li>${iconSvg("heart", 15, "#ff8fab")} Health <b>${run.hp} / ${run.maxHp}</b></li>
        <li>${iconSvg("coin", 15, "#ffd76a")} Gold <b>${run.gold}</b></li>
        <li>${iconSvg("deck", 15, "#a8e6e8")} Deck <b>${run.deck.length} cards</b></li>
        <li>${iconSvg("sword", 15, "#ff8a5c")} Foes felled <b>${run.stats.kills}</b></li>
      </ul>
      <h3>Relics</h3>
      <div class="side-relics">${run.relics.length ? run.relics.map((id) => {
        const r = RELIC_BY_ID[id];
        return `<div class="side-relic">${iconSvg(r.icon, 18, "#ffd76a")}<div><b>${esc(r.name)}</b><small>${esc(r.text)}</small></div></div>`;
      }).join("") : `<p class="dim">Elites and treasure wrecks carry relics.</p>`}</div>
      <p class="dim side-tip">Tip: elites drop relics, shops thin your deck, and resting before the boss is rarely wasted.</p>
    </aside>
  </section>`;
}

export function combatHtml(G) {
  const run = G.run;
  const combat = G.combat;
  const enemies = combat.enemies.map((enemy) => {
    const dead = enemy.hp <= 0;
    const intent = !dead && enemy.intent
      ? `<div class="intent intent-${enemy.intent.kind}" title="${esc(enemy.intent.label)}">
           ${iconSvg(intentIcon(enemy.intent.kind), 17, "#fff3c4")}
           <span><b>${esc(intentText(enemy.intent, enemy.status.might, enemy.status.fray > 0))}</b><small>${esc(enemy.intent.label)}</small></span>
         </div>`
      : "";
    const targetable = G.selected !== null && !dead && !G.busy;
    const cls = ["enemy", enemy.boss ? "enemy-boss" : "", dead ? "enemy-dead" : "", targetable ? "enemy-targetable" : "",
      G.targetUid === enemy.uid ? "enemy-targeted" : "", G.lastHitUid === enemy.uid ? "enemy-hit" : ""].join(" ");
    return `<div class="${cls}" data-action="target-enemy" data-uid="${enemy.uid}" role="button" aria-label="${esc(enemy.name)}, ${enemy.hp} of ${enemy.maxHp} health">
      ${intent}
      <div class="enemy-art">${enemySvg(enemy.art)}</div>
      <div class="enemy-plate">
        <div class="enemy-name">${esc(enemy.name)}${enemy.elite ? ` <span class="elite-tag">ELITE</span>` : ""}${enemy.boss ? ` <span class="elite-tag boss-tag">BOSS</span>` : ""}</div>
        ${hpBar(enemy.hp, enemy.maxHp)}
        <div class="plate-row">
          ${enemy.block > 0 ? `<span class="chip chip-block">${iconSvg("shield", 13)} Block ${enemy.block}</span>` : ""}
          ${statusChips(enemy.status)}
        </div>
      </div>
    </div>`;
  }).join("");

  const hand = combat.hand.map((instance, i) => {
    const view = cardView(instance);
    const playable = !G.busy && combat.energy >= view.cost && !combat.over;
    const mid = (combat.hand.length - 1) / 2;
    const rotate = (i - mid) * 3.2;
    const lift = Math.abs(i - mid) * 7;
    return cardHtml(instance, {
      playable,
      selected: G.selected === i,
      keyHint: i + 1,
      action: "select-card",
      data: `data-index="${i}"`,
      style: `transform:rotate(${rotate}deg) translateY(${lift}px);z-index:${i + 1}`,
    });
  }).join("");

  const energyPips = Array.from({ length: combat.maxEnergy }, (_, i) =>
    `<span class="energy-pip ${i < combat.energy ? "pip-full" : "pip-empty"}"></span>`).join("");

  return `${topBar(G, combat.kind === "boss" ? "The Mother's Cradle" : combat.kind === "elite" ? "Elite encounter" : "Combat")}
  <section class="screen combat-screen">
    <div class="battlefield">
      <div class="hero-side ${G.heroHit ? "hero-hit" : ""}">
        <div class="hero-art">${heroSvg()}</div>
        <div class="enemy-plate hero-plate">
          <div class="enemy-name">Wren, Lantern Keeper</div>
          ${hpBar(run.hp, run.maxHp)}
          <div class="plate-row">
            ${combat.heroBlock > 0 ? `<span class="chip chip-block">${iconSvg("shield", 13)} Block ${combat.heroBlock}</span>` : ""}
            ${statusChips(combat.heroStatus, true)}
          </div>
        </div>
      </div>
      <div class="battle-mid">
        <div class="turn-banner">Turn ${combat.turn}</div>
        <div class="combat-log">${G.log.slice(-4).map((line) => `<div>${esc(line)}</div>`).join("")}</div>
        ${G.selected !== null ? `<div class="target-hint">Choose a target for <b>${esc(cardView(combat.hand[G.selected]).displayName)}</b> — click an enemy, or press Esc.</div>` : ""}
      </div>
      <div class="enemy-side enemy-count-${combat.enemies.length}">${enemies}</div>
    </div>
    <div class="hand-bar">
      <div class="pile pile-draw" title="Draw pile">${iconSvg("deck", 26, "#a8e6e8")}<b>${combat.drawPile.length}</b><small>draw</small></div>
      <div class="energy-orb" title="Energy: spend it to play cards. It refills every turn.">
        <span class="energy-num">${combat.energy}<small>/${combat.maxEnergy}</small></span>
        <span class="energy-label">ENERGY</span>
        <span class="energy-pips">${energyPips}</span>
      </div>
      <div class="hand">${hand || `<p class="hand-empty">Your hand is empty. End the turn.</p>`}</div>
      <div class="pile pile-discard" title="Discard pile">${iconSvg("deck", 26, "#8fa8ba")}<b>${combat.discardPile.length}</b><small>discard</small></div>
      <button type="button" class="btn btn-endturn" data-action="end-turn" ${G.busy || combat.over ? "disabled" : ""}>End Turn<small>press E</small></button>
    </div>
  </section>`;
}

export function rewardHtml(G) {
  const reward = G.reward;
  const cards = reward.cards.map((defId, i) =>
    cardHtml({ uid: -i - 1, defId, up: false }, { action: "take-reward-card", data: `data-index="${i}"` })).join("");
  return `${topBar(G, "Victory")}
  <section class="screen center-screen">
    <div class="panel reward-panel">
      <p class="eyebrow">THE WATER SETTLES</p>
      <h2>Victory — spoils of the room</h2>
      <p class="reward-gold">${iconSvg("coin", 20, "#ffd76a")} You salvage <b>${reward.gold} gold</b>${reward.relic ? ` and pry loose a relic: <b>${esc(RELIC_BY_ID[reward.relic].name)}</b> — ${esc(RELIC_BY_ID[reward.relic].text)}` : ""}.</p>
      <h3>Add one card to your deck</h3>
      <div class="card-row">${cards}</div>
      <button type="button" class="btn btn-ghost" data-action="skip-reward">Skip — keep the deck lean</button>
    </div>
  </section>`;
}

export function shopHtml(G) {
  const shop = G.shop;
  const cards = shop.cards.map((item, i) => item.sold
    ? `<div class="card card-sold">Sold</div>`
    : cardHtml({ uid: -100 - i, defId: item.defId, up: false }, {
        action: "buy-card", data: `data-index="${i}"`, price: item.price,
        playable: G.run.gold >= item.price,
      })).join("");
  const relic = shop.relic
    ? `<div class="shop-service">
         <div class="service-icon">${iconSvg(RELIC_BY_ID[shop.relic.id].icon, 30, "#ffd76a")}</div>
         <b>${esc(RELIC_BY_ID[shop.relic.id].name)}</b>
         <p>${esc(RELIC_BY_ID[shop.relic.id].text)}</p>
         <button type="button" class="btn btn-primary" data-action="buy-relic" ${G.run.gold < shop.relic.price ? "disabled" : ""}>Buy — ${shop.relic.price} gold</button>
       </div>`
    : `<div class="shop-service"><b>Relic shelf empty</b><p>Someone with a lantern got here first.</p></div>`;
  return `${topBar(G, "Low Tide Market")}
  <section class="screen center-screen">
    <div class="panel shop-panel">
      <div class="panel-head"><h2>Low Tide Market</h2><p>"Cards, curios, and one careful pair of scissors," says the merchant. You have <b>${G.run.gold} gold</b>.</p></div>
      <div class="card-row">${cards}</div>
      <div class="shop-services">
        ${relic}
        <div class="shop-service">
          <div class="service-icon">${iconSvg("feather", 30, "#a8e6e8")}</div>
          <b>Card removal</b>
          <p>Cut one card from your deck forever. A lean deck draws its best cards more often.</p>
          <button type="button" class="btn btn-primary" data-action="shop-remove" ${G.run.gold < shop.removePrice ? "disabled" : ""}>Remove a card — ${shop.removePrice} gold</button>
        </div>
        <div class="shop-service">
          <div class="service-icon">${iconSvg("heart", 30, "#ff8fab")}</div>
          <b>Bottled sunrise</b>
          <p>Drink it here. Heal 20 HP and feel briefly like morning.</p>
          <button type="button" class="btn btn-primary" data-action="shop-heal" ${G.run.gold < 50 || G.run.hp >= G.run.maxHp ? "disabled" : ""}>Heal 20 — 50 gold</button>
        </div>
      </div>
      ${G.message ? `<p class="screen-message">${esc(G.message)}</p>` : ""}
      <button type="button" class="btn btn-ghost" data-action="leave-room">Sail on</button>
    </div>
  </section>`;
}

export function restHtml(G) {
  const healAmount = Math.floor(G.run.maxHp * (G.run.relics.includes("salt-cake") ? 0.45 : 0.3));
  if (G.restMode === "upgrade") {
    return `${topBar(G, "Rest — the forge")}
    <section class="screen center-screen"><div class="panel wide-panel">
      <h2>Upgrade a card</h2>
      <p>Hold it to the lantern until the numbers grow. Upgraded cards gain a <b>+</b> and stronger effects.</p>
      <div class="deck-grid">${G.run.deck.map((instance, i) => instance.up
        ? cardHtml(instance, { small: true, playable: false })
        : cardHtml(instance, { small: true, action: "rest-upgrade-card", data: `data-index="${i}"` })).join("")}</div>
      <button type="button" class="btn btn-ghost" data-action="rest-back">Back</button>
    </div></section>`;
  }
  return `${topBar(G, "Rest")}
  <section class="screen center-screen">
    <div class="panel reward-panel">
      <p class="eyebrow">A QUIET ISLE</p>
      <h2>Rest by the lantern</h2>
      <p>The tide is out, the moths are polite, and for once nothing is tolling. Choose one:</p>
      <div class="choice-row">
        <button type="button" class="choice-card" data-action="rest-heal">
          ${iconSvg("moon", 40, "#7fd4a8")}<b>Sleep</b>
          <span>Heal ${healAmount} HP (${G.run.hp} → ${Math.min(G.run.maxHp, G.run.hp + healAmount)}).</span>
        </button>
        <button type="button" class="choice-card" data-action="rest-upgrade">
          ${iconSvg("flame", 40, "#ffb84d")}<b>Forge</b>
          <span>Upgrade one card in your deck, permanently.</span>
        </button>
      </div>
      <button type="button" class="btn btn-ghost" data-action="leave-room">Sail on without resting</button>
    </div>
  </section>`;
}

export function eventHtml(G) {
  const event = G.event;
  return `${topBar(G, "Something strange")}
  <section class="screen center-screen">
    <div class="panel reward-panel event-panel">
      <p class="eyebrow">EVENT</p>
      <h2>${esc(event.title)}</h2>
      <p class="event-body">${esc(event.body)}</p>
      ${G.message ? `<p class="screen-message">${esc(G.message)}</p>
        <button type="button" class="btn btn-primary" data-action="leave-room">Sail on</button>`
      : `<div class="event-choices">${event.choices.map((choice, i) => `
        <button type="button" class="event-choice" data-action="event-choice" data-index="${i}">
          <b>${esc(choice.label)}</b><span>${esc(choice.hint)}</span>
        </button>`).join("")}</div>`}
    </div>
  </section>`;
}

export function treasureHtml(G) {
  const relic = G.treasureRelic ? RELIC_BY_ID[G.treasureRelic] : null;
  return `${topBar(G, "Treasure wreck")}
  <section class="screen center-screen">
    <div class="panel reward-panel">
      <p class="eyebrow">TREASURE</p>
      <h2>The hold still holds something</h2>
      ${relic ? `<div class="treasure-relic">${iconSvg(relic.icon, 54, "#ffd76a")}<div><b>${esc(relic.name)}</b><p>${esc(relic.text)}</p></div></div>`
        : `<p>Only gold this time — <b>${G.treasureGold} coins</b>, counted twice.</p>`}
      <button type="button" class="btn btn-primary" data-action="leave-room">Take it and sail on</button>
    </div>
  </section>`;
}

export function endHtml(G) {
  const run = G.run;
  const won = G.screen === "victory";
  return `${topBar(G, won ? "The lantern holds" : "The light goes out")}
  <section class="screen center-screen">
    <div class="panel reward-panel end-panel">
      <p class="eyebrow">${won ? "RUN COMPLETE" : "RUN ENDED"}</p>
      <h2>${won ? "Vesskar is quiet. The harbor breathes." : "The tide takes another lantern."}</h2>
      <p>${won
        ? "Every wreck in the archipelago settles a little deeper, and somewhere a ship that was never built sails safely home. Wren trims the wick and charts the way back."
        : `Wren reached room ${Math.min(run.floor + 1, 9)} of 9. The moths will keep the light warm until the next keeper comes.`}</p>
      <div class="end-stats">
        <span>${iconSvg("sword", 18, "#ff8a5c")}<b>${run.stats.kills}</b><small>foes felled</small></span>
        <span>${iconSvg("deck", 18, "#a8e6e8")}<b>${run.deck.length}</b><small>cards in deck</small></span>
        <span>${iconSvg("star", 18, "#ffd76a")}<b>${run.relics.length}</b><small>relics found</small></span>
        <span>${iconSvg("flame", 18, "#ffb84d")}<b>${run.stats.damageDealt}</b><small>damage dealt</small></span>
        <span>${iconSvg("coin", 18, "#ffd76a")}<b>${run.gold}</b><small>gold unspent</small></span>
        <span>${iconSvg("compass", 18, "#7fd4a8")}<b>${run.seed}</b><small>run seed</small></span>
      </div>
      <div class="title-actions">
        <button type="button" class="btn btn-primary btn-big" data-action="start-run">Light it again — new run</button>
        <button type="button" class="btn btn-ghost" data-action="to-title">Title screen</button>
      </div>
    </div>
  </section>`;
}

export function deckOverlayHtml(G) {
  const counts = {};
  for (const instance of G.run.deck) {
    const view = cardView(instance);
    counts[view.displayName] = (counts[view.displayName] || 0) + 1;
  }
  const summary = Object.entries(counts).sort().map(([name, n]) => `<span class="deck-count">${esc(name)} ×${n}</span>`).join("");
  const picking = G.overlayMode === "remove";
  return `<div class="overlay" data-action="overlay-backdrop">
    <div class="panel overlay-panel">
      <div class="panel-head"><h2>${picking ? "Choose a card to remove" : `Your deck (${G.run.deck.length} cards)`}</h2>
      <button type="button" class="btn btn-ghost" data-action="close-overlay">Close (Esc)</button></div>
      <div class="deck-summary">${summary}</div>
      <div class="deck-grid">${G.run.deck.map((instance, i) =>
        cardHtml(instance, { small: true, action: picking ? "remove-card" : null, data: `data-index="${i}"` })).join("")}</div>
    </div>
  </div>`;
}

export function helpOverlayHtml() {
  return `<div class="overlay" data-action="overlay-backdrop">
    <div class="panel overlay-panel help-panel">
      <div class="panel-head"><h2>How to play Ember &amp; Tide</h2>
      <button type="button" class="btn btn-ghost" data-action="close-overlay">Close (Esc)</button></div>
      <div class="help-grid">
        <div><h3>The run</h3><p>Sail the chart from left to right through 9 rooms. The last room is <b>Vesskar, Mother of Wrecks</b>. If your HP reaches 0, the run ends and a new chart is drawn.</p></div>
        <div><h3>Combat</h3><p>Each turn you draw <b>5 cards</b> and gain <b>3 Energy</b>. Click a card to play it; attacks ask you to click a target. <b>Block</b> absorbs damage and fades at the start of your next turn. Unplayed cards are discarded.</p></div>
        <div><h3>Intents</h3><p>The badge above each enemy is exactly what it will do after you end your turn — attack numbers include its Might and Fray. Plan your Block around the biggest number.</p></div>
        <div><h3>Statuses</h3><p><b>Scorch</b> burns at the start of the enemy turn. <b>Exposed</b> takes 50% more damage. <b>Frayed</b> deals 25% less. <b>Might</b> adds damage to every attack. <b>Thorns</b> hurts attackers back.</p></div>
        <div><h3>Building the deck</h3><p>Win fights to add cards, visit shops to buy and <b>remove</b> cards, rest to heal or <b>upgrade</b>. Elites and treasure drop <b>relics</b> — permanent powers for the run.</p></div>
        <div><h3>Keyboard</h3><p><b>1–9</b> select a card, <b>←/→</b> move the target, <b>Enter</b> confirm, <b>E</b> or <b>Space</b> end turn, <b>D</b> deck, <b>H</b> help, <b>Esc</b> cancel/close.</p></div>
      </div>
    </div>
  </div>`;
}

export function screenHtml(G) {
  switch (G.screen) {
    case "title": return titleHtml(G);
    case "map": return mapHtml(G);
    case "combat": return combatHtml(G);
    case "reward": return rewardHtml(G);
    case "shop": return shopHtml(G);
    case "rest": return restHtml(G);
    case "event": return eventHtml(G);
    case "treasure": return treasureHtml(G);
    case "victory": case "defeat": return endHtml(G);
    default: return titleHtml(G);
  }
}

export function backdropHtml() {
  return `<div class="backdrop">${backdropSvg()}<div class="backdrop-vignette"></div></div>`;
}

export { CARD_BY_ID };
