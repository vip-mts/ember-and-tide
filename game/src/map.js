// The archipelago map: nine columns of rooms sailing left to right, ending
// at the boss. Every run rolls a fresh chart, but the shape is guaranteed:
// an easy first landing, a rest and a shop before the boss, and at least
// one elite for players who want a relic badly enough to bleed for it.

export const NODE_TYPES = {
  combat: { label: "Combat", icon: "sword", color: "#ff8a5c", hint: "Fight for gold and a card." },
  elite: { label: "Elite", icon: "skull", color: "#ff5c7a", hint: "A harder fight. Drops a relic." },
  rest: { label: "Rest", icon: "moon", color: "#7fd4a8", hint: "Heal, or upgrade a card." },
  shop: { label: "Shop", icon: "coin", color: "#ffd76a", hint: "Spend gold on cards and relics." },
  event: { label: "Event", icon: "eye", color: "#c39bff", hint: "Something strange in the water." },
  treasure: { label: "Treasure", icon: "chest", color: "#5fb8e8", hint: "A wreck with something still in it." },
  boss: { label: "Boss", icon: "crown", color: "#ff3d5e", hint: "Vesskar, Mother of Wrecks." },
};

export const COLUMNS = 9; // 8 room columns + the boss

const ISLE_NAMES = [
  "First Lantern", "Gull Rock", "Salt Chapel", "The Shallows", "Bell Reef",
  "Moth Harbor", "Widow's Stair", "Ember Shoal", "The Deep Chart", "Wreckfall",
  "Glasswater", "Cinder Cay", "Low Tide Market", "The Sunken Choir", "Furnace Point",
  "Pearl Hollow", "The Quiet Anchorage", "Stormglass Bay", "Harpoon Point", "Velvet Reef",
  "The Ninth Bell", "Lanternfall", "Marrow Shoal", "The Cartographer's Grave", "Ashen Quay",
];

export function generateMap(rng) {
  const columns = [];
  const names = shuffled(rng, [...ISLE_NAMES]);
  let nameIndex = 0;

  for (let col = 0; col < COLUMNS - 1; col++) {
    const count = col === 0 ? 2 : 2 + (rng() < 0.55 ? 1 : 0);
    const column = [];
    for (let row = 0; row < count; row++) {
      column.push({
        id: `c${col}r${row}`,
        col,
        row,
        type: rollNodeType(rng, col),
        name: names[nameIndex++ % names.length],
        x: 0, y: 0, // filled by layoutMap
        next: [],
        visited: false,
      });
    }
    columns.push(column);
  }

  // Guarantees that make a run fair: a rest and a shop in the last two room
  // columns, one treasure somewhere mid-run, one elite to chase.
  forceType(columns[COLUMNS - 3], "rest", rng);
  forceType(columns[COLUMNS - 2], "shop", rng);
  forceType(columns[3], "treasure", rng);
  if (!columns.flat().some((n) => n.type === "elite")) forceType(columns[5], "elite", rng);

  const boss = {
    id: "boss", col: COLUMNS - 1, row: 0, type: "boss",
    name: "The Mother's Cradle", x: 0, y: 0, next: [], visited: false,
  };
  columns.push([boss]);

  // Edges: each node sails to the nearest one or two nodes in the next
  // column, and every node keeps at least one incoming edge.
  for (let col = 0; col < COLUMNS - 1; col++) {
    const here = columns[col];
    const there = columns[col + 1];
    for (const node of here) {
      const sorted = [...there].sort((a, b) => rowDistance(node, here, a, there) - rowDistance(node, here, b, there));
      node.next = [sorted[0].id];
      if (sorted[1] && rng() < 0.65) node.next.push(sorted[1].id);
    }
    for (const target of there) {
      if (!here.some((n) => n.next.includes(target.id))) {
        const nearest = [...here].sort((a, b) => rowDistance(a, here, target, there) - rowDistance(b, here, target, there))[0];
        nearest.next.push(target.id);
      }
    }
  }

  layoutMap(columns);
  return { columns, nodes: Object.fromEntries(columns.flat().map((n) => [n.id, n])) };
}

