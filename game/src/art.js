// Every picture in Tidebound is drawn here as inline SVG — the brass diver,
// the creatures of the drowned observatory, card art and icons. No image
// files, no fonts, nothing fetched: the whole bestiary is code.

let uid = 0;
function grad(stops, vertical = true) {
  uid += 1;
  const id = `g${uid}`;
  const body = stops.map(([at, color]) => `<stop offset="${at}" stop-color="${color}"/>`).join('');
  const def = `<linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">${body}</linearGradient>`;
  return { def, fill: `url(#${id})` };
}

function svg(viewBox, defs, body, label = '') {
  return `<svg viewBox="${viewBox}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${body}</svg>`;
}

/* ---------------- icons (24x24 stroke style) ---------------- */
const ICON_PATHS = {
  heart: '<path d="M12 20.5C6 16 3 12.6 3 9.3 3 6.4 5.2 4.5 7.8 4.5c1.7 0 3.3.9 4.2 2.3.9-1.4 2.5-2.3 4.2-2.3 2.6 0 4.8 1.9 4.8 4.8 0 3.3-3 6.7-9 11.2z" fill="#ff7a59" stroke="#ffd9cd" stroke-width="1.4"/>',
  shell: '<path d="M12 3c4.4 0 8 3.4 8 7.6 0 5-4.6 8.9-8 10.4C8.6 19.5 4 15.6 4 10.6 4 6.4 7.6 3 12 3z" fill="#f6cd72" stroke="#9a6f24" stroke-width="1.4"/><path d="M12 21V8M6.5 18.5C8 14 8.6 10 8.4 5.6M17.5 18.5C16 14 15.4 10 15.6 5.6" stroke="#9a6f24" stroke-width="1.3" fill="none"/>',
  anchor: '<circle cx="12" cy="5" r="2.4" fill="none" stroke="#57e6c9" stroke-width="2"/><path d="M12 7.5V21M5 13H3a9 9 0 0 0 18 0h-2M5 13l-1.6-3M5 13l3.4-.6M19 13l1.6-3M19 13l-3.4-.6M8 10.5h8" stroke="#57e6c9" stroke-width="2" fill="none" stroke-linecap="round"/>',
  deck: '<rect x="6" y="4" width="13" height="17" rx="2.4" fill="#14506e" stroke="#e8b34b" stroke-width="1.6" transform="rotate(7 12 12)"/><rect x="4" y="3" width="13" height="17" rx="2.4" fill="#f4ead2" stroke="#9a6f24" stroke-width="1.6" transform="rotate(-6 10 11)"/><path d="M7.5 12c1.6-2.4 4.6-2.4 6.2 0-1.6 2.4-4.6 2.4-6.2 0z" fill="#0d3d57"/><circle cx="10.6" cy="12" r="1.1" fill="#57e6c9"/>',
  help: '<circle cx="12" cy="12" r="9.2" fill="none" stroke="#57e6c9" stroke-width="2"/><path d="M9.4 9.2c.3-1.5 1.4-2.4 2.8-2.4 1.5 0 2.7 1 2.7 2.4 0 1.9-2.5 2.1-2.5 4" fill="none" stroke="#57e6c9" stroke-width="2" stroke-linecap="round"/><circle cx="12.4" cy="16.9" r="1.35" fill="#57e6c9"/>',
  sound: '<path d="M4 9.5v5h3.6L13 19V5L7.6 9.5H4z" fill="#57e6c9"/><path d="M15.6 9.2a4 4 0 0 1 0 5.6M18.2 6.8a7.4 7.4 0 0 1 0 10.4" fill="none" stroke="#57e6c9" stroke-width="2" stroke-linecap="round"/>',
  mute: '<path d="M4 9.5v5h3.6L13 19V5L7.6 9.5H4z" fill="#8fa9b5"/><path d="M16 9.5l5 5M21 9.5l-5 5" stroke="#ff7a59" stroke-width="2.2" stroke-linecap="round"/>',
  sword: '<path d="M5 19L16.5 7.5M14 4l6 6-2.6.4L20 13l-2.4 2.4L15 12.8l-.4-2.6L12 12.8 9.2 10 14 4z" fill="#ffd9cd" stroke="#d84f35" stroke-width="1.2" stroke-linejoin="round"/><path d="M4 20l2.2-2.2M6.5 15.5l2 2" stroke="#e8b34b" stroke-width="2.2" stroke-linecap="round"/>',
  shield: '<path d="M12 3l7 2.6v6c0 4.6-3 7.8-7 9.4-4-1.6-7-4.8-7-9.4v-6L12 3z" fill="#2f7fb8" stroke="#9fd4f5" stroke-width="1.6"/><path d="M12 6v12M8.6 8.4c1 2.6 1 5.4 0 8M15.4 8.4c-1 2.6-1 5.4 0 8" stroke="#d3edff" stroke-width="1.4" fill="none"/>',
  venom: '<path d="M12 3c2.8 4 5.4 7.2 5.4 10.4a5.4 5.4 0 1 1-10.8 0C6.6 10.2 9.2 7 12 3z" fill="#9be15d" stroke="#4d7c1e" stroke-width="1.5"/><circle cx="10" cy="14.6" r="1.5" fill="#e9ffd2"/>',
  exposed: '<circle cx="12" cy="12" r="8.6" fill="none" stroke="#ffb84d" stroke-width="2"/><circle cx="12" cy="12" r="4.6" fill="none" stroke="#ffb84d" stroke-width="2"/><circle cx="12" cy="12" r="1.7" fill="#ffb84d"/>',
  weak: '<path d="M13 3L6.5 13.2H11L9.6 21l7-10.4H12L13 3z" fill="#b48ce8" stroke="#7b4fc4" stroke-width="1.3" stroke-linejoin="round" opacity="0.95"/>',
  might: '<path d="M7 21v-6.4C5 13.2 4 11.4 4 9.4 4 6.2 6.4 4 9.4 4c.8 0 1.6.2 2.3.6C12.6 4.2 13.8 4 15 4c3.4 0 6 2.6 6 6 0 1.8-.8 3.4-2 4.6V21h-4.6v-5H11v5H7z" fill="#ff9d85" stroke="#c23b22" stroke-width="1.4"/>',
  barbs: '<path d="M12 21V9M12 13L6.5 6M12 13l5.5-7M12 9L9 3.4M12 9l3-5.6" stroke="#57e6c9" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M5 21h14" stroke="#57e6c9" stroke-width="2.2" stroke-linecap="round"/>',
  regen: '<path d="M12 21c-4.6-1.8-7-5-7-9.4C5 7.4 8 4.6 12 3c4 1.6 7 4.4 7 8.6 0 4.4-2.4 7.6-7 9.4z" fill="#2f9e6e" stroke="#8df0b2" stroke-width="1.5"/><path d="M12 18V8M12 12c-1.8-.2-3-1.2-3.6-3M12 10c1.8-.2 3-1.2 3.6-3" stroke="#d8ffe6" stroke-width="1.5" fill="none"/>',
  power: '<path d="M12 3l2.2 5.6L20 9.4l-4.3 4 1.1 5.9L12 16.5l-4.8 2.8 1.1-5.9L4 9.4l5.8-.8L12 3z" fill="#f6cd72" stroke="#9a6f24" stroke-width="1.4" stroke-linejoin="round"/>',
  buff: '<path d="M12 20V7M6 12l6-6 6 6" fill="none" stroke="#f6cd72" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  debuff: '<path d="M12 4v13M6 12l6 6 6-6" fill="none" stroke="#b48ce8" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  charge: '<circle cx="12" cy="12" r="4" fill="#ffb84d"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4M5.3 5.3l2.8 2.8M15.9 15.9l2.8 2.8M18.7 5.3l-2.8 2.8M8.1 15.9l-2.8 2.8" stroke="#ffb84d" stroke-width="2.2" stroke-linecap="round"/>',
  fight: '<path d="M5 19L16.5 7.5M14 4l6 6-2.6.4L20 13l-2.4 2.4L15 12.8l-.4-2.6L12 12.8 9.2 10 14 4z" fill="#ffd9cd" stroke="#d84f35" stroke-width="1.1" stroke-linejoin="round"/>',
  elite: '<path d="M4 18L3 7l6 4 3-7 3 7 6-4-1 11H4z" fill="#f6cd72" stroke="#9a6f24" stroke-width="1.4" stroke-linejoin="round"/><path d="M4 21h16" stroke="#e8b34b" stroke-width="2.2" stroke-linecap="round"/>',
  boss: '<path d="M12 3c4.8 0 8 3.4 8 8 0 3-1.4 5-3.4 6.2V20H7.4v-2.8C5.4 16 4 14 4 11c0-4.6 3.2-8 8-8z" fill="#f4ead2" stroke="#8a7a52" stroke-width="1.4"/><circle cx="8.8" cy="11.4" r="2" fill="#2b0f14"/><circle cx="15.2" cy="11.4" r="2" fill="#2b0f14"/><path d="M12 13.6l-1.1 2.2h2.2L12 13.6zM9.4 20v-2.4M12 20v-2.4M14.6 20v-2.4" stroke="#8a7a52" stroke-width="1.3"/>',
  rest: '<path d="M12 3c1.2 3.4 4.6 5 4.6 8.6a4.6 4.6 0 1 1-9.2 0C7.4 8.6 9.6 7 10.4 4.8c.6 1.2 1.4 2 2.4 2.4C12.4 5.8 12.1 4.4 12 3z" fill="#ffb84d" stroke="#c46a00" stroke-width="1.4"/><path d="M5 20.5h14" stroke="#e8b34b" stroke-width="2.2" stroke-linecap="round"/>',
  shop: '<path d="M4 9.5L5.4 4h13.2L20 9.5a3.4 3.4 0 0 1-6.8 0 3.4 3.4 0 0 1-6.4 0 3.4 3.4 0 0 1-2.8 0z" fill="#ff7a59" stroke="#ffd9cd" stroke-width="1.3"/><path d="M5.6 13.4V20h12.8v-6.6M9.6 20v-4.4h4.8V20" fill="none" stroke="#f4ead2" stroke-width="1.8"/>',
  event: '<path d="M9.4 9.2c.3-1.5 1.4-2.4 2.8-2.4 1.5 0 2.7 1 2.7 2.4 0 1.9-2.5 2.1-2.5 4" fill="none" stroke="#57e6c9" stroke-width="2.2" stroke-linecap="round"/><circle cx="12.4" cy="16.9" r="1.5" fill="#57e6c9"/><circle cx="12" cy="12" r="9.4" fill="none" stroke="rgba(87,230,201,0.5)" stroke-width="1.6"/>',
  treasure: '<rect x="3.5" y="9" width="17" height="10.5" rx="2" fill="#9a6f24" stroke="#f6cd72" stroke-width="1.5"/><path d="M3.5 9c0-3 3.8-5 8.5-5s8.5 2 8.5 5M3.5 13.4h17" fill="none" stroke="#f6cd72" stroke-width="1.6"/><rect x="10.4" y="11.6" width="3.2" height="4" rx="1" fill="#f6cd72"/>',
  start: '<circle cx="12" cy="12" r="3.4" fill="#57e6c9"/><circle cx="12" cy="12" r="8" fill="none" stroke="#57e6c9" stroke-width="1.8" stroke-dasharray="3.4 3"/>',
};

