// Office Days — main game: world, movement, team, clients, projects, day cycle, saving.
"use strict";

const S = 3, FW = 48, FH = 64, CELL = 8;
const MAP_W = 2688, MAP_H = 1520;
const DOOR = { x: 2305, y: 48 };
const WAIT_SPOTS = [{ x: 1990, y: 470 }, { x: 2566, y: 448 }];
const COFFEE = { x: 2018, y: 604 };                         // stand here to use the coffee machine on the counter
const WATER = [{ x: 2575, y: 604 }, { x: 420, y: 660 }];     // the two water machines
const WC = [{ x0: 2272, y0: 798, x1: 2688, y1: 882, who: "f" }, { x0: 2272, y0: 990, x1: 2688, y1: 1086, who: "m" }];
const inWC = (x, y) => WC.findIndex((r) => x > r.x0 - 4 && x < r.x1 && y > r.y0 && y < r.y1 + 8);
const myWC = () => (G.save && G.save.char === "Medina" ? "f" : "m");
function wrongWC(x, y) {          // standing in (or in the doorway of) the bathroom you're not allowed in
  return WC.some((r) => r.who !== myWC() && x > r.x0 - 40 && x < r.x1 && y > r.y0 - 4 && y < r.y1 + 10);
}
let wcWarned = 0;
function playerFree(x, y) {
  if (!feetFree(x, y)) return false;
  if (wrongWC(x, y)) {
    if (performance.now() - wcWarned > 4000) { wcWarned = performance.now(); toast(myWC() === "m" ? "🚺 That's the women's bathroom." : "🚹 That's the men's bathroom."); }
    return false;
  }
  return true;
}
const COUCH = { x: 2535, y: 1360 };
const COUCH_SEAT = { x: 2628, y: 1372 };     // hip position when sitting
const PONG = { x: 1290, y: 150 };
const DAY_START = 9 * 60, DAY_END = 18 * 60, LAST_CLIENT = 16 * 60 + 30;
const MIN_PER_SEC = 1;                 // game minutes per real second (9 hours = 9 minutes)
const SAVE_KEY = "officeDays.save.v1";
const dayGoal = (d) => [3, 4, 5, 6, 7][d - 1] || 7 + (d - 5);   // clients needed to finish the day

const G = {
  state: "loading", modal: false, keys: {}, img: {}, world: null,
  walk: null, gw: 0, gh: 0, free: null,
  player: null, clients: [], projects: [], usedSprites: new Set(),
  clock: DAY_START, energy: 100, nextSpawn: 0, nextId: 1, tiredShown: false,
  save: null, today: null, prompt: null, hudTimer: 0, tutorial: 0, time: 0, npc: {}, guide: null, sitting: null,
};

// ================================================================== helpers
const $ = (s) => document.querySelector(s);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmtTime = (m) => { const h = Math.floor(m / 60), mm = Math.floor(m % 60); return `${h}:${String(mm).padStart(2, "0")}`; };
const money = (n) => "$" + Math.round(n).toLocaleString();
const stars = (score) => score >= 0.85 ? 3 : score >= 0.55 ? 2 : 1;
const starStr = (n) => "★".repeat(n) + "☆".repeat(3 - n);
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? "");

function loadImg(src) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("missing " + src)); i.src = src; });
}

// ---------- sound (tiny synth blips, no files)
let AC = null;
function sfx(kind) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { pop: [660], ok: [523, 784], coin: [988, 1319], step: [440], bad: [220], done: [523, 659, 784, 1047], tick: [880] }[kind] || [600];
    notes.forEach((f, i) => {
      const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + i * 0.08;
      o.type = kind === "bad" ? "sawtooth" : "triangle"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(kind === "tick" ? 0.05 : 0.09, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o.connect(g).connect(AC.destination); o.start(t); o.stop(t + 0.18);
    });
  } catch (e) { /* audio blocked: fine */ }
}

// ---------- portraits (head crop of the idle front frame)
const portraitCache = {};
function portraitCanvas(img, size = 80) {
  const c = document.createElement("canvas"); c.width = c.height = size;
  const x = c.getContext("2d"); x.imageSmoothingEnabled = false;
  x.drawImage(img, 4, 2, 40, 40, 0, 0, size, size);
  return c;
}
function portraitURL(name) {
  if (!portraitCache[name]) portraitCache[name] = portraitCanvas(G.img[name], 52).toDataURL();
  return portraitCache[name];
}
function clientPortraitURL(idx) {
  const k = "client" + idx;
  if (!portraitCache[k]) portraitCache[k] = portraitCanvas(G.img.clients[idx], 52).toDataURL();
  return portraitCache[k];
}

// ================================================================== UI: toasts, modal, dialog
function toast(text) {
  const d = document.createElement("div"); d.className = "toast"; d.innerHTML = text;
  $("#toasts").appendChild(d); setTimeout(() => d.remove(), 3300);
}
function showModal(html) {
  $("#modal").hidden = false; $("#modal-card").innerHTML = html; G.modal = true; G.keys = {};
  return $("#modal-card");
}
function closeModal() { $("#modal").hidden = true; $("#modal-card").innerHTML = ""; G.modal = false; G.keys = {}; }

function dialog({ name, img, text, tag = "", buttons = [{ label: "OK", value: true }], extra = "" }) {
  return new Promise((resolve) => {
    const card = showModal(`<div class="dlg"><div class="pic"></div><div class="txt"><h3>${name}${tag ? ` <span class="who-tag">${tag}</span>` : ""}</h3>
      <div class="bubble"><p>${text}</p>${extra}</div></div></div>
      <div class="actions">${buttons.map((b, i) => `<button class="btn ${b.cls || ""}" data-i="${i}">${b.label}</button>`).join("")}</div>`);
    if (img) card.querySelector(".pic").appendChild(portraitCanvas(img, 96));
    let active = true;
    const done = (i) => { if (!active) return; active = false; removeEventListener("keydown", onKey); closeModal(); resolve(buttons[i].value); };
    card.querySelectorAll("button").forEach((b) => b.onclick = () => { sfx("pop"); done(+b.dataset.i); });
    const onKey = (e) => {
      if (!active) return;
      if (e.key === "Enter" || e.key === "e" || e.key === "E" || e.key === " ") { e.preventDefault(); e.stopImmediatePropagation(); sfx("pop"); done(0); }
    };
    setTimeout(() => { if (active) addEventListener("keydown", onKey); }, 150);
  });
}
function fade(ms = 600) {
  return new Promise((res) => {
    const f = $("#fade"); f.classList.add("on");
    setTimeout(() => { res(); setTimeout(() => f.classList.remove("on"), 120); }, ms);
  });
}

// ================================================================== walk grid
function buildGrid() {
  const im = G.img.walk, c = document.createElement("canvas");
  c.width = im.width; c.height = im.height;
  const x = c.getContext("2d"); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, im.width, im.height).data;
  G.gw = im.width; G.gh = im.height;
  G.walk = new Uint8Array(G.gw * G.gh);
  for (let i = 0; i < G.walk.length; i++) G.walk[i] = d[i * 4] > 127 ? 1 : 0;
  G.free = new Uint8Array(G.gw * G.gh);
  for (let gy = 0; gy < G.gh; gy++) for (let gx = 0; gx < G.gw; gx++) G.free[gy * G.gw + gx] = feetFree(gx * CELL + 4, gy * CELL + 4) ? 1 : 0;
}
function cellWalk(gx, gy) { return gx >= 0 && gy >= 0 && gx < G.gw && gy < G.gh && G.walk[gy * G.gw + gx] === 1; }
function feetFree(x, y) {
  const x0 = Math.floor((x - 10) / CELL), x1 = Math.floor((x + 10) / CELL);
  const y0 = Math.floor((y - 6) / CELL), y1 = Math.floor(y / CELL);
  for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) if (!cellWalk(gx, gy)) return false;
  return true;
}
function nearestFree(x, y) {
  if (feetFree(x, y)) return { x, y };
  for (let r = 1; r < 60; r++) {
    for (let a = 0; a < 16; a++) {
      const px = x + Math.cos(a / 16 * Math.PI * 2) * r * CELL, py = y + Math.sin(a / 16 * Math.PI * 2) * r * CELL;
      if (feetFree(px, py)) return { x: px, y: py };
    }
  }
  return { x, y };
}
function findPath(from, to) {
  const W = G.gw, sx = Math.floor(from.x / CELL), sy = Math.floor(from.y / CELL);
  const tx = Math.floor(to.x / CELL), ty = Math.floor(to.y / CELL);
  const prev = new Int32Array(W * G.gh).fill(-1), start = sy * W + sx, goal = ty * W + tx;
  const q = [start]; prev[start] = start;
  for (let qi = 0; qi < q.length; qi++) {
    const cur = q[qi]; if (cur === goal) break;
    const cx = cur % W, cy = (cur / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const nx = cx + dx, ny = cy + dy, ni = ny * W + nx;
      if (nx < 0 || ny < 0 || nx >= W || ny >= G.gh || prev[ni] !== -1 || !G.free[ni]) continue;
      if (dx && dy && (!G.free[cy * W + nx] || !G.free[ny * W + cx])) continue;
      prev[ni] = cur; q.push(ni);
    }
  }
  if (prev[goal] === -1) return [to];
  const pts = []; let c = goal;
  while (c !== start) { pts.push({ x: (c % W) * CELL + 4, y: ((c / W) | 0) * CELL + 4 }); c = prev[c]; }
  pts.reverse();
  pts.push(to);
  // string-pull: skip every point we can walk to in a straight line, so paths don't zig-zag
  const out = []; let anchor = from, i = 0;
  while (i < pts.length) {
    let j = i;
    while (j + 1 < pts.length && lineFree(anchor, pts[j + 1])) j++;
    out.push(pts[j]); anchor = pts[j]; i = j + 1;
  }
  return out;
}
function lineFree(a, b) {
  const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 4);
  for (let k = 1; k <= n; k++) {
    const x = a.x + (b.x - a.x) * k / n, y = a.y + (b.y - a.y) * k / n;
    if (!G.free[Math.floor(y / CELL) * G.gw + Math.floor(x / CELL)]) return false;
  }
  return true;
}
// facing only changes when one axis clearly wins, so diagonal walking doesn't flicker between poses
function faceDir(prev, dx, dy) {
  const ax = Math.abs(dx), ay = Math.abs(dy);
  if (ax > ay * 1.6) return dx < 0 ? 1 : 2;
  if (ay > ax * 1.6) return dy < 0 ? 3 : 0;
  if ((prev === 1 && dx < 0) || (prev === 2 && dx > 0) || (prev === 3 && dy < 0) || (prev === 0 && dy > 0)) return prev;
  return ax >= ay ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0);
}

