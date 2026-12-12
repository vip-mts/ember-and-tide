// Card pool for Ember & Tide. Every card is data: an effect bag the combat
// engine interprets, so new cards never need new engine code. The rules text
// on a card face is generated from the same numbers the engine applies, which
// keeps upgraded cards honest without hand-writing a second text.

export const RARITY = {
  starter: { label: "Starter", gem: "#9fb4c7", weight: 0 },
  common: { label: "Common", gem: "#7fd4a8", weight: 62 },
  uncommon: { label: "Uncommon", gem: "#5fb8e8", weight: 28 },
  rare: { label: "Rare", gem: "#ffb84d", weight: 10 },
};

// fx keys understood by combat.js:
//   dmg / hits / dmgAll   damage (single target, repeated, or every enemy)
//   block                 block for Wren
//   draw / energy         draw cards / gain energy this turn
//   scorch / scorchAll    burn stacks: damage at the start of the enemy turn
//   expose                target takes +50% damage for N turns
//   fray                  target deals 25% less damage for N turns
//   might                 +N damage on every attack, this combat
//   heal                  restore HP
//   thorns / regen        powers: reflect damage / heal each turn
//   ember                 gain 1 energy at the start of every turn (power)
export const CARDS = [
  // ---- starter deck ----
  { id: "ember-jab", name: "Ember Jab", cost: 1, type: "Attack", rarity: "starter", icon: "flame", art: ["#ff9a3c", "#c33d1e"], target: "enemy", fx: { dmg: 7 }, flavor: "A spark, aimed well." },
  { id: "tide-guard", name: "Tide Guard", cost: 1, type: "Skill", rarity: "starter", icon: "wave", art: ["#3ec6c6", "#14586e"], target: "self", fx: { block: 6 }, flavor: "The sea holds, briefly." },
  { id: "lantern-flare", name: "Lantern Flare", cost: 1, type: "Attack", rarity: "starter", icon: "lantern", art: ["#ffd76a", "#b85c14"], target: "enemy", fx: { dmg: 8, expose: 1 }, flavor: "Nowhere left to hide." },
  { id: "chart-the-current", name: "Chart the Current", cost: 0, type: "Skill", rarity: "starter", icon: "compass", art: ["#a8e6cf", "#2a7f62"], target: "self", fx: { draw: 2 }, exhaust: true, flavor: "Read the water, then move." },

  // ---- common ----
  { id: "cinder-lash", name: "Cinder Lash", cost: 1, type: "Attack", rarity: "common", icon: "flame", art: ["#ff7a45", "#8f2410"], target: "enemy", fx: { dmg: 4, scorch: 2 }, flavor: "It keeps burning after you leave." },
  { id: "shell-wall", name: "Shell Wall", cost: 1, type: "Skill", rarity: "common", icon: "shell", art: ["#f2d5a0", "#9c6b3f"], target: "self", fx: { block: 8 }, flavor: "Every wreck leaves armor." },
  { id: "rip-current", name: "Rip Current", cost: 1, type: "Attack", rarity: "common", icon: "wave", art: ["#4dd0e1", "#0d4d66"], target: "enemy", fx: { dmg: 5, draw: 1 }, flavor: "It pulls you both somewhere new." },
  { id: "gull-dive", name: "Gull Dive", cost: 0, type: "Attack", rarity: "common", icon: "feather", art: ["#e8f4f8", "#5b8fa8"], target: "enemy", fx: { dmg: 4 }, flavor: "Fast, rude, gone." },
  { id: "salt-in-the-wound", name: "Salt in the Wound", cost: 1, type: "Skill", rarity: "common", icon: "eye", art: ["#d8b4fe", "#5b21b6"], target: "enemy", fx: { expose: 2, fray: 1 }, flavor: "Cruel, but honest." },
  { id: "brace", name: "Brace", cost: 0, type: "Skill", rarity: "common", icon: "anchor", art: ["#b8c7d9", "#3d5a73"], target: "self", fx: { block: 4 }, flavor: "Feet planted. Lantern high." },
  { id: "twin-sparks", name: "Twin Sparks", cost: 1, type: "Attack", rarity: "common", icon: "bolt", art: ["#ffe082", "#c77800"], target: "enemy", fx: { dmg: 3, hits: 2 }, flavor: "One for each eye." },
  { id: "kindle", name: "Kindle", cost: 1, type: "Skill", rarity: "common", icon: "flame", art: ["#ffb74d", "#a34d00"], target: "self", fx: { energy: 1, draw: 1 }, flavor: "Feed the small fire first." },
  { id: "harpoon-throw", name: "Harpoon Throw", cost: 2, type: "Attack", rarity: "common", icon: "harpoon", art: ["#cfd8dc", "#455a64"], target: "enemy", fx: { dmg: 12 }, flavor: "The rope is for pulling it back." },
  { id: "mist-veil", name: "Mist Veil", cost: 1, type: "Skill", rarity: "common", icon: "moon", art: ["#b39ddb", "#311b92"], target: "self", fx: { block: 6, draw: 1 }, flavor: "Be somewhere else, politely." },

  // ---- uncommon ----
  { id: "wildfire-arc", name: "Wildfire Arc", cost: 2, type: "Attack", rarity: "uncommon", icon: "flame", art: ["#ff7043", "#7f1d1d"], target: "all", fx: { dmgAll: 8, scorchAll: 1 }, flavor: "The whole deck lights at once." },
  { id: "undertow", name: "Undertow", cost: 1, type: "Attack", rarity: "uncommon", icon: "wave", art: ["#26a6a6", "#083344"], target: "enemy", fx: { dmg: 8, fray: 2 }, flavor: "Down is a direction too." },
  { id: "second-lantern", name: "Second Lantern", cost: 1, type: "Power", rarity: "uncommon", icon: "lantern", art: ["#ffd76a", "#92400e"], target: "self", fx: { ember: 1 }, flavor: "Two flames argue with the dark." },
  { id: "thorn-hull", name: "Thorn Hull", cost: 1, type: "Power", rarity: "uncommon", icon: "thorn", art: ["#81c784", "#1b4332"], target: "self", fx: { thorns: 3 }, flavor: "Boarding is discouraged." },
  { id: "storm-glass", name: "Storm Glass", cost: 1, type: "Skill", rarity: "uncommon", icon: "bolt", art: ["#90caf9", "#1a237e"], target: "self", fx: { draw: 3 }, exhaust: true, flavor: "It shows tomorrow's weather, today." },
  { id: "anchor-drop", name: "Anchor Drop", cost: 2, type: "Attack", rarity: "uncommon", icon: "anchor", art: ["#90a4ae", "#263238"], target: "enemy", fx: { dmg: 10, block: 6 }, flavor: "Gravity, delivered by chain." },
  { id: "phoenix-oil", name: "Phoenix Oil", cost: 1, type: "Skill", rarity: "uncommon", icon: "flame", art: ["#ffab91", "#bf360c"], target: "self", fx: { heal: 6, scorchAll: 2 }, exhaust: true, flavor: "Burns the wound clean. And the room." },
  { id: "riptide-dance", name: "Riptide Dance", cost: 1, type: "Attack", rarity: "uncommon", icon: "wave", art: ["#4fc3f7", "#01579b"], target: "enemy", fx: { dmg: 4, hits: 3 }, flavor: "Three steps, none of them back." },
  { id: "keepers-resolve", name: "Keeper's Resolve", cost: 1, type: "Power", rarity: "uncommon", icon: "star", art: ["#fff59d", "#827717"], target: "self", fx: { might: 2 }, flavor: "The light does not negotiate." },
  { id: "glass-harbor", name: "Glass Harbor", cost: 2, type: "Skill", rarity: "uncommon", icon: "shell", art: ["#b2dfdb", "#004d40"], target: "self", fx: { block: 14 }, flavor: "A calm you can stand behind." },
  { id: "moth-swarm", name: "Moth Swarm", cost: 1, type: "Attack", rarity: "uncommon", icon: "moth", art: ["#ce93d8", "#4a148c"], target: "all", fx: { dmgAll: 5, fray: 1 }, flavor: "They only wanted the light." },
  { id: "deep-breath", name: "Deep Breath", cost: 0, type: "Skill", rarity: "uncommon", icon: "moon", art: ["#80cbc4", "#004d40"], target: "self", fx: { energy: 2 }, exhaust: true, flavor: "In with the tide. Out with the fear." },

  // ---- rare ----
  { id: "sunken-sun", name: "Sunken Sun", cost: 3, type: "Attack", rarity: "rare", icon: "sun", art: ["#ffe082", "#e65100"], target: "all", fx: { dmgAll: 14, scorchAll: 3 }, flavor: "It rose once. It can rise again." },
  { id: "heart-of-the-reef", name: "Heart of the Reef", cost: 2, type: "Power", rarity: "rare", icon: "heart", art: ["#f48fb1", "#880e4f"], target: "self", fx: { regen: 3, block: 8 }, flavor: "It beats for the whole harbor." },
  { id: "the-last-light", name: "The Last Light", cost: 2, type: "Attack", rarity: "rare", icon: "lantern", art: ["#fff9c4", "#f57f17"], target: "enemy", fx: { dmg: 18, expose: 2 }, flavor: "Everything the dark was saving up for." },
  { id: "tidal-verdict", name: "Tidal Verdict", cost: 2, type: "Attack", rarity: "rare", icon: "wave", art: ["#81d4fa", "#0d47a1"], target: "enemy", fx: { dmg: 9, hits: 2, draw: 1 }, flavor: "The sea has reached a decision." },
  { id: "ember-crown", name: "Ember Crown", cost: 1, type: "Power", rarity: "rare", icon: "crown", art: ["#ffcc80", "#bf360c"], target: "self", fx: { might: 3, thorns: 2 }, flavor: "Heavy. Warm. Yours." },
  { id: "chart-of-ending", name: "Chart of Ending", cost: 0, type: "Skill", rarity: "rare", icon: "compass", art: ["#d1c4e9", "#311b92"], target: "self", fx: { draw: 2, energy: 1 }, flavor: "The last page is blank on purpose." },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export const STARTER_DECK = [
  "ember-jab", "ember-jab", "ember-jab", "ember-jab", "ember-jab",
  "tide-guard", "tide-guard", "tide-guard", "tide-guard",
  "lantern-flare", "chart-the-current",
];

let nextUid = 1;
export function makeCardInstance(defId, upgraded = false) {
  return { uid: nextUid++, defId, up: upgraded };
}

// An upgraded copy: bigger numbers, same identity. Cost drops only on the
// expensive cards, where a discount is the exciting part.
export function upgradedFx(def) {
  const fx = { ...def.fx };
  if (fx.dmg) fx.dmg += fx.hits && fx.hits > 1 ? 2 : 3;
  if (fx.dmgAll) fx.dmgAll += 4;
  if (fx.block) fx.block += 3;
  if (fx.scorch) fx.scorch += 2;
  if (fx.scorchAll) fx.scorchAll += 1;
  if (fx.heal) fx.heal += 3;
  if (fx.might) fx.might += 1;
  if (fx.thorns) fx.thorns += 2;
  if (fx.regen) fx.regen += 2;
  if (fx.expose) fx.expose += 1;
  if (fx.fray) fx.fray += 1;
  if (!def.fx.dmg && !def.fx.dmgAll && !def.fx.block && fx.draw) fx.draw += 1;
  return fx;
}

export function cardView(instance) {
  const def = CARD_BY_ID[instance.defId];
  const fx = instance.up ? upgradedFx(def) : def.fx;
  const cost = instance.up && def.cost >= 3 ? def.cost - 1 : def.cost;
  return { ...def, fx, cost, up: instance.up, uid: instance.uid, displayName: def.name + (instance.up ? "+" : "") };
}

// Rules text generated from the effect bag, in the order a player reads it.
export function describeFx(fx, target) {
  const lines = [];
  if (fx.dmg) lines.push(`Deal ${fx.dmg} damage${fx.hits > 1 ? ` ${fx.hits} times` : ""}.`);
  if (fx.dmgAll) lines.push(`Deal ${fx.dmgAll} damage to ALL enemies.`);
  if (fx.block) lines.push(`Gain ${fx.block} Block.`);
  if (fx.scorch) lines.push(`Apply ${fx.scorch} Scorch.`);
  if (fx.scorchAll) lines.push(`Apply ${fx.scorchAll} Scorch to ALL enemies.`);
  if (fx.expose) lines.push(`${target === "all" ? "ALL enemies are" : "Target is"} Exposed ${fx.expose}.`);
  if (fx.fray) lines.push(`${target === "all" ? "ALL enemies are" : "Target is"} Frayed ${fx.fray}.`);
  if (fx.might) lines.push(`Gain ${fx.might} Might.`);
  if (fx.thorns) lines.push(`Gain ${fx.thorns} Thorns.`);
  if (fx.regen) lines.push(`Regenerate ${fx.regen} HP each turn.`);
  if (fx.ember) lines.push(`Gain ${fx.ember} extra Energy each turn.`);
  if (fx.draw) lines.push(`Draw ${fx.draw} card${fx.draw > 1 ? "s" : ""}.`);
  if (fx.energy) lines.push(`Gain ${fx.energy} Energy.`);
  if (fx.heal) lines.push(`Heal ${fx.heal} HP.`);
  return lines;
}

export function rollRewardCards(rng, count, luck = 0) {
  const pool = CARDS.filter((c) => c.rarity !== "starter");
  const picked = [];
  let guard = 0;
  while (picked.length < count && guard++ < 200) {
    const roll = rng() * 100 - luck;
    const rarity = roll < RARITY.rare.weight ? "rare" : roll < RARITY.rare.weight + RARITY.uncommon.weight ? "uncommon" : "common";
    const options = pool.filter((c) => c.rarity === rarity && !picked.includes(c.id));
    if (!options.length) continue;
    picked.push(options[Math.floor(rng() * options.length)].id);
  }
  return picked;
}

export const RELICS = [
  { id: "brass-compass", name: "Brass Compass", icon: "compass", text: "Draw 1 extra card on the first turn of each combat." },
  { id: "ember-heart", name: "Ember Heart", icon: "heart", text: "Start each combat with 1 Might." },
  { id: "tide-pearl", name: "Tide Pearl", icon: "shell", text: "Start each combat with 8 Block." },
  { id: "gilded-net", name: "Gilded Net", icon: "star", text: "Gain 25% more gold from combat." },
  { id: "keepers-bell", name: "Keeper's Bell", icon: "bell", text: "Heal 4 HP after every combat." },
  { id: "storm-lantern", name: "Storm Lantern", icon: "lantern", text: "Scorch you apply deals +1 damage per stack." },
  { id: "iron-keel", name: "Iron Keel", icon: "anchor", text: "+12 Max HP. Heal 12 now." },
  { id: "moth-charm", name: "Moth Charm", icon: "moth", text: "Enemies start each combat Frayed 1." },
  { id: "sunken-crown", name: "Sunken Crown", icon: "crown", text: "Start each combat with 1 extra Energy." },
  { id: "glass-eye", name: "Glass Eye", icon: "eye", text: "The first Attack each combat applies Exposed 2." },
  { id: "salt-cake", name: "Salt Cake", icon: "moon", text: "Resting heals 50% more. Tastes like the sea." },
  { id: "thorn-brooch", name: "Thorn Brooch", icon: "thorn", text: "Start each combat with 2 Thorns." },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export function rollRelic(rng, owned) {
  const options = RELICS.filter((r) => !owned.includes(r.id));
  if (!options.length) return null;
  return options[Math.floor(rng() * options.length)].id;
}
