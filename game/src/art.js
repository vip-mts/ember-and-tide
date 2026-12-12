// All artwork is drawn here as inline SVG: Wren the lantern keeper, the
// drowned things she fights, and the small icon set used on cards, intents
// and map nodes. No image files, no network, nothing borrowed.

const ICON_PATHS = {
  flame: "M50 6 C58 24 76 32 76 54 a26 26 0 1 1 -52 0 C24 36 40 28 44 14 c4 8 8 12 12 14 C54 18 52 12 50 6 Z",
  wave: "M6 62 C20 44 34 44 48 62 C62 80 76 80 94 62 L94 78 C76 94 62 94 48 78 C34 62 20 62 6 78 Z M6 36 C20 18 34 18 48 36 C62 54 76 54 94 36 L94 50 C76 66 62 66 48 50 C34 34 20 34 6 50 Z",
  shield: "M50 6 L86 18 V48 C86 74 70 88 50 96 C30 88 14 74 14 48 V18 Z",
  sword: "M72 8 L92 8 L92 28 L44 76 L34 66 Z M30 62 L44 76 L30 90 L16 76 Z M14 92 L8 86 L22 72 L28 78 Z",
  swords: "M20 10 L34 10 L62 52 L54 60 Z M80 10 L66 10 L38 52 L46 60 Z M44 66 L56 66 L62 90 L38 90 Z",
  bolt: "M56 4 L22 54 L44 54 L36 96 L80 40 L56 40 Z",
  eye: "M50 22 C72 22 90 42 96 50 C90 58 72 78 50 78 C28 78 10 58 4 50 C10 42 28 22 50 22 Z M50 36 a14 14 0 1 0 0.001 0 Z",
  moon: "M66 8 A42 42 0 1 0 92 66 A34 34 0 0 1 66 8 Z",
  anchor: "M46 8 h8 v34 h22 l-6 10 H54 v26 c12-2 22-10 26-22 l8 4 C82 82 68 94 50 94 C32 94 18 82 12 60 l8-4 c4 12 14 20 26 22 V52 H30 l-6-10 h22 Z M50 0 a10 10 0 1 0 0.001 0 Z",
  feather: "M84 8 C50 12 22 40 14 84 L8 94 L20 88 C64 80 88 48 84 8 Z M20 80 C34 54 54 34 78 20 L82 26 C58 42 38 62 26 84 Z",
  shell: "M50 92 L14 44 a40 34 0 0 1 72 0 Z M50 92 L34 30 M50 92 L50 22 M50 92 L66 30",
  compass: "M50 4 a46 46 0 1 0 0.001 0 Z M64 36 L54 54 L36 64 L46 46 Z",
  lantern: "M38 10 h24 l4 10 H34 Z M34 24 h32 l6 44 H28 Z M28 72 h44 l-4 12 H32 Z M50 36 c6 8 10 12 10 18 a10 10 0 1 1 -20 0 c0-6 4-10 10-18 Z",
  harpoon: "M62 6 L88 32 L74 36 L68 58 L56 52 L60 30 Z M52 56 L66 70 L34 96 L26 88 Z",
  thorn: "M50 96 C46 66 46 40 50 8 C54 40 54 66 50 96 Z M48 60 C34 54 24 42 20 26 C36 30 46 42 48 60 Z M52 44 C66 38 76 26 80 12 C64 16 54 28 52 44 Z",
  star: "M50 4 L62 38 L98 38 L69 59 L80 94 L50 72 L20 94 L31 59 L2 38 L38 38 Z",
  moth: "M50 30 C36 8 10 6 8 26 C6 44 30 52 46 48 C30 54 18 66 24 78 C30 90 46 80 50 66 C54 80 70 90 76 78 C82 66 70 54 54 48 C70 52 94 44 92 26 C90 6 64 8 50 30 Z",
  sun: "M50 26 a24 24 0 1 0 0.001 0 Z M46 2 h8 l-2 16 h-4 Z M46 82 h8 l2 16 h-12 Z M2 46 h16 l0 8 H2 Z M82 46 h16 v8 H82 Z M14 14 l8-4 8 14 -6 4 Z M78 72 l8 14 -8 4 -8-14 Z M86 14 l4 8 -14 8 -4-6 Z M22 78 l-8 8 -4-8 14-8 Z",
  heart: "M50 90 C20 64 8 46 8 30 C8 14 20 6 33 6 C42 6 48 12 50 18 C52 12 58 6 67 6 C80 6 92 14 92 30 C92 46 80 64 50 90 Z",
  crown: "M10 78 L6 28 L34 48 L50 16 L66 48 L94 28 L90 78 Z M12 84 h76 v10 H12 Z",
  bell: "M50 8 a8 8 0 1 0 0.001 0 Z M50 20 C66 20 74 34 74 52 L78 76 H22 L26 52 C26 34 34 20 50 20 Z M40 84 a10 8 0 0 0 20 0 Z",
  coin: "M50 6 a44 44 0 1 0 0.001 0 Z M50 24 v52 M36 36 c0-6 28-6 28 4 c0 12-28 6-28 16 c0 10 28 10 28 2",
  chest: "M14 38 C14 20 30 12 50 12 C70 12 86 20 86 38 Z M10 42 h80 v40 H10 Z M44 42 h12 v16 h-12 Z",
  skull: "M50 6 C72 6 86 22 86 44 C86 58 80 66 72 70 V86 H28 V70 C20 66 14 58 14 44 C14 22 28 6 50 6 Z M34 46 a9 11 0 1 0 0.001 0 Z M66 46 a9 11 0 1 0 0.001 0 Z M50 58 l6 12 h-12 Z",
  "arrow-up": "M50 6 L88 48 H62 V94 H38 V48 H12 Z",
  deck: "M28 14 h52 v72 H28 Z M16 22 h8 v64 h-8 Z M40 30 l16 22 -16 22 Z",
  spark: "M50 2 L58 42 L98 50 L58 58 L50 98 L42 58 L2 50 L42 42 Z",
};

