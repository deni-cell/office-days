// Office Days — the long game. Everything in here costs a lot and pays you back:
//   · Luxe decor (Zeko's → Luxe): one of each, a real bonus while it stands in the office, 5 levels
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
  { id: "popcorn",   name: "Popcorn Machine",  price: 4000,     k: "xp",    v: 0.08 },
  { id: "espresso",  name: "Espresso Bar",     price: 8000,     k: "calm",  v: 0.08 },
  { id: "moneytree", name: "Money Tree",       price: 15000,    k: "cash",  v: 4 },
  { id: "massage",   name: "Massage Chair",    price: 30000,    k: "speed", v: 0.06 },
  { id: "server",    name: "Server Rack",      price: 60000,    k: "speed", v: 0.08 },
  { id: "koi",       name: "Koi Pond",         price: 120000,   k: "flow",  v: 0.06, flat: true },
  { id: "statue",    name: "Golden Nona",      price: 250000,   k: "pay",   v: 0.06 },
  { id: "atm",       name: "Gold ATM",         price: 500000,   k: "cash",  v: 40 },
  { id: "robot",     name: "Robo Intern",      price: 1000000,  k: "speed", v: 0.12 },
  { id: "rope",      name: "Velvet Rope",      price: 2500000,  k: "vip",   v: 0.25 },
  { id: "piano",     name: "Grand Piano",      price: 5000000,  k: "pay",   v: 0.1 },
  { id: "fountain",  name: "Diamond Fountain", price: 10000000, k: "flow",  v: 0.12 },
  { id: "throne",    name: "Golden Throne",    price: 25000000, k: "pay",   v: 0.2 },
];
const LUXE_MAX = 5;

// ---------------------------------------------------------------- desk setups: every teammate's own desk, raises the pay on their tasks
const SETUPS = [
  { name: "Starter desk",      icon: "🪑", cost: 0,       pay: 0 },
  { name: "Comfy Chair",       icon: "💺", cost: 1500,    pay: 0.10, glow: "#3aa0ff" },
  { name: "Dual Monitors",     icon: "🖥️", cost: 6000,    pay: 0.25, glow: "#25cf74" },
  { name: "Beast PC",          icon: "💻", cost: 25000,   pay: 0.45, glow: "#a35cff" },
  { name: "RGB Battlestation", icon: "🌈", cost: 100000,  pay: 0.70, glow: "rgb" },
  { name: "Gold Setup",        icon: "🥇", cost: 400000,  pay: 1.00, glow: "#ffb400" },
  { name: "Diamond Setup",     icon: "💎", cost: 1600000, pay: 1.50, glow: "#2fd3ff" },
];
// ---------------------------------------------------------------- speed levels for a maxed (Lv 5) teammate: each one makes their tasks 20% quicker
const TURBO_COST = [3000, 7500, 18000, 45000, 110000, 270000, 650000, 1600000, 4000000, 10000000];

