// Office Days — floors, walls and desks, round two. Every premium surface is painted pixel by pixel (no repeating tile):
// each slab, plank and sheet gets its own shade, veins and grain. Dark floors are gone: black chairs and outlines have to
// stay readable, so the luxe line is light-to-mid stone and wood. Loaded after luxe.js (uses its noise and wall helpers).
"use strict";

// ---------------------------------------------------------------- floors
const TZ_CHIPS = [[58, 56, 64], [146, 142, 152], [196, 192, 200], [206, 166, 96], [196, 122, 98], [118, 150, 138], [250, 250, 250]];
function chipsAt(x, y, o, G, sd, keep) {          // terrazzo chips: one random stone per cell, checked in the 3×3 around
  const gx = Math.floor(x / G), gy = Math.floor(y / G);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const cx = gx + dx, cy = gy + dy; if (ih(cx, cy, sd) < keep) continue;
    const px = (cx + ih(cx, cy, sd + 1)) * G, py = (cy + ih(cx, cy, sd + 2)) * G, rad = G * (0.14 + 0.3 * ih(cx, cy, sd + 3));
    const ex = x - px, ey = (y - py) * (0.7 + 0.6 * ih(cx, cy, sd + 4));
    if (ex * ex + ey * ey < rad * rad) { put(o, TZ_CHIPS[(ih(cx, cy, sd + 5) * TZ_CHIPS.length) | 0], 0.94 + 0.12 * ih(cx, cy, sd + 6)); return true; }
  }
  return false;
}
function calacatta(x, y, sd, o, base, gold) {   // white marble with bold, wandering gold veins
  const t = (x * 0.5 + y) * 0.022 + 7 * fbm(x, y, 120, sd);
  put(o, base, 0.96 + 0.05 * vn(x, y, 70, 70, sd + 3));
  const v1 = Math.abs(Math.sin(t));
  if (v1 < 0.09) { const k = 1 - v1 / 0.09; mix(o, gold, 0.85 * k); if (k > 0.65) mix(o, [140, 102, 44], (k - 0.65) * 0.9); return; }
  const v2 = Math.abs(Math.sin(t * 3.1 + 5 * fbm(x, y, 50, sd + 5)));
  if (v2 < 0.03) mix(o, [168, 166, 176], 0.5 * (1 - v2 / 0.03));
}
function onyxAt(lx, ly, sd, o) {                 // honey onyx: warm bands that wander, a few white streaks, lit from inside
  const t = (lx * 0.5 + ly) * 0.035 + 5 * fbm(lx, ly, 70, sd), b = 0.5 + 0.5 * Math.sin(t);
  o[0] = 214 + 38 * b; o[1] = 146 + 70 * b; o[2] = 60 + 92 * b;
  const s = Math.abs(Math.sin(t * 2.3 + 3 * fbm(lx, ly, 30, sd + 2))); if (s < 0.05) mix(o, [255, 246, 226], 0.55 * (1 - s / 0.05));
  put(o, o, 0.9 + 0.14 * vn(lx, ly, 120, 120, sd + 4));
}
Object.assign(FLOOR_FX, {
  chevron(x, y, o) {                       // walnut chevron parquet: every plank its own shade and grain
    const C = 44, P = 18, col = Math.floor(x / C), xm = x - col * C, a = col & 1 ? C - 1 - xm : xm;
    const yy = y + a * 0.8, row = Math.floor(yy / P), c = yy - row * P;
    if (xm === 0 || c < 1) { o[0] = 92; o[1] = 60; o[2] = 38; return; }
    const t = ih(col, row, 81);
    put(o, [178, 124, 80], 0.82 + 0.28 * t + 0.12 * (vn(a + row * 37, c * 5, 22, 1, 82) - 0.5) + 0.06 * (vn(x, y, 110, 110, 83) - 0.5));
    if (c < 2) mix(o, [255, 236, 214], 0.14);
  },
  travertine(x, y, o) {                    // cream stone, soft horizontal bands, little pits
    slab(x, y, 144, 96, SL); const t = ih(SL[0], SL[1], 51);
    if (SL[2] < 1 || SL[3] < 1) { o[0] = 196; o[1] = 182; o[2] = 158; return; }
    put(o, [238, 222, 192], 0.9 + 0.07 * t + 0.12 * (vn(x + SL[0] * 300, y, 150, 5, 52) - 0.5));
    const p = ih(x >> 1, y >> 1, 53); if (p > 0.993) mix(o, [176, 156, 124], 0.55);
  },
  terrazzolux(x, y, o) {                   // big terrazzo slabs with brass strips between them
    const B = 192, bx = ((x % B) + B) % B, by = ((y % B) + B) % B;
    if (bx < 2 || by < 2) { put(o, [204, 164, 88], bx === 0 || by === 0 ? 0.72 : 1.08); return; }
    put(o, [238, 233, 226], 0.96 + 0.06 * (vn(x, y, 80, 80, 61) - 0.5));
    chipsAt(x, y, o, 12, 62, 0.35);
  },
  rosa(x, y, o) {                          // blush marble, soft grey and gold veins
    slab(x, y, 160, 112, SL); const sd = 1 + (ih(SL[0], SL[1], 91) * 900 | 0);
    if (SL[2] < 1 || SL[3] < 1) { o[0] = 214; o[1] = 186; o[2] = 182; return; }
    marbleAt(x, y, sd, o, [246, 222, 216], [196, 158, 150], [214, 176, 104], 0.95 + 0.04 * ih(SL[0], SL[1], 92));
  },
  sage(x, y, o) {                          // pale green limestone, cloudy, the odd fossil fleck
    slab(x, y, 176, 120, SL); const t = ih(SL[0], SL[1], 95);
    if (SL[2] < 1 || SL[3] < 1) { o[0] = 160; o[1] = 168; o[2] = 150; return; }
    put(o, [206, 214, 194], 0.9 + 0.06 * t + 0.14 * (fbm(x, y, 110, 96) - 0.5));
    const f = ih(x >> 1, y >> 1, 97); if (f > 0.996) mix(o, [244, 246, 236], 0.7); else if (f < 0.003) mix(o, [140, 150, 128], 0.5);
  },
  onyx(x, y, o) {                          // honey onyx, book-matched: each pair of slabs mirrors the other
    const W = 192, H = 128, col = Math.floor(x / W), row = Math.floor(y / H), lx0 = x - col * W, ly = y - row * H;
    if (lx0 < 1 || ly < 1) { o[0] = 150; o[1] = 100; o[2] = 46; return; }
    const lx = col & 1 ? W - lx0 : lx0;
    onyxAt(lx + (col >> 1) * 997, ly, 70 + row * 13, o);
  },
  calacatta(x, y, o) {                     // calacatta gold: big white slabs, bold gold veins, hairline joints
    slab(x, y, 224, 160, SL); const sd = 1 + (ih(SL[0], SL[1], 101) * 900 | 0);
    if (SL[2] < 1 || SL[3] < 1) { o[0] = 206; o[1] = 202; o[2] = 204; return; }
    calacatta(x, y, sd, o, [248, 246, 242], [200, 156, 72]);
  },
  inlay(x, y, o) {                         // imperial inlay: calacatta with a brass grid and an onyx diamond where lines cross
    const B = 176, gx = Math.round(x / B) * B, gy = Math.round(y / B) * B, dx = Math.abs(x - gx), dy = Math.abs(y - gy), dm = dx + dy;
    if (dm < 9) { put(o, [44, 38, 48], 1 + 0.2 * (vn(x, y, 6, 6, 111) - 0.5)); return; }
    if (dm < 15) { put(o, [212, 170, 92], dm < 11 ? 1.12 : 0.9); return; }
    if (dx < 2 || dy < 2) { put(o, [210, 168, 90], dx === 0 || dy === 0 ? 0.78 : 1.1); return; }
    calacatta(x, y, 7 + (Math.floor(x / B) * 31 + Math.floor(y / B) * 17), o, [248, 246, 242], [200, 156, 72]);
  },
});

