// DUX Games Studio — the whole brand kit from one drawing.  Run: node brand/build.mjs
// Writes SVG masters + PNGs into brand/, and the handful the site uses into public/assets/.
// Lettering is outlined (brand/glyphs.json = Gabarito 800, SIL OFL), so no font needs to be installed.
// sharp ships with Astro; nothing extra to install.
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import sharp from 'sharp';

const here = dirname(fileURLToPath(import.meta.url));
const assets = join(here, '../public/assets');
const font = JSON.parse(readFileSync(join(here, 'glyphs.json')));

const C = {
  mallard: '#0B5B47', mallardLit: '#17A37D', yellow: '#FFC928', bill: '#FF7A1F', billDeep: '#D9550B',
  plum: '#7A2E3A', down: '#FFF8E7', ink: '#10231D', pond: '#7CCBE6', pondDeep: '#4FB0D3', pondDark: '#2F8DB3',
};

/* ---------- letters: 200 units tall, corner radius 16 ---------- */
const D = 'M16 0H92A100 100 0 0 1 92 200H16A16 16 0 0 1 0 184V16A16 16 0 0 1 16 0Z';
const BILL = 'M150 56C190 58 206 84 240 82C262 81 274 90 272 104C270 120 250 126 226 126H150Z';
const BILL_LOW = 'M150 112H250C246 130 226 140 204 140H150Z';
const U = 'M16 0H50A16 16 0 0 1 66 16V112A21 21 0 0 0 108 112V16A16 16 0 0 1 124 0H158A16 16 0 0 1 174 16V113A87 87 0 0 1 0 113V16A16 16 0 0 1 16 0Z';
const rounded = (pts, r) => pts.map((p, i) => {
  const a = pts.at(i - 1), b = pts[(i + 1) % pts.length];
  const to = (q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * r / d, p[1] + (q[1] - p[1]) * r / d].map(n => n.toFixed(1)).join(' '); };
  return `${i ? 'L' : 'M'}${to(a)}Q${p.join(' ')} ${to(b)}`;
}).join('') + 'Z';
const X = rounded([[0, 0], [76, 0], [102, 48], [128, 0], [204, 0], [147, 100], [204, 200], [128, 200], [102, 152], [76, 200], [0, 200], [57, 100]], 13);
const AT = { U: 208, X: 396, W: 600 }; // x of each letter in the wordmark, and its full width

const text = (str, x, y, size, fill, track = 0) => {
  let pen = 0, out = '';
  for (const ch of str) { const [w, d] = font.glyphs[ch]; if (d) out += `<path transform="translate(${pen} 0)" d="${d}"/>`; pen += w + track; }
  const s = size / 1000;
  return { w: (pen - track) * s, svg: `<g fill="${fill}" transform="translate(${x} ${y}) scale(${s})">${out}</g>` };
};
/** Text scaled so it is exactly `w` wide. */
const fit = (str, x, y, w, fill, track) => text(str, x, y, 1000 * w / text(str, 0, 0, 1000, fill, track).w, fill, track);