export function icon(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${ICON_PATHS[name] || ICON_PATHS.power}</svg>`;
}

export function brandMark() {
  const g = grad([[0, '#f6cd72'], [0.55, '#e8b34b'], [1, '#9a6f24']]);
  return svg('0 0 48 48', g.def, `
    <circle cx="24" cy="24" r="15" fill="${g.fill}"/>
    <circle cx="24" cy="24" r="10.5" fill="#0d3d57"/>
    <path d="M15 27c3-3.4 6-3.4 9 0s6 3.4 9 0v5.4a10.5 10.5 0 0 1-18 0V27z" fill="#57e6c9" opacity="0.85"/>
    <circle cx="20" cy="19" r="2.2" fill="#d9f4ec"/><circle cx="27.5" cy="16.5" r="1.5" fill="#d9f4ec"/>
    <path d="M24 4v5M10 9l3.4 3.4M38 9l-3.4 3.4" stroke="#e8b34b" stroke-width="3" stroke-linecap="round"/>`, 'Tidebound');
}

/* ---------------- the brass diver ---------------- */
export function heroArt() {
  const brass = grad([[0, '#f8dc96'], [0.45, '#e8b34b'], [0.8, '#b9822e'], [1, '#8a5f1c']]);
  const suit = grad([[0, '#2c6e7e'], [0.6, '#17505f'], [1, '#0d3644']]);
  const glass = grad([[0, '#bff5e6'], [0.5, '#57b8a6'], [1, '#17505f']]);
  return svg('0 0 240 260', brass.def + suit.def + glass.def, `
    <ellipse cx="120" cy="246" rx="74" ry="11" fill="rgba(0,0,0,0.4)"/>
    <path d="M84 236l-8 12h26l4-12zM156 236l8 12h-26l-4-12z" fill="${brass.fill}"/>
    <path d="M92 150h56l8 88H84l8-88z" fill="${suit.fill}"/>
    <path d="M92 150h56l2 22H90l2-22z" fill="#0d3644"/>
    <rect x="86" y="196" width="68" height="13" rx="4" fill="${brass.fill}"/>
    <rect x="111" y="197.5" width="18" height="10" rx="2" fill="#0d3644"/>
    <path d="M94 156C66 166 54 196 58 222l20 4c-1-22 6-38 22-48z" fill="${suit.fill}"/>
    <path d="M146 156c26-4 44 8 50 30l-18 9c-6-15-17-23-34-25z" fill="${suit.fill}"/>
    <circle cx="66" cy="228" r="12" fill="${brass.fill}"/>
    <g transform="rotate(24 196 190)">
      <rect x="192" y="118" width="7" height="86" rx="3" fill="#8a5f1c"/>
      <path d="M195.5 84l9 34h-18l9-34z" fill="#d9f4ec"/>
      <path d="M195.5 84l9 34h-9V84z" fill="#9fd4c5"/>
    </g>
    <circle cx="193" cy="196" r="12" fill="${brass.fill}"/>
    <rect x="76" y="128" width="88" height="34" rx="14" fill="${brass.fill}"/>
    <circle cx="120" cy="86" r="56" fill="${brass.fill}"/>
    <circle cx="120" cy="86" r="56" fill="none" stroke="#7a5316" stroke-width="3"/>
    <circle cx="120" cy="88" r="37" fill="${glass.fill}"/>
    <circle cx="120" cy="88" r="37" fill="none" stroke="#7a5316" stroke-width="5"/>
    <ellipse cx="120" cy="94" rx="21" ry="24" fill="#f2c49b"/>
    <path d="M99 86c2-13 11-20 21-20s19 7 21 20c-6-6-13-9-21-9s-15 3-21 9z" fill="#4a2f1d"/>
    <circle cx="112" cy="92" r="3" fill="#152a38"/><circle cx="128" cy="92" r="3" fill="#152a38"/>
    <path d="M112 106c5 4 11 4 16 0" stroke="#8a5a35" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M96 66c5-8 14-13 23-14" stroke="rgba(255,255,255,0.75)" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="70" cy="96" r="11" fill="${brass.fill}" stroke="#7a5316" stroke-width="2.5"/>
    <circle cx="170" cy="96" r="11" fill="${brass.fill}" stroke="#7a5316" stroke-width="2.5"/>
    <path d="M120 30v-14M104 34l-8-11M136 34l8-11" stroke="#e8b34b" stroke-width="5" stroke-linecap="round"/>
    <circle cx="120" cy="13" r="6" fill="#57e6c9"/>
    <circle cx="52" cy="70" r="5" fill="rgba(190,245,230,0.8)"/><circle cx="42" cy="46" r="3.6" fill="rgba(190,245,230,0.65)"/>
    <circle cx="190" cy="56" r="4.4" fill="rgba(190,245,230,0.7)"/><circle cx="202" cy="34" r="3" fill="rgba(190,245,230,0.55)"/>`,
  'The brass diver');
}

/* ---------------- creatures ---------------- */
function eyes(x1, x2, y, r = 4.6, color = '#101c26') {
  return `<circle cx="${x1}" cy="${y}" r="${r}" fill="${color}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${color}"/>
    <circle cx="${x1 + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.34}" fill="#fff"/>
    <circle cx="${x2 + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.34}" fill="#fff"/>`;
}
function teeth(x, y, w, n, h = 11, color = '#fdf6e0') {
  let out = '';
  for (let i = 0; i < n; i += 1) {
    const tx = x + (w / n) * i;
    out += `<path d="M${tx} ${y}h${w / n}l${-w / n / 2} ${h}z" fill="${color}"/>`;
  }
  return out;
}

const CREATURES = {
  crab() {
    const shell = grad([[0, '#ff9d7a'], [0.6, '#e05a38'], [1, '#a83a20']]);
    return { defs: shell.def, body: `
      <path d="M38 168l-30 26M52 182l-22 30M186 168l30 26M172 182l22 30" stroke="#a83a20" stroke-width="11" stroke-linecap="round"/>
      <circle cx="34" cy="104" r="27" fill="${shell.fill}"/><circle cx="190" cy="104" r="27" fill="${shell.fill}"/>
      <path d="M34 84l14 16-18 8zM190 84l-14 16 18 8z" fill="#7c2a15"/>
      <ellipse cx="112" cy="150" rx="76" ry="56" fill="${shell.fill}"/>
      <path d="M52 132c18-12 40-18 60-18s42 6 60 18M60 162c16 10 34 15 52 15s36-5 52-15" stroke="rgba(124,42,21,0.55)" stroke-width="5" fill="none"/>
      <path d="M92 100V76M132 100V76" stroke="#a83a20" stroke-width="7" stroke-linecap="round"/>
      ${eyes(92, 132, 70, 8)}
      <path d="M92 168c12 8 28 8 40 0" stroke="#7c2a15" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="66" cy="146" r="7" fill="rgba(255,205,180,0.8)"/><circle cx="158" cy="146" r="7" fill="rgba(255,205,180,0.8)"/>` };
  },
  jelly() {
    const dome = grad([[0, '#c9b8ff'], [0.55, '#8f6fe8'], [1, '#5d3fb0']]);
    let tentacles = '';
    for (let i = 0; i < 7; i += 1) {
      const x = 52 + i * 20;
      tentacles += `<path d="M${x} 128c${i % 2 ? 14 : -14} 26 ${i % 2 ? -12 : 12} 44 0 74" stroke="${i % 2 ? '#b48ce8' : '#8f6fe8'}" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.85"/>`;
    }
    return { defs: dome.def, body: `${tentacles}
      <path d="M34 130a78 78 0 0 1 156 0c-13 10-26-6-39 0s-26-6-39 0-26-6-39 0-26 10-39 0z" fill="${dome.fill}" opacity="0.96"/>
      <ellipse cx="112" cy="92" rx="34" ry="26" fill="rgba(255,255,255,0.28)"/>
      ${eyes(92, 132, 104, 6.4)}
      <path d="M100 122c7 6 17 6 24 0" stroke="#3d2780" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <circle cx="70" cy="76" r="6" fill="rgba(255,255,255,0.65)"/><circle cx="150" cy="66" r="4.6" fill="rgba(255,255,255,0.55)"/>
      <circle cx="112" cy="52" r="5" fill="#57e6c9"/>` };
  },
  eel() {
    const skin = grad([[0, '#7fe0b2'], [0.6, '#2f9e6e'], [1, '#17684a']], false);
    return { defs: skin.def, body: `
      <path d="M22 196c40-58 74-16 104-52 22-26 20-58 44-78" stroke="${skin.fill}" stroke-width="40" fill="none" stroke-linecap="round"/>
      <path d="M22 196c40-58 74-16 104-52 22-26 20-58 44-78" stroke="rgba(216,255,230,0.35)" stroke-width="13" fill="none" stroke-linecap="round"/>
      <ellipse cx="176" cy="62" rx="34" ry="27" fill="${skin.fill}" transform="rotate(-24 176 62)"/>
      <path d="M186 76c10 4 18 2 24-4l-4 16c-8 3-16 1-22-4z" fill="#0d4530"/>
      ${teeth(190, 74, 18, 3, 8)}
      ${eyes(168, 188, 52, 5.6)}
      <path d="M150 40l-16-18M162 34l-8-22" stroke="#17684a" stroke-width="6" stroke-linecap="round"/>
      <circle cx="132" cy="18" r="5" fill="#f6cd72"/><circle cx="152" cy="10" r="5" fill="#f6cd72"/>
      <circle cx="66" cy="158" r="5" fill="rgba(216,255,230,0.8)"/><circle cx="104" cy="128" r="4" fill="rgba(216,255,230,0.7)"/>` };
  },
  angler() {
    const skin = grad([[0, '#5d7fa8'], [0.6, '#33506e'], [1, '#1a2f47']]);
    return { defs: skin.def, body: `
      <path d="M196 128l30-34v68l-30-34z" fill="#33506e"/>
      <ellipse cx="112" cy="132" rx="88" ry="66" fill="${skin.fill}"/>
      <path d="M58 108c14 30 14 52 0 74M84 96c12 34 12 62 0 92" stroke="rgba(10,24,40,0.5)" stroke-width="5" fill="none"/>
      <path d="M96 74c-4-30 14-50 40-56" stroke="#1a2f47" stroke-width="7" fill="none" stroke-linecap="round"/>
      <circle cx="140" cy="18" r="13" fill="#ffe9a8"/><circle cx="140" cy="18" r="22" fill="rgba(255,233,168,0.28)"/>
      <path d="M34 140c22 16 52 20 78 12-8 20-30 30-52 26-18-3-28-18-26-38z" fill="#0d1c2c"/>
      ${teeth(44, 146, 58, 6, 15)}
      ${eyes(74, 108, 104, 7, '#ffe9a8')}
      <path d="M118 178l16 26 14-24M70 190l10 22 14-20" stroke="#33506e" stroke-width="10" stroke-linecap="round"/>` };
  },
  squid() {
    const skin = grad([[0, '#ffb3c9'], [0.6, '#e86a92'], [1, '#b03a63']]);
    let arms = '';
    for (let i = 0; i < 6; i += 1) {
      const x = 58 + i * 22;
      arms += `<path d="M${x} 150c${i % 2 ? 18 : -18} 24 ${i % 2 ? -14 : 14} 42 2 62" stroke="#e86a92" stroke-width="11" fill="none" stroke-linecap="round"/>`;
    }
    return { defs: skin.def, body: `${arms}
      <path d="M112 14c34 30 48 74 44 130H68c-4-56 10-100 44-130z" fill="${skin.fill}"/>
      <path d="M76 58L42 34c2 24 10 40 24 50zM148 58l34-24c-2 24-10 40-24 50z" fill="#b03a63"/>
      <ellipse cx="112" cy="86" rx="26" ry="40" fill="rgba(255,255,255,0.22)"/>
      ${eyes(88, 136, 122, 9)}
      <path d="M98 142c8 7 20 7 28 0" stroke="#7c2447" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="84" cy="66" r="6" fill="rgba(255,255,255,0.6)"/><circle cx="140" cy="84" r="4.6" fill="rgba(255,255,255,0.5)"/>` };
  },
  shark() {
    const skin = grad([[0, '#a8c4d4'], [0.55, '#5d84a0'], [1, '#33566e']]);
    return { defs: skin.def, body: `
      <path d="M188 118l38-44c2 30 2 58 0 88l-38-44z" fill="#33566e"/>
      <path d="M104 66l18-42 20 40z" fill="#33566e"/>
      <path d="M14 128c34-40 96-58 152-44 26 7 40 24 40 44s-14 37-40 44C110 186 48 168 14 128z" fill="${skin.fill}"/>
      <path d="M20 142c40 30 104 40 156 24-12 22-44 34-80 30-34-4-62-24-76-54z" fill="#eef6f2"/>
      <path d="M30 138c18 10 40 14 62 12-6 12-20 18-34 16-14-2-24-12-28-28z" fill="#5d1f2a"/>
      ${teeth(38, 142, 46, 6, 13)}
      ${eyes(58, 58, 108, 6)}
      <path d="M84 96c-4 16-4 32 0 48M98 94c-4 18-4 36 0 54" stroke="rgba(20,44,62,0.55)" stroke-width="4.5" fill="none"/>
      <path d="M118 168l-14 34 40-16z" fill="#33566e"/>` };
  },
  urchin() {
    let spikes = '';
    for (let i = 0; i < 18; i += 1) {
      const a = (i / 18) * Math.PI * 2;
      const x1 = 112 + Math.cos(a) * 52; const y1 = 132 + Math.sin(a) * 52;
      const x2 = 112 + Math.cos(a) * 96; const y2 = 132 + Math.sin(a) * 96;
      spikes += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="#3d2780" stroke-width="8" stroke-linecap="round"/>`;
    }
    const body = grad([[0, '#6a4fc0'], [0.65, '#3d2780'], [1, '#241458']]);
    return { defs: body.def, body: `${spikes}
      <circle cx="112" cy="132" r="62" fill="${body.fill}"/>
      <circle cx="84" cy="104" r="7" fill="rgba(255,255,255,0.35)"/><circle cx="140" cy="92" r="5" fill="rgba(255,255,255,0.28)"/>
      ${eyes(92, 132, 126, 7, '#ffe9a8')}
      <path d="M92 152c12-7 28-7 40 0" stroke="#170c3d" stroke-width="6" fill="none" stroke-linecap="round"/>
      ${teeth(96, 148, 32, 4, 9)}` };
  },
  clam() {
    const shell = grad([[0, '#c9a8e8'], [0.6, '#8f6fc0'], [1, '#5d3f8f']]);
    return { defs: shell.def, body: `
      <path d="M30 168a84 62 0 0 0 164 0z" fill="${shell.fill}"/>
      <path d="M30 168a84 84 0 0 1 164 0c-16 8-28-8-41 0s-27-8-41 0-27-8-41 0-25 8-41 0z" fill="${shell.fill}"/>
      <path d="M112 84v76M70 96l16 64M154 96l-16 64M42 126l30 40M182 126l-30 40" stroke="rgba(61,39,128,0.5)" stroke-width="5"/>
      <circle cx="112" cy="158" r="24" fill="#fdf6ff"/><circle cx="112" cy="158" r="24" fill="none" stroke="#d8c8f5" stroke-width="3"/>
      <circle cx="103" cy="148" r="7" fill="#fff"/>
      ${eyes(84, 140, 128, 6)}
      <path d="M44 196c40 12 96 12 136 0" stroke="#5d3f8f" stroke-width="9" fill="none" stroke-linecap="round"/>` };
  },
  seahorse() {
    const skin = grad([[0, '#ffe08a'], [0.6, '#e8a83b'], [1, '#b06f1c']]);
    return { defs: skin.def, body: `
      <path d="M128 208c-34 4-52-16-44-38 6-17 26-22 38-12" stroke="${skin.fill}" stroke-width="24" fill="none" stroke-linecap="round"/>
      <path d="M96 158c-6-44 4-84 34-112l26 22c-22 24-30 54-26 90z" fill="${skin.fill}"/>
      <path d="M130 46l34-14 4 20-30 12z" fill="${skin.fill}"/>
      <path d="M164 40l26 6-24 10z" fill="#b06f1c"/>
      <path d="M118 30l-8-20M132 34l-2-22M146 40l6-20" stroke="#b06f1c" stroke-width="7" stroke-linecap="round"/>
      ${eyes(142, 142, 54, 6.4)}
      <path d="M104 84c14 6 28 6 42 0M100 112c14 6 30 6 44 0M100 140c13 6 27 6 40 0" stroke="rgba(140,84,18,0.6)" stroke-width="5" fill="none"/>
      <path d="M92 96L58 76c0 26 8 44 24 54z" fill="#ff9d7a" opacity="0.9"/>
      <g transform="rotate(-18 176 130)"><rect x="172" y="66" width="7" height="104" rx="3" fill="#8a5f1c"/>
      <path d="M175.5 36l9 30h-18l9-30z" fill="#d9f4ec"/></g>
      <circle cx="174" cy="138" r="11" fill="${skin.fill}"/>` };
  },
  golem() {
    const rock = grad([[0, '#7d94a6'], [0.6, '#4a6478'], [1, '#2c4254']]);
    return { defs: rock.def, body: `
      <path d="M52 210l6-58h34l4 58zM128 210l4-58h34l6 58z" fill="${rock.fill}"/>
      <path d="M44 76h136l10 84H34L44 76z" fill="${rock.fill}"/>
      <path d="M44 76L14 150l26 12 22-52zM180 76l30 74-26 12-22-52z" fill="${rock.fill}"/>
      <circle cx="24" cy="168" r="17" fill="${rock.fill}"/><circle cx="200" cy="168" r="17" fill="${rock.fill}"/>
      <rect x="70" y="30" width="84" height="56" rx="12" fill="${rock.fill}"/>
      ${eyes(94, 130, 56, 6.4, '#57e6c9')}
      <path d="M88 76h48" stroke="#152a38" stroke-width="6" stroke-linecap="round"/>
      <circle cx="66" cy="104" r="13" fill="#f4ead2"/><circle cx="66" cy="104" r="6" fill="#8a7a52"/>
      <circle cx="158" cy="122" r="16" fill="#f4ead2"/><circle cx="158" cy="122" r="7.5" fill="#8a7a52"/>
      <circle cx="112" cy="140" r="11" fill="#ff9d7a"/><circle cx="112" cy="140" r="5" fill="#c23b22"/>
      <path d="M52 44c6-14 20-20 32-16M140 28c12-4 26 2 32 16" stroke="#2f9e6e" stroke-width="7" fill="none" stroke-linecap="round"/>` };
  },
  ray() {
    const skin = grad([[0, '#8fb8d8'], [0.6, '#4a7ba6'], [1, '#2c4f73']]);
    return { defs: skin.def, body: `
      <path d="M112 196c-4 22 6 34 22 40" stroke="#2c4f73" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M112 44C70 44 30 76 8 122c34 22 70 30 104 30s70-8 104-30C194 76 154 44 112 44z" fill="${skin.fill}"/>
      <path d="M112 44c-20 34-20 74 0 108 20-34 20-74 0-108z" fill="rgba(255,255,255,0.16)"/>
      ${eyes(88, 136, 96, 6.6)}
      <path d="M88 126c14 10 34 10 48 0" stroke="#1a3350" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="56" cy="104" r="6" fill="rgba(255,255,255,0.55)"/><circle cx="168" cy="104" r="6" fill="rgba(255,255,255,0.55)"/>
      <circle cx="80" cy="66" r="4.6" fill="rgba(255,255,255,0.5)"/><circle cx="144" cy="66" r="4.6" fill="rgba(255,255,255,0.5)"/>` };
  },
  octopus() {
    const skin = grad([[0, '#ff9d8a'], [0.55, '#d85a4a'], [1, '#96302a']]);
    let arms = '';
    for (let i = 0; i < 8; i += 1) {
      const x = 34 + i * 22;
      arms += `<path d="M${x} 152c${i % 2 ? 20 : -20} 22 ${i % 2 ? -16 : 16} 40 0 60" stroke="#d85a4a" stroke-width="13" fill="none" stroke-linecap="round"/>`;
    }
    return { defs: skin.def, body: `${arms}
      <path d="M112 16c46 0 76 34 76 82 0 34-16 58-38 66H74C52 156 36 132 36 98c0-48 30-82 76-82z" fill="${skin.fill}"/>
      <ellipse cx="112" cy="74" rx="38" ry="42" fill="rgba(255,255,255,0.2)"/>
      ${eyes(84, 140, 112, 10)}
      <path d="M88 140c14 10 34 10 48 0" stroke="#5d1a16" stroke-width="6" fill="none" stroke-linecap="round"/>
      ${teeth(94, 143, 36, 4, 10)}
      <path d="M70 40l-12-22M154 40l12-22" stroke="#96302a" stroke-width="8" stroke-linecap="round"/>
      <circle cx="56" cy="14" r="7" fill="#f6cd72"/><circle cx="168" cy="14" r="7" fill="#f6cd72"/>
      <circle cx="74" cy="70" r="6" fill="rgba(255,255,255,0.55)"/><circle cx="150" cy="60" r="5" fill="rgba(255,255,255,0.45)"/>` };
  },
  whale() {
    const skin = grad([[0, '#6a9cc4'], [0.55, '#38648f'], [1, '#1e4066']]);
    return { defs: skin.def, body: `
      <path d="M186 104l40-40c0 34 0 62-6 92l-34-52z" fill="#1e4066"/>
      <path d="M8 122c30-46 92-68 150-56 30 6 48 26 48 50s-18 44-48 50C100 178 38 162 8 122z" fill="${skin.fill}"/>
      <path d="M16 140c42 30 108 38 164 20-14 22-48 34-88 30-36-4-64-22-76-50z" fill="#dbeef5"/>
      <path d="M40 168c30 8 66 8 98 0M48 182c26 6 56 6 84 0" stroke="rgba(56,100,143,0.55)" stroke-width="4" fill="none"/>
      ${eyes(56, 56, 106, 6.4)}
      <path d="M22 130c16 8 34 12 54 12" stroke="#122c47" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M96 62c-2-22 8-40 26-50M112 64c4-20 16-34 34-40" stroke="#bfe8f5" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.85"/>
      <circle cx="128" cy="10" r="6" fill="#bfe8f5"/><circle cx="152" cy="20" r="4.6" fill="#bfe8f5"/>
      <path d="M112 168l-16 36 44-18z" fill="#1e4066"/>
      <circle cx="150" cy="92" r="12" fill="#f4ead2"/><circle cx="150" cy="92" r="5.5" fill="#8a7a52"/>` };
  },
  leviathan() {
    const skin = grad([[0, '#3f8f7a'], [0.55, '#1e5f52'], [1, '#0d3830']]);
    let fins = '';
    for (let i = 0; i < 5; i += 1) fins += `<path d="M${52 + i * 30} 92l14-34 16 32z" fill="#57e6c9" opacity="${0.55 + i * 0.09}"/>`;
    return { defs: skin.def, body: `
      <path d="M16 208c36-64 84-30 116-70 24-30 22-70 52-96" stroke="${skin.fill}" stroke-width="52" fill="none" stroke-linecap="round"/>
      ${fins}
      <ellipse cx="188" cy="44" rx="38" ry="30" fill="${skin.fill}" transform="rotate(-26 188 44)"/>
      <path d="M196 62c12 6 24 4 30-4l-4 20c-10 4-20 2-28-6z" fill="#06231e"/>
      ${teeth(202, 60, 22, 3, 11)}
      ${eyes(176, 198, 34, 6.4, '#ffe9a8')}
      <path d="M158 22l-18-14M172 16l-10-16" stroke="#0d3830" stroke-width="7" stroke-linecap="round"/>
      <circle cx="136" cy="4" r="6" fill="#57e6c9"/><circle cx="160" cy="0" r="5" fill="#57e6c9"/>
      <circle cx="70" cy="168" r="6" fill="#57e6c9"/><circle cx="104" cy="132" r="5" fill="#57e6c9"/><circle cx="134" cy="96" r="4.4" fill="#57e6c9"/>` };
  },
  turtle() {
    const shell = grad([[0, '#7ac47f'], [0.6, '#3f8f52'], [1, '#256b3a']]);
    return { defs: shell.def, body: `
      <path d="M44 178l-26 22M180 178l26 22" stroke="#256b3a" stroke-width="15" stroke-linecap="round"/>
      <ellipse cx="112" cy="142" rx="82" ry="62" fill="${shell.fill}"/>
      <path d="M112 84v116M52 112c40 16 80 16 120 0M52 172c40-16 80-16 120 0" stroke="rgba(18,64,32,0.55)" stroke-width="5" fill="none"/>
      <circle cx="112" cy="142" r="24" fill="rgba(255,255,255,0.16)"/>
      <circle cx="112" cy="62" r="27" fill="#5da86e"/>
      ${eyes(100, 124, 58, 5.6)}
      <path d="M100 76c7 5 17 5 24 0" stroke="#17452a" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <path d="M88 40c8-8 20-10 30-4" stroke="#256b3a" stroke-width="7" fill="none" stroke-linecap="round"/>` };
  },
  moray() {
    const skin = grad([[0, '#c4a86a'], [0.6, '#8f7434'], [1, '#5d4a1c']], false);
    return { defs: skin.def, body: `
      <path d="M18 204c44-44 78-8 108-44 24-28 18-66 46-88" stroke="${skin.fill}" stroke-width="38" fill="none" stroke-linecap="round"/>
      <ellipse cx="178" cy="70" rx="36" ry="28" fill="${skin.fill}" transform="rotate(-28 178 70)"/>
      <path d="M188 88c12 4 22 0 28-8l-2 18c-10 4-20 2-28-4z" fill="#2e2408"/>
      ${teeth(192, 86, 20, 3, 10)}
      ${eyes(166, 188, 58, 5.6, '#ffe9a8')}
      <circle cx="60" cy="168" r="6" fill="rgba(46,36,8,0.55)"/><circle cx="102" cy="130" r="5" fill="rgba(46,36,8,0.5)"/>
      <circle cx="84" cy="146" r="4" fill="rgba(46,36,8,0.45)"/><circle cx="128" cy="102" r="4.4" fill="rgba(46,36,8,0.5)"/>` };
  },
};

export function creatureArt(kind, label = '') {
  const maker = CREATURES[kind] || CREATURES.crab;
  const { defs, body } = maker();
  return svg('0 0 224 240', defs, `<ellipse cx="112" cy="228" rx="76" ry="10" fill="rgba(0,0,0,0.4)"/>${body}`, label);
}

/* ---------------- card art scenes (160x92) ---------------- */
function scene(body, label) {
  const sea = grad([[0, '#14506e'], [0.6, '#0a3049'], [1, '#04182a']]);
  const rays = '<path d="M18 0h16L14 92H0zM66 0h13L64 92H50zM118 0h15l-18 92h-13z" fill="rgba(160,240,220,0.13)"/>';
  const floor = '<path d="M0 84c26-8 52 4 80-2s54-4 80 2v8H0z" fill="rgba(2,12,20,0.75)"/>';
  return svg('0 0 160 92', sea.def, `<rect width="160" height="92" fill="${sea.fill}"/>${rays}${body}${floor}`, label);
}

const CARD_SCENES = {
  harpoon: () => scene('<g transform="rotate(38 80 46)"><rect x="76" y="8" width="7" height="66" rx="3" fill="#8a5f1c"/><path d="M79.5 0l10 24h-20l10-24z" fill="#d9f4ec"/></g><path d="M30 78c16-12 34-14 52-6" stroke="#57e6c9" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="124" cy="66" r="5" fill="rgba(190,245,230,0.8)"/><circle cx="136" cy="50" r="3.6" fill="rgba(190,245,230,0.6)"/>', 'Harpoon'),
  shield: () => scene('<path d="M80 12l34 12v22c0 20-14 32-34 38C60 78 46 66 46 46V24l34-12z" fill="#2f7fb8" stroke="#9fd4f5" stroke-width="3"/><path d="M80 24v48M62 32c4 12 4 26 0 38M98 32c-4 12-4 26 0 38" stroke="#d3edff" stroke-width="3" fill="none"/>', 'Bulkhead'),
  venom: () => scene('<path d="M80 8c12 17 24 31 24 45a24 24 0 1 1-48 0c0-14 12-28 24-45z" fill="#9be15d" stroke="#4d7c1e" stroke-width="3"/><circle cx="70" cy="58" r="6" fill="#e9ffd2"/><circle cx="112" cy="72" r="4" fill="#9be15d"/><circle cx="48" cy="78" r="3" fill="#9be15d"/>', 'Venom'),
  wave: () => scene('<path d="M6 62c18-26 40-30 58-16 14 11 30 10 44-2 14-12 32-12 46 2v34H6z" fill="#2f9e8f" opacity="0.92"/><path d="M6 62c18-26 40-30 58-16 14 11 30 10 44-2 14-12 32-12 46 2" fill="none" stroke="#c9fff2" stroke-width="5" stroke-linecap="round"/><circle cx="44" cy="34" r="5" fill="rgba(190,245,230,0.85)"/><circle cx="112" cy="26" r="4" fill="rgba(190,245,230,0.7)"/>', 'Wave'),
  anchor: () => scene('<circle cx="80" cy="18" r="9" fill="none" stroke="#e8b34b" stroke-width="5"/><path d="M80 27v52M44 52H34a46 46 0 0 0 92 0H116M44 52l-6-12M44 52l13-2M116 52l6-12M116 52l-13-2M60 40h40" stroke="#e8b34b" stroke-width="6" fill="none" stroke-linecap="round"/>', 'Anchor'),
  lantern: () => scene('<circle cx="80" cy="48" r="34" fill="rgba(255,233,168,0.3)"/><rect x="62" y="26" width="36" height="46" rx="8" fill="#e8b34b"/><rect x="69" y="34" width="22" height="30" rx="5" fill="#ffe9a8"/><path d="M70 26c2-9 18-9 20 0M64 78h32" stroke="#9a6f24" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="80" cy="49" r="7" fill="#fff6d8"/>', 'Lantern'),
  coral: () => scene('<path d="M80 86V44M80 62L52 34M80 56l28-26M80 44L66 20M80 44l14-24M52 34l-8-16M108 30l8-16" stroke="#ff7a59" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="44" cy="16" r="6" fill="#ffb59d"/><circle cx="116" cy="12" r="6" fill="#ffb59d"/><circle cx="80" cy="16" r="5" fill="#ffb59d"/>', 'Coral'),
  pearl: () => scene('<path d="M24 66a58 40 0 0 0 112 0z" fill="#8f6fc0"/><path d="M24 66a58 52 0 0 1 112 0c-12 6-20-6-28 0s-19-6-28 0-19-6-28 0-18 6-28 0z" fill="#a884d8"/><circle cx="80" cy="60" r="17" fill="#fdf6ff"/><circle cx="73" cy="52" r="5" fill="#fff"/>', 'Pearl'),
  tentacle: () => scene('<path d="M40 90c0-30 22-36 22-58 0-14-12-20-22-14M84 90c2-26 24-30 24-50 0-13-11-19-20-13M124 90c0-22 14-28 14-44" stroke="#e86a92" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="46" cy="56" r="4" fill="#ffd9e6"/><circle cx="92" cy="62" r="4" fill="#ffd9e6"/><circle cx="128" cy="66" r="3.4" fill="#ffd9e6"/>', 'Tentacles'),
  current: () => scene('<path d="M10 30c30-14 60 10 90-4 16-7 34-6 50 2M10 54c30-14 60 10 90-4 16-7 34-6 50 2M10 76c26-12 52 8 80-3" stroke="#57e6c9" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M132 20l14 8-14 8M132 44l14 8-14 8" fill="none" stroke="#c9fff2" stroke-width="5" stroke-linecap="round"/>', 'Current'),
  helm: () => scene('<circle cx="80" cy="48" r="34" fill="#e8b34b"/><circle cx="80" cy="48" r="23" fill="#17505f"/><ellipse cx="80" cy="52" rx="13" ry="15" fill="#f2c49b"/><path d="M67 46c2-8 7-12 13-12s11 4 13 12c-4-4-8-5-13-5s-9 1-13 5z" fill="#4a2f1d"/><circle cx="75" cy="51" r="2" fill="#152a38"/><circle cx="85" cy="51" r="2" fill="#152a38"/><path d="M58 30c4-6 10-9 16-10" stroke="rgba(255,255,255,0.8)" stroke-width="5" fill="none" stroke-linecap="round"/>', 'Brass helm'),
  hook: () => scene('<path d="M96 6v44a24 24 0 1 1-34-22" fill="none" stroke="#d9f4ec" stroke-width="8" stroke-linecap="round"/><path d="M62 28l-4-16 16 8z" fill="#d9f4ec"/><path d="M96 6c14 4 24 14 28 28" stroke="#8a5f1c" stroke-width="5" fill="none"/>', 'Hook'),
  net: () => scene('<path d="M26 14h108M26 14l14 62M52 14l8 62M80 14v62M108 14l-8 62M134 14l-14 62M26 36h108M32 58h96" stroke="#c9b88a" stroke-width="3.4"/><circle cx="26" cy="14" r="5" fill="#e8b34b"/><circle cx="134" cy="14" r="5" fill="#e8b34b"/>', 'Net'),
  storm: () => scene('<path d="M86 4L52 50h22L62 88l40-52H79L86 4z" fill="#ffe9a8" stroke="#c46a00" stroke-width="3" stroke-linejoin="round"/><circle cx="38" cy="72" r="4" fill="rgba(190,245,230,0.8)"/><circle cx="124" cy="30" r="4" fill="rgba(190,245,230,0.7)"/>', 'Storm'),
  kelp: () => scene('<path d="M44 90c-10-24 10-34 0-58M80 90c-12-28 12-40 0-70M116 90c-10-24 10-34 0-58" stroke="#2f9e6e" stroke-width="10" fill="none" stroke-linecap="round"/><ellipse cx="58" cy="40" rx="12" ry="6" fill="#57c98a" transform="rotate(-30 58 40)"/><ellipse cx="102" cy="34" rx="12" ry="6" fill="#57c98a" transform="rotate(30 102 34)"/>', 'Kelp'),
  pressure: () => scene('<circle cx="80" cy="48" r="36" fill="none" stroke="#57b8e6" stroke-width="6"/><circle cx="80" cy="48" r="24" fill="rgba(87,184,230,0.25)"/><path d="M80 16v10M80 70v10M48 48h10M102 48h10" stroke="#c9fff2" stroke-width="6" stroke-linecap="round"/><circle cx="80" cy="48" r="7" fill="#c9fff2"/>', 'Pressure'),
  song: () => scene('<path d="M62 74V26l44-10v46" fill="none" stroke="#57e6c9" stroke-width="6" stroke-linejoin="round"/><ellipse cx="50" cy="76" rx="13" ry="9" fill="#57e6c9" transform="rotate(-16 50 76)"/><ellipse cx="94" cy="64" rx="13" ry="9" fill="#57e6c9" transform="rotate(-16 94 64)"/><path d="M62 26l44-10v14L62 40z" fill="#2f9e8f"/>', 'Song'),
  wreck: () => scene('<path d="M22 66l14-8h88l14 8-12 18H36L22 66z" fill="#6a4a2a"/><path d="M80 58V14M80 14l30 26H80M80 22L54 44h26" stroke="#c9b88a" stroke-width="4" fill="none"/><path d="M80 14l30 26H80z" fill="rgba(244,234,210,0.85)"/>', 'Wreck'),
  eye: () => scene('<path d="M12 46c20-24 44-34 68-34s48 10 68 34c-20 24-44 34-68 34S32 70 12 46z" fill="#eef6f2"/><circle cx="80" cy="46" r="21" fill="#17505f"/><circle cx="80" cy="46" r="10" fill="#57e6c9"/><circle cx="87" cy="38" r="4" fill="#fff"/>', 'Eye'),
  blood: () => scene('<path d="M80 6c13 18 26 33 26 48a26 26 0 1 1-52 0c0-15 13-30 26-48z" fill="#d84f35" stroke="#8f2a18" stroke-width="3"/><circle cx="69" cy="60" r="6" fill="#ffb59d"/>', 'Blood in the water'),
};

export function cardArt(key, label = '') {
  const maker = CARD_SCENES[key] || CARD_SCENES.wave;
  return maker(label);
}

/* ---------------- relic & event art ---------------- */
export function relicArt(key) {
  const scenes = {
    compass: '<circle cx="24" cy="24" r="17" fill="#14506e" stroke="#e8b34b" stroke-width="3"/><path d="M24 12l4 12-4 12-4-12 4-12z" fill="#ff7a59"/><circle cx="24" cy="24" r="3" fill="#f4ead2"/>',
    tank: '<rect x="16" y="10" width="16" height="30" rx="8" fill="#57b8e6" stroke="#d3edff" stroke-width="2.4"/><rect x="21" y="4" width="6" height="8" fill="#e8b34b"/><path d="M19 22h10M19 30h10" stroke="rgba(255,255,255,0.7)" stroke-width="2.6"/>',
    tooth: '<path d="M14 6c8-3 16 1 20 8-2 12-7 22-14 28-2-8-5-14-10-19C8 16 9 10 14 6z" fill="#fdf6e0" stroke="#c9b88a" stroke-width="2.4"/>',
    conch: '<path d="M10 34c-4-12 4-26 16-28 10-2 18 6 17 16-1 11-12 18-22 16l-9 6-2-10z" fill="#ffb3c9" stroke="#b03a63" stroke-width="2.4"/><path d="M18 30c6 2 13-2 15-9" stroke="#b03a63" stroke-width="2.6" fill="none"/>',
    boots: '<path d="M14 6v22h16v8H10V6h4zM32 6v22h8v8H28V6h4z" fill="#e8b34b" stroke="#9a6f24" stroke-width="2.2"/>',
    vial: '<path d="M20 5h8M22 5v10l-7 16a6 6 0 0 0 6 8h6a6 6 0 0 0 6-8l-7-16V5" fill="rgba(155,225,93,0.35)" stroke="#9be15d" stroke-width="2.6"/><path d="M17 28h14" stroke="#9be15d" stroke-width="3"/>',
    chart: '<rect x="8" y="10" width="32" height="28" rx="3" fill="#f4ead2" stroke="#9a6f24" stroke-width="2.4"/><path d="M13 30c6-8 12 4 18-4 3-4 6-4 8-2" stroke="#1c6ea4" stroke-width="2.6" fill="none"/><path d="M32 14l5 5M37 14l-5 5" stroke="#d84f35" stroke-width="2.8" stroke-linecap="round"/>',
    bell: '<path d="M24 6a14 14 0 0 1 14 14c0 8 3 11 5 13H5c2-2 5-5 5-13A14 14 0 0 1 24 6z" fill="#f6cd72" stroke="#9a6f24" stroke-width="2.4"/><circle cx="24" cy="39" r="4" fill="#9a6f24"/>',
    heart: '<path d="M24 41C14 33 9 27 9 20.6 9 15.8 12.6 12.5 17 12.5c2.8 0 5.5 1.5 7 3.9 1.5-2.4 4.2-3.9 7-3.9 4.4 0 8 3.3 8 8.1C39 27 34 33 24 41z" fill="#ff7a59" stroke="#ffd9cd" stroke-width="2.2"/>',
    hook: '<path d="M30 4v24a11 11 0 1 1-16-10" fill="none" stroke="#d9f4ec" stroke-width="4.4" stroke-linecap="round"/><path d="M14 18l-2-9 9 4z" fill="#d9f4ec"/>',
    pearl: '<circle cx="24" cy="25" r="15" fill="#fdf6ff" stroke="#d8c8f5" stroke-width="2.6"/><circle cx="18" cy="18" r="4.6" fill="#fff"/>',
    lantern: '<rect x="14" y="14" width="20" height="26" rx="5" fill="#e8b34b"/><rect x="18.5" y="19" width="11" height="16" rx="3" fill="#ffe9a8"/><path d="M19 14c1-6 9-6 10 0" stroke="#9a6f24" stroke-width="3" fill="none"/>',
    net: '<path d="M8 8h32M8 8l7 32M19 8l4 32M30 8l-3 32M40 8l-7 32M8 20h32M11 32h26" stroke="#c9b88a" stroke-width="2.2"/>',
    anchor: '<circle cx="24" cy="10" r="4.6" fill="none" stroke="#e8b34b" stroke-width="3.4"/><path d="M24 15v27M10 30H7a17 17 0 0 0 34 0h-3M10 30l-3-6M10 30l7-1M38 30l3-6M38 30l-7-1M16 22h16" stroke="#e8b34b" stroke-width="3.6" fill="none" stroke-linecap="round"/>',
    mask: '<path d="M8 16c10-6 22-6 32 0-2 14-8 24-16 28C16 40 10 30 8 16z" fill="#2c6e7e" stroke="#57e6c9" stroke-width="2.4"/><circle cx="17" cy="24" r="4.4" fill="#0d3644"/><circle cx="31" cy="24" r="4.4" fill="#0d3644"/>',
    key: '<circle cx="16" cy="24" r="9" fill="none" stroke="#f6cd72" stroke-width="4"/><path d="M23 24h18M35 24v8M41 24v6" stroke="#f6cd72" stroke-width="4.4" stroke-linecap="round"/>',
  };
  return `<svg viewBox="0 0 48 48" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${scenes[key] || scenes.pearl}</svg>`;
}

export function eventArt(kind) {
  const scenes = {
    shrine: () => scene('<path d="M44 84V40l36-22 36 22v44z" fill="#14506e" stroke="#57e6c9" stroke-width="3"/><circle cx="80" cy="54" r="15" fill="#ffe9a8"/><circle cx="80" cy="54" r="24" fill="rgba(255,233,168,0.25)"/><path d="M30 84h100" stroke="#e8b34b" stroke-width="5" stroke-linecap="round"/>', 'Shrine'),
    wreck: () => CARD_SCENES.wreck(),
    whale: () => scene('<path d="M14 52c22-24 62-32 100-22 18 5 30 16 30 28s-12 23-30 28C76 96 36 84 14 52z" fill="#38648f"/><circle cx="44" cy="48" r="4.6" fill="#101c26"/><path d="M70 30c0-12 7-22 18-27" stroke="#bfe8f5" stroke-width="5" fill="none" stroke-linecap="round"/>', 'Whale'),
    garden: () => scene('<path d="M34 90V48M34 62L18 42M80 90V36M80 54l-18-20M80 48l18-20M126 90V48M126 62l16-20" stroke="#ff7a59" stroke-width="8" stroke-linecap="round"/><circle cx="80" cy="28" r="8" fill="#ffb59d"/><circle cx="34" cy="40" r="6" fill="#ffb59d"/><circle cx="126" cy="40" r="6" fill="#ffb59d"/>', 'Coral garden'),
    mirror: () => scene('<ellipse cx="80" cy="46" rx="30" ry="38" fill="#bfe8f5" stroke="#e8b34b" stroke-width="5"/><ellipse cx="80" cy="50" rx="15" ry="18" fill="#f2c49b"/><path d="M65 42c2-10 8-15 15-15s13 5 15 15c-4-5-9-7-15-7s-11 2-15 7z" fill="#4a2f1d"/><path d="M58 24c4-6 10-10 16-11" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>', 'Mirror'),
    cache: () => scene('<rect x="34" y="38" width="92" height="46" rx="7" fill="#9a6f24" stroke="#f6cd72" stroke-width="3"/><path d="M34 38c0-16 20-26 46-26s46 10 46 26M34 56h92" fill="none" stroke="#f6cd72" stroke-width="3.4"/><rect x="72" y="50" width="16" height="18" rx="3" fill="#f6cd72"/>', 'Cache'),
  };
  return (scenes[kind] || scenes.shrine)();
}