// ---------------------------------------------------------------- walls (crown, rail, panels and skirting come from wainscot)
Object.assign(WALL_STYLE, {
  midvelvet: { metal: GOLD, metalD: GOLD_D, panel: [22, 84, 62], skirt: [12, 40, 30], inlay: true,
    upper: (x, y, up, l, w, o) => velvetAt(x, y, [34, 122, 92], o, 71) },
  noir: { metal: GOLD, metalD: GOLD_D, panel: [104, 68, 42], skirt: [52, 32, 20],
    upper: (x, y, up, l, w, o) => {                                 // walnut slats with a fine vertical grain
      const S = 9, sx = ((x % S) + S) % S, n = Math.floor(x / S);
      if (sx === 0) { o[0] = 46; o[1] = 30; o[2] = 20; return; }
      put(o, [158, 106, 66], 0.84 + 0.24 * ih(n, 0, 72) + 0.12 * (vn(sx + n * 31, y, 2, 28, 73) - 0.5));
      if (sx === 1) mix(o, [255, 236, 212], 0.14); else if (sx === S - 1) put(o, o, 0.82);
    } },
  blackgold: { metal: [128, 90, 42], metalD: [74, 50, 22], panel: [204, 162, 80], skirt: [84, 58, 26], inlay: true,
    upper: (x, y, up, l, w, o) => {                                 // gold leaf: sheets laid by hand, each catching the light its own way
      const W = 22, H = 16, row = Math.floor(y / H), xo = x + (row & 1) * 11, col = Math.floor(xo / W), lx = xo - col * W, ly = y - row * H;
      const t = ih(col, row, 74);
      put(o, [230, 186, 92], 0.84 + 0.22 * t + 0.1 * (vn(x, y, 30, 30, 75) - 0.5));
      if (lx === 0 || ly === 0) put(o, o, 0.86);
      if (ih(x, y, 76) > 0.996) put(o, o, 0.7); else if (vn(x + y, y, 60, 60, 77) > 0.78) mix(o, [255, 244, 200], 0.3);
    } },
  limewash: { metal: [238, 232, 216], metalD: [176, 168, 150], panel: [166, 184, 156], skirt: [98, 112, 92],
    upper: (x, y, up, l, w, o) => put(o, [178, 196, 168], 0.88 + 0.18 * fbm(x * 1.2, y, 70, 78) + 0.05 * (vn(x, y, 36, 7, 79) - 0.5)) },
  marblewall: { metal: GOLD, metalD: GOLD_D, panel: [228, 224, 216], skirt: [122, 114, 106], inlay: true,
    upper: (x, y, up, l, w, o) => marbleAt(x, y, 77, o, [246, 244, 240], [166, 162, 174], [204, 178, 122], 0.96) },
  fluted: { metal: GOLD, metalD: GOLD_D, panel: [40, 58, 108], skirt: [20, 28, 56], inlay: true,
    upper: (x, y, up, l, w, o) => {                                 // navy fluted panels: every flute a soft, rounded groove
      const S = 7, sx = ((x % S) + S) % S;
      put(o, [52, 76, 140], 0.7 + 0.42 * Math.sin(Math.PI * (sx + 0.5) / S) + 0.05 * (vn(x, y, 40, 40, 80) - 0.5));
    } },
  onyxwall: { metal: GOLD, metalD: GOLD_D, panel: [196, 136, 62], skirt: [96, 62, 26], inlay: true,
    upper: (x, y, up, l, w, o) => onyxAt(x, y, 83, o) },
});
for (const k of Object.keys(WALL_STYLE)) WALL_FX[k] = (x, y, up, h, left, w, o) => wainscot(x, y, up, h, left, w, o, WALL_STYLE[k]);