// ================================================================== loading
async function loadAll() {
  G.world = await (await fetch("assets/world.json")).json();
  const jobs = [loadImg("assets/map.png").then((i) => G.img.map = i), loadImg("assets/walk.png").then((i) => G.img.walk = i)];
  for (const n of TEAM_ORDER) {
    jobs.push(loadImg(`assets/sprites/${n.toLowerCase()}.png`).then((i) => G.img[n] = i));
    jobs.push(loadImg(`assets/sprites/${n.toLowerCase()}_sit.png`).then((i) => G.img[n + "_sit"] = i));
    jobs.push(loadImg(`assets/sprites/${n.toLowerCase()}_couch.png`).then((i) => G.img[n + "_couch"] = i));
    if (G.world.npcs[n].chair) jobs.push(loadImg(`assets/chairs/${n.toLowerCase()}.png`).then((i) => G.img[n + "_chair"] = i));
  }
  G.doors = G.world.doors.map((d) => ({ ...d, open: 0, imgs: [] }));
  for (const d of G.doors) d.panels.forEach((_, k) => {
    jobs.push(loadImg(`assets/doors/${d.id}_${k}_panel.png`).then((i) => d.imgs[k] = Object.assign(d.imgs[k] || {}, { panel: i })));
    jobs.push(loadImg(`assets/doors/${d.id}_${k}_floor.png`).then((i) => d.imgs[k] = Object.assign(d.imgs[k] || {}, { floor: i })));
  });
  jobs.push(loadImg("assets/props/whiteboard.png").then((i) => G.img.whiteboard = i));
  jobs.push(loadImg("assets/props/kitchen_table.png").then((i) => G.img.table = i));
  jobs.push(loadImg("assets/props/coffee_machine.png").then((i) => G.img.coffee = i));
  await Shop.load(jobs);
  G.img.clients = [];
  for (let i = 0; i < G.world.clients; i++) jobs.push(loadImg(`assets/sprites/clients/c${i}.png`).then((im) => G.img.clients[i] = im));
  await Promise.all(jobs);
  buildGrid();
  WAIT_SPOTS.forEach((s, i) => WAIT_SPOTS[i] = nearestFree(s.x, s.y));
}

// ================================================================== saving
function loadSave() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { return null; } }
function writeSave() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(G.save)); } catch (e) { /* private mode */ } }
function newSave(char) { return { char, day: 1, money: 0, clientsTotal: 0, tasksTotal: 0, starsTotal: 0, helped: {} }; }

// ================================================================== screens
function titleScreen() {
  G.state = "title"; $("#hud").hidden = true;
  const sv = loadSave();
  const el = $("#screen"); el.hidden = false;
  el.innerHTML = `<div class="title"><h1>Office Days</h1><p>Nona × Raze · a cozy agency sim</p>
    <div class="btns">${sv ? `<button class="btn green" id="t-cont">Continue · Day ${sv.day} as ${sv.char}</button>` : ""}
    <button class="btn" id="t-new">${sv ? "New game" : "Start"}</button></div>
    <div class="hint">Walk: WASD / arrows · Interact: E</div></div>`;
  if (sv) $("#t-cont").onclick = () => { sfx("ok"); G.save = sv; el.hidden = true; startDay(); };
  $("#t-new").onclick = () => { sfx("ok"); selectScreen(); };
}

function selectScreen() {
  G.state = "select";
  const el = $("#screen"); el.hidden = false;
  el.innerHTML = `<div class="select"><h2>Who are you today?</h2><div class="grid">${TEAM_ORDER.map((n) => `
    <div class="panel who-card" data-n="${n}"><canvas width="48" height="64"></canvas><h3>${n}</h3>
    <div class="role">${TEAM[n].role}</div></div>`).join("")}</div>
    <div class="go"><button class="btn green" id="s-go" disabled>Pick someone</button></div></div>`;
  let sel = null;
  const cards = [...el.querySelectorAll(".who-card")];
  cards.forEach((card) => {
    card.onclick = () => {
      sfx("pop"); sel = card.dataset.n;
      cards.forEach((c) => c.classList.toggle("sel", c === card));
      $("#s-go").disabled = false; $("#s-go").textContent = `Start as ${sel}`;
    };
  });
  let f = 0;
  const anim = () => {
    if (G.state !== "select") return;
    cards.forEach((card) => {
      const cv = card.querySelector("canvas"), x = cv.getContext("2d"), n = card.dataset.n;
      x.clearRect(0, 0, 48, 64); x.imageSmoothingEnabled = false;
      const isSel = card.dataset.n === sel;
      const col = isSel ? [1, 0, 2, 0][f % 4] : 0;
      x.drawImage(G.img[n], col * FW, 0, FW, FH, 0, 0, FW, FH);
    });
    f++; setTimeout(anim, 220);
  };
  anim();
  $("#s-go").onclick = () => { if (!sel) return; sfx("ok"); G.save = newSave(sel); writeSave(); el.hidden = true; G.forceIntro = true; startDay(); };
}

// ================================================================== day cycle
function startDay() {
  G.state = "play"; $("#screen").hidden = true; $("#hud").hidden = false;
  const sv = G.save;
  G.clock = DAY_START; G.time = 0; G.sitting = null; G.guide = null;
  G.energy = typeof sv.energy === "number" ? sv.energy : 100;
  G.water = typeof sv.water === "number" ? sv.water : 100; G.thirstShown = false;
  G.nextSpawn = DAY_START + rand(6, 15); G.tiredShown = false; G.clients = []; G.projects = []; G.usedSprites.clear();
  if (!sv.today) { sv.dayStartMoney = sv.money; sv.dayStartClients = sv.clientsTotal; }
  G.today = sv.today || { earned: 0, clients: 0, tasks: 0, stars: 0, helped: {} };
  G.npc = {}; G.waitingFor = null;
  for (const n of TEAM_ORDER) if (n !== sv.char) G.npc[n] = { name: n, state: "sit", next: rand(25, 160), x: 0, y: 0, path: [], dir: 0, dist: 0 };
  G.npcName = (o) => o.name;
  const spot = G.world.npcs[G.save.char].talk;
  const p = nearestFree(spot[0], spot[1]);
  G.player = { name: G.save.char, x: p.x, y: p.y, dir: 0, dist: 0, moving: false };
  G.tutorial = G.save.day === 1 ? 1 : 0;
  Shop.startDay();
  renderProjects(); renderCurseBadge();
  if (G.forceIntro || !introSeen()[G.save.char]) setTimeout(runIntro, 600);   // a new game always gets the full tour
  G.forceIntro = false;
  toast(G.today.clients ? `☀️ Welcome back! ${G.today.clients}/${dayGoal(G.save.day)} clients done today.` : `☀️ Day ${G.save.day} · ${dayGoal(G.save.day)} clients to go!`);

}

