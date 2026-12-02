// Office Days — the long game. Everything in here costs a lot and pays you back:
//   · Luxe decor (Decor → Luxe): one of each, a real bonus while it stands in the office, 5 levels
//   · premium floors / walls / desks (Office): a bonus while they're in use (floors pay, walls bring clients, desks speed)
//   · speed levels for every maxed teammate, desk setups that raise each teammate's pay (Agency)
//   · the manager's extra levels (pushed onto MANAGER_LV from agency.js)
// Boost.sum(kind) adds one kind of bonus up from everything you own. Loaded after agency.js, before jobs.js.
"use strict";

const BOOST = {
  pay:   { icon: "💰", word: "pay" },
  speed: { icon: "⚡", word: "faster work" },
  flow:  { icon: "🚪", word: "more clients" },
  calm:  { icon: "☕", word: "client patience" },
  xp:    { icon: "⭐", word: "XP" },
  cash:  { icon: "💵", word: "a minute" },
  vip:   { icon: "👑", word: "more VIPs" },
};
const bigMoney = (n) => n >= 1e6 ? "$" + (Math.round(n / 1e5) / 10).toString().replace(/\.0$/, "") + "M" : n >= 1e5 ? "$" + Math.round(n / 1e3) + "k" : money(n);
const boostText = (k, v) => k === "cash" ? `💵 +${money(v)} a minute` : `${BOOST[k].icon} +${Math.round(v * 100)}% ${BOOST[k].word}`;

// ---------------------------------------------------------------- Luxe decor: k = what it boosts, v = how much per level
const LUXE = [
  { id: "popcorn",   name: "Popcorn Machine",  price: 2000,    k: "xp",    v: 0.1 },
  { id: "espresso",  name: "Espresso Bar",     price: 4000,    k: "calm",  v: 0.1 },
  { id: "moneytree", name: "Money Tree",       price: 7500,    k: "cash",  v: 4 },
  { id: "massage",   name: "Massage Chair",    price: 12000,   k: "speed", v: 0.08 },
  { id: "server",    name: "Server Rack",      price: 20000,   k: "speed", v: 0.1 },
  { id: "koi",       name: "Koi Pond",         price: 35000,   k: "flow",  v: 0.08, flat: true },
  { id: "statue",    name: "Golden Nona",      price: 60000,   k: "pay",   v: 0.05 },
  { id: "atm",       name: "Gold ATM",         price: 100000,  k: "cash",  v: 25 },
  { id: "robot",     name: "Robo Intern",      price: 175000,  k: "speed", v: 0.15 },
  { id: "rope",      name: "Velvet Rope",      price: 300000,  k: "vip",   v: 0.3 },
  { id: "piano",     name: "Grand Piano",      price: 500000,  k: "pay",   v: 0.08 },
  { id: "fountain",  name: "Diamond Fountain", price: 900000,  k: "flow",  v: 0.12 },
  { id: "throne",    name: "Golden Throne",    price: 2000000, k: "pay",   v: 0.15 },
];
const LUXE_MAX = 5;

// ---------------------------------------------------------------- desk setups: every teammate's own desk, raises the pay on their tasks
const SETUPS = [
  { name: "Starter desk",      icon: "🪑", cost: 0,       pay: 0 },
  { name: "Comfy Chair",       icon: "💺", cost: 800,     pay: 0.05, glow: "#3aa0ff" },
  { name: "Extra Monitor",     icon: "🖥️", cost: 3000,    pay: 0.10, glow: "#25cf74" },
  { name: "Beast PC",          icon: "💻", cost: 10000,   pay: 0.16, glow: "#a35cff" },
  { name: "RGB Battlestation", icon: "🌈", cost: 35000,   pay: 0.22, glow: "rgb" },
  { name: "Gold Setup",        icon: "🥇", cost: 100000,  pay: 0.30, glow: "#ffb400" },
  { name: "Diamond Setup",     icon: "💎", cost: 300000,  pay: 0.40, glow: "#2fd3ff" },
];
// where each desk's upgrades go on the map: chair area, extra monitor [x, bottom], PC tower [x, bottom], light strip [x0,y0,x1,y1]
const DESK_FX = {
  Edin:   { face: "up",    chair: [2363, 1410, 2445, 1470], mon: [2477, 1392], pc: [2453, 1492], led: [2328, 1436, 2506, 1436] },
  Gimi:   { face: "up",    chair: [2178, 1410, 2260, 1470], mon: [2286, 1392], pc: [2268, 1492], led: [2116, 1436, 2326, 1436] },
  Lav:    { face: "up",    chair: [323, 1416, 405, 1476],   mon: [428, 1400],  pc: [408, 1497],  led: [178, 1449, 530, 1449] },
  Deni:   { face: "up",    chair: [1313, 1401, 1395, 1461], mon: [1432, 1372], pc: [1401, 1490], led: [1218, 1415, 1478, 1415] },
  Artan:  { face: "left",  chair: [460, 948, 537, 1062],    mon: [364, 1008],  pc: [542, 1050],  led: [352, 1061, 458, 1061] },
  Veton:  { face: "right", chair: [75, 825, 150, 937],      mon: [243, 878],   pc: [50, 930],    led: [165, 821, 262, 821] },
  Ado:    { face: "right", chair: [88, 948, 160, 1062],     mon: [244, 1000],  pc: [55, 1055],   led: [165, 1061, 262, 1061] },
  Medina: { face: "right", chair: [182, 1240, 243, 1342],   mon: [340, 1300],  pc: [155, 1335],  led: [246, 1221, 372, 1221] },
};
// ---------------------------------------------------------------- speed levels for a maxed (Lv 5) teammate: seconds a task takes at each level
const TURBO_TIME = [18, 16.5, 15, 13.5, 12, 10.5, 9.5, 8.5, 7.5, 6.5, 5.5];
const TURBO_COST = [800, 2000, 4500, 10000, 20000, 40000, 75000, 130000, 220000, 400000];