// ---------------------------------------------------------------- desk tops, painted the same way (office.js knows DESKTOP_FX)
const DESKTOP_FX = {
  walnut(x, y, o) {                        // long walnut boards, random lengths, a fine grain along each
    const P = 12, row = Math.floor(y / P), ly = y - row * P, cell = Math.floor(x / 36);
    let st = cell; for (let k = 0; k < 4 && ih(st, row, 121) > 0.45; k++) st--;
    if (ly < 1 || (x - st * 36 < 1 && ih(st, row, 121) <= 0.45)) { o[0] = 70; o[1] = 44; o[2] = 28; return; }
    put(o, [150, 98, 60], 0.84 + 0.26 * ih(st, row, 122) + 0.14 * (vn(x, y * 6, 40, 1, 123) - 0.5));
    if (ly === 1) mix(o, [255, 232, 206], 0.12);
  },
  terrazzo(x, y, o) { put(o, [240, 236, 230], 0.97 + 0.05 * (vn(x, y, 60, 60, 124) - 0.5)); chipsAt(x, y, o, 8, 125, 0.3); },
  marble(x, y, o) { marbleAt(x, y, 126, o, [246, 244, 240], [160, 156, 168], [204, 178, 122], 0.96); },
  rosa(x, y, o) { marbleAt(x, y, 127, o, [246, 222, 216], [196, 158, 150], [214, 176, 104], 0.96); },
  calacatta(x, y, o) { calacatta(x, y, 128, o, [248, 246, 242], [200, 156, 72]); },
  onyx(x, y, o) { onyxAt(x, y, 129, o); },
  brass(x, y, o) {                         // brushed brass: long fine strokes, a soft sheen
    put(o, [218, 174, 92], 0.84 + 0.2 * vn(x, y, 140, 1, 130) + 0.05 * (ih(x, y, 131) - 0.5));
    const g = vn(x + y * 0.8, y, 200, 40, 132); if (g > 0.68) mix(o, [255, 240, 196], (g - 0.68) * 1.3);
  },
};