export function iconSvg(name, size = 20, color = "currentColor") {
  const path = ICON_PATHS[name] || ICON_PATHS.star;
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><path d="${path}" fill="${color}"/></svg>`;
}

// Card art: a layered scene per icon over the card's two-tone sky, with a
// moon, sea line and drifting sparks so every card face feels painted.
export function cardArtSvg(card) {
  const [light, deep] = card.art;
  const id = `g-${card.id}`;
  return `<svg class="card-art-svg" viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${deep}"/>
    </linearGradient></defs>
    <rect width="200" height="120" fill="url(#${id})"/>
    <circle cx="164" cy="26" r="15" fill="#fff7dd" opacity="0.85"/>
    <circle cx="158" cy="22" r="13" fill="${light}" opacity="0.55"/>
    <path d="M0 92 C30 78 55 104 85 90 C115 76 140 102 170 88 C185 81 195 86 200 90 L200 120 L0 120 Z" fill="#0a2233" opacity="0.55"/>
    <path d="M0 104 C35 92 60 112 95 100 C130 88 160 110 200 98 L200 120 L0 120 Z" fill="#061826" opacity="0.75"/>
    <g transform="translate(62,14) scale(0.76)"><path d="${ICON_PATHS[card.icon] || ICON_PATHS.star}" fill="#fff8e6" opacity="0.96"/></g>
    <circle cx="34" cy="30" r="2.4" fill="#ffffff" opacity="0.8"/>
    <circle cx="52" cy="52" r="1.8" fill="#ffffff" opacity="0.6"/>
    <circle cx="146" cy="58" r="2" fill="#ffffff" opacity="0.7"/>
  </svg>`;
}

// Wren, the lantern keeper: teal cloak, ember scarf, a lantern that does
// most of the talking.
export function heroSvg() {
  return `<svg class="creature-svg" viewBox="0 0 200 240" aria-hidden="true">
    <ellipse cx="100" cy="226" rx="58" ry="10" fill="#000" opacity="0.35"/>
    <path d="M100 34 C64 44 50 84 54 132 L44 222 L156 222 L146 132 C150 84 136 44 100 34 Z" fill="#14586e"/>
    <path d="M100 34 C76 42 64 76 66 128 L60 222 L100 222 Z" fill="#1d7591"/>
    <path d="M54 150 C78 162 122 162 146 150 L150 178 C122 192 78 192 50 178 Z" fill="#0d3d4f"/>
    <circle cx="100" cy="66" r="27" fill="#f2c79b"/>
    <path d="M70 62 C70 34 84 22 100 22 C118 22 132 36 131 64 C122 48 112 42 100 42 C86 42 76 50 70 62 Z" fill="#3a2a4a"/>
    <path d="M72 58 C66 88 70 108 78 122 L88 118 C80 96 79 76 82 58 Z" fill="#3a2a4a"/>
    <circle cx="91" cy="68" r="3.2" fill="#22303c"/><circle cx="110" cy="68" r="3.2" fill="#22303c"/>
    <path d="M94 82 C98 85 104 85 108 82" stroke="#b56a4a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="80" cy="78" r="5" fill="#ff9d7a" opacity="0.65"/><circle cx="121" cy="78" r="5" fill="#ff9d7a" opacity="0.65"/>
    <path d="M76 96 C90 106 112 106 126 96 L132 112 C114 124 88 124 70 112 Z" fill="#ff7a45"/>
    <path d="M126 104 L150 138 L138 146 L118 116 Z" fill="#f2c79b"/>
    <g class="lantern-swing">
      <path d="M150 138 L150 152" stroke="#d9b26a" stroke-width="4"/>
      <rect x="134" y="152" width="34" height="44" rx="6" fill="#2c2118" stroke="#d9b26a" stroke-width="3"/>
      <circle cx="151" cy="174" r="17" fill="#ffb84d" opacity="0.35"/>
      <path d="M151 160 C157 168 160 172 160 178 a9 9 0 1 1 -18 0 C142 172 145 168 151 160 Z" fill="#ffd76a"/>
      <rect x="140" y="146" width="22" height="7" rx="3" fill="#d9b26a"/>
    </g>
    <path d="M70 110 L52 150 L64 156 L80 122 Z" fill="#f2c79b"/>
    <rect x="92" y="128" width="18" height="26" rx="3" fill="#ffd76a" transform="rotate(-8 100 140)"/>
    <rect x="96" y="132" width="10" height="18" rx="2" fill="#c33d1e" transform="rotate(-8 100 140)"/>
  </svg>`;
}

const ENEMY_ART = {
  moth: `<ellipse cx="100" cy="214" rx="62" ry="10" fill="#000" opacity="0.35"/>
    <path d="M96 92 C56 30 8 26 14 78 C18 116 66 122 94 112 Z" fill="#8e6cc8"/>
    <path d="M104 92 C144 30 192 26 186 78 C182 116 134 122 106 112 Z" fill="#a582d9"/>
    <path d="M94 122 C60 122 34 148 46 176 C56 198 88 186 96 160 Z" fill="#6d4fa3"/>
    <path d="M106 122 C140 122 166 148 154 176 C144 198 112 186 104 160 Z" fill="#7d5cb5"/>
    <circle cx="52" cy="72" r="13" fill="#ffd76a" opacity="0.9"/><circle cx="148" cy="72" r="13" fill="#ffd76a" opacity="0.9"/>
    <ellipse cx="100" cy="128" rx="24" ry="58" fill="#3a2a4a"/>
    <ellipse cx="100" cy="140" rx="15" ry="40" fill="#57406e"/>
    <circle cx="100" cy="74" r="21" fill="#46335c"/>
    <circle cx="92" cy="72" r="5" fill="#ffe082"/><circle cx="108" cy="72" r="5" fill="#ffe082"/>
    <path d="M88 56 C76 36 62 30 50 32 M112 56 C124 36 138 30 150 32" stroke="#d9c8ff" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="48" cy="30" r="6" fill="#ffd76a"/><circle cx="152" cy="30" r="6" fill="#ffd76a"/>`,
  crab: `<ellipse cx="100" cy="216" rx="74" ry="11" fill="#000" opacity="0.35"/>
    <path d="M40 160 L14 196 M56 176 L38 210 M160 160 L186 196 M144 176 L162 210" stroke="#b84a2e" stroke-width="13" stroke-linecap="round"/>
    <path d="M34 92 C10 78 4 44 26 30 C48 16 66 42 58 66 L40 76 C52 84 50 102 34 92 Z" fill="#d95f38"/>
    <path d="M166 92 C190 78 196 44 174 30 C152 16 134 42 142 66 L160 76 C148 84 150 102 166 92 Z" fill="#d95f38"/>
    <ellipse cx="100" cy="132" rx="66" ry="54" fill="#c2502f"/>
    <ellipse cx="100" cy="118" rx="54" ry="40" fill="#e06a42"/>
    <path d="M52 104 C70 88 130 88 148 104 M48 132 C72 118 128 118 152 132" stroke="#8f3418" stroke-width="6" fill="none" opacity="0.6"/>
    <path d="M64 82 L58 58 M84 76 L84 50 M116 76 L116 50 M136 82 L142 58" stroke="#7fb069" stroke-width="7" stroke-linecap="round"/>
    <circle cx="58" cy="54" r="8" fill="#ff8fab"/><circle cx="84" cy="46" r="9" fill="#ffd76a"/><circle cx="116" cy="46" r="9" fill="#ff8fab"/><circle cx="142" cy="54" r="8" fill="#7fd4a8"/>
    <path d="M84 100 L80 74 M116 100 L120 74" stroke="#8f3418" stroke-width="7" stroke-linecap="round"/>
    <circle cx="79" cy="68" r="10" fill="#fff3e0"/><circle cx="121" cy="68" r="10" fill="#fff3e0"/>
    <circle cx="79" cy="70" r="4.5" fill="#22303c"/><circle cx="121" cy="70" r="4.5" fill="#22303c"/>
    <path d="M82 148 C92 156 108 156 118 148" stroke="#5e2110" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  bell: `<ellipse cx="100" cy="218" rx="58" ry="10" fill="#000" opacity="0.35"/>
    <path d="M100 26 C138 26 156 62 156 108 L166 176 H34 L44 108 C44 62 62 26 100 26 Z" fill="#8a6d3b"/>
    <path d="M100 26 C76 26 60 52 56 98 L50 176 H34 L44 108 C44 62 62 26 100 26 Z" fill="#b08d4f"/>
    <rect x="30" y="172" width="140" height="16" rx="7" fill="#6e5527"/>
    <circle cx="100" cy="20" r="13" fill="none" stroke="#d9b26a" stroke-width="8"/>
    <path d="M58 84 C74 72 126 72 142 84 M54 122 C74 110 126 110 146 122" stroke="#5e471c" stroke-width="6" fill="none" opacity="0.65"/>
    <circle cx="82" cy="102" r="7" fill="#ffe9a8"/><circle cx="118" cy="102" r="7" fill="#ffe9a8"/>
    <path d="M84 140 C94 132 106 132 116 140" stroke="#3d2c0e" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M44 108 C26 118 18 140 24 162 M156 108 C174 118 182 140 176 162" stroke="#5f8f6e" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="202" r="14" fill="#4a3a1a"/>
    <path d="M64 60 l6 14 M132 52 l-4 14" stroke="#d9f2e2" stroke-width="5" stroke-linecap="round" opacity="0.8"/>`,
  eel: `<ellipse cx="100" cy="218" rx="66" ry="10" fill="#000" opacity="0.35"/>
    <path d="M28 196 C20 130 60 150 72 104 C82 66 60 44 92 26 C126 8 164 30 158 66 C154 94 124 98 112 82" fill="none" stroke="#59c2c9" stroke-width="34" stroke-linecap="round"/>
    <path d="M28 196 C20 130 60 150 72 104 C82 66 60 44 92 26" fill="none" stroke="#a8e6e8" stroke-width="12" stroke-linecap="round" opacity="0.8"/>
    <path d="M112 82 C138 74 162 84 168 106 L132 116 C118 106 110 94 112 82 Z" fill="#3d9aa3"/>
    <circle cx="140" cy="58" r="9" fill="#fff"/><circle cx="142" cy="59" r="4" fill="#123"/>
    <path d="M150 84 L158 96 L146 94 L152 106" stroke="#fff" stroke-width="4" fill="none"/>
    <path d="M70 120 C46 112 34 92 40 72 C58 84 68 100 70 120 Z" fill="#ff9d7a" opacity="0.9"/>
    <path d="M44 168 C24 166 12 152 14 134 C30 142 40 154 44 168 Z" fill="#ff9d7a" opacity="0.8"/>
    <circle cx="86" cy="52" r="4" fill="#e0fbff"/><circle cx="58" cy="138" r="4" fill="#e0fbff"/><circle cx="120" cy="34" r="3" fill="#e0fbff"/>`,
  knight: `<ellipse cx="100" cy="224" rx="56" ry="10" fill="#000" opacity="0.35"/>
    <path d="M62 96 L46 220 H154 L138 96 C120 82 80 82 62 96 Z" fill="#4a5a68"/>
    <path d="M62 96 L54 220 H100 L100 84 C84 84 70 88 62 96 Z" fill="#5f7484"/>
    <path d="M100 20 C76 20 64 40 64 66 L64 92 H136 L136 66 C136 40 124 20 100 20 Z" fill="#71879a"/>
    <path d="M100 20 C84 20 72 34 68 56 L132 56 C128 34 116 20 100 20 Z" fill="#8ba3b8"/>
    <rect x="76" y="62" width="48" height="9" rx="4" fill="#101c26"/>
    <circle cx="90" cy="66" r="3" fill="#7fe7ff"/><circle cx="110" cy="66" r="3" fill="#7fe7ff"/>
    <path d="M100 20 C92 2 74 -2 60 8 C76 12 86 22 90 34 Z" fill="#c2502f"/>
    <path d="M138 104 L176 84 L188 140 L150 176 L132 140 Z" fill="#7a4a2b"/>
    <path d="M142 112 L170 96 L180 136 L152 164 Z" fill="#9c6238"/>
    <circle cx="160" cy="130" r="10" fill="#d9b26a"/>
    <path d="M58 108 L26 150 L38 160 L66 128 Z" fill="#5f7484"/>
    <path d="M30 148 L8 196 L20 202 L42 160 Z" fill="#c7d5e0"/>
    <path d="M70 150 C84 160 116 160 130 150 L134 176 C114 188 86 188 66 176 Z" fill="#33505e"/>
    <path d="M78 118 l10 16 M118 112 l-8 14" stroke="#7fb069" stroke-width="6" stroke-linecap="round"/>`,
  squid: `<ellipse cx="100" cy="222" rx="62" ry="10" fill="#000" opacity="0.35"/>
    <path d="M100 14 C140 14 156 52 152 96 L48 96 C44 52 60 14 100 14 Z" fill="#7d5cb5"/>
    <path d="M100 14 C76 14 60 42 56 96 L48 96 C44 52 60 14 100 14 Z" fill="#9a7fd1"/>
    <path d="M56 96 C48 140 30 160 18 196 M78 100 C74 148 62 176 50 206 M100 102 C100 152 96 184 92 214 M122 100 C126 148 138 176 150 206 M144 96 C152 140 170 160 182 196" stroke="#6d4fa3" stroke-width="15" fill="none" stroke-linecap="round"/>
    <circle cx="80" cy="70" r="11" fill="#fff"/><circle cx="120" cy="70" r="11" fill="#fff"/>
    <circle cx="80" cy="72" r="5" fill="#2a1a3e"/><circle cx="120" cy="72" r="5" fill="#2a1a3e"/>
    <path d="M86 92 C94 97 106 97 114 92" stroke="#3a2a5e" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="76" cy="40" r="6" fill="#c39bff"/><circle cx="104" cy="28" r="5" fill="#c39bff"/><circle cx="126" cy="48" r="6" fill="#c39bff"/>
    <path d="M64 118 h72" stroke="#ffd76a" stroke-width="7" stroke-linecap="round"/>
    <circle cx="100" cy="128" r="9" fill="#ffd76a"/>`,
  golem: `<ellipse cx="100" cy="224" rx="68" ry="11" fill="#000" opacity="0.4"/>
    <path d="M46 92 L22 168 L46 178 L62 120 Z" fill="#4a3a34"/>
    <path d="M154 92 L178 168 L154 178 L138 120 Z" fill="#4a3a34"/>
    <circle cx="32" cy="182" r="19" fill="#5d4a42"/><circle cx="168" cy="182" r="19" fill="#5d4a42"/>
    <path d="M58 74 L142 74 L152 220 H48 Z" fill="#5d4a42"/>
    <path d="M58 74 L100 74 L100 220 H48 Z" fill="#6e584e"/>
    <rect x="70" y="118" width="60" height="62" rx="10" fill="#2c2118"/>
    <circle cx="100" cy="149" r="24" fill="#ff7a45"/>
    <circle cx="100" cy="149" r="14" fill="#ffd76a"/>
    <path d="M100 130 C108 140 112 146 112 154 a12 12 0 1 1 -24 0 C88 146 92 140 100 130 Z" fill="#fff3c4"/>
    <path d="M66 74 L72 34 L128 34 L134 74 Z" fill="#4a3a34"/>
    <rect x="78" y="48" width="44" height="12" rx="6" fill="#1c1410"/>
    <circle cx="90" cy="54" r="4" fill="#ffb84d"/><circle cx="110" cy="54" r="4" fill="#ffb84d"/>
    <path d="M72 34 L64 10 L86 26 M128 34 L136 10 L114 26" stroke="#8a6d5c" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M58 96 l18 12 M142 96 l-18 12" stroke="#ff9a3c" stroke-width="5" stroke-linecap="round"/>`,
  widow: `<ellipse cx="100" cy="222" rx="58" ry="10" fill="#000" opacity="0.4"/>
    <path d="M100 30 C66 40 54 84 58 130 L40 222 H160 L142 130 C146 84 134 40 100 30 Z" fill="#232338"/>
    <path d="M100 30 C80 38 70 78 72 130 L64 222 H100 Z" fill="#31314a"/>
    <path d="M58 128 C80 142 120 142 142 128 L148 156 C120 172 80 172 52 156 Z" fill="#171724"/>
    <circle cx="100" cy="62" r="24" fill="#dfe8ee"/>
    <path d="M74 58 C74 30 86 16 100 16 C116 16 128 32 127 60 C118 44 110 38 100 38 C88 38 79 46 74 58 Z" fill="#10101c"/>
    <path d="M76 54 C66 96 68 130 76 156 L88 150 C80 118 80 84 84 56 Z M124 54 C134 96 132 130 124 156 L112 150 C120 118 120 84 116 56 Z" fill="#10101c" opacity="0.85"/>
    <circle cx="91" cy="64" r="3.4" fill="#ff5c7a"/><circle cx="109" cy="64" r="3.4" fill="#ff5c7a"/>
    <path d="M92 80 C97 77 103 77 108 80" stroke="#7a4a5e" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <path d="M128 108 L162 142 L150 152 L118 122 Z" fill="#dfe8ee"/>
    <path d="M160 140 a14 14 0 1 1 -20 12 a10 10 0 1 0 20-12 Z" fill="#ffd76a"/>
    <path d="M70 112 L44 148 L56 156 L80 126 Z" fill="#dfe8ee"/>
    <circle cx="100" cy="104" r="7" fill="#ff5c7a"/>`,
  boss: `<ellipse cx="110" cy="228" rx="88" ry="12" fill="#000" opacity="0.45"/>
    <path d="M52 150 C22 160 8 190 16 218 M74 168 C54 190 48 208 54 226 M150 168 C172 188 178 206 170 226 M172 148 C202 156 216 186 206 216" stroke="#5e3a6e" stroke-width="20" fill="none" stroke-linecap="round"/>
    <path d="M110 18 C162 18 188 66 182 122 L186 176 H34 L38 122 C32 66 58 18 110 18 Z" fill="#6d4a7d"/>
    <path d="M110 18 C76 18 52 58 48 122 L46 176 H34 L38 122 C32 66 58 18 110 18 Z" fill="#86609a"/>
    <path d="M44 122 C76 104 144 104 176 122 L180 150 C142 132 78 132 40 150 Z" fill="#4a2f57"/>
    <circle cx="84" cy="84" r="13" fill="#ffe9a8"/><circle cx="136" cy="84" r="13" fill="#ffe9a8"/>
    <circle cx="84" cy="86" r="6" fill="#2a1233"/><circle cx="136" cy="86" r="6" fill="#2a1233"/>
    <path d="M66 58 C78 48 92 48 100 56 M154 58 C142 48 128 48 120 56" stroke="#3a2145" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M78 138 C96 152 124 152 142 138 L136 162 C120 172 100 172 84 162 Z" fill="#2a1233"/>
    <path d="M88 144 l6 12 6-12 M112 148 l6 12 6-12" stroke="#fff3e0" stroke-width="5" fill="none"/>
    <path d="M58 40 L40 8 L74 28 M162 40 L180 8 L146 28" stroke="#d9b26a" stroke-width="10" fill="none" stroke-linecap="round"/>
    <circle cx="110" cy="34" r="10" fill="#ff5c7a"/>
    <path d="M70 176 l8 22 M110 180 v24 M150 176 l-8 22" stroke="#5e3a6e" stroke-width="14" stroke-linecap="round"/>
    <circle cx="64" cy="104" r="5" fill="#c39bff"/><circle cx="156" cy="104" r="5" fill="#c39bff"/><circle cx="110" cy="52" r="4" fill="#ffd76a"/>`,
};

