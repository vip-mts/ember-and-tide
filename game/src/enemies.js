// The drowned things that guard the archipelago. Each enemy is a small move
// table; the combat engine rolls an intent from it every turn and shows that
// intent above the enemy before it acts, so every hit can be planned around.

export const ENEMIES = [
  {
    id: "lantern-moth", name: "Lantern Moth", art: "moth", hp: [20, 25], tier: 1,
    blurb: "It has eaten a hundred lights. Yours is next.",
    moves: [
      { kind: "attack", n: 6, weight: 3, label: "Wing Buffet" },
      { kind: "attackMulti", n: 3, hits: 2, weight: 2, label: "Dust Flurry" },
      { kind: "buff", n: 2, weight: 1, label: "Drink the Glow" },
    ],
  },
  {
    id: "coral-brute", name: "Coral Brute", art: "crab", hp: [32, 39], tier: 1,
    blurb: "A reef that learned to walk, badly.",
    moves: [
      { kind: "attack", n: 9, weight: 3, label: "Claw Slam" },
      { kind: "block", n: 8, weight: 2, label: "Reef Shell" },
      { kind: "attack", n: 12, weight: 1, label: "Crushing Grip" },
    ],
  },
  {
    id: "drowned-bell", name: "Drowned Bell", art: "bell", hp: [27, 34], tier: 1,
    blurb: "It tolls for ships that are still afloat.",
    moves: [
      { kind: "attack", n: 7, weight: 2, label: "Tolling Wave" },
      { kind: "debuff", n: 1, weight: 2, label: "Mournful Peal" },
      { kind: "block", n: 11, weight: 1, label: "Bronze Skin" },
    ],
  },
  {
    id: "glass-eel", name: "Glass Eel", art: "eel", hp: [22, 28], tier: 2,
    blurb: "You see it best in the moment it bites.",
    moves: [
      { kind: "attackMulti", n: 4, hits: 2, weight: 3, label: "Twin Bites" },
      { kind: "attack", n: 10, weight: 2, label: "Needle Lunge" },
      { kind: "buff", n: 2, weight: 1, label: "Shed and Shine" },
    ],
  },
  {
    id: "wreck-knight", name: "Wreck Knight", art: "knight", hp: [44, 53], tier: 2,
    blurb: "Still guarding a captain who is mostly barnacles now.",
    moves: [
      { kind: "attack", n: 11, weight: 3, label: "Rusty Oath" },
      { kind: "blockAttack", n: 7, block: 8, weight: 2, label: "Shield of Wrecks" },
      { kind: "buff", n: 3, weight: 1, label: "Remember the Captain" },
    ],
  },
  {
    id: "squid-priest", name: "Squid Priest", art: "squid", hp: [38, 46], tier: 2,
    blurb: "Its sermons are mostly ink and pressure.",
    moves: [
      { kind: "attack", n: 10, weight: 2, label: "Ink Sermon" },
      { kind: "debuff", n: 2, weight: 2, label: "Deep Doubt" },
      { kind: "attackMulti", n: 3, hits: 3, weight: 2, label: "Eightfold Blessing" },
    ],
  },
  {
    id: "ember-golem", name: "Ember Golem", art: "golem", hp: [58, 68], tier: 3, elite: true,
    blurb: "A lighthouse furnace that refused to go out.",
    moves: [
      { kind: "attack", n: 14, weight: 3, label: "Furnace Fist" },
      { kind: "attackMulti", n: 5, hits: 2, weight: 2, label: "Spark Shower" },
      { kind: "buff", n: 3, weight: 1, label: "Stoke the Core" },
      { kind: "block", n: 14, weight: 1, label: "Slag Armor" },
    ],
  },
  {
    id: "tide-widow", name: "Tide Widow", art: "widow", hp: [50, 59], tier: 3, elite: true,
    blurb: "She collects the names of the drowned, alphabetically.",
    moves: [
      { kind: "attack", n: 12, weight: 3, label: "Widow's Kiss" },
      { kind: "debuff", n: 2, weight: 2, label: "Say Their Names" },
      { kind: "attackMulti", n: 5, hits: 3, weight: 2, label: "Veil of Hooks" },
    ],
  },
  {
    id: "mother-of-wrecks", name: "Vesskar, Mother of Wrecks", art: "boss", hp: [148, 148], tier: 4, boss: true,
    blurb: "Every sunken ship is a cradle. She is done rocking them.",
    moves: [
      { kind: "attack", n: 16, weight: 3, label: "Hullbreaker" },
      { kind: "attackMulti", n: 6, hits: 3, weight: 2, label: "Tentacle Census" },
      { kind: "blockAttack", n: 9, block: 14, weight: 2, label: "Armor of Hulls" },
      { kind: "buff", n: 3, weight: 1, label: "Gather the Drowned" },
      { kind: "debuff", n: 2, weight: 1, label: "The Long Drowning" },
    ],
  },
];