// ---------------------------------------------------------------- the line-up: restyle the old luxe pieces, add the new ones
PATTERNS.lightoak = () => planks(192, 96, 24, ["#ecd3a8", "#e4c899", "#f1dcb4", "#dfc08f"], "#b48e5c", 13);
PATTERNS.lightoakdesk = () => planks(160, 60, 20, ["#efd8b0", "#e6cb9f", "#f3e0bd"], "#b8925f", 17);
const restyle = (kind, id, o) => { const s = STYLES[kind].find((x) => x.id === id); if (s) { delete s.pat; delete s.c; Object.assign(s, o); } };
restyle("floor", "blackmarble", { name: "Walnut Chevron", fx: "chevron" });
restyle("floor", "rosegold", { name: "Rosa Marble", fx: "rosa" });
restyle("floor", "obsidian", { name: "Honey Onyx", fx: "onyx" });
restyle("floor", "diamond", { name: "Calacatta Gold", fx: "calacatta" });
restyle("wall", "midvelvet", { name: "Emerald Velvet" });
restyle("wall", "noir", { name: "Walnut Slats" });
restyle("wall", "platinum", { name: "Gold Leaf" });
restyle("desk", "carbon", { name: "Walnut Desks", fx: "walnut" });
restyle("desk", "redcarbon", { name: "Terrazzo Desks", fx: "terrazzo" });
restyle("desk", "marble", { name: "Marble Desks", fx: "marble" });
restyle("desk", "purplecarbon", { name: "Rosa Marble Desks", fx: "rosa" });
restyle("desk", "diamond", { name: "Calacatta Gold Desks", fx: "calacatta" });
STYLES.floor.push(
  { id: "lavender", name: "Lavender Tiles", c: [214, 198, 240], price: 300, lvl: 4 },
  { id: "slate", name: "Slate Grey", c: [164, 170, 182], price: 400, lvl: 7 },
  { id: "coral", name: "Coral Tiles", c: [248, 182, 160], price: 450, lvl: 10 },
  { id: "lightoak", name: "Light Oak", pat: "lightoak", price: 800, lvl: 12 },
  { id: "travertine", name: "Travertine", fx: "travertine", price: 15000, lvl: 1, boost: ["pay", 0.08], luxe: true },
  { id: "terrazzolux", name: "Terrazzo Luxe", fx: "terrazzolux", price: 40000, lvl: 1, boost: ["pay", 0.12], luxe: true },
  { id: "sage", name: "Sage Limestone", fx: "sage", price: 100000, lvl: 1, boost: ["pay", 0.18], luxe: true },
  { id: "inlay", name: "Imperial Inlay", fx: "inlay", price: 900000, lvl: 1, boost: ["pay", 0.36], luxe: true },
);
STYLES.wall.push(
  { id: "sagepaint", name: "Sage", c: [150, 178, 142], price: 300, lvl: 5 },
  { id: "ocean", name: "Ocean", c: [62, 140, 182], price: 400, lvl: 8 },
  { id: "mustard", name: "Mustard", c: [222, 170, 62], price: 450, lvl: 10 },
  { id: "blush", name: "Blush", c: [236, 182, 188], price: 550, lvl: 12 },
  { id: "limewash", name: "Sage Limewash", fx: "limewash", price: 10000, lvl: 1, boost: ["flow", 0.1], luxe: true },
  { id: "marblewall", name: "Marble Wall", fx: "marblewall", price: 80000, lvl: 1, boost: ["flow", 0.19], luxe: true },
  { id: "fluted", name: "Navy Fluted", fx: "fluted", price: 200000, lvl: 1, boost: ["flow", 0.26], luxe: true },
  { id: "onyxwall", name: "Honey Onyx Wall", fx: "onyxwall", price: 800000, lvl: 1, boost: ["flow", 0.36], luxe: true },
);
STYLES.desk.push(
  { id: "sand", name: "Sand", c: [232, 212, 176], price: 300, lvl: 4 },
  { id: "lilac", name: "Lilac", c: [198, 178, 238], price: 450, lvl: 8 },
  { id: "sagedesk", name: "Sage", c: [170, 200, 164], price: 550, lvl: 12 },
  { id: "lightoak", name: "Light Oak Desks", pat: "lightoakdesk", price: 800, lvl: 14 },
  { id: "onyx", name: "Honey Onyx Desks", fx: "onyx", price: 250000, lvl: 1, boost: ["speed", 0.34], luxe: true },
  { id: "brass", name: "Brushed Brass Desks", fx: "brass", price: 900000, lvl: 1, boost: ["speed", 0.5], luxe: true },
);
// plain ones first (as they were), then the luxe line from cheap to expensive
for (const k of ["floor", "wall", "desk"]) STYLES[k].sort((a, b) => (a.luxe ? 1 : 0) - (b.luxe ? 1 : 0) || (a.luxe ? a.price - b.price : 0));