// ---------------------------------------------------------------- the manager's long road (levels 4-10)
MANAGER_LV.push(
  { cost: 10000,   need: 1, text: "Hangs up flyers: clients come 15% more often", k: "flow", v: 0.15 },
  { cost: 30000,   need: 1, text: "Keeps the team focused: everyone works 15% faster", k: "speed", v: 0.15 },
  { cost: 90000,   need: 1, text: "Haggles for you: every client pays +15%", k: "pay", v: 0.15 },
  { cost: 250000,  need: 1, text: "Hunts VIPs: twice as many walk in", k: "vip", v: 1 },
  { cost: 700000,  need: 1, text: "Invests your money: +$60 a minute", k: "cash", v: 60 },
  { cost: 2000000, need: 1, text: "Runs ads: clients come 25% more often", k: "flow", v: 0.25 },
  { cost: 6000000, need: 1, text: "Becomes your partner: every client pays +30%", k: "pay", v: 0.3 },
);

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
  diamond: () => tileCanvas(96, 96, (x) => {
    x.fillStyle = "#d8f4ff"; x.fillRect(0, 0, 96, 96);
    const cols = ["#bfeaff", "#eafaff", "#a6e0fb", "#ffffff"];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const X = i * 24, Y = j * 24;
      x.fillStyle = cols[(i + j * 3) % 4]; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + 24, Y); x.lineTo(X + 12, Y + 12); x.fill();
      x.fillStyle = cols[(i * 3 + j + 1) % 4]; x.beginPath(); x.moveTo(X, Y + 24); x.lineTo(X + 24, Y + 24); x.lineTo(X + 12, Y + 12); x.fill();
    }
    x.fillStyle = "#ffffff"; for (const [a, b] of [[14, 20], [62, 50], [38, 80], [84, 12]]) { x.fillRect(a - 4, b, 9, 2); x.fillRect(a, b - 4, 2, 9); }
    x.fillStyle = "rgba(90,160,200,.35)"; x.fillRect(0, 0, 96, 2); x.fillRect(0, 0, 2, 96);
  }),
  carbon: () => tileCanvas(32, 32, (x) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      x.fillStyle = (i + j) % 2 ? "#2c2c36" : "#3c3c4a"; x.fillRect(i * 8, j * 8, 8, 8);
      x.fillStyle = "rgba(255,255,255,.08)"; (i + j) % 2 ? x.fillRect(i * 8, j * 8, 8, 2) : x.fillRect(i * 8, j * 8, 2, 8);
    }
  }),
});
STYLES.floor.push(
  { id: "marble", name: "White Marble", pat: "marble", price: 15000, lvl: 1, boost: ["pay", 0.05], luxe: true },
  { id: "rosegold", name: "Rose Gold Tiles", pat: "rosegold", price: 150000, lvl: 1, boost: ["pay", 0.12], luxe: true },
  { id: "diamond", name: "Diamond Floor", pat: "diamond", price: 1500000, lvl: 1, boost: ["pay", 0.25], luxe: true },
);
STYLES.wall.push(
  { id: "velvet", name: "Velvet Red", c: [150, 34, 54], price: 12000, lvl: 1, boost: ["flow", 0.08], luxe: true },
  { id: "jade", name: "Jade Marble", pat: "jade", price: 120000, lvl: 1, boost: ["flow", 0.16], luxe: true },
  { id: "platinum", name: "Platinum", c: [218, 224, 234], price: 1200000, lvl: 1, boost: ["flow", 0.3], luxe: true },
);
STYLES.desk.push(
  { id: "carbon", name: "Carbon Fibre", pat: "carbon", price: 18000, lvl: 1, boost: ["speed", 0.1], luxe: true },
  { id: "marble", name: "Marble Desks", pat: "marble", price: 160000, lvl: 1, boost: ["speed", 0.2], luxe: true },
  { id: "diamond", name: "Diamond Desks", pat: "diamond", price: 1800000, lvl: 1, boost: ["speed", 0.4], luxe: true },
);