async function endDay() {
  Shop.stopPlacing();
  G.state = "summary";
  for (const c of G.clients) c.leaving = true;
  G.projects = []; renderProjects();
  G.prompt = null; $("#prompt").hidden = true;
  const t = G.today, sv = G.save;
  const best = Object.entries(t.helped).sort((a, b) => b[1] - a[1])[0];
  sv.day += 1; sv.today = null; sv.energy = 100; sv.water = 100; sv.hunger = DAY_HUNGER; writeSave();
  const avg = t.tasks ? Math.round(t.stars / t.tasks) : 0;
  const card = showModal(`<div class="payday dayend"><div class="confetti">${Array.from({ length: 40 }, (_, i) =>
      `<i style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 0.9}s;background:${["#f2a65a", "#7cc6a6", "#f08fb0", "#7aa7e8", "#ffe08a"][i % 5]}"></i>`).join("")}</div>
    <div class="sun">🌇</div>
    <h3 class="dayend-title">Day ${sv.day - 1} complete!</h3>
    <p class="quote2">The team waves goodbye. See you tomorrow!</p>
    <div class="bigmoney">+$<b>0</b></div>
    <div class="pstars">${[0, 1, 2].map((i) => `<span class="${i < avg ? "on" : ""}" style="animation-delay:${1.4 + i * 0.22}s">★</span>`).join("")}</div>
    <div class="tiles">
      <div class="tile" style="animation-delay:.3s"><b>${t.clients}</b><span>clients</span></div>
      <div class="tile" style="animation-delay:.45s"><b>${t.tasks}</b><span>tasks</span></div>
      ${best ? `<div class="tile mvp" style="animation-delay:.6s"><img src="${portraitURL(best[0])}"><span>MVP · ${best[0]}</span></div>` : ""}
    </div>
    <div class="breakdown">Bank total ${money(sv.money)} · ${sv.clientsTotal} clients all-time</div>
    <div class="actions" style="justify-content:center"><button class="btn secondary" id="e-menu">Main menu</button><button class="btn green" id="e-next">Start day ${sv.day} ▶</button></div></div>`);
  sfx("done");
  const el = card.querySelector(".bigmoney b"); let k = 0;
  setTimeout(() => { const iv = setInterval(() => { k++; el.textContent = Math.round(t.earned * k / 30).toLocaleString(); if (k % 4 === 0) sfx("tick"); if (k >= 30) { clearInterval(iv); sfx("coin"); } }, 40); }, 600);
  card.querySelector("#e-next").onclick = () => { closeModal(); startDay(); };
  card.querySelector("#e-menu").onclick = () => { closeModal(); titleScreen(); };
}

// ================================================================== first-time intro
const INTRO_KEY = "officeDays.intro";
const introSeen = () => { try { return JSON.parse(localStorage.getItem(INTRO_KEY)) || {}; } catch (e) { return {}; } };
const SHORT_ROLE = {
  Lav: "the CEO", Gimi: "head of design", Edin: "a developer (and CEO)", Ado: "head of dev",
  Deni: "the designer", Artan: "a developer", Veton: "a developer", Medina: "social media",
};
// highlight boxes on the map (x0, y0, x1, y1)
const SPOT = {
  door: [2200, 0, 2420, 60], table: [2040, 336, 2536, 600], coffee: [1988, 628, 2050, 688],
  waterK: [2600, 466, 2678, 630], waterL: [316, 532, 380, 700], couch: [2560, 1244, 2684, 1482],
  Deni: [1206, 1322, 1490, 1500], Lav: [170, 1340, 542, 1500], Medina: [182, 1208, 376, 1376],
  Gimi: [2108, 1340, 2316, 1500], Edin: [2308, 1340, 2518, 1500], Veton: [100, 818, 262, 932],
  Ado: [100, 944, 262, 1062], Artan: [358, 944, 530, 1062],
};
async function runIntro() {
  if (G.state !== "play") return;
  const me = G.save.char, host = me === "Lav" ? "Gimi" : "Lav";
  const steps = [
    { who: host, text: `Hey ${me}, welcome in! ☀️<br>Let me show you around.`, spots: [] },
    { who: host, text: "Clients come in through here.", spots: ["door"] },
    { who: host, text: "Say hi — they'll wait here with a coffee.", spots: ["table"] },
    { who: host, text: "Then help the team with their part. Look for the ❗", spots: [] },
    { who: host, text: "Grab a coffee here any time. ☕", spots: ["coffee"] },
    { who: host, text: "Water keeps you 💧 hydrated.", spots: ["waterK", "waterL"] },
    { who: host, text: "Tired? Rest on the couch.", spots: ["couch"] },
    { who: me, text: `Hi, I'm ${me} — ${SHORT_ROLE[me]}.<br>This is my desk!`, spots: [me] },
    { who: me, text: `${dayGoal(G.save.day)} clients today. Let's go! 💪<br><span class="soft">WASD to walk · E to talk</span>`, spots: [] },
  ];
  const modal = $("#modal");
  modal.classList.add("tour"); $("#hud").hidden = true;
  for (let i = 0; i < steps.length; i++) {
    const st = steps[i];
    G.tourMarks = st.spots.map((k) => SPOT[k]);
    const card = showModal(`<div class="tour-card"><div class="pic"></div><div class="tour-txt"><b class="who">${st.who}</b><p>${st.text}</p></div>
      <div class="tour-nav"><button class="btn secondary" data-v="skip" ${i === steps.length - 1 ? 'style="visibility:hidden"' : ""}>Skip</button>
      <button class="btn green" data-v="next">${i === steps.length - 1 ? "Let's go!" : "Next ▶"}</button></div></div>`);
    card.querySelector(".pic").appendChild(portraitCanvas(G.img[st.who], 72));
    placeTourCard(card, G.tourMarks);
    const v = await new Promise((resolve) => {
      let active = true;
      const go = (val) => { if (!active) return; active = false; removeEventListener("keydown", onKey); sfx("pop"); resolve(val); };
      const onKey = (e) => { if (e.key === "Enter" || e.key === "e" || e.key === "E" || e.key === " ") { e.preventDefault(); e.stopImmediatePropagation(); go("next"); } };
      card.querySelectorAll("[data-v]").forEach((bt) => bt.onclick = () => go(bt.dataset.v));
      setTimeout(() => { if (active) addEventListener("keydown", onKey); }, 200);
    });
    if (v === "skip") break;
  }
  G.tourMarks = null; closeModal(); modal.classList.remove("tour"); $("#hud").hidden = false;
  card0Reset();
  const seen = introSeen(); seen[me] = true; try { localStorage.setItem(INTRO_KEY, JSON.stringify(seen)); } catch (e) { /* ignore */ }
  G.nextSpawn = Math.max(G.nextSpawn, G.clock + 5);
}
function card0Reset() { const c = $("#modal-card"); c.style.left = c.style.top = ""; }
// put the card right next to the highlighted thing (or in the middle when there's 0 or several)
function placeTourCard(card, rects) {
  const dpr = window.devicePixelRatio || 1, cw = card.offsetWidth, ch = card.offsetHeight, W = innerWidth, H = innerHeight, gap = 22;
  if (rects.length !== 1) { card.style.left = (W - cw) / 2 + "px"; card.style.top = (H - ch) / 2 + "px"; return; }
  const [x0, y0, x1, y1] = rects[0], { s, ox, oy } = view;
  const L = (ox + x0 * s) / dpr, T = (oy + y0 * s) / dpr, R = (ox + x1 * s) / dpr, B = (oy + y1 * s) / dpr;
  const midY = (T + B) / 2 - ch / 2, midX = (L + R) / 2 - cw / 2, clampX = (x) => clamp(x, 12, W - cw - 12), clampY = (y) => clamp(y, 12, H - ch - 12);
  let x, y;
  if (W - R - gap >= cw + 12) { x = R + gap; y = clampY(midY); }
  else if (L - gap >= cw + 12) { x = L - gap - cw; y = clampY(midY); }
  else if (H - B - gap >= ch + 12) { x = clampX(midX); y = B + gap; }
  else { x = clampX(midX); y = clampY(T - gap - ch); }
  card.style.left = x + "px"; card.style.top = y + "px";
}

// ================================================================== clients & projects
function spawnClient() {
  const free = WAIT_SPOTS.findIndex((s) => !G.clients.some((c) => c.spotIdx === WAIT_SPOTS.indexOf(s) && !c.gone));
  if (free < 0) return;
  let idx; do { idx = Math.floor(Math.random() * G.img.clients.length); } while (G.usedSprites.has(idx) && G.usedSprites.size < G.img.clients.length);
  G.usedSprites.add(idx);
  const experienced = G.save.clientsTotal >= 2;
  const pool = PROJECTS.filter((p) => experienced || p.stages.length <= 2);
  const tpl = pick(pool);
  const item = ((tpl.name.match(/logo|post|video|website|app|brand|page/i) || ["logo"])[0]).toLowerCase();
  const persona = pick(Object.keys(PERSONALITIES));
  const brief = { business: pick(BUSINESSES), mood: pick(Object.keys(MOODS)), audience: pick(Object.keys(AUDIENCES)), item };
  const hasChat = tpl.stages.flat().includes("chat");
  const proj = {
    id: G.nextId++, title: tpl.name, brief, briefKnown: !hasChat, persona,
    stages: tpl.stages.map((st) => st.map((g) => ({ game: g, who: assignWho(g), done: false, score: 0 }))),
    stage: -1, ready: false, base: BASE_PAY[tpl.stages.flat().length] * rand(0.9, 1.1),
  };
  const client = { id: proj.id, idx, name: pick(G.world.clientFemale && G.world.clientFemale[idx] ? CLIENT_NAMES_F : CLIENT_NAMES_M), x: DOOR.x, y: DOOR.y, dir: 0, dist: 0, spotIdx: free,
    path: findPath(DOOR, WAIT_SPOTS[free]), state: "arriving", coffee: 100, proj };
  proj.client = client;
  G.clients.push(client); G.projects.push(proj); G.nextSpawn = G.clock + rand(45, 95);
  sfx("ok"); toast(`🚪 A new client walked in: <b>${client.name}</b> from ${brief.business}`);
  renderProjects();
}
function assignWho(game) {
  const cands = TEAM_ORDER.filter((n) => TEAM[n].skills.includes(game));
  const me = G.save.char;
  const others = cands.filter((n) => n !== me);
  if (cands.includes(me) && (others.length === 0 || Math.random() < 0.4)) return me;
  return pick(others.length ? others : cands);
}
function activeTasks() {
  const out = [];
  for (const p of G.projects) if (p.stage >= 0 && !p.ready) for (const t of p.stages[p.stage]) if (!t.done) out.push({ p, t });
  return out;
}
function lockedFor(name) {
  for (const p of G.projects) {
    if (p.ready) continue;
    for (let s = Math.max(p.stage + 1, 0); s < p.stages.length; s++) for (const t of p.stages[s]) if (t.who === name && !t.done) return { p, t };
  }
  return null;
}
function blockerOf(p) {
  if (p.stage < 0) return "the client greeting";
  const t = p.stages[p.stage].find((x) => !x.done);
  return t ? (t.who === G.save.char ? "you" : t.who) : "someone";
}

function updateClients(dt, running) {
  for (const c of G.clients) {
    if (c.path && c.path.length) {
      const tgt = c.path[0], dx = tgt.x - c.x, dy = tgt.y - c.y, d = Math.hypot(dx, dy), sp = 170 * dt;
      if (d <= sp) { c.x = tgt.x; c.y = tgt.y; c.path.shift(); }
      else { c.x += dx / d * sp; c.y += dy / d * sp; c.dist += sp; c.dir = faceDir(c.dir, dx, dy); }
      c.moving = true;
    } else {
      c.moving = false;
      if (c.state === "arriving") { c.state = "waiting"; c.dir = 0; }
      if (c.state === "toSeat") { c.state = "seated"; c.dir = 0; }
      if (c.state === "leaving") c.gone = true;
    }
    if (c.leaving && c.state !== "leaving") { c.state = "leaving"; c.path = findPath(c, DOOR); }
    if (running && !c.mad && c.coffee <= 0 && c.proj.stage >= 0 && !c.proj.ready && !c.leaving) clientStormsOff(c);
    if (running && (c.state === "waiting" || c.state === "seated" || c.state === "toSeat") && c.proj.stage >= 0) c.coffee = Math.max(0, c.coffee - dt * MIN_PER_SEC * (100 / 200) * PERSONALITIES[c.proj.persona].drain * (curseOn("patience") ? 0 : curseOn("golden") ? 2 : 1));
  }
  const before = G.clients.length;
  G.clients = G.clients.filter((c) => !c.gone);
  if (G.clients.length !== before) renderProjects();
}

function clientStormsOff(c) {
  const p = c.proj, fine = Math.min(G.save.money, Math.round(20 + p.base * 0.15));
  c.mad = true; c.leaving = true;
  G.save.money -= fine;
  G.projects = G.projects.filter((x) => x !== p);
  if (G.waitingFor && !activeTasks().some((x) => x.t.who === G.waitingFor)) G.waitingFor = null;
  G.nextSpawn = Math.max(G.nextSpawn, G.clock + rand(20, 40));
  sfx("bad"); toast(`😠 ${c.name} got tired of waiting and stormed out.${fine ? ` −${money(fine)}` : ""}`);
  saveProgress(); renderProjects();
}