// new on an older save: point at them once
{ const li = Luxe.init; Luxe.init = function () {
  li.call(Luxe);
  const sv = G.save; if (sv.styles3) return; sv.styles3 = true;
  if (sv.day <= 1 && !(sv.clientsTotal > 1)) return;
  for (const k of ["floor:travertine", "floor:terrazzolux", "floor:sage", "floor:inlay", "wall:limewash", "wall:marblewall", "wall:fluted", "wall:onyxwall", "desk:onyx", "desk:brass"]) Fresh.add("office:" + k);
}; }

// pixel pictures for the closing warning and the lost day
Shop.ICONS.alarm = ["..KK........KK..", ".KYYK......KYYK.", "KYYK.KKKKKK.KYYK", "KYK.KRRRRRRK.KYK", ".K.KRWWWWWWRK.K.", "..KRWWWKWWWWRK..",
  "..KRWWWKWWWWRK..", ".KRWWWWKWWWWWRK.", ".KRWWWWKKKKWWRK.", ".KRWWWWWWWWWWRK.", ".KRWWWWWWWWWWRK.", "..KRWWWWWWWWRK..",
  "..KRrWWWWWWrRK..", "...KRrrrrrrRK...", "..KK.KKKKKK.KK..", "................"];
Shop.ICONS.raincloud = ["................", "....KKKK........", "...KWWWWK.KKK...", ".KKWWWWWWKWWWK..", "KWWWWWWWWWWWWWK.", "KWWWKWWWWWKWWWK.",
  "KWWWWWWWWWWWWWK.", "KWWWWWKKKWWWWWK.", "KwwwwKwwwKwwwwK.", ".KKKKKKKKKKKKK..", "................", "..B....B....B...",
  "..B....B....B...", "......B....B....", "....B....B......", "................"];