function rowDistance(a, colA, b, colB) {
  const ya = colA.length === 1 ? 0.5 : a.row / (colA.length - 1);
  const yb = colB.length === 1 ? 0.5 : b.row / (colB.length - 1);
  return Math.abs(ya - yb);
}

function rollNodeType(rng, col) {
  if (col === 0) return "combat";
  const table = [
    ["combat", col < 2 ? 70 : 46],
    ["event", 14],
    ["elite", col >= 3 ? 12 : 0],
    ["rest", col >= 2 ? 10 : 0],
    ["shop", col >= 2 ? 10 : 0],
    ["treasure", col >= 2 ? 6 : 0],
  ];
  const total = table.reduce((sum, [, w]) => sum + w, 0);
  let roll = rng() * total;
  for (const [type, weight] of table) {
    roll -= weight;
    if (roll <= 0) return type;
  }
  return "combat";
}

function forceType(column, type, rng) {
  if (column.some((n) => n.type === type)) return;
  column[Math.floor(rng() * column.length)].type = type;
}

// Positions in a 1000x460 chart area; the renderer scales to the panel.
// A small deterministic jitter keeps the chart from looking like a grid.
export function layoutMap(columns) {
  const width = 1000;
  const height = 460;
  columns.forEach((column, col) => {
    column.forEach((node, row) => {
      const jitter = ((col * 37 + row * 53) % 41) - 20;
      node.x = 56 + (col / (COLUMNS - 1)) * (width - 112);
      node.y = column.length === 1
        ? height / 2
        : 78 + (row / (column.length - 1)) * (height - 156) + jitter;
    });
  });
}

export function reachableNodes(map, currentId) {
  if (!currentId) return map.columns[0].map((n) => n.id);
  const current = map.nodes[currentId];
  return current ? [...current.next] : [];
}

function shuffled(rng, arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Strange things in the water. Choices resolve in main.js by effect kind.
export const EVENTS = [
  {
    id: "singing-wreck",
    title: "The Singing Wreck",
    body: "A hull split on the reef hums a tune you almost know. Something glints in the flooded hold, and the water around it is very, very still.",
    choices: [
      { label: "Dive for the glint", hint: "Gain a relic. Lose 8 HP to the cold.", effect: "relic-hurt" },
      { label: "Hum along, then sail on", hint: "Heal 10 HP. The tune stays with you.", effect: "heal" },
      { label: "Burn the wreck", hint: "Gain 60 gold from the salvage.", effect: "gold" },
    ],
  },
  {
    id: "moth-shrine",
    title: "Shrine of Moths",
    body: "A thousand moths circle a stone lantern that has never been lit. An offering bowl holds ash, coins, and one perfect feather.",
    choices: [
      { label: "Light the stone lantern", hint: "Upgrade a random card.", effect: "upgrade-random" },
      { label: "Take the coins", hint: "Gain 45 gold. The moths watch you go.", effect: "gold-small" },
      { label: "Leave an offering of blood", hint: "Lose 6 HP. Gain a rare card.", effect: "rare-card" },
    ],
  },
  {
    id: "drowned-library",
    title: "The Drowned Library",
    body: "Waterlogged charts drift between shelves of coral. One chart shows a route that does not exist yet. Another shows your own name, crossed out.",
    choices: [
      { label: "Study the impossible route", hint: "Remove a card from your deck.", effect: "remove-card" },
      { label: "Take the crossed-out chart", hint: "Gain a card. Lose 5 HP.", effect: "card-hurt" },
      { label: "Close the door quietly", hint: "Nothing happens. Probably.", effect: "nothing" },
    ],
  },
  {
    id: "ember-merchant",
    title: "The Ember Merchant",
    body: "A figure in a diving bell helmet rows a boat full of bottled fire. \"Warmth for warmth,\" it bubbles. \"That is the only fair trade.\"",
    choices: [
      { label: "Trade warmth for warmth", hint: "Lose 7 HP. Gain 90 gold.", effect: "blood-gold" },
      { label: "Buy a bottled sunrise", hint: "Pay 50 gold. Heal 18 HP.", effect: "buy-heal" },
      { label: "Wave and keep sailing", hint: "Gain 5 HP from the glow.", effect: "heal-small" },
    ],
  },
];