// ================================================================== interactions
function interactables() {
  const list = [], me = G.save.char, tasks = activeTasks();
  const myTask = tasks.find((x) => x.t.who === me);
  if (G.sitting) {
    if (G.sitting.where === "desk" && myTask) return [{ x: G.player.x, y: G.player.y, r: 9999, kind: "desk", task: myTask, label: `Work: ${GAMES[myTask.t.game].task}` }];
    return [{ x: G.player.x, y: G.player.y, r: 9999, kind: "getup", label: "Get up (or just walk)" }];
  }
  for (const n of TEAM_ORDER) {
    if (n === me) continue;
    const mine = tasks.find((x) => x.t.who === n), st = G.npc[n], away = st && st.state !== "sit";
    for (const sp of G.world.npcs[n].talks)
      list.push({ x: sp[0], y: sp[1], r: 115, kind: "npc", name: n, task: mine,
        label: n === "Deni" && G.wantFood && !away ? "Ask Deni to order food 🍕" : mine ? `Help <u>${n}</u>: ${GAMES[mine.t.game].task}${away ? " (away)" : ""}` : away ? `${n} is away` : `Talk to ${n}` });
    if (away) list.push({ x: st.x, y: st.y, r: 100, kind: "npc", name: n, task: mine, here: true,
      label: mine ? `Help <u>${n}</u>: ${GAMES[mine.t.game].task}` : `Talk to ${n}` });
  }
  for (const mySp of G.world.npcs[me].talks)
    list.push(myTask ? { x: mySp[0], y: mySp[1], r: 115, kind: "desk", task: myTask, label: `Work at your desk: ${GAMES[myTask.t.game].task}` }
      : { x: mySp[0], y: mySp[1], r: 105, kind: "sitdesk", label: "Sit at your desk 🪑" });
  for (const c of G.clients) {
    if (c.state !== "waiting" && c.state !== "seated") continue;
    const p = c.proj;
    const label = p.stage < 0 ? `Say hi to ${c.name}` : p.ready ? `Deliver the ${p.title.toLowerCase()} to ${c.name}` : `Top up ${c.name}'s coffee`;
    list.push({ x: c.x, y: c.y, r: c.state === "seated" ? 215 : 115, kind: "client", c, label });
  }
  list.push({ x: COFFEE.x, y: COFFEE.y, r: 105, kind: "coffee", label: "Make a coffee ☕" });
  for (const w of WATER) list.push({ x: w.x, y: w.y, r: 100, kind: "water", label: "Drink some water 💧" });
  list.push({ x: COUCH.x, y: COUCH.y, r: 110, kind: "couch", label: `Chill on the couch${["Gimi", "Edin"].includes(me) ? "" : " with Gimi & Edin"} 🛋️` });
  list.push({ x: PONG.x, y: PONG.y, r: 270, kind: "pong", label: "Play ping pong 🏓" });
  Shop.interactables(list);
  return list;
}
function nearestInteractable() {
  const p = G.player; let best = null, bd = 1e9;
  for (const it of interactables()) {
    let d = Math.hypot(it.x - p.x, it.y - p.y);
    if (it.task) d -= 25;                          // prefer task targets when crowded
    if (it.prio) d -= it.prio;
    if (d < it.r && d < bd) { bd = d; best = it; }
  }
  return best;
}

async function interact(it) {
  if (!it) return;
  G.keys = {};
  if (it.kind.startsWith("shop:")) return Shop.interact(it);
  if (it.kind === "npc" && await Shop.npcTalk(it.name, !!it.task)) return;
  if (it.kind === "npc" || it.kind === "desk") {
    if (it.task) return doTask(it.task, it.kind === "desk" ? G.save.char : it.name);
    const st = G.npc[it.name];
    if (st && st.state !== "sit") return dialog({ name: it.name, tag: TEAM[it.name].role, img: G.img[it.name],
      text: it.here ? pick(["Just taking a little break!", "Back at my desk in a minute.", "Needed to stretch my legs."]) : `${it.name} isn't at their desk right now — ${st.spot.label}.` });
    const lock = lockedFor(it.name);
    if (G.energy < 25) return dialog({ name: it.name, tag: TEAM[it.name].role, img: G.img[it.name], text: tiredLine(it.name) });
    const text = !lock ? pick(IDLE_LINES[it.name])
      : lock.p.stage < 0 ? `Go say hi to ${lock.p.client.name} in the kitchen first — then we can get started.`
      : fill(pick(WAIT_LINES), { who: blockerOf(lock.p) });
    return dialog({ name: it.name, tag: TEAM[it.name].role, img: G.img[it.name], text });
  }
  if (it.kind === "getup") return standUp();
  if (it.kind === "sitdesk") return sitDown("desk");
  if (it.kind === "pong") return pingPong();
  if (it.kind === "client") return clientAction(it.c);
  if (it.kind === "water") {
    if (G.water >= 98) return toast("💧 You're not thirsty right now.");
    sfx("pop"); await fade(300); G.water = 100; G.thirstShown = false; sfx("ok"); saveProgress();
    return toast("💧 Ahh, refreshing. Hydration full!");
  }
  if (it.kind === "coffee") {
    sfx("pop"); await fade(500); G.clock += 10; sfx("ok");
    return toast(pick(["☕ Mmm, fresh coffee.", "☕ That hits the spot.", "☕ Coffee break!"]));
  }
  if (it.kind === "couch") return sitDown("couch");
}

async function clientAction(c) {
  const p = c.proj, b = p.brief, per = PERSONALITIES[p.persona];
  if (p.stage < 0) {
    await dialog({ name: c.name, tag: b.business, img: G.img.clients[c.idx],
      text: `Hi! I need a <b>${p.title.toLowerCase()}</b>.<br><span class="soft">I'll wait in the kitchen with a coffee ☕</span>`,
      buttons: [{ label: "On it!", value: true, cls: "green" }] });
    p.stage = 0; sfx("ok");
    const used = G.clients.filter((o) => o !== c && o.seat !== undefined && !o.leaving).map((o) => o.seat);
    c.seat = [0, 1].find((i) => !used.includes(i)) ?? 0;
    Shop.freeStool(c.seat);
    const seat = G.world.clientSeats[c.seat];
    c.spotIdx = -1; c.state = "toSeat"; c.path = findPath(c, seat);
    if (G.tutorial === 1) { G.tutorial = 2; setTimeout(() => toast("Follow the ❗ marker — one step at a time"), 1500); }
    renderProjects(); return;
  }
  if (p.ready) return deliver(c);
  if (c.coffee > 85) return dialog({ name: c.name, tag: b.business, img: G.img.clients[c.idx], text: pick(["All good here, thanks!", "Still sipping, no worries.", "Love the office, by the way."]) });
  c.coffee = 100; sfx("pop");
  toast(`☕ Topped up ${c.name}'s coffee. Happier client, bigger tip!`);
}

async function doTask({ p, t }, who) {
  const me = G.save.char, own = who === me || TEAM[me].skills.includes(t.game);
  if (G.energy <= 10) {
    return dialog({ name: who, tag: TEAM[who].role, img: G.img[who], text: who === me
      ? "You're way too tired to focus. Go chill on the couch with Gimi & Edin first."
      : tiredLine(who) });
  }
  const st = G.npc[who];
  if (st && st.state !== "sit") {
    if (st.state === "back") return toast(`⏳ ${who} is on the way back — hang tight!`);
    const wait = await dialog({ name: who, tag: TEAM[who].role, img: G.img[who], text: `${who} is ${st.spot.label}.`,
      buttons: [{ label: `Wait for ${who}`, value: true, cls: "green" }, { label: "Later", value: false, cls: "secondary" }] });
    if (!wait) return;
    callBack(who);
    return toast(`⏳ ${who} is heading back to their desk…`);
  }
  const low = G.energy < 25;
  const timeMult = (own ? 1.35 : 1) * (low ? 0.75 : 1);
  let score;
  if (curseOn("brilliance") && G.today.curse.uses > 0) {
    G.today.curse.uses--; score = 1; sfx("done");
    await fade(450); toast(`✨ Stroke of Genius — done in a flash! (${G.today.curse.uses} left)`); renderCurseBadge();
  } else {
    score = await MG.play(t.game, { project: p, brief: p.brief, who, own, low, timeMult, picky: p.persona === "picky" });
    if (score === null) return;                     // "Later"
  }
  if (low) score *= 0.85;
  t.done = true; t.score = score; t.own = own;
  G.energy = Math.max(0, G.energy - (own ? 10 : 15));
  G.today.tasks++; G.today.stars += stars(score); G.save.tasksTotal++; G.save.starsTotal += stars(score);
  if (who !== me) { G.today.helped[who] = (G.today.helped[who] || 0) + 1; G.save.helped[who] = (G.save.helped[who] || 0) + 1; }
  if (t.game === "chat") p.briefKnown = true;
  if (p.stages[p.stage].every((x) => x.done)) {
    p.stage++;
    if (p.stage >= p.stages.length) { p.ready = true; toast(`✅ Done! Bring it to <b>${p.client.name}</b> in the kitchen.`); }
    else { const nx = p.stages[p.stage][0]; toast(`➡️ Next: <b>${nx.who === me ? "your desk" : nx.who}</b> — ${GAMES[nx.game].task.toLowerCase()}`); }
  }
  checkTired();
  saveProgress(); renderProjects();
}