// ---------------------------------------------------------------- premium floors (pay), walls (more clients), desks (faster work)
Object.assign(PATTERNS, {
  marble: () => tileCanvas(192, 192, (x, w, h) => {
    x.fillStyle = "#f3f1ec"; x.fillRect(0, 0, w, h);
    const r = rng(41);
    for (let v = 0; v < 7; v++) {
      let px = r() * w, py = r() * h, a = r() * 6.3; x.fillStyle = v % 3 ? "rgba(150,148,160,.45)" : "rgba(196,170,120,.5)";
      for (let k = 0; k < 160; k++) { a += (r() - 0.5) * 0.5; px = (px + Math.cos(a) * 2 + w) % w; py = (py + Math.sin(a) * 2 + h) % h; x.fillRect(px, py, 2, 2); }
    }
    x.fillStyle = "rgba(120,118,130,.25)"; x.fillRect(0, 0, w, 2); x.fillRect(0, 0, 2, h);
  }),
  jade: () => tileCanvas(160, 160, (x, w, h) => {
    x.fillStyle = "#2f7d62"; x.fillRect(0, 0, w, h);
    const r = rng(17);
    for (let v = 0; v < 8; v++) {
      let px = r() * w, py = r() * h, a = r() * 6.3; x.fillStyle = v % 2 ? "rgba(170,236,200,.45)" : "rgba(20,70,50,.5)";
      for (let k = 0; k < 140; k++) { a += (r() - 0.5) * 0.6; px = (px + Math.cos(a) * 2 + w) % w; py = (py + Math.sin(a) * 2 + h) % h; x.fillRect(px, py, 2, 2); }
    }
  }),
  rosegold: () => tileCanvas(96, 96, (x) => {
    const g = x.createLinearGradient(0, 0, 96, 96); g.addColorStop(0, "#ffd9c8"); g.addColorStop(0.5, "#eeb09a"); g.addColorStop(1, "#ffcfb8");
    x.fillStyle = g; x.fillRect(0, 0, 96, 96); x.fillStyle = "rgba(255,255,255,.5)"; x.fillRect(8, 8, 22, 3); x.fillRect(8, 8, 3, 14);
    x.fillStyle = "#c98a62"; x.fillRect(0, 0, 96, 3); x.fillRect(0, 0, 3, 96); x.fillRect(46, 0, 2, 96); x.fillRect(0, 46, 96, 2);
  }),
  // the dark premium line: black marble, obsidian with purple light, black diamond, crimson noir, black & gold, red / purple carbon
  blackmarble: () => tileCanvas(192, 192, (x, w, h) => {
    x.fillStyle = "#1c1a21"; x.fillRect(0, 0, w, h);
    const r = rng(77);
    for (let v = 0; v < 9; v++) {
      let px = r() * w, py = r() * h, a = r() * 6.3; x.fillStyle = v % 3 ? "rgba(120,114,132,.35)" : "rgba(222,176,84,.7)";
      for (let k = 0; k < 170; k++) { a += (r() - 0.5) * 0.45; px = (px + Math.cos(a) * 2 + w) % w; py = (py + Math.sin(a) * 2 + h) % h; x.fillRect(px, py, v % 3 ? 2 : 3, 2); }
    }
    x.fillStyle = "#0f0e13"; x.fillRect(0, 0, w, 3); x.fillRect(0, 0, 3, h);
    x.fillStyle = "rgba(222,176,84,.35)"; x.fillRect(3, 3, w - 3, 1); x.fillRect(3, 3, 1, h - 3);
  }),
  // big polished tiles, quiet grout: premium means calm, not busy
  obsidian: () => tileCanvas(128, 128, (x) => {
    const g = x.createLinearGradient(0, 0, 128, 128); g.addColorStop(0, "#1d1628"); g.addColorStop(0.55, "#171221"); g.addColorStop(1, "#120e19");
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    x.fillStyle = "rgba(255,255,255,.035)"; x.beginPath(); x.moveTo(0, 40); x.lineTo(40, 0); x.lineTo(64, 0); x.lineTo(0, 64); x.fill();
    x.fillStyle = "#0b0810"; x.fillRect(0, 0, 128, 2); x.fillRect(0, 0, 2, 128);
    x.fillStyle = "rgba(150,95,255,.2)"; x.fillRect(2, 2, 126, 1); x.fillRect(2, 2, 1, 126);
  }),
  blackdiamond: () => tileCanvas(128, 128, (x) => {
    const g = x.createLinearGradient(0, 0, 128, 128); g.addColorStop(0, "#1a1820"); g.addColorStop(1, "#0e0d12");
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const r = rng(23);
    for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(${r() < 0.3 ? "220,200,255" : "210,214,230"},${0.12 + r() * 0.22})`; x.fillRect(Math.floor(3 + r() * 122), Math.floor(3 + r() * 122), 1, 1); }
    x.fillStyle = "rgba(255,255,255,.03)"; x.beginPath(); x.moveTo(0, 90); x.lineTo(90, 0); x.lineTo(110, 0); x.lineTo(0, 110); x.fill();
    x.fillStyle = "#08070b"; x.fillRect(0, 0, 128, 2); x.fillRect(0, 0, 2, 128);
    x.fillStyle = "rgba(205,170,100,.22)"; x.fillRect(2, 2, 126, 1); x.fillRect(2, 2, 1, 126);
  }),
  // walls: wide matte panels with one thin seam, nothing that flickers
  noir: () => tileCanvas(128, 64, (x) => {
    x.fillStyle = "#1d1317"; x.fillRect(0, 0, 128, 64);
    x.fillStyle = "#22161b"; x.fillRect(3, 0, 122, 64);
    x.fillStyle = "rgba(170,30,52,.55)"; x.fillRect(0, 0, 1, 64);
    x.fillStyle = "rgba(0,0,0,.3)"; x.fillRect(1, 0, 2, 64);
  }),
  blackgold: () => tileCanvas(128, 64, (x) => {
    x.fillStyle = "#17151b"; x.fillRect(0, 0, 128, 64);
    x.fillStyle = "#1b191f"; x.fillRect(3, 0, 122, 64);
    x.fillStyle = "rgba(205,160,72,.5)"; x.fillRect(0, 0, 1, 64);
    x.fillStyle = "rgba(0,0,0,.3)"; x.fillRect(1, 0, 2, 64);
  }),
  redcarbon: () => tileCanvas(32, 32, (x) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      x.fillStyle = (i + j) % 2 ? "#22161a" : "#5c1824"; x.fillRect(i * 8, j * 8, 8, 8);
      x.fillStyle = "rgba(255,120,130,.12)"; (i + j) % 2 ? x.fillRect(i * 8, j * 8, 8, 2) : x.fillRect(i * 8, j * 8, 2, 8);
    }
  }),
  purplecarbon: () => tileCanvas(32, 32, (x) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      x.fillStyle = (i + j) % 2 ? "#1c1626" : "#45286e"; x.fillRect(i * 8, j * 8, 8, 8);
      x.fillStyle = "rgba(200,160,255,.14)"; (i + j) % 2 ? x.fillRect(i * 8, j * 8, 8, 2) : x.fillRect(i * 8, j * 8, 2, 8);
    }
  }),
  carbon: () => tileCanvas(32, 32, (x) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      x.fillStyle = (i + j) % 2 ? "#2c2c36" : "#3c3c4a"; x.fillRect(i * 8, j * 8, 8, 8);
      x.fillStyle = "rgba(255,255,255,.08)"; (i + j) % 2 ? x.fillRect(i * 8, j * 8, 8, 2) : x.fillRect(i * 8, j * 8, 2, 8);
    }
  }),
});
STYLES.floor.push(
  { id: "marble", name: "White Marble", fx: "marble", price: 8000, lvl: 1, boost: ["pay", 0.06], luxe: true },
  { id: "blackmarble", name: "Black Marble", fx: "blackmarble", price: 25000, lvl: 1, boost: ["pay", 0.1], luxe: true },
  { id: "rosegold", name: "Rose Gold Tiles", fx: "rosegold", price: 60000, lvl: 1, boost: ["pay", 0.15], luxe: true },
  { id: "obsidian", name: "Obsidian Glow", fx: "obsidian", price: 150000, lvl: 1, boost: ["pay", 0.22], luxe: true },
  { id: "diamond", name: "Black Diamond", fx: "blackdiamond", price: 400000, lvl: 1, boost: ["pay", 0.3], luxe: true },
);
// ---------------------------------------------------------------- premium floors and walls are painted pixel by pixel, never from a
// repeating tile: every slab has its own tint and veins, every wall gets moulding that fits its own size.
function ih(x, y, sd) {                    // a fast hash, 0..1
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(sd | 0, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1103515245); h ^= h >>> 16; return (h >>> 0) / 4294967296;
}
function vn(x, y, sx, sy, sd) {            // smooth value noise, 0..1, blobs sx by sy pixels
  const fx = x / sx, fy = y / sy, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
  const u = tx * tx * (3 - 2 * tx), v = ty * ty * (3 - 2 * ty);
  const a = ih(ix, iy, sd), b = ih(ix + 1, iy, sd), c = ih(ix, iy + 1, sd), d = ih(ix + 1, iy + 1, sd);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, y, sc, sd) => 0.55 * vn(x, y, sc, sc, sd) + 0.3 * vn(x, y, sc / 2, sc / 2, sd + 7) + 0.15 * vn(x, y, sc / 4, sc / 4, sd + 13);
const put = (o, c, k) => { o[0] = Math.min(255, c[0] * k); o[1] = Math.min(255, c[1] * k); o[2] = Math.min(255, c[2] * k); };
const mix = (o, c, t) => { o[0] += (c[0] - o[0]) * t; o[1] += (c[1] - o[1]) * t; o[2] += (c[2] - o[2]) * t; };
// a marble surface: veins that wander (domain-warped), different on every slab
function marbleAt(x, y, sd, o, base, vein, vein2, dark) {
  const w = 6 * fbm(x, y, 90, sd), t = (x * 0.8 + y) * 0.03 + w;
  put(o, base, dark + 0.1 * vn(x, y, 60, 60, sd + 3));
  const v1 = Math.abs(Math.sin(t)), v2 = Math.abs(Math.sin(t * 2.7 + 4 * fbm(x, y, 40, sd + 5)));
  if (v1 < 0.06) mix(o, vein, 0.85 * (1 - v1 / 0.06));
  else if (v2 < 0.035) mix(o, vein2, 0.55 * (1 - v2 / 0.035));
}
// slabs laid in running bond: which slab a pixel is on and where inside it
const slab = (x, y, W, H, out) => { const row = Math.floor(y / H), xo = x + (row & 1) * (W >> 1), col = Math.floor(xo / W); out[0] = col; out[1] = row; out[2] = xo - col * W; out[3] = y - row * H; };
const SL = [0, 0, 0, 0];
const FLOOR_FX = {
  marble(x, y, o) {                        // white marble slabs, grey and soft gold veins
    slab(x, y, 160, 112, SL); const sd = 1 + (ih(SL[0], SL[1], 1) * 900 | 0);
    if (SL[2] < 1 || SL[3] < 1) { o[0] = 176; o[1] = 172; o[2] = 178; return; }
    marbleAt(x, y, sd, o, [244, 242, 238], [168, 164, 176], [204, 178, 122], 0.93 + 0.05 * ih(SL[0], SL[1], 2));
  },
  blackmarble(x, y, o) {                   // black marble slabs, gold veins, a thin brass joint
    slab(x, y, 160, 112, SL); const sd = 1 + (ih(SL[0], SL[1], 3) * 900 | 0);
    if (SL[2] < 2 || SL[3] < 2) { if (SL[2] === 1 || SL[3] === 1) { o[0] = 120; o[1] = 96; o[2] = 54; } else { o[0] = 12; o[1] = 11; o[2] = 15; } return; }
    marbleAt(x, y, sd, o, [30, 28, 35], [214, 172, 88], [92, 88, 104], 0.9 + 0.12 * ih(SL[0], SL[1], 4));
  },
  rosegold(x, y, o) {                      // rose-gold slabs, each its own blush, a soft sheen
    slab(x, y, 128, 96, SL);
    if (SL[2] < 2 || SL[3] < 2) { o[0] = 176; o[1] = 120; o[2] = 96; return; }
    const k = 0.92 + 0.08 * ih(SL[0], SL[1], 5) + 0.05 * (vn(x, y, 50, 50, 6) - 0.5);
    put(o, [240, 186, 164], k);
    const sh = (SL[2] + SL[3] * (ih(SL[0], SL[1], 7) < 0.5 ? 1 : -1)) % 120; if (Math.abs(sh - 40) < 10) mix(o, [255, 236, 226], 0.18);
  },
  obsidian(x, y, o) {                      // big purple-black slabs, light falls differently on each one
    slab(x, y, 176, 120, SL);
    if (SL[2] < 2 || SL[3] < 2) { if (SL[2] === 1 || SL[3] === 1) { o[0] = 58; o[1] = 38; o[2] = 96; } else { o[0] = 10; o[1] = 8; o[2] = 14; } return; }
    const a = ih(SL[0], SL[1], 8) * 6.28, g = (Math.cos(a) * SL[2] / 176 + Math.sin(a) * SL[3] / 120) * 0.5 + 0.5;
    put(o, [30, 22, 42], 0.82 + 0.3 * g + 0.12 * (fbm(x, y, 80, 9) - 0.5));
  },
  blackdiamond(x, y, o) {                  // Nero marble laid on the diagonal: deep black, crisp white veins, and where four slabs
    const S = 124, u = (x + y) * 0.70711, v = (x - y) * 0.70711 + 4096;     // meet, a cut diamond set in platinum
    const ru = Math.round(u / S) * S, rv = Math.round(v / S) * S;
    const cx = (ru + rv - 4096) * 0.70711, cy = (ru - rv + 4096) * 0.70711, dx = x - cx, dy = y - cy, ax = Math.abs(dx), ay = Math.abs(dy);
    if (ax <= 12 && ay <= 12) {                                           // the stud: a faceted gem in a platinum setting
      if (ax >= 11 || ay >= 11) { o[0] = 52; o[1] = 52; o[2] = 62; return; }
      if (ax >= 9 || ay >= 9) { put(o, [196, 200, 214], dy < 0 || dx < 0 ? 1.1 : 0.78); return; }
      if (ax <= 3 && ay <= 3) { put(o, [246, 250, 255], ih(ru, rv, 30) > 0.5 && dx === -2 && dy === -2 ? 1.1 : 1); return; }
      const top = dy < 0 && ay >= ax, bot = dy > 0 && ay >= ax, left = dx < 0 && ax > ay;
      const c = top ? [226, 238, 255] : left ? [176, 196, 232] : bot ? [92, 104, 150] : [132, 146, 196];
      put(o, c, ax === ay ? 0.86 : 1); return;
    }
    const cu = Math.floor(u / S), cv = Math.floor(v / S), lu = u - cu * S, lv = v - cv * S, d = Math.min(lu, S - lu, lv, S - lv);
    if (d < 1) { o[0] = 150; o[1] = 152; o[2] = 166; return; }          // platinum joint
    if (d < 2) { o[0] = 6; o[1] = 6; o[2] = 9; return; }
    const sd = 1 + (ih(cu, cv, 21) * 900 | 0);
    put(o, [21, 21, 26], 0.9 + 0.16 * vn(x, y, 80, 80, sd + 3) + 0.08 * ih(cu, cv, 22));
    const t = (x * 0.55 - y * 0.85) * 0.017 + 2.4 * fbm(x, y, 150, sd), fade = vn(x, y, 140, 140, sd + 11);   // veins come and go
    const v1 = Math.abs(Math.sin(t)), v2 = Math.abs(Math.sin(t * 3.3 + 3 * fbm(x, y, 50, sd + 5)));
    if (v1 < 0.028) mix(o, [214, 214, 226], (0.25 + 0.55 * fade) * (1 - v1 / 0.028));
    else if (v1 < 0.07) mix(o, [70, 70, 82], 0.5 * (1 - v1 / 0.07));
    else if (v2 < 0.022 && vn(x, y, 100, 100, sd + 9) > 0.5) mix(o, [150, 150, 164], 0.55 * (1 - v2 / 0.022));
    const g = lu / S; if (g > 0.14 && g < 0.36) mix(o, [96, 100, 120], 0.12 * Math.sin((g - 0.14) / 0.22 * Math.PI));   // the polish
    if (d < 3) mix(o, [120, 124, 140], 0.25);
  },
  carpet(x, y, o) {                        // wall-to-wall plum velvet: soft pile, a faint woven lattice that wanders
    put(o, [64, 34, 86], 0.86 + 0.22 * fbm(x, y, 120, 13) + 0.07 * (ih(x, y >> 1, 14) - 0.5));
    const S = 64, u = ((x + y) % S + S) % S, w = ((x - y) % S + S) % S;
    if (Math.min(u, S - u) < 1 || Math.min(w, S - w) < 1) mix(o, [200, 160, 110], 0.14 * vn(x, y, 140, 140, 15) + 0.04);
  },
  goldfloor(x, y, o) {                     // brushed gold planks, random lengths, each plank its own shade
    const P = 22, row = Math.floor(y / P), ly = y - row * P, cell = Math.floor(x / 40);
    let st = cell; for (let k = 0; k < 4 && ih(st, row, 16) > 0.45; k++) st--;
    if (ly < 1) { o[0] = 110; o[1] = 80; o[2] = 34; return; }
    if (x - st * 40 < 1 && ih(st, row, 16) <= 0.45) { o[0] = 120; o[1] = 88; o[2] = 38; return; }
    const t = ih(st, row, 17);
    put(o, [226, 178, 72], 0.8 + 0.24 * t + 0.18 * (vn(x, y, 60, 1.5, 18) - 0.5));
    const gl = vn(x + y * 0.6, y, 220, 6, 19); if (gl > 0.7) mix(o, [255, 240, 190], (gl - 0.7) * 1.4);   // light glancing off the metal
    if (ly === 1) mix(o, [255, 240, 200], 0.3);
  },
};
// ---------------------------------------------------------------- walls: crown moulding on top, skirting at the bottom, and on a tall
// enough wall a rail with framed panels under it. Panels are spaced to fit each wall exactly, so no two walls look pasted.
// fx(x, y, up, h, left, w, out): up = pixels from the wall's top (h = its height), left = from its left end (w = its width)
function wainscot(x, y, up, h, left, w, o, S) {
  const dn = h - 1 - up;
  if (up === 0) { put(o, S.metalD, 0.6); return; }
  if (up <= 2) { put(o, S.metal, up === 1 ? 1.12 : 1); return; }
  if (up === 3) { put(o, S.metalD, 1); return; }
  if (dn <= 8) {
    if (dn === 8) { put(o, S.metal, 1); return; }
    if (dn === 7) { put(o, S.metalD, 1); return; }
    put(o, S.skirt, dn === 0 ? 0.55 : 0.85 + 0.03 * dn); return;
  }
  const tall = h >= 44 && h <= 130, rail = Math.round(h * 0.5);       // big blocks (seen from above) just get crown and skirting
  if (tall && up >= rail - 1 && up <= rail + 2) {
    if (up === rail - 1) put(o, S.metal, 1.15); else if (up === rail) put(o, S.metal, 1); else if (up === rail + 1) put(o, S.metalD, 1); else { S.upper(x, y, up, left, w, o); put(o, o, 0.6); }
    return;
  }
  if (tall && up > rail + 2) {                                      // framed, raised panels
    const N = Math.max(1, Math.round(w / 92)), pw = w / N, px = left - Math.floor(left / pw) * pw;
    const top = rail + 3, bot = h - 10, py = up - top, ph = bot - top;
    const inX = px >= 6 && px <= pw - 7, inY = py >= 4 && py <= ph - 4;
    put(o, S.panel, 0.84 + 0.05 * vn(x, y, 40, 40, 21));
    if (inX && inY) {
      put(o, S.panel, 1 + 0.06 * (vn(x, y, 50, 50, 22) - 0.5));
      if (py <= 5 || px <= 7) put(o, S.panel, 1.32);                  // lit edges
      else if (py >= ph - 5 || px >= pw - 8) put(o, S.panel, 0.62);   // shaded edges
      if (S.inlay && (py === 8 || py === ph - 8) && px >= 10 && px <= pw - 11) put(o, S.metal, 0.85);
    }
    return;
  }
  if (up === 4) { S.upper(x, y, up, left, w, o); put(o, o, 0.6); return; }
  S.upper(x, y, up, left, w, o);
}
const GOLD = [222, 178, 86], GOLD_D = [140, 102, 40], SILVER = [206, 210, 228], SILVER_D = [112, 116, 140];
const velvetAt = (x, y, c, o, sd) => put(o, c, 0.84 + 0.24 * fbm(x, y, 34, sd) + 0.05 * (ih(x, y, sd + 1) - 0.5));
const WALL_STYLE = {
  velvet:    { metal: GOLD, metalD: GOLD_D, panel: [104, 24, 40], skirt: [44, 14, 22], inlay: true,
    upper: (x, y, up, l, w, o) => velvetAt(x, y, [150, 34, 54], o, 31) },
  midvelvet: { metal: SILVER, metalD: SILVER_D, panel: [38, 24, 62], skirt: [22, 16, 34],
    upper: (x, y, up, l, w, o) => { velvetAt(x, y, [52, 32, 82], o, 33); if (ih(x, y, 35) > 0.9978) { o[0] = 214; o[1] = 216; o[2] = 238; } } },
  jade:      { metal: GOLD, metalD: GOLD_D, panel: [30, 84, 66], skirt: [18, 42, 34], inlay: true,
    upper: (x, y, up, l, w, o) => marbleAt(x, y, 37, o, [52, 132, 104], [176, 236, 206], [24, 74, 56], 0.95) },
  noir:      { metal: [196, 44, 66], metalD: [104, 20, 36], panel: [32, 20, 26], skirt: [18, 12, 15],
    upper: (x, y, up, l, w, o) => {                                 // tufted wine-black leather with buttons
      const S = 26, u = ((x + y) % S + S) % S, v = ((x - y) % S + S) % S, e = Math.min(u, S - u, v, S - v);
      if (Math.min(u, S - u) < 2 && Math.min(v, S - v) < 2) { o[0] = 24; o[1] = 12; o[2] = 18; return; }
      put(o, [52, 26, 36], e < 1 ? 0.55 : 0.72 + 0.42 * Math.min(1, e / 9) + 0.06 * (vn(x, y, 24, 24, 39) - 0.5));
    } },
  blackgold: { metal: GOLD, metalD: GOLD_D, panel: [32, 30, 37], skirt: [16, 15, 19], inlay: true,
    upper: (x, y, up, l, w, o) => {                                 // matte black, a thin gold frieze
      put(o, [28, 26, 32], 0.9 + 0.14 * fbm(x, y, 60, 41));
      if (up === 8) mix(o, GOLD, 0.6);                              // a thin frieze line under the crown
    } },
};
const WALL_FX = {};
for (const k of Object.keys(WALL_STYLE)) WALL_FX[k] = (x, y, up, h, left, w, o) => wainscot(x, y, up, h, left, w, o, WALL_STYLE[k]);
for (const s of STYLES.floor) if (s.id === "carpet" || s.id === "gold") { s.fx = s.id === "gold" ? "goldfloor" : "carpet"; delete s.pat; }
STYLES.wall.push(
  { id: "velvet", name: "Velvet Red", fx: "velvet", price: 6000, lvl: 1, boost: ["flow", 0.08], luxe: true },
  { id: "midvelvet", name: "Midnight Velvet", fx: "midvelvet", price: 20000, lvl: 1, boost: ["flow", 0.12], luxe: true },
  { id: "jade", name: "Jade Marble", fx: "jade", price: 50000, lvl: 1, boost: ["flow", 0.16], luxe: true },
  { id: "noir", name: "Crimson Noir", fx: "noir", price: 120000, lvl: 1, boost: ["flow", 0.22], luxe: true },
  { id: "platinum", name: "Black & Gold", fx: "blackgold", price: 350000, lvl: 1, boost: ["flow", 0.3], luxe: true },
);
STYLES.desk.push(
  { id: "carbon", name: "Carbon Fibre", pat: "carbon", price: 10000, lvl: 1, boost: ["speed", 0.1], luxe: true },
  { id: "redcarbon", name: "Red Carbon", pat: "redcarbon", price: 35000, lvl: 1, boost: ["speed", 0.15], luxe: true },
  { id: "marble", name: "Marble Desks", pat: "marble", price: 70000, lvl: 1, boost: ["speed", 0.2], luxe: true },
  { id: "purplecarbon", name: "Purple Carbon", pat: "purplecarbon", price: 160000, lvl: 1, boost: ["speed", 0.3], luxe: true },
  { id: "diamond", name: "Black Diamond Desks", pat: "blackdiamond", price: 450000, lvl: 1, boost: ["speed", 0.4], luxe: true },
);

const Boost = {
  sum(k) {                             // one kind of bonus from everything you own (luxe decor counts while it's placed)
    const sv = G.save; if (!sv) return 0;
    let v = 0;
    for (const o of sv.decor || []) { const L = Luxe.def(o.id); if (L && L.k === k) v += L.v * Luxe.lv(o.id); }
    for (const kind of ["floor", "wall", "desk"]) { const s = Office.def(kind, (sv.style || {})[kind]); if (s && s.boost && s.boost[0] === k) v += s.boost[1]; }
    for (let i = 1; i <= (sv.manager || 0); i++) { const m = MANAGER_LV[i]; if (m && m.k === k) v += m.v; }
    for (const [id, S] of Object.entries(SERVICES)) if (S.k === k && sv.services && sv.services[id]) v += S.v;
    const bf = (G.today && G.today.buff) || {};                       // today's extras from Zeko's
    for (const x of SNACKS) if (x.buff && x.buff[0] === k && bf[x.id]) v += x.buff[1];
    return v;
  },
  mult(k) { return 1 + Boost.sum(k); },
  pills() {                            // what all your stuff adds up to, as small pills
    return Object.keys(BOOST).map((k) => [k, Boost.sum(k)]).filter(([, v]) => v > 0).map(([k, v]) => `<i class="bpill">${boostText(k, v)}</i>`).join("");
  },
};

const Luxe = {
  size: {},
  async load(jobs) {
    Luxe.size = await (await fetch("assets/shop/luxe.json?v=1")).json();
    for (const L of LUXE) {
      const [w, h] = Luxe.size[L.id] || [60, 60];
      Object.assign(L, { day: 1, w, h, luxe: true, flat: !!L.flat });
      jobs.push(loadImg(`assets/shop/luxe/${L.id}.png?v=1`).then((i) => { Shop.img[L.id] = i; }));
    }
  },
  def(id) { return LUXE.find((x) => x.id === id); },
  lv(id) { return (G.save.luxe && G.save.luxe[id]) || 0; },
  upCost(id) { const L = Luxe.def(id), n = Luxe.lv(id); return Math.round(L.price * 0.5 * n); },        // ½, 1, 1½, 2 × the price
  placed(id) { return (G.save.decor || []).some((o) => o.id === id); },
  init() {
    const sv = G.save;
    sv.luxe = sv.luxe || {}; sv.setup = sv.setup || {}; sv.turbo = sv.turbo || {};
    const all = sv.fresh || {};                                         // decor and luxe moved into the Decor window: so do their "new" marks
    for (const k of Object.keys(all)) if (/^shop:(decor|luxe):/.test(k)) { all["office:" + k.slice(5)] = 1; delete all[k]; }
    const KEYS = ["office:luxe:popcorn", "office:luxe:espresso", "shop:luxe:popcorn", "shop:luxe:espresso", "agency:desks:all", "office:floor:marble", "office:wall:velvet", "office:desk:carbon", "agency:services:manager4", "agency:team:turbo"];
    const fresh = sv.day <= 1 && !(sv.clientsTotal > 1);              // a brand-new game: nothing here is "new" to you
    if (fresh && !sv.luxeClean) { sv.luxeClean = true; for (const k of KEYS) delete (sv.fresh || {})[k]; }   // (undo the alerts the first version gave new games)
    if (!sv.darkLuxe) {                // the dark premium styles: point at them once
      sv.darkLuxe = true;
      if (!fresh) for (const k of ["floor:blackmarble", "floor:obsidian", "wall:midvelvet", "wall:noir", "desk:redcarbon", "desk:purplecarbon"]) Fresh.add("office:" + k);
    }
    if (!sv.luxeSeen) {                // an older save, the first time: point at everything new
      sv.luxeSeen = true; if (fresh) return;
      Fresh.add("office:luxe:popcorn"); Fresh.add("office:luxe:espresso"); Fresh.add("agency:desks:all");
      Fresh.add("office:floor:marble"); Fresh.add("office:wall:velvet"); Fresh.add("office:desk:carbon");
      if ((sv.manager || 0) >= 3) Fresh.add("agency:services:manager4");
      if (TEAM_ORDER.some((n) => Agency.lv(n) >= 5)) Fresh.add("agency:team:turbo");
    }
  },

  // ---------------------------------------------------------------- teammates: speed levels and desk setups
  turbo(n) { return (G.save.turbo && G.save.turbo[n]) || 0; },
  setup(n) { return (G.save.setup && G.save.setup[n]) || 0; },
  autoTime(n) { return Math.max(3, TURBO_TIME[Math.min(Luxe.turbo(n), TURBO_TIME.length - 1)] / (1 + 0.5 * Boost.sum("speed"))); },   // speed bonuses count half here
  setupBonus(p) { const ts = p.stages.flat(); return 1 + ts.reduce((s, t) => s + SETUPS[Luxe.setup(t.who)].pay, 0) / ts.length; },

  // ---------------------------------------------------------------- 💵 money that comes in by itself
  tick(dt) {
    const c = Boost.sum("cash"); if (!c) return;
    Luxe.acc = (Luxe.acc || 0) + c * dt * MIN_PER_SEC; Luxe.clock = (Luxe.clock || 0) + dt;
    if (Luxe.acc >= 1) { const n = Math.floor(Luxe.acc); Luxe.acc -= n; G.save.money += n; Luxe.pend = (Luxe.pend || 0) + n; }
    if (Luxe.clock >= 5 && Luxe.pend) {
      Luxe.clock = 0; updateHUD();
      const src = (G.save.decor || []).filter((o) => { const L = Luxe.def(o.id); return L && L.k === "cash"; }), o = src[Math.floor(Math.random() * src.length)];
      if (o) floatText(o.x, o.y - Luxe.def(o.id).h - 10, `+${money(Luxe.pend)}`, "#9be7b8");
      else floatText(G.player.x, G.player.y - 200, `+${money(Luxe.pend)}`, "#9be7b8");
      Luxe.pend = 0;
    }
  },

  // ---------------------------------------------------------------- the desk upgrades you can actually see
  // L1 red gaming chair · L2 an extra monitor · L3 a PC tower with glowing fans · L4 RGB strip on the desk
  // L5 everything gold · L6 everything diamond-blue (+ sparkles)
  chairPal(L) {
    return L >= 6 ? [[30, 100, 140], [90, 200, 240], [225, 250, 255]] : L >= 5 ? [[110, 70, 10], [222, 160, 30], [255, 228, 120]]
      : L >= 4 ? [[45, 22, 80], [125, 65, 205], [205, 160, 255]] : [[72, 16, 26], [184, 38, 52], [255, 116, 112]];
  },
  palKey(L) { return L >= 6 ? 6 : L >= 5 ? 5 : L >= 4 ? 4 : 1; },
  recolor(img, sx, sy, w, h, pal) {        // dark grey chair pixels -> the new colour, everything else see-through
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d"); g.drawImage(img, sx, sy, w, h, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h), p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      const r = p[i], gg = p[i + 1], b = p[i + 2], lum = (r + gg + b) / 3;
      if (!p[i + 3] || Math.max(r, gg, b) - Math.min(r, gg, b) > 32 || lum < 34 || lum > 126) { p[i + 3] = 0; continue; }
      const t = Math.min(1, (lum - 34) / 88), A = t < 0.5 ? pal[0] : pal[1], B = t < 0.5 ? pal[1] : pal[2], k = t < 0.5 ? t * 2 : (t - 0.5) * 2;
      p[i] = A[0] + (B[0] - A[0]) * k; p[i + 1] = A[1] + (B[1] - A[1]) * k; p[i + 2] = A[2] + (B[2] - A[2]) * k;
    }
    g.putImageData(d, 0, 0); return c;
  },
  _cc: {},
  chairMap(n, L) {                          // the chair as it is painted on the map, recoloured
    const D = DESK_FX[n], key = n + "|m|" + Luxe.palKey(L);
    if (!Luxe._cc[key]) { const [x0, y0, x1, y1] = D.chair; Luxe._cc[key] = Luxe.recolor(G.img.map, x0, y0, x1 - x0, y1 - y0, Luxe.chairPal(L)); }
    return Luxe._cc[key];
  },
  chairImg(n) {                             // the front half of a back-facing desk chair (drawn over the person)
    const L = G.save ? Luxe.setup(n) : 0, ci = G.img[n + "_chair"];
    if (!L || !ci || !DESK_FX[n]) return ci;
    const key = n + "|c|" + Luxe.palKey(L);
    if (!Luxe._cc[key]) {
      const base = document.createElement("canvas"); base.width = ci.width; base.height = ci.height;
      const g = base.getContext("2d"); g.drawImage(ci, 0, 0); g.drawImage(Luxe.recolor(ci, 0, 0, ci.width, ci.height, Luxe.chairPal(L)), 0, 0);
      Luxe._cc[key] = base;
    }
    return Luxe._cc[key];
  },
  drawGlows(t) {
    const { s, ox, oy } = view, INK = "#1d1824";
    const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(ox + x * s, oy + y * s, w * s, h * s); };
    TEAM_ORDER.forEach((n, i) => {
      const L = Luxe.setup(n), D = DESK_FX[n]; if (!L || !D) return;
      const gold = L >= 5 && L < 6, ice = L >= 6;
      const bezel = ice ? "#8fe3ff" : gold ? "#e0a82a" : "#596072", hue = (t * 120 + i * 45) % 360;
      const fan = L === 3 ? "#56e0ff" : L === 4 ? `hsl(${hue},95%,60%)` : gold ? "#ffd75e" : ice ? "#d4f8ff" : "#56e0ff";
      // 4+ · light strip along the whole edge of the desk: a flowing rainbow (gold / ice later), a bright pulse running
      // along it and a soft pool of light on the floor underneath. Drawn before the chair, so the chair stands in front.
      if (L >= 4) {
        const [x0, y0, x1, y1] = D.led, hor = x1 - x0 >= y1 - y0, len = Math.max(x1 - x0, y1 - y0), step = 3;
        const col = (k, l) => L === 4 ? `hsl(${(hue * 1.6 + k * 1.4) % 360},100%,${l}%)` : gold ? `hsl(${42 + 6 * Math.sin(k / 18 + t * 3)},95%,${l}%)` : `hsl(${190 + 8 * Math.sin(k / 18 + t * 3)},95%,${l + 6}%)`;
        const g = hor ? ctx.createLinearGradient(0, oy + y0 * s, 0, oy + (y0 + 26) * s) : ctx.createLinearGradient(ox + x0 * s, 0, ox + (x0 + 26) * s, 0);
        g.addColorStop(0, L === 4 ? `hsla(${(hue * 1.6 + len * 0.7) % 360},100%,60%,.30)` : gold ? "rgba(255,200,80,.28)" : "rgba(140,230,255,.28)"); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        if (hor) ctx.fillRect(ox + x0 * s, oy + (y0 + 1) * s, len * s, 26 * s); else ctx.fillRect(ox + (x0 + 1) * s, oy + y0 * s, 26 * s, len * s);
        const head = ((t * 160) % (len + 60)) - 30;                 // the running pulse
        ctx.save(); ctx.shadowBlur = 14 * s;
        for (let k = 0; k < len; k += step) {
          const near = Math.max(0, 1 - Math.abs(k - head) / 26), c = col(k, 58 + near * 34);
          ctx.shadowColor = col(k, 60);
          if (hor) R(x0 + k, y0 - 2, Math.min(step, len - k), 4, c); else R(x0 - 2, y0 + k, 4, Math.min(step, len - k), c);
        }
        ctx.restore();
        const nb = hor ? [[x0, y0], [x1, y0]] : [[x0, y0], [x0, y1]];  // little end caps
        nb.forEach(([ex, ey]) => R(ex - 2, ey - 3, 4, 6, INK));
      }
      // 1 · the chair
      const cm = Luxe.chairMap(n, L);
      ctx.drawImage(cm, ox + D.chair[0] * s, oy + D.chair[1] * s, cm.width * s, cm.height * s);
      // 2+ · an extra monitor
      if (L >= 2) {
        const [mx, mb] = D.mon;
        if (D.face === "up") {                // seen from the front
          const y0 = mb - 42;
          R(mx + 9, y0 + 33, 9, 6, INK); R(mx + 3, y0 + 39, 21, 3, INK);
          R(mx, y0, 27, 34, INK); R(mx + 3, y0 + 3, 21, 28, bezel); R(mx + 6, y0 + 6, 15, 22, "#bfe6f7");
          R(mx + 8, y0 + 10, 9, 2, "#3aa0ff"); R(mx + 8, y0 + 15, 6, 2, "#ff7aa8"); R(mx + 8, y0 + 20, 10, 2, "#3aa0ff");
          R(mx + 17, y0 + 6, 3, 8, "rgba(255,255,255,.7)");
        } else {                              // seen edge-on from above, screen towards the person
          const y0 = mb - 54, back = D.face === "left" ? -6 : 12;
          R(mx + back, y0 + 20, 6, 14, INK);
          R(mx, y0, 12, 54, INK); R(mx + 3, y0 + 3, 6, 48, gold || ice ? bezel : "#e3eaee");
          R(D.face === "left" ? mx + 9 : mx, y0 + 3, 3, 48, "#7fd3ff");
        }
      }
      // 3+ · PC tower with glowing fans
      if (L >= 3) {
        const [px, pb] = D.pc, y0 = pb - 42;
        ctx.fillStyle = "rgba(43,34,48,.22)"; ctx.beginPath(); ctx.ellipse(ox + (px + 12) * s, oy + pb * s, 16 * s, 4 * s, 0, 0, 6.3); ctx.fill();
        R(px, y0, 24, 42, INK); R(px + 3, y0 + 3, 18, 36, ice ? "#8fe3ff" : gold ? "#e0a82a" : "#3a3446");
        R(px + 6, y0 + 6, 12, 24, "#1b1630");
        ctx.save(); ctx.shadowColor = fan; ctx.shadowBlur = 10 * s;
        R(px + 7, y0 + 8, 10, 9, fan); R(px + 7, y0 + 19, 10, 9, fan); R(px + 15, y0 + 33, 3, 3, fan);
        ctx.restore();
      }
      if (L >= 5) for (let k = 0; k < 2; k++) {          // gold and diamond desks sparkle
        const cx = (D.chair[0] + D.chair[2]) / 2, cy = D.chair[1];
        const ph = (t * 0.5 + k / 2 + i * 0.13) % 1, a = k * 3.1 + t * 0.4;
        ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.font = `${16 * s}px sans-serif`; ctx.textAlign = "center";
        ctx.fillText(ice ? "💎" : "✨", ox + (cx + Math.cos(a) * 70) * s, oy + (cy - 20 - ph * 30) * s);
        ctx.globalAlpha = 1;
      }
    });
  },
  sparkle(o, d, t) {                   // drawn after a luxe item: a tiny glint now and then, more at higher levels
    const n = Luxe.lv(o.id); if (!n) return;
    const { s, ox, oy } = view, ph = (t * 0.45 + (o.x % 97) / 97) % 1; if (ph > 0.35) return;
    const k = Math.sin(ph / 0.35 * Math.PI), gx = o.x - d.w * 0.3 + ((o.x * 7) % 1 + ph) * d.w * 0.6, gy = o.y - d.h * (0.55 + 0.3 * Math.sin(o.x));
    ctx.globalAlpha = k; ctx.fillStyle = "#fffbe6"; const r = (3 + n) * s * k;
    ctx.fillRect(ox + gx * s - r, oy + gy * s - s, r * 2, 2 * s); ctx.fillRect(ox + gx * s - s, oy + gy * s - r, 2 * s, r * 2);
    ctx.globalAlpha = 1;
  },

  // ---------------------------------------------------------------- Decor → 💎 Luxe
  renderTab(body) {
    const sv = G.save, isNew = (id) => Fresh.has(`office:luxe:${id}`);
    const cards = [...LUXE].sort((a, b) => (Luxe.lv(a.id) ? 0 : 1) - (Luxe.lv(b.id) ? 0 : 1)).map((L) => {
      const n = Luxe.lv(L.id), inBag = (sv.decorBag[L.id] || 0) > 0, on = Luxe.placed(L.id);
      const stars = n ? `<span class="lx-stars">${"★".repeat(n)}${"☆".repeat(LUXE_MAX - n)}</span>` : "";
      const line = `<span class="lx-boost">${boostText(L.k, L.v * Math.max(1, n))}</span>${stars}${n && !on ? `<span class="lx-off">Place it to turn it on</span>` : ""}`;
      let act;
      if (!n) act = `<button class="sbuy" data-lbuy="${L.id}" ${sv.money < L.price ? "disabled" : ""}>${bigMoney(L.price)}</button>`;
      else {
        const up = n < LUXE_MAX ? `<button class="sbuy" data-lup="${L.id}" ${sv.money < Luxe.upCost(L.id) ? "disabled" : ""}>⬆ ${bigMoney(Luxe.upCost(L.id))}</button>` : `<span class="done-tag">✓ Max</span>`;
        act = (inBag ? `<button class="suse" data-place="${L.id}">Place</button>` : "") + up;
      }
      return Shop.card({ img: Shop.img[L.id].src, name: L.name, line, act, count: 0, cls: "lx " + (n ? "owned" : ""), fresh: isNew(L.id) });
    });
    const pills = Boost.pills();
    body.innerHTML = `<div class="hintline lx-head"><span>${pills || "Big spends. Real bonuses. Upgrade each one 5 times."}</span></div><div class="c2-grid">${cards.join("")}</div>`;
    body.querySelectorAll("[data-lbuy]").forEach((b) => b.onclick = () => Luxe.buy(b.dataset.lbuy));
    body.querySelectorAll("[data-lup]").forEach((b) => b.onclick = () => Luxe.upgrade(b.dataset.lup));
  },
  buy(id) {
    const sv = G.save, L = Luxe.def(id);
    if (Luxe.lv(id) || sv.money < L.price) return;
    sv.money -= L.price; sv.luxe[id] = 1; sv.decorBag[id] = 1; sfx("done"); Prog.ev("buy"); saveProgress(); updateHUD();
    toast(`💎 <b>${L.name}</b> is yours! Place it to get ${boostText(L.k, L.v)}.`);
    Shop.close(); Shop.startPlacing(id);
  },
  upgrade(id) {
    const sv = G.save, L = Luxe.def(id), n = Luxe.lv(id), c = Luxe.upCost(id);
    if (!n || n >= LUXE_MAX || sv.money < c) return;
    sv.money -= c; sv.luxe[id] = n + 1; sfx("done"); saveProgress(); updateHUD();
    toast(`⬆️ <b>${L.name}</b> is level ${n + 1}: ${boostText(L.k, L.v * (n + 1))}`);
    Shop.refresh();
  },

  // ---------------------------------------------------------------- Agency → 🖥️ Desks
  renderDesks(body) {
    body.innerHTML = `<div class="tm2-grid">${TEAM_ORDER.map((n) => {
      const L = Luxe.setup(n), cur = SETUPS[L], nx = SETUPS[L + 1];
      return `<div class="tm2 ds ${nx ? "" : "maxed"}"><img src="${portraitURL(n)}" alt=""><b>${n}</b>
        <span class="ds-now">${cur.icon} ${cur.name}</span>
        <small>${cur.pay ? `💰 +${Math.round(cur.pay * 100)}% on their tasks` : "No bonus yet"}</small>
        ${nx ? `<small class="ds-next">Next: ${nx.icon} ${nx.name} · +${Math.round(nx.pay * 100)}%</small>
          <button class="sbuy" data-setup="${n}" ${G.save.money < nx.cost ? "disabled" : ""}>${bigMoney(nx.cost)}</button>` : `<span class="done-tag">✓ Best desk</span>`}</div>`;
    }).join("")}</div>`;
    body.querySelectorAll("[data-setup]").forEach((b) => b.onclick = () => Luxe.buySetup(b.dataset.setup));
  },
  buySetup(n) {
    const sv = G.save, L = Luxe.setup(n), nx = SETUPS[L + 1];
    if (!nx || sv.money < nx.cost) return;
    sv.money -= nx.cost; sv.setup[n] = L + 1; sfx("done"); Prog.ev("buy"); saveProgress(); updateHUD();
    toast(`${nx.icon} <b>${n}</b> got a ${nx.name}! Their tasks pay +${Math.round(nx.pay * 100)}%.`);
    Agency.open();
  },
  turboCard(n) {                       // the bottom of a maxed teammate's card in Agency → Team
    const k = Luxe.turbo(n), c = TURBO_COST[k];
    return `<small>⚡ Speed ${k}/${TURBO_COST.length} · a task in ${Luxe.autoTime(n).toFixed(1)}s</small>` +
      (c ? `<button class="sbuy" data-turbo="${n}" ${G.save.money < c ? "disabled" : ""}>⚡ ${bigMoney(c)}</button>` : `<span class="done-tag">✓ Top speed</span>`);
  },
  buyTurbo(n) {
    const sv = G.save, k = Luxe.turbo(n), c = TURBO_COST[k];
    if (c == null || sv.money < c || Agency.lv(n) < 5) return;
    sv.money -= c; sv.turbo[n] = k + 1; sfx("done"); Prog.ev("buy"); saveProgress(); updateHUD();
    toast(`⚡ <b>${n}</b> is speed ${k + 1}: a task in ${Luxe.autoTime(n).toFixed(1)}s.`);
    Agency.open();
  },
};