const Boost = {
  sum(k) {                             // one kind of bonus from everything you own (luxe decor counts while it's placed)
    const sv = G.save; if (!sv) return 0;
    let v = 0;
    for (const o of sv.decor || []) { const L = Luxe.def(o.id); if (L && L.k === k) v += L.v * Luxe.lv(o.id); }
    for (const kind of ["floor", "wall", "desk"]) { const s = Office.def(kind, (sv.style || {})[kind]); if (s && s.boost && s.boost[0] === k) v += s.boost[1]; }
    for (let i = 4; i <= (sv.manager || 0); i++) { const m = MANAGER_LV[i]; if (m && m.k === k) v += m.v; }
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
  upCost(id) { const L = Luxe.def(id), n = Luxe.lv(id); return Math.round(L.price * 1.5 * Math.pow(2, n - 1)); },
  placed(id) { return (G.save.decor || []).some((o) => o.id === id); },
  init() {
    const sv = G.save;
    sv.luxe = sv.luxe || {}; sv.setup = sv.setup || {}; sv.turbo = sv.turbo || {};
    const KEYS = ["shop:luxe:popcorn", "shop:luxe:espresso", "agency:desks:all", "office:floor:marble", "office:wall:velvet", "office:desk:carbon", "agency:services:manager4", "agency:team:turbo"];
    const fresh = sv.day <= 1 && !(sv.clientsTotal > 1);              // a brand-new game: nothing here is "new" to you
    if (fresh && !sv.luxeClean) { sv.luxeClean = true; for (const k of KEYS) delete (sv.fresh || {})[k]; }   // (undo the alerts the first version gave new games)
    if (!sv.luxeSeen) {                // an older save, the first time: point at everything new
      sv.luxeSeen = true; if (fresh) return;
      Fresh.add("shop:luxe:popcorn"); Fresh.add("shop:luxe:espresso"); Fresh.add("agency:desks:all");
      Fresh.add("office:floor:marble"); Fresh.add("office:wall:velvet"); Fresh.add("office:desk:carbon");
      if ((sv.manager || 0) >= 3) Fresh.add("agency:services:manager4");
      if (TEAM_ORDER.some((n) => Agency.lv(n) >= 5)) Fresh.add("agency:team:turbo");
    }
  },

  // ---------------------------------------------------------------- teammates: speed levels and desk setups
  turbo(n) { return (G.save.turbo && G.save.turbo[n]) || 0; },
  setup(n) { return (G.save.setup && G.save.setup[n]) || 0; },
  autoTime(n) { return Math.max(0.4, AUTO_TIME * Math.pow(0.8, Luxe.turbo(n)) / Boost.mult("speed")); },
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

  // ---------------------------------------------------------------- a soft glow under every upgraded desk, sparkles on luxe decor
  drawGlows(t) {
    const { s, ox, oy } = view;
    TEAM_ORDER.forEach((n, i) => {
      const L = Luxe.setup(n); if (!L) return;
      const w = G.world.npcs[n], S1 = SETUPS[L], cx = w.sitX + 72, cy = w.sitY + 160, pulse = 0.7 + 0.3 * Math.sin(t * 2.4 + i);
      const col = S1.glow === "rgb" ? `hsl(${(t * 90 + i * 40) % 360},95%,55%)` : S1.glow;
      const R = (64 + L * 6) * s;                         // a glowing ring on the floor around their chair: the better the desk, the bigger
      ctx.save(); ctx.translate(ox + cx * s, oy + cy * s); ctx.scale(1, 0.34);
      const g = ctx.createRadialGradient(0, 0, R * 0.2, 0, 0, R);
      g.addColorStop(0, col); g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.globalAlpha = 0.45 * pulse; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.3); ctx.fill();
      ctx.globalAlpha = 0.9; ctx.lineWidth = 9 * s; ctx.strokeStyle = "rgba(43,34,48,.55)"; ctx.beginPath(); ctx.arc(0, 0, R * 0.92, 0, 6.3); ctx.stroke();
      ctx.lineWidth = 5 * s; ctx.strokeStyle = col; ctx.globalAlpha = 0.6 + 0.4 * pulse; ctx.stroke(); ctx.restore();
      if (L >= 5) for (let k = 0; k < 2; k++) {               // gold and diamond desks sparkle
        const ph = (t * 0.5 + k / 2 + i * 0.13) % 1, a = k * 3.1 + t * 0.4;
        ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.font = `${16 * s}px sans-serif`; ctx.textAlign = "center";
        ctx.fillText(L >= 6 ? "💎" : "✨", ox + (cx + Math.cos(a) * 80) * s, oy + (cy - 40 - ph * 30) * s);
      }
      ctx.globalAlpha = 1;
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

  // ---------------------------------------------------------------- Zeko's → 💎 Luxe
  renderTab(body) {
    const sv = G.save, isNew = (id) => Fresh.has(`shop:luxe:${id}`);
    const cards = LUXE.map((L) => {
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