/* ---------- the duck ---------- */
let uid = 0;
const duck = ({ head = C.mallard, ring = C.down, body = C.plum, small = false } = {}) => {
  const id = `d${uid++}`, [a, b] = small ? [136, 160] : [142, 158];
  return `<path d="${BILL_LOW}" fill="${C.billDeep}"/><path d="${BILL}" fill="${C.bill}"/>` +
    `<clipPath id="${id}"><path d="${D}"/></clipPath><g clip-path="url(#${id})"><path d="M0 0H200V${a}H0Z" fill="${head}"/>` +
    `<path d="M0 ${a}H200V${b}H0Z" fill="${ring}"/><path d="M0 ${b}H200V200H0Z" fill="${body}"/></g>` +
    (small ? `<circle cx="112" cy="66" r="21" fill="${ring}"/>` : `<circle cx="112" cy="66" r="18" fill="${C.down}"/><circle cx="117" cy="66" r="8.5" fill="${C.ink}"/>`);
};
// One flat colour: ring, eye and the edge of the bill are holes, so it prints, engraves and stencils.
const mono = (fill, word) => {
  const id = `m${uid++}`;
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="640" height="220"><path d="M-10 -10H630V210H-10Z" fill="#fff"/>` +
    (word ? `<path d="${BILL}" fill="none" stroke="#000" stroke-width="22"/>` : '') +
    `</mask>` +
    `<mask id="${id}d" maskUnits="userSpaceOnUse" x="-10" y="-10" width="300" height="220"><path d="${D}" fill="#fff"/><path d="M-10 142H210V158H-10Z"/><circle cx="112" cy="66" r="18"/></mask>` +
    `<g fill="${fill}"><path d="M0 0H200V200H0Z" mask="url(#${id}d)"/><path d="${BILL}"/>` +
    (word ? `<g mask="url(#${id})"><path transform="translate(${AT.U} 0)" d="${U}"/></g><path transform="translate(${AT.X} 0)" d="${X}"/>` : '') + '</g>';
};
const word = (o = {}) => `<g fill="${o.letters ?? C.mallard}"><path transform="translate(${AT.U} 0)" d="${U}"/><path transform="translate(${AT.X} 0)" d="${X}"/></g>${duck(o)}`;

const at = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
const doc = (w, h, inner, x = 0, y = 0) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}">${inner}</svg>`;

/* ---------- the ducklings: one per game, same D ---------- */
const clipD = (inner) => { const id = `d${uid++}`; return `<clipPath id="${id}"><path d="${D}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const beak = `<path d="${BILL_LOW}" fill="${C.billDeep}"/><path d="${BILL}" fill="${C.bill}"/>`;
const ducklings = {
  // the pilot: visor and engine flame
  afterburn: () => `<path d="M8 72C-26 76 -50 88 -70 104C-50 118 -26 130 8 134Z" fill="#1EC8E6"/><path d="M8 86C-12 89 -26 96 -40 104C-26 111 -12 118 8 121Z" fill="#E9FCFF"/>` +
    beak + clipD(`<path d="M0 0H200V200H0Z" fill="#1C2A4D"/><path d="M0 142H200V158H0Z" fill="#FF3546"/><path d="M0 158H200V200H0Z" fill="#101A33"/>`) +
    `<path d="M74 40H176C190 62 192 78 190 96H92C74 96 66 84 66 68C66 56 68 46 74 40Z" fill="#1EE0F0"/><path d="M84 52H128L112 84H88C80 84 78 76 78 68C78 60 80 56 84 52Z" fill="#fff" opacity=".6"/>`,
  // a beige CRT with a phosphor eye
  wincode: () => beak + clipD(`<path d="M0 0H200V200H0Z" fill="#EFE3CB"/><path d="M0 146H200V200H0Z" fill="#CDBD9C"/>`) +
    `<rect x="26" y="24" width="132" height="102" rx="16" fill="#0E2B25"/><path d="M98 50h24v34h-24z" fill="#4DF06B"/><path d="M52 96h26v10h-26z" fill="#4DF06B" opacity=".55"/>` +
    `<path d="M24 164h64v9h-64z" fill="#8E8062"/><circle cx="116" cy="168" r="6" fill="#2FCB52"/>`,
  // the digger: hat and red neckerchief (the head starts under the brim, so no corner shows behind the crown)
  diggy: () => beak + clipD(`<path d="M0 38H200V200H0Z" fill="#C97B38"/><path d="M0 142H200V160H0Z" fill="#E0402F"/><path d="M0 160H200V200H0Z" fill="#8A4B1F"/>`) +
    `<circle cx="118" cy="78" r="18" fill="${C.down}"/><circle cx="123" cy="78" r="8.5" fill="${C.ink}"/>` +
    `<path d="M22 30C22 -26 44 -52 74 -44C88 -40 98 -40 112 -46C140 -54 164 -22 168 30Z" fill="#6A3B1A"/><path d="M20 8H166L170 32H18Z" fill="#3A1E0C"/>` +
    `<path d="M-34 34C-8 22 40 26 92 26C150 26 196 20 222 32C214 52 160 52 96 52C36 52 -20 54 -34 34Z" fill="#7C4822"/>`,
};

/* ---------- files ---------- */
const jobs = [];
const save = (name, svg, pngs = [], dir = here) => {
  const file = join(dir, name);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(`${file}.svg`, svg + '\n');
  for (const [suffix, width] of pngs) jobs.push(png(svg, join(dir, `${name}${suffix}.png`), width));
};
const png = async (svg, file, width) => {
  mkdirSync(dirname(file), { recursive: true });
  const w = +svg.match(/ width="([\d.]+)"/)[1];
  await sharp(Buffer.from(svg), { density: Math.min(2400, 72 * width / w) }).resize({ width }).png({ compressionLevel: 9 }).toFile(file);
};

for (const d of ['small', 'medium', 'long', 'icon', 'social']) rmSync(join(here, d), { recursive: true, force: true });

const themes = {
  color: {}, // for light, yellow and pond-blue grounds
  'on-dark': { head: C.mallardLit, letters: C.down },
};
const LINE = 'GAMES STUDIO';
// small = the duck · medium = DUX over GAMES STUDIO · long = everything on one line. "dux" = the bare word.
const layouts = {
  small: { w: 273, h: 200, draw: (o) => (o.mono ? mono(o.mono) : duck(o)) },
  'medium/dux': { w: AT.W, h: 200, draw: (o) => (o.mono ? mono(o.mono, true) : word(o)) },
  medium: { w: AT.W, h: 288, draw: (o) => layouts['medium/dux'].draw(o) + fit(LINE, 0, 287, AT.W, o.mono ?? o.letters ?? C.mallard, 40).svg },
  long: { w: 0, h: 200, draw: (o) => layouts['medium/dux'].draw(o) + text(LINE, 646, 200, 200 / font.cap * 1000, o.mono ?? o.letters ?? C.mallard, 6).svg },
};
layouts.long.w = Math.ceil(646 + text(LINE, 0, 0, 200 / font.cap * 1000, '', 6).w);
for (const [key, l] of Object.entries(layouts)) {
  const [dir, sub] = key.split('/');
  for (const [t, o] of Object.entries({ ...themes, black: { mono: '#000000' }, white: { mono: '#FFFFFF' } }))
    save(`${dir}/dux-${sub ? 'word' : dir}-${t}`, doc(l.w + 12, l.h + 12, l.draw(o), -6, -6), [['', key === 'long' ? 2400 : 1200]]);
}

/* ---------- app icon / avatar: duck on yellow, optically centred ---------- */
const tile = (S, { r = 0, scale = 0.6, small = false } = {}) => {
  const s = S * scale / 273;
  return doc(S, S, `<rect width="${S}" height="${S}" rx="${r}" fill="${C.yellow}"/>` + at((S - 273 * s) / 2 + S * 0.012, (S - 200 * s) / 2, s, duck({ small })));
};
save('icon/dux-icon', tile(1024), [['-1024', 1024], ['-512', 512], ['-180', 180]]);
save('icon/dux-icon-rounded', tile(1024, { r: 230 }), [['-512', 512]]);
save('icon/dux-favicon', tile(64, { r: 14, scale: 0.86, small: true }), [['-48', 48], ['-32', 32], ['-16', 16]]);
// Avatars get cropped to a circle: the duck's far corners must stay inside it.
const avatar = tile(800, { scale: 0.62 });
assert(Math.hypot(273, 200) / 273 * 0.62 + 0.024 < 1, 'avatar duck leaves the circle crop');
save('social/avatar', avatar, [['-800', 800]]);
save('social/youtube-watermark', tile(150, { scale: 0.74 }), [['-150', 150]]);

/* ---------- the pond scene ---------- */
const wave = (w, y, amp, len, fill, h, off = 0) => {
  let d = `M${off - len} ${y}`;
  for (let x = off - len; x < w + len; x += len) d += `q${len / 4} ${-amp} ${len / 2} 0t${len / 2} 0`;
  return `<path d="${d}V${h}H${off - len}Z" fill="${fill}"/>`;
};
const cloud = (x, y, s) => at(x, y, s, `<path d="M0 60A34 34 0 0 1 34 26A52 52 0 0 1 132 14A40 40 0 0 1 200 34A28 28 0 0 1 214 60Z" fill="${C.down}"/>`);
const reed = (x, y, s) => at(x, y, s, `<path d="M0 0C4 -90 -4 -180 6 -270" stroke="${C.mallard}" stroke-width="9" fill="none"/><path d="M26 0C26 -60 40 -130 70 -190C60 -120 50 -60 44 0Z" fill="${C.mallardLit}"/><path d="M-14 0C-20 -60 -36 -110 -62 -150C-50 -90 -40 -50 -34 0Z" fill="${C.mallard}"/><rect x="-7" y="-330" width="26" height="84" rx="13" fill="${C.plum}"/>`);

const fish = (x, y, s, fill) => at(x, y, s, `<path d="M0 0C30 -34 90 -34 124 0L160 -26V26L124 0C90 34 30 34 0 0Z" fill="${fill}"/><circle cx="30" cy="-6" r="6" fill="${C.down}"/>`);
const lily = (x, y, s) => at(x, y, s, `<path d="M0 0A120 26 0 1 1 -26 -25L-8 -6Z" fill="${C.mallardLit}"/>`);

/** Ducklings follow DUX across the pond. `line` = water level, `s` = wordmark scale, `x` = its left edge. */
const pond = (W, H, { x, line, s, small = 0.62, gap = 40, sun, clouds = [], reeds = [], caption }) => {
  const k = s * small, step = 273 * k + gap;
  const swim = Object.values(ducklings).map((d, i) => at(x - step * (3 - i), line - 172 * k, k, d()));
  return `<rect width="${W}" height="${H}" fill="${C.yellow}"/>` +
    (sun ? `<circle cx="${sun[0]}" cy="${sun[1]}" r="${sun[2]}" fill="#FFDB66"/>` : '') +
    clouds.map(c => cloud(...c)).join('') +
    wave(W, line - 14 * s, 7 * s, 150 * s, C.pond, H, -20) + reeds.map(r => reed(...r)).join('') +
    swim.join('') + at(x, line - 186 * s, s, word()) +
    wave(W, line, 8 * s, 120 * s, C.pondDeep, H) + (caption?.(line) ?? '');
};
// YouTube shows all 2560×1440 only on TV; 1546×423 in the middle is what every device shows.
{
  const W = 2560, H = 1440, safe = { x: 507, y: 509, w: 1546, h: 423 };
  const s = 1.18, x = safe.x + safe.w - AT.W * s - 24, line = 806;
  save('social/youtube-banner', doc(W, H, pond(W, H, {
    x, line, s, small: 0.7, gap: 26, sun: [1280, 560, 430],
    clouds: [[260, 300, 1.7], [1960, 210, 2.1], [1180, 120, 1.1]],
    reeds: [[130, 830, 1.35], [270, 836, 1], [2380, 832, 1.4], [2490, 836, 1.05]],
    caption: (l) => fish(1500, 1030, 1.1, C.pond) + fish(1730, 1100, 0.7, C.pond) + wave(W, 1130, 16, 420, C.pondDark, H) + wave(W, 1290, 18, 520, C.mallard, H, 180) +
      fish(420, 1220, 1.3, C.pondDeep) + lily(330, 985, 1) + lily(2300, 1000, 1.25) + lily(2090, 1050, 0.7) +
      fit(LINE, x, l + 88, AT.W * s, C.ink, 40).svg + fit('Games worth getting lost in.', safe.x + 24, l + 86, 690, C.ink).svg,
  })), [['-2560x1440', 2560]]);
}
{
  const W = 1500, H = 500; // X / Facebook-style header; the avatar covers the lower left
  save('social/header', doc(W, H, pond(W, H, { x: 850, line: 330, s: 0.92, gap: 26, sun: [760, 230, 190], clouds: [[90, 70, .9], [1240, 40, .9]], caption: (l) => fit(LINE, 850, l + 66, AT.W * .92, C.ink, 40).svg })), [['-1500x500', 1500], ['-3000x1000', 3000]]);
}
{
  const W = 1200, H = 630;
  save('social/share-card', doc(W, H, pond(W, H, { x: 630, line: 408, s: 0.8, gap: 22, sun: [600, 300, 230], clouds: [[90, 80, 1], [930, 60, .9]], caption: (l) => fit(LINE, 630, l + 58, AT.W * .8, C.ink, 40).svg + text('Games worth getting lost in.', 60, l + 150, 74, C.ink).svg })), [['-1200x630', 1200]]);
}

/* ---------- what the site itself uses ---------- */
const svg = (name, s) => writeFileSync(join(assets, `${name}.svg`), s + '\n');
mkdirSync(join(assets, 'ducks'), { recursive: true });
svg('dux-logo', doc(612, 300, layouts.medium.draw({}), -6, -6));
svg('dux-logo-on-dark', doc(612, 300, layouts.medium.draw(themes['on-dark']), -6, -6));
svg('favicon', tile(64, { r: 14, scale: 0.86, small: true }));
svg('ducks/dux', doc(273, 200, duck()));
// Same box for every duckling (hat and flame need the margin), so they line up at any size.
for (const [name, draw] of Object.entries(ducklings)) svg(`ducks/${name}`, doc(346, 256, draw(), -72, -56));
jobs.push(png(tile(1024), join(assets, 'favicon.png'), 180));      // every page's PNG icon + apple-touch-icon
jobs.push(png(tile(1024), join(assets, 'dux-icon-512.png'), 512)); // JSON-LD logo

await Promise.all(jobs);
await sharp(join(here, 'social/share-card-1200x630.png')).toFile(join(assets, 'og/dux-games.png'));