async function deliver(c) {
  const p = c.proj, per = PERSONALITIES[p.persona], tasks = p.stages.flat();
  const avg = tasks.reduce((s, t) => s + t.score, 0) / tasks.length;
  const quality = (p.persona === "picky" ? 0.4 + 0.7 * avg : 0.6 + 0.5 * avg) * (c.coffee <= 0 ? 0.85 : 1);
  const pay = p.base * quality + tasks.filter((t) => t.own).length * 5;
  const tip = p.base * 0.2 * (c.coffee / 100) * per.tip;
  const total = Math.round((pay + tip) * (curseOn("golden") ? 2 : curseOn("patience") ? 0.6 : 1) * Shop.payMult(p));
  const st = stars(avg);
  const reaction = c.coffee <= 0 ? "Finally! Took a while, but it's nice." : st === 3 ? "This is perfect. We love it!" : st === 2 ? "Really nice work, thank you!" : "It's okay — thanks for the effort!";
  await new Promise((resolve) => {
    const card = showModal(`<div class="payday"><div class="confetti">${Array.from({ length: 26 }, (_, i) =>
      `<i style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 0.6}s;background:${["#f2a65a", "#7cc6a6", "#f08fb0", "#7aa7e8", "#ffe08a"][i % 5]}"></i>`).join("")}</div>
      <div class="pic"></div><h3>${c.name} <span class="who-tag">${p.brief.business}</span></h3>
      <p class="quote2">“${reaction}”</p>
      <div class="pstars">${[0, 1, 2].map((i) => `<span class="${i < st ? "on" : ""}" style="animation-delay:${0.25 + i * 0.22}s">★</span>`).join("")}</div>
      <div class="bigmoney">+$<b>0</b></div>
      <div class="breakdown">${p.title} ${money(pay)} · Coffee tip ☕ ${money(tip)}</div>
      <div class="actions" style="justify-content:center"><button class="btn green">Collect ${money(total)}</button></div></div>`);
    card.querySelector(".pic").appendChild(portraitCanvas(G.img.clients[c.idx], 110));
    const el = card.querySelector(".bigmoney b"); let k = 0;
    setTimeout(() => { const iv = setInterval(() => { k++; el.textContent = Math.round(total * k / 24).toLocaleString(); if (k % 4 === 0) sfx("tick"); if (k >= 24) { clearInterval(iv); sfx("coin"); } }, 40); }, 700);
    let active = true;
    const go = () => { if (!active) return; active = false; removeEventListener("keydown", onKey); closeModal(); resolve(); };
    const onKey = (e) => { if (e.key === "Enter" || e.key === "e" || e.key === "E") { e.preventDefault(); e.stopImmediatePropagation(); go(); } };
    card.querySelector("button").onclick = go;
    setTimeout(() => { if (active) addEventListener("keydown", onKey); }, 600);
  });
  G.save.money += total; G.save.clientsTotal++; Shop.renderDock(); G.today.earned += total; G.today.clients++;
  G.projects = G.projects.filter((x) => x !== p);
  G.nextSpawn = Math.max(G.nextSpawn, G.clock + rand(25, 50));
  c.leaving = true; saveProgress(); renderProjects();
  if (G.today.clients >= dayGoal(G.save.day)) setTimeout(() => { if (G.state === "play") endDay(); }, 1800);
  else if (!G.save.shopTour) setTimeout(() => { if (G.state === "play" && !G.modal) Shop.tour(); }, 900);
}
function saveProgress() { G.save.today = G.today; G.save.energy = Math.round(G.energy); G.save.water = Math.round(G.water); Shop.save(); writeSave(); }

// ================================================================== sitting (desk / couch)
async function sitDown(where) {
  await fade(380);
  G.sitting = { where, recharge: where === "couch" };
  G.guide = null; sfx("ok");
  if (G.sitting.recharge) toast(G.energy < 100 ? "🛋️ Recharging… watch your energy fill up" : "🛋️ Chilling with the team");
}
function standUp() {
  if (!G.sitting) return;
  const where = G.sitting.where; G.sitting = null;
  const sp = where === "couch" ? COUCH : { x: G.world.npcs[G.save.char].talk[0], y: G.world.npcs[G.save.char].talk[1] };
  const p = nearestFree(sp.x, sp.y); G.player.x = p.x; G.player.y = p.y; sfx("pop");
}

// ================================================================== teammates' natural breaks
function tiredLine(name) {
  if (name === "Gimi" || name === "Edin") return pick(TIRED_LINES[name]).replace("our couch", G.save.char === "Gimi" || G.save.char === "Edin" ? "the couch" : "our couch");
  return pick(TIRED_LINES.other);
}
function callBack(name) {           // cut the break short and walk back to the desk (you actually wait)
  const n = G.npc[name], talk = G.world.npcs[name].talk;
  n.state = "back"; n.hurry = true; n.path = findPath(n, { x: talk[0], y: talk[1] });
  G.waitingFor = name;
}
function updateTeam(dt) {
  const away = Object.values(G.npc).filter((n) => n.state !== "sit").length;
  const spots = G.world.breakSpots;
  for (const [name, n] of Object.entries(G.npc)) {
    const talk = G.world.npcs[name].talk;
    if (n.state === "sit") {
      if (G.time < n.next || curseOn("hustle")) continue;
      const busy = activeTasks().some((x) => x.t.who === name);
      if (away >= 2 || (busy && Math.random() < 0.6)) { n.next = G.time + rand(30, 90); continue; }
      const taken = Object.values(G.npc).filter((o) => o.state !== "sit").map((o) => o.spot);
      const wc = name === "Medina" ? "f" : "m";
      n.spot = pick(spots.filter((sp) => !taken.includes(sp) && (!sp.wc || sp.wc === wc)));
      n.x = talk[0]; n.y = talk[1]; n.path = findPath(n, n.spot); n.state = "walk"; n.dist = 0;
      continue;
    }
    if (n.path.length) {
      const tgt = n.path[0], dx = tgt.x - n.x, dy = tgt.y - n.y, d = Math.hypot(dx, dy), sp = (n.hurry ? 190 : 150) * dt;
      if (d <= sp) { n.x = tgt.x; n.y = tgt.y; n.path.shift(); }
      else { n.x += dx / d * sp; n.y += dy / d * sp; n.dist += sp; n.dir = faceDir(n.dir, dx, dy); }
      n.moving = true;
    } else {
      n.moving = false;
      if (n.state === "walk") { n.state = "idle"; n.until = n.errand ? Infinity : G.time + (n.smoke || rand(6, 16)); n.smoke = 0; n.dir = n.spot.face; }
      else if (n.state === "idle" && G.time >= n.until) { n.state = "back"; n.path = findPath(n, { x: talk[0], y: talk[1] }); }
      else if (n.state === "back") {
        n.state = "sit"; n.next = G.time + rand(90, 240);
        if (G.waitingFor === name) {                 // you were waiting: start right away if you're still close
          G.waitingFor = null; n.hurry = false; n.next = G.time + rand(120, 260); sfx("ok");
          const task = activeTasks().find((x) => x.t.who === name), sp = G.world.npcs[name].talk;
          const near = G.world.npcs[name].talks.some((q) => Math.hypot(G.player.x - q[0], G.player.y - q[1]) < 260);
          if (task && near && !G.modal && G.state === "play") doTask(task, name);
          else toast(`✅ ${name} is back at their desk!`);
        }
      }
    }
  }
}

// ================================================================== Nona's Curse: a deal a day (a gift, and a price)
const DEALS = {
  tireless:   { icon: "⚡", name: "Tireless",          gift: "Your energy never drops today.",                price: "You get thirsty 3× faster." },
  golden:     { icon: "💰", name: "Golden Touch",      gift: "Every client pays double today.",              price: "Clients run out of patience twice as fast." },
  swift:      { icon: "👟", name: "Swift Feet",        gift: "You walk 60% faster today.",                   price: "Energy and water drain 60% faster." },
  brilliance: { icon: "✨", name: "Stroke of Genius",  gift: "Your next 3 tasks finish instantly, 3 stars.", price: "The curse takes 30% of your money now." },
  patience:   { icon: "⏳", name: "Endless Patience",  gift: "Client timers freeze for the day.",            price: "Clients pay 40% less today." },
  hustle:     { icon: "🏃", name: "No Breaks",         gift: "Nobody takes a break today — no waiting.",     price: "Your energy can't go above half." },
};
const curseOn = (id) => G.today && G.today.curse && G.today.curse.id === id;

function nonasCurse() {
  const t = G.today;
  if (t.curse) {
    const d = DEALS[t.curse.id];
    const card = showModal(`<div class="curse"><h2>Nona's Curse</h2><p>You already made a deal today…<br>Come back tomorrow, if you dare.</p>
      <div class="deal taken"><span class="di">${d.icon}</span><b>${d.name}</b><div class="gift">✓ ${d.gift}</div><div class="price">✗ ${d.price}</div></div>
      <button class="cbtn ghost small" data-v="leave">Walk away</button></div>`);
    $("#modal").classList.add("cursed");
    card.querySelector("[data-v]").onclick = () => { sfx("pop"); closeModal(); $("#modal").classList.remove("cursed"); };
    return;
  }
  // the same two offers all day, so walking in and out doesn't re-roll them
  if (!t.offers) { t.offers = shuffle(Object.keys(DEALS)).slice(0, 2); saveProgress(); }
  const card = showModal(`<div class="curse"><h2>Nona's Curse</h2><p>Every gift has its price…<br>Choose one, if you dare.</p>
    <div class="deals">${t.offers.map((id) => { const d = DEALS[id]; return `<button class="deal" data-id="${id}"><span class="di">${d.icon}</span><b>${d.name}</b>
      <div class="gift">✓ ${d.gift}</div><div class="price">✗ ${d.price}</div><span class="take">Take the deal</span></button>`; }).join("")}</div>
    <button class="cbtn ghost small" data-v="leave">Walk away</button></div>`);
  $("#modal").classList.add("cursed");
  card.querySelector("[data-v]").onclick = () => { sfx("pop"); closeModal(); $("#modal").classList.remove("cursed"); };
  card.querySelectorAll(".deal").forEach((b) => b.onclick = async () => {
    closeModal(); $("#modal").classList.remove("cursed");
    await takeDeal(b.dataset.id);
  });
}
async function takeDeal(id) {
  const d = DEALS[id], sv = G.save;
  G.today.curse = { id, uses: id === "brilliance" ? 3 : 0 };
  sfx("bad");
  const f = $("#fade"); f.classList.add("blood"); await fade(700); f.classList.remove("blood");
  let note = "";
  if (id === "brilliance") { const cut = Math.round(sv.money * 0.3); sv.money -= cut; note = cut ? ` −${money(cut)}` : ""; }
  if (id === "hustle") { G.energy = Math.min(G.energy, 50); for (const n of Object.values(G.npc)) if (n.state !== "sit") callBack(G.npcName(n)); G.waitingFor = null; }
  if (id === "patience") for (const c of G.clients) c.coffee = Math.max(c.coffee, 30);
  saveProgress(); renderCurseBadge();
  toast(`🩸 ${d.name}: ${d.gift}${note}`);
}
function renderCurseBadge() {
  const el = $("#hud-curse"), c = G.today && G.today.curse;
  if (!c) { el.hidden = true; return; }
  const d = DEALS[c.id];
  el.hidden = false;
  el.innerHTML = `🩸 ${d.icon} ${d.name}${c.id === "brilliance" ? ` · ${c.uses} left` : ""}`;
  el.title = `${d.gift} ${d.price}`;
}

// ================================================================== pause menu (Esc)
function pauseMenu() {
  const sv = G.save;
  const show = (confirmNew) => {
    const card = showModal(confirmNew
      ? `<div class="pause"><h2>Start a new game?</h2><p>This wipes your money, days and progress.</p>
          <div class="actions" style="justify-content:center"><button class="btn secondary" data-v="back">Never mind</button><button class="btn" data-v="new">Start over</button></div></div>`
      : `<div class="pause"><h2>Paused</h2>
          <div class="pause-btns"><button class="btn green" data-v="resume">▶ Resume</button>
          <button class="btn secondary" data-v="restart">🔁 Restart day ${sv.day}</button>
          <button class="btn secondary" data-v="confirm">✨ New game</button>
          <button class="btn secondary" data-v="menu">🏠 Main menu</button></div></div>`);
    card.querySelectorAll("[data-v]").forEach((b) => b.onclick = async () => {
      const v = b.dataset.v; sfx("pop");
      if (v === "confirm") return show(true);
      if (v === "back") return show(false);
      closeModal();
      if (v === "restart") {
        await fade(800);
        if (typeof sv.dayStartMoney === "number") sv.money = sv.dayStartMoney;
        if (typeof sv.dayStartClients === "number") sv.clientsTotal = sv.dayStartClients;
        sv.today = null; sv.energy = 100; sv.water = 100; sv.hunger = DAY_HUNGER; writeSave();
        startDay(); toast(`🔁 Day ${sv.day} starts over…`);
      } else if (v === "new") {
        await fade(800);
        try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
        G.clients = []; G.projects = []; G.sitting = null; $("#hud").hidden = true;
        selectScreen();
      } else if (v === "menu") { saveProgress(); G.clients = []; G.projects = []; titleScreen(); }
    });
  };
  show(false);
}

// ================================================================== ping pong
async function pingPong() {
  if (G.projects.length) return toast("🏓 Clients first! You can play while you're waiting for the next one.");
  if (G.energy < 15) return toast("🏓 Too tired for ping pong — rest on the couch first.");
  const me = G.save.char, others = TEAM_ORDER.filter((n) => n !== me);
  const who = await new Promise((resolve) => {
    const card = showModal(`<div class="pick"><h3>🏓 Who do you want to play?</h3><div class="pick-row">${others.map((n) =>
      `<button class="pick-who" data-n="${n}"><img src="${portraitURL(n)}"><span>${n}</span></button>`).join("")}</div>
      <div class="actions"><button class="btn secondary" data-n="">Not now</button></div></div>`);
    card.querySelectorAll("[data-n]").forEach((b) => b.onclick = () => { sfx("pop"); closeModal(); resolve(b.dataset.n || null); });
  });
  if (!who) return;
  const won = await MG.pong(who);
  G.energy = Math.max(0, G.energy - 10); G.clock += 20;
  toast(won ? `🏓 You beat ${who}! Good game.` : `🏓 ${who} won this time. Rematch later?`);
  checkTired();
}

// ================================================================== energy
let lowWarned = false;
const ENERGY_EMPTY = 3;            // the bar looks empty from here, so treat it as 0
const RELAX = {
  couch: () => ({ x: COUCH.x, y: COUCH.y, label: "Couch" }),
  desk: () => ({ x: G.world.npcs[G.save.char].talk[0], y: G.world.npcs[G.save.char].talk[1], label: "Your desk" }),
  coffee: () => ({ x: COFFEE.x, y: COFFEE.y, label: "Coffee" }),
};
function checkTired() {
  if (G.energy >= 25) { lowWarned = false; G.tiredShown = false; return; }
  if (G.energy <= ENERGY_EMPTY && !G.tiredShown) {
    G.tiredShown = true; sfx("bad");
    const friends = ["Gimi", "Edin"].filter((n) => n !== G.save.char).join(" & ");
    const card = showModal(`<div class="payday tired"><div class="pic"></div><h3>Out of energy 😮‍💨</h3>
      <p class="quote2">Time for a break.</p>
      <div class="rest-row"><button class="rest wide" data-v="couch"><span>🛋️</span>Chill with ${friends}</button></div></div>`);
    card.querySelector(".pic").appendChild(portraitCanvas(G.img[G.save.char], 110));
    card.querySelectorAll(".rest").forEach((b) => b.onclick = () => {
      sfx("pop"); closeModal();
      G.guide = RELAX[b.dataset.v](); toast(`Follow the arrow to the ${G.guide.label.toLowerCase()}`);
    });
  } else if (G.energy > ENERGY_EMPTY && !lowWarned) { lowWarned = true; toast("😮‍💨 Getting tired…"); }
}

// ================================================================== HUD
function patienceLeft(c) {        // real seconds until the client's coffee runs out
  if (curseOn("patience")) return 5999;
  return c.coffee / (MIN_PER_SEC * 0.5 * PERSONALITIES[c.proj.persona].drain * (curseOn("golden") ? 2 : 1));
}
function renderProjects() {
  const me = G.save ? G.save.char : "";
  const el = $("#projects");
  if (!G.projects.length) {
    if (G.state !== "play") { el.innerHTML = ""; return; }
    const ghost = clientPortraitURL(G.ghostIdx ?? (G.ghostIdx = Math.floor(Math.random() * G.img.clients.length)));
    const html = `<div class="pcard waiting"><img class="ghost" src="${ghost}"><div class="pc-body">
      <div class="pc-top"><span class="pc-name">No client yet</span><span class="cd new">…</span></div>
      <div class="pc-what">Waiting for a client to walk in</div></div></div>`;
    if (el.innerHTML !== html) el.innerHTML = html;
    return;
  }
  G.ghostIdx = null;
  el.innerHTML = G.projects.map((p) => {
    const c = p.client;
    let what, timer;
    if (p.stage < 0) what = `Say hi in the kitchen`;
    else if (p.ready) what = `Deliver it in the kitchen`;
    else {
      const t = p.stages[p.stage][0], st = G.npc[t.who];
      what = st && st.state !== "sit" ? `${t.who} · ${st.state === "back" ? "coming back…" : "on a break"}` : `${t.who === me ? "Your desk" : t.who} · ${GAMES[t.game].task}`;
    }
    if (p.stage >= 0) {
      const left = patienceLeft(c), m = Math.floor(left / 60), sec = Math.floor(left % 60);
      timer = curseOn("patience") ? `<span class="cd frozen">⏳</span>` : left <= 0 ? `<span class="cd grumpy">😤</span>` : `<span class="cd ${left < 30 ? "low" : ""}">${m}:${String(sec).padStart(2, "0")}</span>`;
    } else timer = `<span class="cd new">new</span>`;
    return `<div class="pcard"><img src="${clientPortraitURL(c.idx)}"><div class="pc-body">
      <div class="pc-top"><span class="pc-name">${c.name}</span>${timer}</div>
      <div class="pc-what">${what}</div></div></div>`;
  }).join("");
}
function updateHUD() {
  $("#hud-day").textContent = `Day ${G.save.day}`;
  $("#hud-goal").textContent = `${G.today.clients}/${dayGoal(G.save.day)} clients`;
  $("#hud-money").textContent = money(G.save.money);
  const e = $("#hud-energy"); e.style.width = G.energy + "%"; e.classList.toggle("low", G.energy < 25);
  const wv = $("#hud-water"); wv.style.width = G.water + "%"; wv.classList.toggle("low", G.water < 20);
  const hv = $("#hud-hunger"); hv.style.width = G.hunger + "%"; hv.classList.toggle("low", G.hunger < 25);
  renderProjects();

}

// ================================================================== update
function update(dt) {
  if (G.state !== "play") return;
  const running = !G.modal && !G.placing;
  if (running) {
    const p = G.player, k = G.keys;
    let vx = (k.ArrowRight || k.d ? 1 : 0) - (k.ArrowLeft || k.a ? 1 : 0);
    let vy = (k.ArrowDown || k.s ? 1 : 0) - (k.ArrowUp || k.w ? 1 : 0);
    if (G.eating) { vx = 0; vy = 0; }
    if (G.sitting && (vx || vy)) { standUp(); vx = 0; vy = 0; }
    p.moving = !!(vx || vy);
    if (p.moving) {
      const len = Math.hypot(vx, vy); vx /= len; vy /= len;
      const sp = 300 * (G.energy <= 0.5 ? 0.6 : G.energy < 25 ? 0.85 : 1) * (curseOn("swift") ? 1.6 : 1) * Shop.speedMult() * dt;
      let movedX = false, movedY = false;
      if (vx && playerFree(p.x + vx * sp, p.y)) { p.x += vx * sp; movedX = true; }
      if (vy && playerFree(p.x, p.y + vy * sp)) { p.y += vy * sp; movedY = true; }
      // corner assist: if a corner blocks us, nudge sideways toward the nearest opening
      if (vx && !movedX && !vy && !wrongWC(p.x + vx * sp, p.y)) for (let o = 2; o <= 14; o += 2) {
        if (playerFree(p.x + vx * sp, p.y - o)) { p.y -= Math.min(o, sp); break; }
        if (playerFree(p.x + vx * sp, p.y + o)) { p.y += Math.min(o, sp); break; }
      }
      if (vy && !movedY && !vx && !wrongWC(p.x, p.y + vy * sp)) for (let o = 2; o <= 14; o += 2) {
        if (playerFree(p.x - o, p.y + vy * sp)) { p.x -= Math.min(o, sp); break; }
        if (playerFree(p.x + o, p.y + vy * sp)) { p.x += Math.min(o, sp); break; }
      }
      p.dist += sp;
      p.dir = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 1 : 2) : (vy < 0 ? 3 : 0);
    }
    G.time += dt;
    if (G.sitting && G.sitting.recharge) {          // recharging: ~12 s to full, time flies
      G.energy = Math.min(curseOn("hustle") ? 50 : 100, G.energy + dt * 8.5); G.clock += dt * MIN_PER_SEC * 4;
      if (curseOn("hustle") && G.energy >= 50) G.energy = 100;      // so the "fully recharged" check below fires; capped again right after
      if (G.energy >= 100) { G.sitting.recharge = false; if (G.tiredShown || G.energy - dt * 8.5 < 100) { sfx("done"); toast("⚡ Fully recharged!"); } checkTired(); saveProgress(); }
    } else {
      G.clock += dt * MIN_PER_SEC;
      if (!G.sitting && !curseOn("tireless")) G.energy = Math.max(0, G.energy - dt * MIN_PER_SEC * ((G.water <= 0 ? 24 : 12) / 60) * (curseOn("swift") ? 1.6 : 1) * Shop.energyMult());
    }
    const maxClients = G.save.day === 1 ? 1 : 2;            // day 1: one at a time; a new one only after you deliver
    if (G.clock >= G.nextSpawn && G.projects.length < maxClients && G.today.clients + G.projects.length < dayGoal(G.save.day)) spawnClient();
    G.water = Math.max(0, G.water - dt * MIN_PER_SEC * (24 / 60) * (curseOn("tireless") ? 3 : curseOn("swift") ? 1.6 : 1));
    if (curseOn("hustle") && G.energy > 50) G.energy = 50;
    if (G.water <= 0 && !G.thirstShown) { G.thirstShown = true; sfx("bad"); toast("💧 You're thirsty! Your energy drains faster — grab some water."); }
    if (G.energy <= ENERGY_EMPTY && !G.tiredShown) checkTired();
    if (G.guide && Math.hypot(G.player.x - G.guide.x, G.player.y - G.guide.y) < 120) G.guide = null;
    const inCurse = G.player.x > CURSE.x0 && G.player.x < CURSE.x1 && G.player.y > 1430 && !G.sitting;
    if (inCurse && !G.inCurse) { G.inCurse = true; G.keys = {}; sfx("bad"); nonasCurse(); }
    else if (!inCurse && G.player.y < 1400) G.inCurse = false;
    updateTeam(dt);
  }
  updateClients(dt, running);
  if (G.state === "play") Shop.update(dt, running);
  updateDoors(dt);
  const it = running && !G.eating ? nearestInteractable() : null;
  if (it !== G.prompt) {
    G.prompt = it;
    const el = $("#prompt");
    if (it) { el.hidden = false; el.innerHTML = `<b>E</b>${it.label}`; } else el.hidden = true;
  }
  G.hudTimer -= dt;
  if (G.hudTimer <= 0) { G.hudTimer = 0.25; updateHUD(); }
}

// ================================================================== doors
function updateDoors(dt) {
  const people = [G.player, ...G.clients, ...Object.values(G.npc || {}).filter((n) => n.state !== "sit")];
  for (const d of G.doors) {
    if (d.id === "kitchen") { d.open = 1; continue; }       // always open, no animation
    const xs = d.panels.flatMap((p) => [p[0], p[2]]), ys = d.panels.flatMap((p) => [p[1], p[3]]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const reach = d.kind === "up" ? 95 : 120;
    const lockedForMe = (d.id === "wc1" && myWC() !== "f") || (d.id === "wc2" && myWC() !== "m");
    const near = people.some((p) => p && !(p === G.player && lockedForMe) && Math.hypot(p.x - cx, (p.y - 30) - cy) < reach);
    const was = d.open;
    d.open = clamp(d.open + (near ? 4 : -3) * dt, 0, 1);
    if (was === 0 && d.open > 0 && G.player && Math.hypot(G.player.x - cx, G.player.y - cy) < 260) sfx("tick");
  }
}
function drawDoors() {
  const { s, ox, oy } = view;
  for (const d of G.doors) {
    if (d.open <= 0.001) continue;
    const e = d.open * d.open * (3 - 2 * d.open);                 // smoothstep
    d.panels.forEach((p, k) => {
      const [x0, y0, x1, y1] = p, w = x1 - x0, h = y1 - y0, im = d.imgs[k];
      ctx.save();
      ctx.beginPath(); ctx.rect(ox + x0 * s, oy + y0 * s, w * s, h * s); ctx.clip();
      ctx.drawImage(im.floor, ox + x0 * s, oy + y0 * s, w * s, h * s);
      let dx = 0, dy = 0;
      if (d.kind === "slide") dx = w * 0.92 * e;
      else if (d.kind === "split") dx = (k === 0 ? -1 : 1) * w * 0.92 * e;
      else dy = -h * 0.92 * e;
      ctx.drawImage(im.panel, ox + (x0 + dx) * s, oy + (y0 + dy) * s, w * s, h * s);
      ctx.restore();
    });
  }
}

// ================================================================== render
const cv = $("#world"), ctx = cv.getContext("2d");
let view = { s: 1, ox: 0, oy: 0 };
function resize() {
  const dpr = window.devicePixelRatio || 1;
  cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
  cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
  const s = Math.min(cv.width / MAP_W, cv.height / MAP_H);
  view = { s, ox: (cv.width - MAP_W * s) / 2, oy: (cv.height - MAP_H * s) / 2 };
}
addEventListener("resize", resize);

function drawSprite(img, col, row, x, y) {          // x,y = feet position in map px
  const { s, ox, oy } = view;
  ctx.drawImage(img, col * FW, row * FH, FW, FH, ox + (x - 24 * S) * s, oy + (y - 61 * S) * s, FW * S * s, FH * S * s);
}
function drawShadow(x, y) {
  const { s, ox, oy } = view;
  ctx.fillStyle = "rgba(40,30,50,.28)";
  ctx.beginPath(); ctx.ellipse(ox + x * s, oy + y * s, 38 * s, 11 * s, 0, 0, Math.PI * 2); ctx.fill();
}
function marker(x, y, kind, t) {
  const { s, ox, oy } = view, bob = Math.sin(t * 5) * 6;
  const X = ox + x * s, Y = oy + (y + bob) * s, R = 22 * s;
  ctx.fillStyle = kind === "lock" ? "#cfc6d4" : kind === "coffee" ? "#fff8ef" : kind === "food" ? "#4cb6f2" : "#ffcf4a";
  ctx.strokeStyle = "#3a2e3f"; ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.arc(X, Y, R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(X - 7 * s, Y + R - 2 * s); ctx.lineTo(X, Y + R + 11 * s); ctx.lineTo(X + 7 * s, Y + R - 2 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#3a2e3f"; ctx.font = `bold ${26 * s}px 'ClearDigits', 'Pixelify Sans', sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const glyph = { task: "!", lock: "🔒", greet: "👋", deliver: "📦", coffee: "☕", arrow: "⬇", mad: "😠", food: "🛵", cigs: "🚬", eat: "🍽️" }[kind];
  if (kind === "lock" || kind === "greet" || kind === "deliver" || kind === "coffee" || kind === "mad" || kind === "food" || kind === "cigs" || kind === "eat") ctx.font = `${22 * s}px sans-serif`;
  ctx.fillText(glyph, X, Y + 1 * s);
}
function nameTag(x, y, text, hi) {
  const { s, ox, oy } = view;
  ctx.font = `600 ${20 * s}px 'ClearDigits', 'Pixelify Sans', sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const w = ctx.measureText(text).width + 16 * s, X = ox + x * s, Y = oy + y * s;
  ctx.fillStyle = hi === "blue" ? "#2f9be0" : hi ? "#ffcf4a" : "rgba(43,34,48,.85)";
  ctx.beginPath(); ctx.roundRect(X - w / 2, Y - 13 * s, w, 26 * s, 8 * s); ctx.fill();
  ctx.fillStyle = hi === "blue" ? "#ffffff" : hi ? "#2b2230" : "#fff8ef"; ctx.fillText(text, X, Y + 1 * s);
}
function coffeeBar(x, y, v) {
  const { s, ox, oy } = view, w = 70 * s, h = 10 * s, X = ox + x * s - w / 2, Y = oy + y * s;
  ctx.fillStyle = "#3a2e3f"; ctx.fillRect(X - 2 * s, Y - 2 * s, w + 4 * s, h + 4 * s);
  ctx.fillStyle = "#e9dccb"; ctx.fillRect(X, Y, w, h);
  ctx.fillStyle = v < 30 ? "#d0705a" : "#9a6a44"; ctx.fillRect(X, Y, w * v / 100, h);
}

function render(t) {
  ctx.fillStyle = "#1d1a22"; ctx.fillRect(0, 0, cv.width, cv.height);
  if (!G.img.map) return;
  const { s, ox, oy } = view;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(G.img.map, ox, oy, MAP_W * s, MAP_H * s);
  if (G.doors) drawDoors();
  if (G.state === "loading" || !G.save) return;

  const me = G.save.char, tasks = activeTasks(), list = [];
  if (G.state === "play" && G.world.curse) drawCurseGlow(t);
  if (G.state === "play") { Shop.drawFlat(); Shop.addDraw(list, t); }
  TEAM_ORDER.forEach((n, i) => {
    if (G.state === "play" && n === me) return;
    const w = G.world.npcs[n], st = G.npc[n];
    if (G.state === "play" && st && st.state !== "sit") {          // on a break: walking around
      if (Shop.drawNpc(list, n, st, t)) return;
      list.push({ y: st.y, draw: () => {
        drawShadow(st.x, st.y);
        drawSprite(G.img[n], st.moving ? [1, 0, 2, 0][Math.floor(st.dist / 30) % 4] : 0, st.dir, st.x, st.y);
      }, over: () => {
        const top = st.y - 61 * S;
        if (tasks.some((x) => x.t.who === n)) { marker(st.x, top - 6, "task", t); nameTag(st.x, st.y + 24, n, true); }
        else if (Shop.npcMark(n)) { marker(st.x, top - 6, "cigs", t); nameTag(st.x, st.y + 24, n, true); }
        else if (Math.hypot(G.player.x - st.x, G.player.y - st.y) < 220) nameTag(st.x, st.y + 24, n, false);
      } });
      return;
    }
    const sortY = w.chair ? w.chair.y + 55 : w.sitY + 46 * S + 10;
    list.push({ y: sortY, draw: () => {
      const f = (Math.floor(t * 3.1 + i * 0.5) % 2);
      ctx.drawImage(G.img[n + "_sit"], f * FW, 0, FW, FH, ox + w.sitX * s, oy + w.sitY * s, FW * S * s, FH * S * s);
      if (w.chair) { const ci = G.img[n + "_chair"]; ctx.drawImage(ci, ox + w.chair.x * s, oy + w.chair.y * s, ci.width * s, ci.height * s); }
    }, over: () => {
      const hx = w.sitX + 72, hy = w.sitY - 4;
      if (G.state !== "play") return;
      if (tasks.some((x) => x.t.who === n)) { marker(hx, hy - 20, "task", t); nameTag(hx, w.sitY + 200, n, true); }
      else if (Shop.npcMark(n)) { marker(hx, hy - 20, "cigs", t); nameTag(hx, w.sitY + 200, n, true); }
      else if (Math.hypot(G.player.x - w.talk[0], G.player.y - w.talk[1]) < 200) nameTag(hx, w.sitY + 200, n, false);
    } });
  });
  if (G.state === "play") {
    const T = G.world.table;
    for (const c of G.clients) list.push({ y: c.state === "seated" ? T.y + 10 : c.y, draw: () => {
      if (c.state === "seated") {                       // sitting on a back stool, legs hidden by the table
        const top = 412 - 49 * S;
        ctx.drawImage(G.img.clients[c.idx], 0, 0, FW, FH, ox + (c.x - 24 * S) * s, oy + top * s, FW * S * s, FH * S * s);
        ctx.drawImage(G.img.table, ox + T.x * s, oy + T.y * s, G.img.table.width * s, G.img.table.height * s);
        return;
      }
      drawShadow(c.x, c.y);
      drawSprite(G.img.clients[c.idx], c.moving ? [1, 0, 2, 0][Math.floor(c.dist / 28) % 4] : 0, c.dir, c.x, c.y);
    }, over: () => {
      if (c.mad) { marker(c.x, c.y - 61 * S - 6, "mad", t); return; }
      if (c.state !== "waiting" && c.state !== "seated") return;
      const p = c.proj, top = c.state === "seated" ? 412 - 49 * S : c.y - 61 * S;
      if (p.stage < 0) marker(c.x, top - 6, "greet", t);
      else if (p.ready) marker(c.x, top - 6, "deliver", t);
      else coffeeBar(c.x, top + 2, c.coffee);
      nameTag(c.x, c.state === "seated" ? top + 8 : c.y + 24, c.name, p.stage < 0 || p.ready);
    } });
    const CM = G.world.coffeeMachine;
    list.push({ y: CM.y + 54, draw: () => ctx.drawImage(G.img.coffee, ox + CM.x * s, oy + CM.y * s, G.img.coffee.width * s, G.img.coffee.height * s) });
    const p = G.player, WB = G.world.whiteboard;
    list.push({ y: WB.base, draw: () => ctx.drawImage(G.img.whiteboard, ox + WB.x * s, oy + WB.y * s, G.img.whiteboard.width * s, G.img.whiteboard.height * s) });
    const pw = G.world.npcs[me];
    if (!Shop.playerDraw(list, t)) list.push({ y: G.sitting && G.sitting.where === "desk" ? (pw.chair ? pw.chair.y + 55 : pw.sitY + 46 * S + 10) : G.sitting ? COUCH_SEAT.y : p.y, draw: () => {
      if (G.sitting && G.sitting.where === "couch") {
        const ci = G.img[me + "_couch"];
        ctx.drawImage(ci, ox + (COUCH_SEAT.x - 23 * S) * s, oy + (COUCH_SEAT.y - 46 * S) * s, FW * S * s, FH * S * s);
        return;
      }
      if (G.sitting && G.sitting.where === "desk") {
        const w = G.world.npcs[me], f = Math.floor(t * 3) % 2;
        ctx.drawImage(G.img[me + "_sit"], f * FW, 0, FW, FH, ox + w.sitX * s, oy + w.sitY * s, FW * S * s, FH * S * s);
        if (w.chair) { const ci = G.img[me + "_chair"]; ctx.drawImage(ci, ox + w.chair.x * s, oy + w.chair.y * s, ci.width * s, ci.height * s); }
        return;
      }
      drawShadow(p.x, p.y);
      drawSprite(G.img[me], p.moving ? [1, 0, 2, 0][Math.floor(p.dist / 30) % 4] : 0, p.dir, p.x, p.y);
    }, over: () => {
      if (tasks.some((x) => x.t.who === me)) { const w = G.world.npcs[me]; marker(w.sitX + 72, w.sitY - 24, "task", t); nameTag(w.sitX + 72, w.sitY + 200, "Your desk", true); }
    } });
  }
  list.sort((a, b) => a.y - b.y);
  list.forEach((e) => e.draw());
  list.forEach((e) => e.over && e.over());
  if (G.state === "play" && G.guide) marker(G.guide.x, G.guide.y - 150, "arrow", t);
  if (G.state === "play") {                       // someone's using a toilet: dim the room
    const users = [G.player, ...Object.values(G.npc).filter((n) => n.state !== "sit")];
    WC.forEach((r, i) => {
      if (!users.some((u) => inWC(u.x, u.y) === i)) return;
      ctx.fillStyle = "rgba(20,14,30,.62)"; ctx.fillRect(ox + r.x0 * s, oy + (r.y0 - 4) * s, (r.x1 - r.x0) * s, (r.y1 - r.y0 + 6) * s);
      ctx.font = `${30 * s}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("🚽", ox + ((r.x0 + r.x1) / 2) * s, oy + ((r.y0 + r.y1) / 2) * s);
    });
  }

  if (G.state === "play") Shop.drawOverlay(t);
  if (G.tourMarks) drawSpotlight(t);
}
const CURSE = { x0: 1648, x1: 1856, cx: 1752, y: 1520 };     // the bottom end of the hallway
function curseNear() {             // 0 away from it … 1 standing in it
  const d = Math.hypot(G.player.x - CURSE.cx, (G.player.y - CURSE.y) * 1.3);
  return clamp(1 - (d - 80) / 300, 0, 1);
}
function drawCurseGlow(t) {          // red light rising from the end of the hallway — only when you come close
  const k = curseNear();
  const { s, ox, oy } = view, e = k * k * (3 - 2 * k);               // smooth fade in
  const flick = 1 + Math.sin(t * 2.2) * 0.08 + Math.sin(t * 7.3) * 0.04 + (Math.random() < 0.03 ? 0.1 : 0);
  const base = 0.42 * (0.3 + 0.7 * e) * flick;          // a faint glow from anywhere, full when you're right there
  const X = ox + CURSE.cx * s, Y = oy + CURSE.y * s;
  ctx.save();
  ctx.beginPath(); ctx.rect(ox + CURSE.x0 * s, oy + 900 * s, (CURSE.x1 - CURSE.x0) * s, 620 * s); ctx.clip();   // walls only; it fades out long before the top
  const layers = [[180 + 90 * e, base * 0.45, "110,0,10"], [120 + 50 * e, base * 0.6, "190,10,15"], [65 + 30 * e, base * 0.75, "245,40,30"]];
  for (const [r, a, col] of layers) {
    const R = r * s, g = ctx.createRadialGradient(X, Y, 0, X, Y, R);
    g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.5, `rgba(${col},${a * 0.4})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.save(); ctx.translate(X, Y); ctx.scale(1, 1.3); ctx.translate(-X, -Y);
    ctx.fillStyle = g; ctx.fillRect(X - R, Y - R, 2 * R, 2 * R); ctx.restore();
  }
  ctx.globalCompositeOperation = "lighter";                         // a soft hot edge right at the bottom
  const lin = ctx.createLinearGradient(0, Y, 0, Y - 50 * s);
  lin.addColorStop(0, `rgba(255,60,40,${0.08 + 0.22 * e})`); lin.addColorStop(1, "rgba(255,60,40,0)");
  ctx.fillStyle = lin; ctx.fillRect(ox + CURSE.x0 * s, Y - 50 * s, (CURSE.x1 - CURSE.x0) * s, 50 * s);
  ctx.restore();
}
let tourBuf = null;
function drawSpotlight(t) {
  const { s, ox, oy } = view, pad = 6 * s;
  tourBuf = tourBuf || document.createElement("canvas");
  if (tourBuf.width !== cv.width || tourBuf.height !== cv.height) { tourBuf.width = cv.width; tourBuf.height = cv.height; }
  const tx = tourBuf.getContext("2d");
  tx.filter = "none"; tx.clearRect(0, 0, cv.width, cv.height);
  tx.filter = "blur(4px) brightness(0.42)"; tx.drawImage(cv, 0, 0); tx.filter = "none";
  const grow = ([x0, y0, x1, y1]) => {          // tiny things get a bit of breathing room
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = Math.max(55, (x1 - x0) / 2), hh = Math.max(55, (y1 - y0) / 2);
    return [cx - hw, cy - hh, cx + hw, cy + hh];
  };
  const boxes = G.tourMarks.map(grow).map(([x0, y0, x1, y1]) => [ox + x0 * s - pad, oy + y0 * s - pad, (x1 - x0) * s + 2 * pad, (y1 - y0) * s + 2 * pad]);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, cv.width, cv.height);
  boxes.forEach(([x, y, w, h]) => ctx.roundRect(x, y, w, h, 10 * s));
  ctx.clip("evenodd"); ctx.drawImage(tourBuf, 0, 0); ctx.restore();
  const pulse = 1 + Math.sin(t * 4) * 0.25;
  boxes.forEach(([x, y, w, h]) => {
    ctx.lineWidth = 9 * s * pulse; ctx.strokeStyle = "#2b2230"; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10 * s); ctx.stroke();
    ctx.lineWidth = 5 * s * pulse; ctx.strokeStyle = "#ffcf4a"; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10 * s); ctx.stroke();
  });
}

// ================================================================== loop + input
let last = performance.now();
function frame(now) {
  let dt = Math.min(1, (now - last) / 1000); last = now;
  while (dt > 0) { const step = Math.min(0.03, dt); update(step); dt -= step; }   // real-time, tunnel-free
  render(now / 1000);
  requestAnimationFrame(frame);
}
addEventListener("keydown", (e) => {
  if (G.modal) return;
  if (Shop.keydown(e)) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(k)) e.preventDefault();
  if (G.state === "play" && (k === "e" || k === "Enter" || k === " ")) { interact(G.prompt); return; }
  if (G.state === "play" && k === "Escape") { pauseMenu(); return; }
  G.keys[k] = true;
});
addEventListener("keyup", (e) => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; G.keys[k] = false; });
addEventListener("blur", () => G.keys = {});
cv.addEventListener("mousemove", (e) => Shop.onMove(e));
cv.addEventListener("click", (e) => Shop.onClick(e));

(async function boot() {
  const fadeEl = document.createElement("div"); fadeEl.id = "fade"; document.body.appendChild(fadeEl);
  resize(); requestAnimationFrame(frame);
  try { await loadAll(); } catch (e) {
    $("#screen").hidden = false; $("#screen").innerHTML = `<div class="panel" style="padding:20px">Couldn't load the game files (${e.message}).<br>Open it through a web server, not by double-clicking the file.</div>`;
    return;
  }
  titleScreen();
  window.__G = G;   // handy for debugging in the browser console
})();