export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

// Which enemies can appear together, by how deep into the run you are.
// Later floors draw from harder tables and scale health and damage up.
export function rollEncounter(rng, floor, kind) {
  if (kind === "boss") return ["mother-of-wrecks"];
  if (kind === "elite") {
    const elites = ENEMIES.filter((e) => e.elite);
    const main = elites[Math.floor(rng() * elites.length)].id;
    return floor >= 5 && rng() < 0.6 ? [main, pickTier(rng, 1)] : [main];
  }
  const tier = floor <= 2 ? 1 : floor <= 5 ? 2 : 3;
  const count = floor === 0 ? 1 : rng() < 0.55 ? 1 : floor >= 4 && rng() < 0.18 ? 3 : 2;
  const group = [];
  for (let i = 0; i < count; i++) {
    const t = Math.max(1, tier - (rng() < 0.4 ? 1 : 0));
    group.push(pickTier(rng, Math.min(t, 2)));
  }
  return group;
}

function pickTier(rng, tier) {
  const options = ENEMIES.filter((e) => e.tier === tier && !e.elite && !e.boss);
  return options[Math.floor(rng() * options.length)].id;
}

export function scaleForFloor(floor, kind) {
  const hpMul = 1 + floor * 0.05 + (kind === "elite" ? 0.12 : 0);
  const dmgAdd = Math.floor(floor / 4);
  return { hpMul, dmgAdd };
}

// Roll the enemy's next intent. The same move three turns running is
// re-rolled, so intents stay readable but never fully predictable.
export function rollIntent(rng, enemy) {
  const def = ENEMY_BY_ID[enemy.defId];
  let move = weightedPick(rng, def.moves);
  let guard = 0;
  while (enemy.lastMove === move.label && enemy.sameMoveStreak >= 2 && guard++ < 8) {
    move = weightedPick(rng, def.moves);
  }
  if (enemy.lastMove === move.label) enemy.sameMoveStreak += 1;
  else { enemy.lastMove = move.label; enemy.sameMoveStreak = 1; }
  const dmgAdd = enemy.dmgAdd || 0;
  const intent = { ...move };
  if (intent.kind === "attack" || intent.kind === "attackMulti" || intent.kind === "blockAttack") {
    intent.n = move.n + dmgAdd;
  }
  return intent;
}

function weightedPick(rng, moves) {
  const total = moves.reduce((sum, m) => sum + m.weight, 0);
  let roll = rng() * total;
  for (const move of moves) {
    roll -= move.weight;
    if (roll <= 0) return move;
  }
  return moves[moves.length - 1];
}

// The one-line summary shown in the intent badge above an enemy.
export function intentText(intent, might = 0, frayed = false) {
  if (!intent) return "";
  const shown = (n) => {
    let v = n + might;
    if (frayed) v = Math.floor(v * 0.75);
    return Math.max(0, v);
  };
  switch (intent.kind) {
    case "attack": return `Attack ${shown(intent.n)}`;
    case "attackMulti": return `Attack ${shown(intent.n)} x${intent.hits}`;
    case "blockAttack": return `Attack ${shown(intent.n)} + Block ${intent.block}`;
    case "block": return `Block ${intent.n}`;
    case "buff": return `Gain ${intent.n} Might`;
    case "debuff": return `Fray you ${intent.n}`;
    default: return intent.label;
  }
}

export function intentIcon(kind) {
  return { attack: "sword", attackMulti: "swords", blockAttack: "sword", block: "shield", buff: "arrow-up", debuff: "eye" }[kind] || "star";
}