export function enemySvg(art) {
  const body = ENEMY_ART[art] || ENEMY_ART.moth;
  const viewBox = art === "boss" ? "0 0 220 240" : "0 0 200 240";
  return `<svg class="creature-svg" viewBox="${viewBox}" aria-hidden="true">${body}</svg>`;
}

// Layered night-sea backdrop shared by every screen: sky, moon, far isles,
// a lighthouse silhouette, and two bands of waves.
export function backdropSvg() {
  return `<svg class="backdrop-svg" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0b1e3a"/><stop offset="0.55" stop-color="#10344d"/><stop offset="1" stop-color="#14586e"/>
      </linearGradient>
      <radialGradient id="moonglow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stop-color="#fff3c4" stop-opacity="0.9"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#sky)"/>
    <circle cx="1085" cy="118" r="120" fill="url(#moonglow)"/>
    <circle cx="1085" cy="118" r="46" fill="#fff3c4"/>
    <circle cx="1068" cy="104" r="9" fill="#e8d9a8"/><circle cx="1102" cy="132" r="6" fill="#e8d9a8"/>
    ${stars()}
    <path d="M0 430 L180 360 L340 420 L520 350 L720 425 L900 365 L1100 430 L1280 380 L1280 720 L0 720 Z" fill="#0d2c42" opacity="0.85"/>
    <g opacity="0.9">
      <path d="M118 430 L132 300 H152 L166 430 Z" fill="#081c2c"/>
      <rect x="126" y="272" width="32" height="30" fill="#081c2c"/>
      <circle cx="142" cy="287" r="9" fill="#ffd76a"/>
      <path d="M150 282 L330 248 L330 322 Z" fill="#ffd76a" opacity="0.07"/>
      <rect x="120" y="352" width="44" height="10" fill="#ffd76a" opacity="0.25"/>
      <rect x="124" y="392" width="36" height="10" fill="#ff7a45" opacity="0.3"/>
    </g>
    <path d="M0 540 C160 500 300 575 480 535 C660 495 820 575 1000 535 C1120 508 1210 540 1280 525 L1280 720 L0 720 Z" fill="#0a2a3f"/>
    <path d="M0 620 C180 580 340 650 540 610 C740 570 900 650 1100 612 C1180 597 1240 615 1280 605 L1280 720 L0 720 Z" fill="#06202f"/>
    <path d="M60 575 q30-14 60 0 M300 600 q30-14 60 0 M640 585 q30-14 60 0 M940 605 q30-14 60 0 M1140 570 q30-14 60 0" stroke="#7fd4d4" stroke-width="4" fill="none" opacity="0.35" stroke-linecap="round"/>
  </svg>`;
}

function stars() {
  let out = "";
  let seed = 1234567;
  const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 90; i++) {
    const x = Math.floor(rand() * 1280);
    const y = Math.floor(rand() * 360);
    const r = (rand() * 1.8 + 0.7).toFixed(1);
    const o = (rand() * 0.6 + 0.3).toFixed(2);
    out += `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" opacity="${o}"/>`;
  }
  return out;
}
