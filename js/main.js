// Office Days — main game: world, movement, team, clients, projects, day cycle, saving.
"use strict";

const S = 3, FW = 48, FH = 64, CELL = 8;
const MAP_W = 2688, MAP_H = 1520;
const DOOR = { x: 2305, y: 48 };
let MEET_DOOR = { x: 366, y: 40 };                          // clients come and go through the meeting room's own front door
const COFFEE = { x: 2018, y: 604 };                         // stand here to use the coffee machine on the counter
const WATER = [{ x: 2575, y: 604, face: 2, gx: 2640, gy: 470 }, { x: 420, y: 660, face: 1, gx: 350, gy: 530 }];   // the two water machines (gx/gy: jug gauge)
const WC_DOOR = [{ x: 2214, y: 852 }, { x: 2214, y: 1050 }];   // stand here (in the hallway) to use bathroom 0 / 1
const WC_SEAT = [{ x: 2585, y: 872 }, { x: 2585, y: 1068 }];   // where you'd be, behind the frosted glass
const WC = [{ x0: 2272, y0: 798, x1: 2688, y1: 882, who: "f" }, { x0: 2272, y0: 990, x1: 2688, y1: 1086, who: "m" }];
const inWC = (x, y) => WC.findIndex((r) => x > r.x0 - 4 && x < r.x1 && y > r.y0 && y < r.y1 + 8);
const myWC = () => (G.save && G.save.char === "Medina" ? "f" : "m");
function wrongWC(x, y) {          // standing in (or in the doorway of) the bathroom you're not allowed in
  return WC.some((r) => r.who !== myWC() && x > r.x0 - 40 && x < r.x1 && y > r.y0 - 4 && y < r.y1 + 10);
}
let wcWarned = 0;
function playerFree(x, y) {
  if (!feetFree(x, y)) return false;
  if (inWC(x, y) >= 0 && !wrongWC(x, y)) return false;          // bathrooms: use the door (E), don't walk in
  if (wrongWC(x, y)) {
    if (performance.now() - wcWarned > 4000) { wcWarned = performance.now(); say(myWC() === "m" ? "🚺 That's the women's bathroom." : "🚹 That's the men's bathroom."); }
    return false;
  }
  return true;
}
const COUCH = { x: 2535, y: 1360 };
const COUCH_SEAT = { x: 2628, y: 1372 };     // hip position when sitting
const COUCH_BOX = [2566, 1258, 2658, 1488];   // the couch on the map (for the "rest here" glow)
const PONG = { x: 1290, y: 150 };
const DAY_START = 9 * 60;
let DAY_END = 18 * 60, LAST_CLIENT = 17 * 60 + 30;      // clients keep walking in until 30 minutes before closing
function setDayEnd() {                                  // 🌙 Overtime keeps the office open 30 minutes longer
  DAY_END = 18 * 60 + (Agency.has("overtime") ? 30 : 0); LAST_CLIENT = DAY_END - 30;
  const e = document.querySelector(".hud-end"); if (e) e.textContent = "/" + fmtTime(DAY_END);
}
const MIN_PER_SEC = 1;                 // game minutes per real second (9 hours = 9 minutes)
// three save slots: slot 1 keeps the old key, so the game you already have is slot 1
const SAVE_SLOTS = 3, SAVE_SLOT_KEY = "officeDays.slot";
const slotKey = (i) => i === 0 ? "officeDays.save.v1" : `officeDays.save.v1.s${i + 1}`;
let SAVE_SLOT = (() => { try { return Math.min(SAVE_SLOTS - 1, Math.max(0, parseInt(localStorage.getItem(SAVE_SLOT_KEY), 10) || 0)); } catch (e) { return 0; } })();
let SAVE_KEY = slotKey(SAVE_SLOT);
// clients needed for ★★★ on each day: one more every day, so every day is harder than the one before (3 on day 1 → 32 on day 30).
// Checked with a day simulation: busy days send clients in faster (dayFlow), so the limit is how quick you are, never the door.
// Fast players can get ★★★ every day; good players with upgrades until about day 27, then it's a real challenge; ★★ (half) works for everyone.
const DAY_GOALS = Array.from({ length: 30 }, (_, i) => i + 3);
const DAY_MAX = DAY_GOALS.length;          // 30 days for now; after the last one, it stays the newest day
const dayGoal = (d) => DAY_GOALS[Math.min(Math.max(d, 1), DAY_MAX) - 1];
const dayFlow = (d) => Math.max(1, dayGoal(d) * 1.35 / 17);     // how much faster clients walk in on that day
// the day you're playing: your newest day, or an old one you went back to from the Days map (save.replay)
function curDay() { const sv = G.save; return (sv && sv.replay) || (sv && sv.day) || 1; }
// how a day went: ★ you finished it, ★★ half the client goal, ★★★ the whole goal. Nobody loses a day any more.
function dayStarsOf(clients, goal) { return clients >= goal ? 3 : clients * 2 >= goal ? 2 : 1; }
// what used to fill your energy now gives a short speed boost (energy and water are gone since 2026-12-07; only hunger is left)
function pep(sec, focus) {
  G.sugar = Math.max(G.sugar || 0, sec); if (focus) G.focus = Math.max(G.focus || 0, focus);
  const p = G.player; if (p) floatText(p.x, p.y - 210, onPhone() ? (focus ? "Speed + focus!" : "Speed boost!") : (focus ? "👟 Speed + focus!" : "👟 Speed boost!"), "#ffe08a");
}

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

function loadImg(src, tries = 3) {          // a busy connection can drop one picture out of hundreds: ask again before giving up
  return new Promise((res, rej) => {
    const i = new Image(); i.onload = () => res(i);
    i.onerror = () => tries > 1 ? setTimeout(() => loadImg(src, tries - 1).then(res, rej), 400) : rej(new Error("missing " + src));
    i.src = src;
  });
}

// ---------- sound (tiny synth blips, no files)
let AC = null;
function sfx(kind) {
  if (UI.muted) return;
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
  const box = $("#toasts"); while (box.children.length >= (onPhone() ? 1 : 3)) box.firstChild.remove();
  box.appendChild(d); setTimeout(() => d.remove(), 3300);
}
function note(text) { if (!onPhone()) toast(text); }       // news you can already see on screen: a phone has no room for it
function say(text, dur) { G.bubble = { text: String(text).replace(/<[^>]+>/g, "").replace(onPhone() ? /\p{Extended_Pictographic}\uFE0F?\s?/gu : /$^/, ""), t: 0, dur: dur || Math.min(5, 2.4 + text.length * 0.03) }; }
function headPos() {
  const p = G.player, w = G.world.npcs[G.save.char], seat = G.eating || (G.sitting && G.sitting.where === "stool" ? G.sitting : null);
  if (seat) { const st = STOOLS[seat.stool]; return { x: st.x, y: st.top ? 412 - 49 * S : st.y - 50 * S }; }
  if (G.sitting && G.sitting.where === "couch") return { x: COUCH_SEAT.x, y: COUCH_SEAT.y - 46 * S };
  if (G.sitting && G.sitting.where === "bag") { const b = BAGS[G.sitting.bag]; return { x: b.x, y: b.sitY - 38 * S + 6 }; }
  if (G.sitting && G.sitting.where === "luxe") { const q = Luxe.seat(G.sitting.o); return { x: q.x, y: q.y - 46 * S }; }
  if (G.sitting && G.sitting.where === "desk") return { x: w.sitX + 72, y: w.sitY + 4 };
  if (G.busy && G.busy.kind === "wc") return { x: WC_DOOR[G.busy.i].x, y: WC_DOOR[G.busy.i].y - 61 * S };
  return { x: p.x, y: p.y - 58 * S };
}
// out of water: a blinking blue drop over your head (you walk 25% slower and tire twice as fast until you drink)
function drawThirst(t) {
  if (G.water > 0.5 || G.bubble || Math.floor(t * 2.5) % 2) return;
  const h = headPos(), { s, ox, oy } = view, X = ox + (h.x + 46) * s, Y = oy + (h.y - 20 + Math.sin(t * 4) * 4) * s, r = 9 * s;
  ctx.save(); ctx.lineWidth = 3 * s; ctx.strokeStyle = "#1d3a5c"; ctx.fillStyle = "#4db6f2";
  ctx.beginPath(); ctx.moveTo(X, Y - r * 1.9); ctx.quadraticCurveTo(X + r * 1.1, Y - r * 0.3, X + r, Y + r * 0.2); ctx.arc(X, Y + r * 0.2, r, 0, Math.PI); ctx.quadraticCurveTo(X - r * 1.1, Y - r * 0.3, X, Y - r * 1.9);
  ctx.fill(); ctx.stroke(); ctx.fillStyle = "#d8f1ff"; ctx.fillRect(X - r * 0.45, Y - r * 0.2, r * 0.3, r * 0.5); ctx.restore();
}
function drawBubble(dt) {
  const b = G.bubble; if (!b) return;
  b.t += dt; if (b.t > b.dur) { G.bubble = null; return; }
  const { s, ox, oy } = view, d = window.devicePixelRatio || 1, h = headPos();
  const a = Math.min(1, b.t / 0.15, (b.dur - b.t) / 0.3), fs = 18 * d;
  ctx.save(); ctx.globalAlpha = a;
  ctx.font = `700 ${fs}px 'ClearDigits', 'Pixelify Sans', sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const bw = ctx.measureText(b.text).width + 26 * d, bh = fs + 18 * d, hx = ox + h.x * s;
  let X = clamp(hx, bw / 2 + 8 * d, cv.width - bw / 2 - 8 * d), Y = oy + h.y * s - 16 * d - bh / 2 - (1 - Math.min(1, b.t / 0.15)) * 8 * d;
  let tx = clamp(hx, X - bw / 2 + 16 * d, X + bw / 2 - 16 * d);
  if (Y - bh / 2 < 74 * d) { X = tx = cv.width / 2; Y = cv.height - 126 * d - bh / 2; }       // no room above your head (top of the screen)
  ctx.fillStyle = "#fff8ef"; ctx.strokeStyle = "#2b2230"; ctx.lineWidth = 3 * d;
  ctx.beginPath(); ctx.roundRect(X - bw / 2, Y - bh / 2, bw, bh, 11 * d); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(tx - 9 * d, Y + bh / 2 - 1 * d); ctx.lineTo(tx, Y + bh / 2 + 11 * d); ctx.lineTo(tx + 9 * d, Y + bh / 2 - 1 * d); ctx.fill(); ctx.stroke();
  ctx.fillRect(tx - 8 * d, Y + bh / 2 - 4 * d, 16 * d, 4 * d);
  ctx.fillStyle = "#2b2230"; ctx.fillText(b.text, X, Y + 1 * d);
  ctx.restore();
}
function floatText(x, y, text, col = "#fff8ef") { (G.floats = G.floats || []).push({ x, y, text, col, t: 0 }); }
function drawFloats(dt) {
  const { s, ox, oy } = view;
  G.floats = (G.floats || []).filter((f) => (f.t += dt) < 1.8);
  for (const f of G.floats) {
    const a = f.t < 1.2 ? 1 : 1 - (f.t - 1.2) / 0.6, Y = oy + (f.y - f.t * 50) * s, X = ox + f.x * s;
    ctx.save(); ctx.globalAlpha = a; ctx.font = `700 ${30 * s}px 'ClearDigits', 'Pixelify Sans', sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.lineWidth = 7 * s; ctx.strokeStyle = "#2b2230"; ctx.strokeText(f.text, X, Y); ctx.fillStyle = f.col; ctx.fillText(f.text, X, Y); ctx.restore();
  }
}
function showModal(html) {
  UI.onEsc = null; $("#modal-card").classList.remove("wide", "winbox", "glowbox", "fixed", "swel");
  $("#modal").hidden = false; $("#modal-card").innerHTML = html; G.modal = true; G.live = false; G.keys = {};
  return $("#modal-card");
}
function closeModal() { $("#modal").classList.remove("dim", "sad"); $("#modal").hidden = true; $("#modal-card").innerHTML = ""; $("#modal-card").classList.remove("wide", "winbox", "glowbox", "fixed"); UI.onEsc = null; G.modal = false; G.live = false; G.keys = {}; }

function dialog({ name, img, text, tag = "", buttons = [{ label: "OK", value: true }], extra = "" }) {
  return new Promise((resolve) => {
    // a chat message: their face, a speech bubble (name + role inside it), then your replies under it
    const card = showModal(`<div class="msg"><div class="msg-row"><div class="pic"></div>
        <div class="msg-bub"><div class="msg-who"><b>${name}</b>${tag ? `<span>${tag}</span>` : ""}</div>
          <div class="msg-typing"><i></i><i></i><i></i></div><div class="msg-body"><p>${text}</p>${extra}</div></div></div>
      <div class="msg-replies">${buttons.map((b, i) => `<button class="reply ${i === 0 ? "go" : ""}" data-i="${i}">${b.label}</button>`).join("")}</div></div>`);
    if (img) card.querySelector(".pic").appendChild(portraitCanvas(img, 72));
    setTimeout(() => { const m = card.querySelector(".msg"); if (m) m.classList.add("said"); }, 420);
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
  if (!(goal >= 0 && goal < prev.length) || prev[goal] === -1) return [to];      // off the map or no way there: just head for it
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
  G.world = await (await fetch("assets/world.json?m=2")).json();
  const jobs = [loadImg("assets/map.png?m=2").then((i) => G.img.map = i), loadImg("assets/walk.png?m=2").then((i) => G.img.walk = i), loadImg("assets/props/midbag.png?v=2").then((i) => G.img.midbag = i)];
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
  jobs.push(loadImg("assets/sprites/mona.png?v=1").then((i) => G.img.mona = i));
  jobs.push(loadImg("assets/props/whiteboard.png?v=2").then((i) => G.img.whiteboard = i));
  jobs.push(loadImg("assets/props/kitchen_table.png").then((i) => G.img.table = i));
  jobs.push(loadImg("assets/props/meeting_table.png?v=2").then((i) => G.img.meeting = i));
  jobs.push(loadImg("assets/props/coffee_machine.png").then((i) => G.img.coffee = i));
  await Shop.load(jobs);
  await Luxe.load(jobs);
  Office.load(jobs);
  Prog.load(jobs);
  G.img.clients = [];
  for (let i = 0; i < G.world.clients; i++) jobs.push(loadImg(`assets/sprites/clients/c${i}.png`).then((im) => G.img.clients[i] = im));
  await Promise.all(jobs);
  buildGrid();
  MEET_DOOR = nearestFree(G.world.meeting.door[0], G.world.meeting.door[1]);
}

// ================================================================== saving
function loadSave() { return peekSlot(SAVE_SLOT); }
function peekSlot(i) { try { return JSON.parse(localStorage.getItem(slotKey(i))); } catch (e) { return null; } }
function useSlot(i) { SAVE_SLOT = i; SAVE_KEY = slotKey(i); try { localStorage.setItem(SAVE_SLOT_KEY, String(i)); } catch (e) { /* ignore */ } }
function freeSlot() { for (let i = 0; i < SAVE_SLOTS; i++) if (!peekSlot(i)) return i; return -1; }
function writeSave() {
  const pk = typeof Office !== "undefined" && Office.peeking, sv = G.save, tried = pk && sv.style[pk.kind];
  if (pk) sv.style[pk.kind] = pk.was;                          // a floor you're only trying on is never saved
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(sv)); } catch (e) { /* private mode */ }
  if (pk) sv.style[pk.kind] = tried;
}
function newSave(char) { return { char, day: 1, money: 0, clientsTotal: 0, tasksTotal: 0, starsTotal: 0, helped: {}, tut: 1 }; }

// ================================================================== screens
const HOWTO_HTML = `<ol class="how-steps">
  <li><span>👋</span><div><b>Say hi</b><small>Clients walk in at the top. Press E next to them.</small></div></li>
  <li><span>❗</span><div><b>Do the steps</b><small>Follow the yellow glow to a teammate and play their mini-game.</small></div></li>
  <li><span>📦</span><div><b>Deliver</b><small>Bring the finished project back for money and XP.</small></div></li>
  <li><span>⬆️</span><div><b>Grow</b><small>Level up, pick perks and upgrade your agency.</small></div></li>
  <li><span>⚠️</span><div><b>Stay alive</b><small>You have until 18:00. If energy, water and food all hit zero, you lose the day.</small></div></li></ol>
  <div class="how-keys"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> walk</span><span><kbd>E</kbd> interact</span><span><kbd>Esc</kbd> pause</span></div>`;

// a coloured square with a white pixel icon (the dock look)
const icTile = (k, c) => `<span class="ic-tile" style="--c:${c}">${Shop.icon(k, onPhone())}</span>`;

// the title: Continue · Saves · How to play. Saves and How to play open as their own page in the panel, with a Back button.
function titleScreen(view = "home") {
  G.state = "title"; $("#hud").hidden = true; Wardrobe.reset();
  if (!loadSave()) { for (let i = 0; i < SAVE_SLOTS; i++) if (peekSlot(i)) { useSlot(i); break; } }     // the current slot is empty: show the last game you have
  const sv = loadSave();
  const el = $("#screen"); el.hidden = false;
  el.innerHTML = `<div class="menu">
    <div class="menu-logo"><h1><span>OFFICE</span><span>DAYS</span></h1><p>a cozy agency sim</p></div>
    <div class="menu-panel"></div></div>`;
  const panel = el.querySelector(".menu-panel");
  const top = (title) => `<div class="menu-top"><button class="mback" data-go="home">${Shop.icon("back")}<span>Back</span></button><h3>${title}</h3><span class="mt-pad"></span></div>`;
  const show = (v) => {
    panel.className = "menu-panel v-" + v;
    if (v === "home") {
      panel.innerHTML = `${sv ? onPhone() ? `<button class="mbtn go" id="t-cont">${icTile("play", "#1f8a4f")}<span>Continue<small>${sv.char} · Day ${sv.day}</small></span></button>` : `<button class="menu-continue" id="t-cont"><img src="${portraitURL(sv.char)}" alt=""><span class="mc-txt"><b>Continue as ${sv.char}</b>
          <small>${onPhone() ? `Day ${sv.day} · Level ${sv.level || 1}` : `Day ${sv.day} · Lv ${sv.level || 1} ${rankOf(sv.level || 1)} · ${money(sv.money)}`}</small></span><span class="mc-go">▶︎</span></button>`
        : onPhone() ? `<button class="btn green menu-start" id="t-new">Start Game</button>`
        : `<button class="menu-continue start" id="t-new">${icTile("play", "#37c46c")}<span class="mc-txt"><b>Start a new game</b><small>Pick who you are and open the office</small></span><span class="mc-go">▶︎</span></button>`}
        <div class="menu-grid">${sv ? `<button class="mbtn" data-go="saves">${icTile("saves", "#4d8df0")}<span>Saves</span></button>` : ""}
          <button class="mbtn" data-go="how">${icTile("how", "#8a5cf6")}<span>How to play</span></button></div>`;
      if (sv) $("#t-cont").onclick = () => { sfx("ok"); G.save = sv; el.hidden = true; startDay(); };
      else $("#t-new").onclick = () => { sfx("ok"); useSlot(Math.max(0, freeSlot())); selectScreen("home"); };
    } else if (v === "saves") {
      const row = (i) => {
        const o = peekSlot(i), cur = i === SAVE_SLOT && o;
        if (onPhone()) return !o ? `<div class="ms-slot ph empty"><span class="ms-txt"><b>Empty slot</b></span><button class="btn green small" data-new="${i}">New game</button></div>`
          : `<div class="ms-slot ph${cur ? " cur" : ""}">${cur ? `<i class="ms-last">Last played</i>` : ""}<div class="ms-who"><img src="${portraitURL(o.char)}" alt=""><span class="ms-txt"><b>${o.char}</b><small>Day ${o.day} · Lv ${o.level || 1}</small></span>
            <span class="ms-cash">${Shop.icon("coin")}<b>${bigMoney(o.money)}</b></span></div>
            <div class="ms-acts"><button class="btn green small" data-play="${i}">Play</button><button class="ms-del" data-del="${i}">Delete</button></div></div>`;
        if (!o) return `<div class="ms-slot empty"><span class="ms-n">${i + 1}</span><span class="ms-txt"><b>Empty slot</b></span>
          <button class="btn green small" data-new="${i}">✨ New game</button></div>`;
        return `<div class="ms-slot${cur ? " cur" : ""}"><span class="ms-n">${i + 1}</span><img src="${portraitURL(o.char)}" alt="">
          <span class="ms-txt"><b>${o.char}${cur ? ` <i>last played</i>` : ""}</b><small>Day ${o.day} · Lv ${o.level || 1} · ${money(o.money)}</small></span>
          <button class="btn green small" data-play="${i}">▶︎ Play</button><button class="ms-del" data-del="${i}" title="Delete">🗑️</button></div>`;
      };
      panel.innerHTML = `${top("Saves")}<div class="menu-saves">${Array.from({ length: SAVE_SLOTS }, (_, i) => row(i)).join("")}</div>`;
      panel.querySelectorAll("[data-play]").forEach((b) => b.onclick = () => { sfx("ok"); useSlot(+b.dataset.play); G.save = loadSave(); el.hidden = true; startDay(); });
      panel.querySelectorAll("[data-new]").forEach((b) => b.onclick = () => { sfx("ok"); useSlot(+b.dataset.new); selectScreen("saves"); });
      panel.querySelectorAll("[data-del]").forEach((b) => b.onclick = () => {
        if (!b.classList.contains("sure")) { sfx("pop"); b.classList.add("sure"); b.textContent = "Delete?"; return; }
        sfx("pop"); try { localStorage.removeItem(slotKey(+b.dataset.del)); } catch (e) { /* ignore */ }
        titleScreen(freeSlot() === 0 && !peekSlot(1) && !peekSlot(2) ? "home" : "saves");
      });
    } else if (v === "how") {
      panel.innerHTML = `${top("How to play")}${howHTML()}`;
      paintHow(panel);
    }
    panel.querySelectorAll("[data-go]").forEach((b) => b.onclick = () => { sfx("pop"); show(b.dataset.go); });
  };
  show(view === "saves" && !sv ? "home" : view);
}

// a phone has no keys: the same hint, said for fingers
function onPhone() { return typeof Phone !== "undefined" && Phone.on; }
// how to play, as pictures: the four steps with the real markers, the three bars, the keys (title screen + pause menu)
function howHTML() {                    // one row of pictures, a few words each: the marker says the rest
  const steps = [["greet", "Say hi", onPhone() ? "Tap the client" : "Press E at the client"], ["task", "Help the team", "Play their mini-game"],
    ["deliver", "Deliver", "Get paid"], ["grow", "Grow", "Level up, decorate"]];
  const bar = (ic, v, c) => `<span><em>${ic}</em><i style="--v:${v};--c:${c}"></i></span>`;
  return `<div class="how2">
    <div class="h2-steps">${steps.map(([k, t, d], i) => `${i ? `<i class="h2-arrow">›</i>` : ""}<div class="h2-step"><canvas class="h2-pic" data-how="${k}" width="120" height="150"></canvas><b>${t}</b><small>${d}</small></div>`).join("")}</div>
    <div class="h2-alive"><div class="h2-bars">${bar("⚡", "78%", "#ffcf4a")}${bar("💧", "52%", "#4db6f2")}${bar("🍔", "30%", "#f08a3c")}</div><b>Keep them up until 18:00</b></div>
    <div class="h2-keys">${onPhone() ? `<span><kbd>Tap</kbd> walk, talk, use</span><span><kbd>Drag</kbd> look around</span><span><kbd>Pinch</kbd> zoom</span>`
      : `<span><kbd>WASD</kbd> walk</span><span><kbd>E</kbd> interact</span><span><kbd>Esc</kbd> pause</span>`}</div></div>`;
}
function paintHow(root) {
  const me = (G.save && G.save.char) || "Deni", mate = me === "Gimi" ? "Ado" : "Gimi";
  const own = (n) => (G.img[n + "@default"] && G.img[n + "@default"].walk) || G.img[n];
  root.querySelectorAll("canvas[data-how]").forEach((cv) => {
    const x = cv.getContext("2d"), k = cv.dataset.how; x.imageSmoothingEnabled = false; x.clearRect(0, 0, cv.width, cv.height);
    x.fillStyle = "rgba(0,0,0,.3)"; x.beginPath(); x.ellipse(60, 143, 26, 6, 0, 0, 7); x.fill();
    const im = k === "greet" ? G.img.clients[2] : k === "deliver" ? G.img.clients[5] : own(k === "task" ? mate : me);
    if (im) x.drawImage(im, 0, 0, FW, FH, 24, 50, 72, 96);
    const X = 60, Y = 24, Rr = 18;                                // the marker, as in the office
    x.fillStyle = k === "grow" ? "#7ee0a1" : "#ffcf4a"; x.strokeStyle = "#3a2e3f"; x.lineWidth = 3;
    x.beginPath(); x.arc(X, Y, Rr, 0, Math.PI * 2); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(X - 6, Y + Rr - 2); x.lineTo(X, Y + Rr + 9); x.lineTo(X + 6, Y + Rr - 2); x.fill(); x.stroke();
    x.fillStyle = "#3a2e3f"; x.textAlign = "center"; x.textBaseline = "middle";
    if (k === "task") { x.font = "bold 22px 'ClearDigits', 'Pixelify Sans', sans-serif"; x.fillText("!", X, Y + 1); }
    else if (k === "grow") { x.beginPath(); [[-4, 9], [4, 9], [4, 0], [9, 0], [0, -10], [-9, 0], [-4, 0]].forEach(([a, b], i) => i ? x.lineTo(X + a, Y + b) : x.moveTo(X + a, Y + b)); x.closePath(); x.fill(); }
    else { x.font = "18px sans-serif"; x.fillText(k === "greet" ? "👋" : "📦", X, Y + 1); }
  });
}

// One face, cut from the sprite at the chin and closed with the outline colour, so nothing of the neck or the clothes shows.
// k: screen pixels per sprite pixel (a whole number, so every pixel is the same size)
function headCanvas(name, k) {
  const X0 = 6, W = 36, CUT = 35, H = CUT + 2;
  const src = document.createElement("canvas"); src.width = W; src.height = H;
  const x = src.getContext("2d"); x.drawImage(G.img[name], X0, 0, W, CUT + 1, 0, 0, W, CUT + 1);
  const d = x.getImageData(0, 0, W, H), p = d.data, at = (px, py) => (py * W + px) * 4;
  let oc = [46, 26, 36];                                                    // the outline: the first solid pixel from the top
  find: for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) if (p[at(xx, yy) + 3] > 200) { oc = [p[at(xx, yy)], p[at(xx, yy) + 1], p[at(xx, yy) + 2]]; break find; }
  const on = (q) => q >= 0 && q < W && p[at(q, CUT) + 3] > 20;
  for (let xx = 0; xx < W; xx++) if (on(xx) && on(xx - 1) && on(xx + 1)) { const i = at(xx, CUT + 1); p[i] = oc[0]; p[i + 1] = oc[1]; p[i + 2] = oc[2]; p[i + 3] = 255; }
  x.putImageData(d, 0, 0);
  const c = document.createElement("canvas"); c.width = W * k; c.height = H * k;
  const cx = c.getContext("2d"); cx.imageSmoothingEnabled = false; cx.drawImage(src, 0, 0, c.width, c.height);
  return c;
}
// a phone: a title, the eight faces, Start game. Tap a face and a line about them shows up under the faces.
function selectPhone(from) {
  G.state = "select";
  const el = $("#screen"); el.hidden = false; Wardrobe.reset();
  el.innerHTML = `<div class="pick">
    <h2>Choose your character</h2>
    <div class="pick-grid">${TEAM_ORDER.map((n) => `<button class="pick-head" data-n="${n}" aria-label="${n}"></button>`).join("")}</div>
    <div class="pick-info"></div>
    <div class="pick-acts"><button class="mback" id="s-back">${Shop.icon("back")}<span>Back</span></button><button class="btn green pick-go" id="s-go">Start game</button></div></div>`;
  const box = el.querySelector(".pick"), grid = el.querySelector(".pick-grid"), info = el.querySelector(".pick-info");
  const dpr = window.devicePixelRatio || 1, k = Math.max(Math.ceil(dpr), Math.min(Math.floor(3 * dpr), Math.floor(grid.clientWidth / 4 * dpr * 0.92 / 36)));
  const heads = [...grid.children];
  heads.forEach((b) => { const c = headCanvas(b.dataset.n, k); c.style.width = c.width / dpr + "px"; c.style.height = c.height / dpr + "px"; b.appendChild(c); });
  let sel = null;
  heads.forEach((b) => b.onclick = () => {
    sfx("pop"); sel = b.dataset.n; box.classList.add("has");
    heads.forEach((h) => h.classList.toggle("sel", h === b));
    info.innerHTML = `<b>${sel}</b><small>${TEAM[sel].perk}</small>`;
  });
  $("#s-back").onclick = () => { sfx("pop"); titleScreen(from); };
  $("#s-go").onclick = () => {
    if (!sel) { sfx("bad"); box.classList.remove("nudge"); void box.offsetWidth; box.classList.add("nudge"); return; }      // nobody picked yet: the title blinks
    sfx("ok"); Wardrobe.reset(); G.save = newSave(sel); writeSave(); el.hidden = true; G.forceIntro = true; startDay();
  };
}
function selectScreen(from = "home") {
  if (onPhone()) return selectPhone(from);
  G.state = "select";
  const el = $("#screen"); el.hidden = false;
  el.innerHTML = `<div class="select"><div class="menu-top sel-top"><button class="mback" id="s-back">${Shop.icon("back")}<span>Back</span></button><h2>Who are you today?</h2><span class="mt-pad"></span></div><div class="grid">${TEAM_ORDER.map((n) => `
    <div class="panel who-card" data-n="${n}"><canvas width="48" height="64"></canvas><h3>${n}</h3>
    <div class="role">${TEAM[n].role}</div></div>`).join("")}</div>
    <div class="go"><button class="btn green" id="s-go" disabled>Pick someone</button></div></div>`;
  $("#s-back").onclick = () => { sfx("pop"); titleScreen(from); };
  Wardrobe.reset();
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
  $("#s-go").onclick = () => { if (!sel) return; sfx("ok"); Wardrobe.reset(); G.save = newSave(sel); writeSave(); el.hidden = true; G.forceIntro = true; startDay(); };
}

// ================================================================== day cycle
function startDay() {
  Bags.blocked = false; Bags.block();
  G.warnHour = G.warnHalf = false;                 // closing warnings live in memory: a reload near closing warns again right away
  G.state = "play"; $("#screen").hidden = true; $("#hud").hidden = false;
  const sv = G.save;
  G.clock = DAY_START; G.time = 0; G.sitting = null; G.guide = null; G.lostShown = false; Tut.seen = {}; Tut.busy = false;
  G.energy = 100; G.water = 100; G.thirstShown = true; G.focus = 0;           // only hunger is a need now
  if (sv.bag && sv.bag.jug) sv.bag.jug = 0;
  G.nextSpawn = DAY_START + rand(3, 6); G.tiredShown = false; G.clients = []; G.projects = []; G.usedSprites.clear();
  if (!sv.today) { sv.dayStartMoney = sv.money; sv.dayStartClients = sv.clientsTotal; }
  G.today = sv.today || { earned: 0, clients: 0, tasks: 0, stars: 0, helped: {} };
  if (G.today.clock > DAY_START) { G.clock = G.today.clock; G.nextSpawn = G.clock + rand(3, 6); }   // back after a refresh: the day goes on where it was
  G.npc = {}; G.waitingFor = null;
  for (const n of TEAM_ORDER) if (n !== sv.char) G.npc[n] = { name: n, state: "sit", next: rand(25, 160), x: 0, y: 0, path: [], dir: 0, dist: 0 };
  G.npcName = (o) => o.name;
  const spot = G.world.npcs[G.save.char].talk;
  const p = nearestFree(spot[0], spot[1]);
  G.player = { name: G.save.char, x: p.x, y: p.y, dir: 0, dist: 0, moving: false };
  G.tutorial = curDay() === 1 && !sv.replay ? 1 : 0;
  Shop.startDay();
  Prog.init(); Office.init(); Agency.startDay(); Luxe.init(); Jobs.init(); Safe.init(); setDayEnd(); Prog.startDay(); Shop.renderDock();
  renderProjects(); renderCurseBadge();
  if (G.forceIntro || !introSeen()[G.save.char]) setTimeout(runIntro, 600);   // a new game always gets the full tour
  G.forceIntro = false;
  note(G.today.clients ? `☀️ Welcome back! ${G.today.clients}/${dayGoal(curDay())} clients done today.` : !sv.replay && sv.day === DAY_MAX && (sv.days || {})[DAY_MAX] ? `🏁 All ${DAY_MAX} days done! More days coming soon. Play on for XP and level rewards.` : `☀️ Day ${curDay()}${sv.replay ? " (replay)" : ""} · ${dayGoal(curDay())} clients to go!`);

}

// the big one: a full-screen celebration, not just another popup
async function endDay(reason) {
  Shop.stopPlacing();
  G.state = "summary";
  for (const c of G.clients) c.leaving = true;
  G.projects = []; renderProjects();
  G.prompt = null; $("#prompt").hidden = true;
  if (G.modal) UI.close();
  const auto = Prog.claimLeft() || { n: 0, cash: 0, xp: 0, chest: false };
  const t = G.today, sv = G.save;
  sv.lastEarned = t.earned || 0;
  const best = Object.entries(t.helped).sort((a, b) => b[1] - a[1])[0];
  const gr = Prog.grade(); if (gr.xp) Prog.addXP(gr.xp, true);
  const day = curDay(), goal = dayGoal(day), closing = reason === "closing", replay = !!sv.replay;
  const dayStars = dayStarsOf(t.clients, goal); sv.days = sv.days || {};
  const was = sv.days[day] || 0, better = dayStars > was; sv.days[day] = Math.max(was, dayStars);
  if (replay && better && dayStars === 3) Prog.addXP(100, true);          // an old day brought up to ★★★: a little extra
  const dayXP = t.xp || 0, qs = t.quests || [], qDone = qs.filter((q) => q.done).length;
  const lvUp = sv.level - (t.lvStart == null ? sv.level : t.lvStart), need = Prog.need(sv.level), pct = Math.min(100, sv.xp / need * 100);
  const avg = t.tasks ? t.stars / t.tasks : 0, chests = (replay ? 0 : Prog.chests()) + (auto.chest ? 1 : 0);      // replays give no end-of-day chests
  const extra = Prog.evening(t.earned || 0);                       // Bonus Cheque / Interest: paid right now
  for (const x of extra) sv.money += x[2];
  if (auto.n) extra.push(["📋", `${auto.n} job${auto.n === 1 ? "" : "s"} claimed`, auto.cash, auto.xp]);
  const xtra = ([, n, v, xp]) => `${n} <b>${v ? "+" + money(v) : ""}${xp ? `${v ? " · " : ""}+${xp} XP` : ""}</b>`;
  if (replay) { sv.replay = 0; sv.today = sv.parked || null; sv.parked = null; }       // back to the day you left
  else { sv.day = Math.min(DAY_MAX, sv.day + 1); sv.today = null; }
  sv.energy = 100; sv.water = 100; sv.hunger = DAY_HUNGER; writeSave();

  // the office at night: the room stays where it is, the lights go down. On top: the day, its stars, what you made. One button.
  const total = (t.earned || 0) + extra.reduce((s, x) => s + (x[2] || 0), 0);
  const ov = document.createElement("div"); ov.id = "dayend"; ov.className = "de3";
  ov.innerHTML = `${Prog.nightSky()}
    <div class="de3c">
      <small class="d3-k">Day ${day} done</small>
      <div class="d3-stars">${[1, 2, 3].map((i) => `<i class="${i <= dayStars ? "on" : ""}" style="--d:${0.35 + i * 0.28}s">${Shop.icon("star")}</i>`).join("")}</div>
      ${replay && better ? `<b class="d3-best">New best!</b>` : ""}
      <div class="d3-money">+${Shop.icon("coin")}<i class="de-num" data-from="0" data-to="${total}">0</i></div>
      <button class="btn green d3-btn" id="e-next">${chests ? (chests > 1 ? `Open your ${chests} chests` : "Open your chest") : "Continue"}</button>
    </div>
    <div class="de-chest" hidden></div>`;
  $("#hud").hidden = true;
  document.body.appendChild(ov); G.modal = true; G.keys = {};
  sfx("done");
  setTimeout(() => {                                   // the money counts up once it has faded in
    const c = ov.querySelector(".de-num"); if (!c || !ov.isConnected) return;
    const from = +c.dataset.from, to = +c.dataset.to; let k = 0;
    const iv = setInterval(() => { k++; c.textContent = Math.round(from + (to - from) * k / 30).toLocaleString(); if (k % 4 === 0) sfx("tick"); if (k >= 30) { clearInterval(iv); sfx("coin"); } }, 30);
  }, 1300);
  const leave = () => { if (replay) ov.remove(); };          // a new day: the night stays up until the morning takes over (no flash of the office in between)
  ov.querySelector("#e-next").onclick = async () => {
    sfx("pop");
    if (chests && !ov.dataset.chested) {
      ov.dataset.chested = "1"; ov.classList.add("chesting");
      ov.querySelector(".de3c").hidden = true;
      const host = ov.querySelector(".de-chest"); host.hidden = false;
      try { await Prog.openChests(chests, host, auto.chest); } catch (err) { console.error(err); }   // a chest must never stop the next day
    }
    leave();
    if (replay) { await fade(600); startDay(); } else nightFall(ov);          // after a replay: straight back to the day you left, no night
  };
}

// ================================================================== going back to an old day: the day you were on waits (save.parked) until the replay ends
async function replayDay(d) {
  const sv = G.save; if (!sv || G.state !== "play" || d < 1 || d >= sv.day || d === sv.replay) return;
  saveProgress();
  if (!sv.replay) sv.parked = sv.today || null;
  sv.replay = d; sv.today = null; writeSave();
  if (G.modal) UI.close();
  await fade(700); startDay();
}
async function leaveReplay() {
  const sv = G.save; if (!sv || !sv.replay) return;
  sv.replay = 0; sv.today = sv.parked || null; sv.parked = null; writeSave();
  if (G.modal) UI.close();
  await fade(700); startDay();
}

// ================================================================== between two days: the lights go off, the night passes, a new morning
function nightFall(prev) {
  const sv = G.save, day = sv.day, goal = dayGoal(day);
  const ov = document.createElement("div"); ov.id = "daybreak";
  ov.innerHTML = `${Prog.nightSky()}
    <p class="db-say">See you tomorrow</p>
    <div class="db-c">
      <small class="d3-k">Good morning, ${sv.char}</small>
      <h1 class="db-day">Day ${day}</h1>
      <div class="db-goal2"><b>${goal} clients</b><small>Serve them all for a perfect day</small></div>
      <button class="btn green d3-btn" id="nf-go">Start the day</button>
    </div>`;
  document.body.appendChild(ov); G.modal = true; G.keys = {};
  if (prev) setTimeout(() => prev.remove(), 650);                  // the day's night fades into this one
  let stage = 0;
  const dawn = () => {
    if (stage) return; stage = 1;
    startDay(); G.modal = true; $("#hud").hidden = true;            // the new day waits under the sunrise
    ov.classList.add("dawn"); sfx("ok");
    setTimeout(() => { ov.classList.add("show"); sfx("done"); }, 1100);
  };
  const go = () => {
    if (stage !== 1 || !ov.classList.contains("show")) return; stage = 2;
    sfx("pop"); ov.classList.add("out"); removeEventListener("keydown", key); $("#hud").hidden = false;
    setTimeout(() => { ov.remove(); G.modal = false; G.keys = {}; }, 700);
  };
  const key = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); stage ? go() : dawn(); } };
  addEventListener("keydown", key);
  ov.onclick = (e) => { if (!stage) dawn(); else if (e.target.closest("#nf-go")) go(); };
  setTimeout(dawn, 2000);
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
  door: [250, 0, 485, 70], table: [180, 0, 555, 240], coffee: [1988, 628, 2050, 688],
  waterK: [2600, 466, 2678, 630], waterL: [316, 532, 380, 700], couch: [2560, 1244, 2684, 1482], kitchen: [2070, 414, 2506, 534],
  Deni: [1206, 1322, 1490, 1500], Lav: [170, 1340, 542, 1500], Medina: [182, 1208, 376, 1376],
  Gimi: [2108, 1340, 2316, 1500], Edin: [2308, 1340, 2518, 1500], Veton: [100, 818, 262, 932],
  Ado: [100, 944, 262, 1062], Artan: [358, 944, 530, 1062],
};
async function runIntro() {
  if (G.state !== "play") return;
  const me = G.save.char, host = me === "Lav" ? "Gimi" : "Lav";
  const mate = ["Gimi", "Ado", "Edin", "Artan"].find((n) => n !== me && n !== host);       // the teammate we show the ❗ on
  const [a0, b0, a1, b1] = SPOT[mate]; SPOT.mate = [a0, b0 - 150, a1, b1];
  const steps = [
    { who: host, text: `Hey ${me}, welcome in! ☀️<br>Let me show you around.`, spots: [] },
    ...(Tut.on() ? [] : [                               // a new game learns this live, with its first client
      { who: host, text: "Clients walk in through this door, into the <b>meeting room</b>.", spots: ["door"] },
      { who: host, text: onPhone() ? "They sit at this table. <b>Tap them</b> to say hi 👋" : "They sit at this table. Walk up and press <b>E</b> to say hi 👋", spots: ["table"] },
      { who: host, text: `A ❗ means a teammate needs you. Go to their desk and do your part.`, spots: ["mate"], bang: mate },
      { who: host, text: "Done? Bring it back to the client 📦 and get paid 💰", spots: ["table"] }]),
    { who: host, text: "Coffee here gives you a quick speed boost. ☕", spots: ["coffee"] },
    { who: host, text: "Your 🍔 bar drops while you work. Snacks top it up, lunch fills it. We eat here.", spots: ["kitchen"] },
    { who: me, text: `Hi, I'm ${me} — ${SHORT_ROLE[me]}.<br>This is my desk!`, spots: [me] },
    { who: me, text: Tut.on() ? `Let's wait for our first client. 👀<br><span class="soft">${onPhone() ? "Tap to walk · tap people to talk" : "WASD to walk · E to talk"}</span>` : `${dayGoal(curDay())} clients today. Let's go! 💪<br><span class="soft">${onPhone() ? "Tap to walk · tap people to talk" : "WASD to walk · E to talk"}</span>`, spots: [] },
  ];
  const modal = $("#modal");
  modal.classList.add("tour"); $("#hud").hidden = true;
  for (let i = 0; i < steps.length; i++) {
    const st = steps[i];
    G.tourMarks = st.spots.map((k) => SPOT[k]); G.tourBang = st.bang || null;
    const card = showModal(`<div class="tour-card"><div class="pic"></div><div class="tour-txt"><b class="who">${st.who}</b><p>${st.text}</p></div>
      <div class="tour-nav"><button class="btn secondary" data-v="skip" ${i === steps.length - 1 ? 'style="visibility:hidden"' : ""}>Skip</button>
      <button class="btn green" data-v="next">${i === steps.length - 1 ? "Let's go!" : "Next ▶︎"}</button></div></div>`);
    card.querySelector(".pic").appendChild(portraitCanvas(G.img[st.who], 72));
    G.tourCard = card; placeTourCard(card, G.tourMarks);
    const v = await new Promise((resolve) => {
      let active = true;
      const go = (val) => { if (!active) return; active = false; removeEventListener("keydown", onKey); sfx("pop"); resolve(val); };
      const onKey = (e) => { if (e.key === "Enter" || e.key === "e" || e.key === "E" || e.key === " ") { e.preventDefault(); e.stopImmediatePropagation(); go("next"); } };
      card.querySelectorAll("[data-v]").forEach((bt) => bt.onclick = () => go(bt.dataset.v));
      setTimeout(() => { if (active) addEventListener("keydown", onKey); }, 200);
    });
    if (v === "skip") break;
  }
  G.tourMarks = null; G.tourBang = null; G.tourCard = null; closeModal(); modal.classList.remove("tour"); $("#hud").hidden = false;
  card0Reset();
  const seen = introSeen(); seen[me] = true; try { localStorage.setItem(INTRO_KEY, JSON.stringify(seen)); } catch (e) { /* ignore */ }
  G.nextSpawn = Math.max(G.nextSpawn, G.clock + 5);
}
// ================================================================== the first client, step by step (a new game only)
// Lav (or Gimi) talks you through it: the client walks in, you say hi, one task at a teammate's desk, you deliver.
// The dock stays locked until then; delivering opens Lav's dock tour, which unlocks it button by button.
const Tut = {
  seen: {}, busy: false,
  on() { return !!(G.save && G.save.tut === 1 && !G.save.clientsTotal); },
  host() { return G.save.char === "Lav" ? "Gimi" : "Lav"; },
  // the one task of the first client: a quick logo for a teammate (never for you, so you have to walk over)
  shape(tpl) {
    const me = G.save.char, host = Tut.host(), who = ["Gimi", "Deni"].find((n) => n !== me && n !== host);
    return { name: "Quick logo", stages: [[{ game: "brand", who, done: false, score: 0 }]] };
  },
  deskSpot(n) { const r = SPOT[n]; return r ? [r[0], r[1] - 150, r[2], r[3]] : null; },
  tick() {
    if (!Tut.on() || Tut.busy || G.modal || G.busy || G.eating || G.placing || G.tourMarks || G.state !== "play") return;
    const c = G.clients.find((x) => !x.leaving && !x.gone); if (!c) return;
    const p = c.proj, who = p.stages[0][0].who, host = Tut.host();
    let k = null;
    if (c.sat && p.stage < 0) k = "hi";             // not while they walk in: at the door half of them is still outside the room
    else if (p.stage >= 0 && !p.ready) k = "task";
    else if (p.ready) k = "deliver";
    if (!k || Tut.seen[k]) return;
    Tut.seen[k] = true;
    const desk = Tut.deskSpot(who);
    const all = {
      in: [{ text: `📣 Your first client just walked in!<br>Clients always come in through this door.`, spots: [SPOT.table] }],
      hi: [{ text: `That's <b>${c.name}</b> from ${p.brief.business.replace(/\.$/, "")}. They wait at the meeting table.`, spots: [SPOT.table] },
           { text: onPhone() ? `<b>Tap ${c.name}</b> to walk over and say hi 👋` : `Walk over and press <b>E</b> to say hi 👋`, spots: [SPOT.table] }],
      task: [{ text: onPhone() ? `Up here is your client. ${c.name} needs a <b>${p.title.toLowerCase()}</b>: just one task.` : `This card is the project. ${c.name} needs a <b>${p.title.toLowerCase()}</b>: just one task.`, el: "#projects .pcard, #projects > *" },
             { text: onPhone() ? `<b>${who}</b> does that part, here at this desk.` : `<b>${who}</b> does that part. See the <b class='h2-bang'>!</b> over the desk?`, spots: desk ? [desk] : [], bang: who },
             { text: onPhone() ? `<b>Tap ${who}</b>. You'll play a quick mini-game together 🎮` : `Walk to ${who} and press <b>E</b>. You'll play a quick mini-game together 🎮`, spots: desk ? [desk] : [] }],
      deliver: [{ text: `Nice work! 🎉 The ${p.title.toLowerCase()} is ready.`, spots: [] },
                { text: onPhone() ? `Bring it back: <b>tap ${c.name}</b> at the meeting table 📦` : `Bring it back to <b>${c.name}</b>: walk to the meeting table and press <b>E</b> 📦`, spots: [SPOT.table] }],
    };
    const steps = k === "hi" ? [...all.in, ...all.hi] : all[k];      // they've sat down: "your first client walked in", then who they are
    Tut.busy = true;
    guideCards(host, steps).then(() => { Tut.busy = false; });
  },
};
// talking cards over a dimmed office: each step points at map spots (world rects) or a screen element
async function guideCards(who, steps) {
  const modal = $("#modal"); modal.classList.add("tour");
  for (let i = 0; i < steps.length; i++) {
    const st = steps[i], last = i === steps.length - 1;
    document.querySelectorAll(".tour-target").forEach((e) => e.classList.remove("tour-target"));
    G.tourMarks = st.spots || []; G.tourBang = st.bang || null;
    const target = st.el && document.querySelector(st.el);
    if (target) target.classList.add("tour-target");
    G.tourCard = null;
    const card = showModal(`<div class="tour-card"><div class="pic"></div><div class="tour-txt"><b class="who">${who}</b><p>${st.text}</p></div>
      <div class="tour-nav"><span></span><button class="btn green" data-v="next">${last ? "Got it!" : "Next ▶︎"}</button></div></div>`);
    card.querySelector(".pic").appendChild(portraitCanvas(G.img[who], 72));
    if (target && onPhone()) Phone.cardAt(card, target.getBoundingClientRect());
    else if (target) {
      const r = target.getBoundingClientRect(), cw = card.offsetWidth, ch = card.offsetHeight;
      const left = r.left > innerWidth / 2 ? r.left - cw - 22 : r.right + 22;
      card.style.left = clamp(left, 12, innerWidth - cw - 12) + "px"; card.style.top = clamp(r.top + r.height / 2 - ch / 2, 12, innerHeight - ch - 12) + "px";
    } else { G.tourCard = card; placeTourCard(card, G.tourMarks); }
    await new Promise((resolve) => {
      let active = true;
      const go = () => { if (!active) return; active = false; removeEventListener("keydown", onKey); sfx("pop"); resolve(); };
      const onKey = (e) => { if (e.key === "Enter" || e.key === "e" || e.key === "E" || e.key === " ") { e.preventDefault(); e.stopImmediatePropagation(); go(); } };
      card.querySelector("[data-v]").onclick = go;
      setTimeout(() => { if (active) addEventListener("keydown", onKey); }, 250);
    });
  }
  document.querySelectorAll(".tour-target").forEach((e) => e.classList.remove("tour-target"));
  G.tourMarks = null; G.tourBang = null; G.tourCard = null; closeModal(); modal.classList.remove("tour"); card0Reset(); G.keys = {};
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
  const seats = G.world.meeting.seats;            // they walk in through the meeting room door and sit down at the long table
  if (seats.length === 2) seats.push({ x: 330, y: 99 }, { x: 407, y: 99 });     // the two middle chairs (the outer two fill first)
  const free = seats.findIndex((_, i) => !G.clients.some((c) => c.seat === i && !c.gone));
  if (free < 0) return;
  let idx; do { idx = Math.floor(Math.random() * G.img.clients.length); }
  while ((G.usedSprites.has(idx) && G.usedSprites.size < G.img.clients.length - 1) || (G.save.manager && idx === 9));      // nobody walks in looking like Mona's base
  G.usedSprites.add(idx);
  const experienced = G.save.clientsTotal >= 2;
  const minSteps = experienced ? Agency.minSteps() : 1;
  const pool = PROJECTS.filter((p) => (experienced || p.stages.length <= 2) && p.stages.length >= minSteps);
  const tpl = Tut.on() ? Tut.shape() : pick(pool);
  const item = ((tpl.name.match(/logo|post|video|website|app|brand|page/i) || ["logo"])[0]).toLowerCase();
  const persona = pick(Object.keys(PERSONALITIES));
  const brief = { business: pick(BUSINESSES), mood: pick(Object.keys(MOODS)), audience: pick(Object.keys(AUDIENCES)), item };
  const hasChat = tpl.stages.flat().includes("chat");
  const proj = {
    id: G.nextId++, title: tpl.name, brief, briefKnown: !hasChat, persona,
    stages: Tut.on() ? tpl.stages : tpl.stages.map((st) => st.map((g) => ({ game: g, who: assignWho(g), done: false, score: 0 }))),
    stage: -1, ready: false, base: BASE_PAY[tpl.stages.flat().length] * rand(0.9, 1.1),
  };
  const client = { id: proj.id, idx, name: pick(G.world.clientFemale && G.world.clientFemale[idx] ? CLIENT_NAMES_F : CLIENT_NAMES_M), x: MEET_DOOR.x, y: MEET_DOOR.y, dir: 0, dist: 0, seat: free,
    path: findPath(MEET_DOOR, seats[free]), state: "arriving", coffee: 100, proj };
  proj.client = client;
  Agency.shapeProject(tpl, proj, client);
  G.clients.push(client); G.projects.push(proj); G.nextSpawn = G.clock + rand(22, 38) / (Boost.mult("flow") * dayFlow(curDay()) * Agency.clientFlow());
  if (Prog.dressClient(client, proj)) sfx("done");
  else { sfx("ok"); note(`🚪 A new client walked in: <b>${client.name}</b> from ${brief.business}`); }
  renderProjects();
}
// fair: of everyone who can do it, the one with the fewest tasks today gets it (a coin flip between equals)
function assignWho(game) {
  const cands = TEAM_ORDER.filter((n) => TEAM[n].skills.includes(game));
  const me = G.save.char, load = (G.today && (G.today.load = G.today.load || {})) || {};
  const others = cands.filter((n) => n !== me);
  let who;
  if (cands.includes(me) && (others.length === 0 || Math.random() < 0.4)) who = me;
  else {
    const pool = others.length ? others : cands, low = Math.min(...pool.map((n) => load[n] || 0));
    who = pick(pool.filter((n) => (load[n] || 0) === low));
  }
  load[who] = (load[who] || 0) + 1;
  return who;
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
      if (c.state === "arriving") { c.state = "waiting"; c.dir = 0; c.sat = true; }      // sitting at the meeting table
      if (c.state === "leaving") c.gone = true;
    }
    if (c.leaving && c.state !== "leaving") { c.state = "leaving"; c.sat = false; c.path = findPath(c, MEET_DOOR); }
    if (running && !c.mad && c.coffee <= 0 && c.proj.stage >= 0 && !c.proj.ready && !c.leaving) clientStormsOff(c);
    if (running && (c.state === "waiting" || c.state === "seated" || c.state === "toSeat") && c.proj.stage >= 0 && !c.proj.ready) c.coffee = Math.max(0, c.coffee - dt * MIN_PER_SEC * (100 / 200) * PERSONALITIES[c.proj.persona].drain * Prog.drainMult(c) * (curseOn("patience") ? 0 : curseOn("golden") ? 2 : curseOn("tireless") ? 1.5 : 1));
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
  G.nextSpawn = Math.max(G.nextSpawn, G.clock + rand(6, 12));
  Prog.onStorm(); sfx("bad"); toast(`😠 ${c.name} got tired of waiting and stormed out.${fine ? ` −${money(fine)}` : ""}`);
  saveProgress(); renderProjects();
}

// ================================================================== interactions
function interactables() {
  const list = [], me = G.save.char, tasks = activeTasks();
  const myTask = tasks.find((x) => x.t.who === me);
  if (G.sitting) {
    if (G.sitting.where === "desk" && myTask) return [{ x: G.player.x, y: G.player.y, r: 9999, kind: "desk", task: myTask, label: `Work: ${GAMES[myTask.t.game].task}` }];
    const l = G.today.lunch;
    if (G.sitting.where === "stool" && l && l.ready && !l.eaten) {
      return [{ x: G.player.x, y: G.player.y, r: 9999, kind: "shop:eat", label: `Eat ${Shop.lunchFood().icon}` }];      // no waiting for the others
    }
    return [{ x: G.player.x, y: G.player.y, r: 9999, kind: "getup", label: "Get up (or just walk)" }];
  }
  for (const n of TEAM_ORDER) {
    if (n === me) continue;
    const mine = tasks.find((x) => x.t.who === n), st = G.npc[n], away = st && st.state !== "sit";
    for (const sp of G.world.npcs[n].talks)
      list.push({ x: sp[0], y: sp[1], r: 115, kind: "npc", name: n, task: mine, prio: mine || (n === "Deni" && G.wantFood && !away) ? 0 : -60,
        label: n === "Deni" && G.wantFood && !away ? "Ask Deni to order food 🍕" : mine ? `Help <u>${n}</u>: ${GAMES[mine.t.game].task}${away ? " (away)" : ""}` : away ? `${n} is away` : `Talk to ${n}` });
    if (away) list.push({ x: st.x, y: st.y, r: 100, kind: "npc", name: n, task: mine, here: true, prio: mine ? 0 : -60,
      label: mine ? `Help <u>${n}</u>: ${GAMES[mine.t.game].task}` : `Talk to ${n}` });
  }
  if (Agency.has("walkie") && (G.today.radio || 0) < Agency.radioMax()) {
    const r = tasks.find((x) => x.t.who !== me && G.npc[x.t.who] && G.npc[x.t.who].state === "sit");
    if (r) list.push({ x: G.player.x, y: G.player.y, r: 1, prio: -200, kind: "radio", task: r, name: r.t.who,
      label: `📻 Radio <u>${r.t.who}</u>: ${GAMES[r.t.game].task}${Agency.radioMax() === Infinity ? "" : ` (${Agency.radioMax() - (G.today.radio || 0)} left)`}` });
  }
  for (const mySp of G.world.npcs[me].talks)
    list.push(myTask ? { x: mySp[0], y: mySp[1], r: 115, kind: "desk", task: myTask, label: `Work at your desk: ${GAMES[myTask.t.game].task}` }
      : { x: mySp[0], y: mySp[1], r: 105, prio: 20, kind: "sitdesk", label: "Sit at your desk 🪑" });
  for (const c of G.clients) {
    if (c.state !== "waiting" && c.state !== "seated") continue;
    const p = c.proj;
    if (onPhone() && p.stage >= 0 && !p.ready && c.coffee >= 97) continue;       // a phone: you said hi, that's it. Later only a coffee top-up, or the delivery
    const label = p.stage < 0 ? `Say hi to ${c.name}` : p.ready ? `Deliver the ${p.title.toLowerCase()} to ${c.name}` : c.coffee < 97 ? `Top up ${c.name}'s coffee ☕` : `Chat with ${c.name}`;
    const prio = p.stage < 0 || p.ready ? 120 : c.coffee < 97 ? 70 : -80;          // a chat never beats a stool or the coffee machine
    list.push({ x: c.x, y: c.y, r: c.sat ? 200 : 125, kind: "client", c, label, prio });     // at the table: from behind them or from its end
  }
  list.push({ x: COFFEE.x, y: COFFEE.y, r: 40, kind: "coffee", label: "Grab a coffee ☕" });
  WC.forEach((r, i) => {
    if (r.who !== myWC() || wcBusy(i)) return;                   // someone's in there: the door does nothing
    list.push({ x: WC_DOOR[i].x, y: WC_DOOR[i].y, r: 95, kind: "wc", i, label: "Use the bathroom 🚽" });
  });
  list.push({ x: PONG.x, y: PONG.y, r: 270, kind: "pong", label: "Play ping pong 🏓" });
  Shop.interactables(list);
  return list;
}
// The yellow button is for what moves the day on: a task, a client to greet or deliver to, lunch. Anything else you happen to stand next to is grey.
function mainStep(it) {
  if (Tut.on() || (G.tourMarks && G.tourMarks.length)) return true;
  if (it.task) return true;
  if (it.kind === "client") return it.c.proj.stage < 0 || !!it.c.proj.ready;
  if (it.kind === "npc") return it.name === "Deni" && !!G.wantFood;
  return /^shop:(eat|here|pickup|wait)$/.test(it.kind);
}
function nearestInteractable() {
  const p = G.player; let best = null, bd = 1e9;
  for (const it of interactables()) {
    const raw = Math.hypot(it.x - p.x, it.y - p.y);
    if (raw >= it.r) continue;                     // reach is the real distance…
    let d = raw;
    if (it.task) d -= 25;                          // …but when several are in reach, tasks and important things win
    if (it.prio) d -= it.prio;
    if (d < bd) { bd = d; best = it; }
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
    if (G.energy <= ENERGY_EMPTY) return showTired();
    if (G.energy < 25) return dialog({ name: it.name, tag: TEAM[it.name].role, img: G.img[it.name], text: tiredLine(it.name) });
    const text = !lock ? pick(IDLE_LINES[it.name])
      : lock.p.stage < 0 ? `Go say hi to ${lock.p.client.name} in the meeting room first — then we can get started.`
      : fill(pick(WAIT_LINES), { who: blockerOf(lock.p) });
    return dialog({ name: it.name, tag: TEAM[it.name].role, img: G.img[it.name], text });
  }
  if (it.kind === "radio") { sfx("pop"); return doTask(it.task, it.name, true); }
  if (it.kind === "getup") return standUp();
  if (it.kind === "sitdesk") return sitDown("desk");
  if (it.kind === "pong") return pingPong();
  if (it.kind === "client") return clientAction(it.c);
  if (it.kind === "water" || it.kind === "coffee" || it.kind === "wc") return startBusy(it);
  if (it.kind === "jug") {
    G.save.bag.jug--; G.today.cups[it.i] = CUPS_MAX; sfx("ok");
    floatText(WATER[it.i].gx, WATER[it.i].gy - 30, "🫙 Fresh jug!", "#9fdcff"); saveProgress(); return;
  }
  if (it.kind === "waterout") {
    if (!Shop.unlocked()) return say("💧 The water's out…");
    return Shop.open("drinks");
  }
  if (it.kind === "couch") return sitDown("couch");
  if (it.kind === "bag") { sitDown("bag"); G.sitting.bag = it.bag; return; }
}

async function clientAction(c) {
  const p = c.proj, b = p.brief, per = PERSONALITIES[p.persona];
  if (p.stage < 0) {
    await dialog({ name: c.name, tag: b.business, img: G.img.clients[c.idx],
      text: `Hi! I need a <b>${p.title.toLowerCase()}</b>.<br><span class="soft">I'll be right here with a coffee ☕</span>`,
      buttons: [{ label: "On it!", value: true, cls: "green" }] });
    sfx("ok"); seatClient(c); return;
  }
  if (p.ready) return deliver(c);
  if (c.coffee >= 97) return dialog({ name: c.name, tag: b.business, img: G.img.clients[c.idx], text: pick(["All good here, thanks!", "Still sipping, no worries.", "Love the office, by the way."]) });
  c.coffee = 100; sfx("pop"); Prog.ev("topup");
  floatText(c.x, c.y - 210, "☕ Topped up!", "#fff8ef"); say("☕ Fresh coffee, bigger tip");
}
function seatClient(c) {                          // after hello: the project starts (they're already sitting in the meeting room)
  c.proj.stage = 0; c.state = "seated";
  if (G.tutorial === 1) { G.tutorial = 2; if (!Tut.on()) setTimeout(() => note("Follow the ❗ marker — one step at a time"), 1500); }
  renderProjects();
}

async function doTask({ p, t }, who, radio) {
  const me = G.save.char, own = who === me || TEAM[me].skills.includes(t.game);
  if (G.energy <= ENERGY_EMPTY) return showTired();
  const st = G.npc[who];
  if (st && st.state !== "sit") {
    if (st.state === "back") return toast(`⏳ ${who} is on the way back — hang tight!`);
    const wait = await dialog({ name: who, tag: TEAM[who].role, img: G.img[who], text: `${who} is ${st.spot.label}.`,
      buttons: [{ label: `Wait for ${who}`, value: true, cls: "green" }, { label: "Later", value: false, cls: "secondary" }] });
    if (!wait) return;
    callBack(who);
    return toast(`⏳ ${who} is heading back to their desk…`);
  }
  const low = G.hunger <= 10;
  const timeMult = (own ? 1.35 : 1) * (low ? 0.75 : 1) * (G.focus > 0 ? 1.25 : 1) * Prog.timeMult() * Agency.timeMult(who);
  let score;
  if (curseOn("brilliance") && G.today.curse.uses > 0) {
    G.today.curse.uses--; score = 1; sfx("done");
    await fade(450); toast(`✨ Stroke of Genius — done in a flash! (${G.today.curse.uses} left)`); renderCurseBadge();
  } else if (Prog.lucky()) {
    score = 1; sfx("done"); toast("🍀 <b>Lucky break!</b> Instant ★★★");
  } else {
    score = await MG.play(t.game, { project: p, brief: p.brief, who, own, low, timeMult, picky: p.persona === "picky" });
    if (score === null) return;                     // "Later"
  }
  if (radio) G.today.radio = (G.today.radio || 0) + 1;     // a walkie-talkie call is only used up when the task gets done
  if (low) score *= 0.85;
  const info = finishTask(p, t, who, score, own, low);
  await taskResult(info, who);
  checkTired();
}
// what a project is worth right now (steps not done yet count as a solid ★★)
function projectValue(c) {
  const p = c.proj, per = PERSONALITIES[p.persona], tasks = p.stages.flat();
  const avg = tasks.reduce((s, t) => s + (t.done ? t.score : 0.7), 0) / tasks.length;
  const quality = (p.persona === "picky" ? 0.4 + 0.7 * avg : 0.6 + 0.5 * avg) * (c.coffee <= 0 ? 0.85 : 1);
  const tip = p.base * 0.2 * (c.coffee / 100) * per.tip * Prog.tipMult();
  return Math.round((p.base * quality + tip) * (curseOn("golden") ? 2 : curseOn("patience") ? 0.6 : 1) * Shop.payMult(p) * Prog.payMult(c));
}
// after every task: exactly what you just earned
function taskResult(info, who) {
  return new Promise((resolve) => {
    const st = info.st, title = st === 3 ? "Amazing work!" : st === 2 ? "Nice job!" : "Done. It'll do!";
    const won = info.quests.filter((q) => q.done);
    const card = showModal(`<div class="result tr"><div class="tr-stars">${[0, 1, 2].map((i) => `<span class="${i < st ? "on" : ""}" style="animation-delay:${0.1 + i * 0.18}s">★</span>`).join("")}</div>
      <h3>${title}</h3><div class="tr-xp">+${info.xp} XP</div>
      ${won.length ? `<div class="tr-quests">${won.map((q) => `<span class="done">📋 Quest done: ${q.text}</span>`).join("")}</div>` : ""}
      <div class="actions" style="justify-content:center"><button class="btn green big">Continue</button></div></div>`);
    sfx(st === 3 ? "done" : "ok");
    let active = true;
    const go = () => { if (!active) return; active = false; removeEventListener("keydown", onKey); closeModal(); resolve(); };
    const onKey = (e) => { if (e.key === "Enter" || e.key === "e" || e.key === "E") { e.preventDefault(); e.stopImmediatePropagation(); go(); } };
    card.querySelector("button").onclick = go;
    setTimeout(() => { if (active) addEventListener("keydown", onKey); }, 350);
  });
}

function finishTask(p, t, who, score, own, low, auto) {
  const me = G.save.char, cl = p.client, v0 = projectValue(cl), q0 = (G.today.quests || []).map((q) => q.have);
  score = Agency.scoreFloor(who, score);
  t.done = true; t.score = score; t.own = own;
  if (!auto) { G.energy = Math.max(0, G.energy - (own ? 10 : 15)); Jobs.speedUp(2); }
  G.today.tasks++; G.today.stars += stars(score); G.save.tasksTotal++; G.save.starsTotal += stars(score);
  const got = Prog.onTask(stars(score), who, own, auto);
  let msg = "", next = "";
  if (who !== me && !auto) { G.today.helped[who] = (G.today.helped[who] || 0) + 1; G.save.helped[who] = (G.save.helped[who] || 0) + 1; }
  if (t.game === "chat") p.briefKnown = true;
  if (p.stages[p.stage].every((x) => x.done)) {
    p.stage++;
    if (p.stage >= p.stages.length) { p.ready = true; msg = `✅ Done! Bring it to <b>${p.client.name}</b> in the meeting room.`; }
    else { const nx = p.stages[p.stage][0]; next = nx.who === me ? "your desk" : nx.who; msg = `➡️ Next: <b>${next}</b> — ${GAMES[nx.game].task.toLowerCase()}`; }
  }
  saveProgress(); renderProjects();
  const all = p.stages.flat(), value = projectValue(cl);
  return { st: stars(score), xp: got.xp, step: all.filter((x) => x.done).length, steps: all.length, ready: p.ready, client: cl.name,
    next: next || "more to do", value, gain: value - v0, msg, quests: (G.today.quests || []).filter((q, i) => q.have !== q0[i]) };
}

function payout(c) {
  const p = c.proj, per = PERSONALITIES[p.persona], tasks = p.stages.flat();
  const avg = tasks.reduce((s, t) => s + t.score, 0) / tasks.length;
  const quality = (p.persona === "picky" ? 0.4 + 0.7 * avg : 0.6 + 0.5 * avg) * (c.coffee <= 0 ? 0.85 : 1);
  const pay = p.base * quality + tasks.filter((t) => t.own).length * 5;
  const tip = p.base * 0.2 * (c.coffee / 100) * per.tip * Prog.tipMult();
  const bonus = Prog.payParts(c);
  let total = Math.round((pay + tip) * (curseOn("golden") ? 2 : curseOn("patience") ? 0.6 : 1) * Shop.payMult(p) * Prog.payMult(c));
  const st = stars(avg);
  const jar = Agency.has("tipjar") && st >= 2 ? Math.round(total * (st === 3 ? 0.15 : 0.08)) : 0;      // happy clients drop a tip in the jar
  if (jar) { total += jar; bonus.push([`🪙 Tip jar +${money(jar)}`]); }
  const reaction = c.coffee <= 0 ? "Finally! Took a while, but it's nice." : st === 3 ? "This is perfect. We love it!" : st === 2 ? "Really nice work, thank you!" : "It's okay — thanks for the effort!";
  return { pay, tip, bonus, total, st, reaction };
}
async function deliver(c) {
  const p = c.proj, { pay, tip, bonus, total, st, reaction } = payout(c);
  await new Promise((resolve) => {
    const card = showModal(`<div class="payday"><div class="confetti">${Array.from({ length: 26 }, (_, i) =>
      `<i style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 0.6}s;background:${["#f2a65a", "#7cc6a6", "#f08fb0", "#7aa7e8", "#ffe08a"][i % 5]}"></i>`).join("")}</div>
      <div class="pic"></div><h3>${c.name} <span class="who-tag">${p.brief.business}</span></h3>
      <p class="quote2">“${reaction}”</p>
      <div class="pstars">${[0, 1, 2].map((i) => `<span class="${i < st ? "on" : ""}" style="animation-delay:${0.25 + i * 0.22}s">★</span>`).join("")}</div>
      <div class="bigmoney">+$<b>0</b></div>
      <div class="breakdown">${p.title} ${money(pay)} · Coffee tip ☕ ${money(tip)}</div>
      ${bonus.length ? `<div class="bonus-row">${bonus.map(([l]) => `<span class="bpill">${l}</span>`).join("")}</div>` : ""}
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
  finishDeliver(c, total, st);
}
function finishDeliver(c, total, st) {
  const p = c.proj;
  Jobs.speedUp(5);
  if (G.save.tut === 1) G.save.tut = 2;
  G.save.money += total; G.save.clientsTotal++; Shop.renderDock(); G.today.earned += total; G.today.clients++;
  Prog.onDeliver(c, total, st);
  G.projects = G.projects.filter((x) => x !== p);
  G.nextSpawn = Math.max(G.nextSpawn, G.clock + rand(6, 12));
  c.leaving = true; saveProgress(); renderProjects();
  if (G.today.clients >= dayGoal(curDay())) setTimeout(() => { if (G.state === "play") endDay(); }, 1800);
  else if (!G.save.shopTour) { G.tourAt = G.time + 0.5; Shop.renderDock(); }      // Lav's shop tour, right after the first client. Until he starts, the buttons stay locked (Shop.unlocked)
}
function saveProgress() { if (G.today && G.state === "play") G.today.clock = Math.round(G.clock); G.save.today = G.today; G.save.energy = Math.round(G.energy); G.save.water = Math.round(G.water); Shop.save(); writeSave(); }

// ================================================================== little moments: coffee, water, bathroom
const BUSY_DUR = { coffee: 3.2, water: 2.2, wc: 4.6 };
function wcBusy(i) { return Object.values(G.npc).some((n) => n.state !== "sit" && inWC(n.x, n.y) === i); }
function startBusy(it) {
  const p = G.player;
  if (it.kind === "water" && G.water >= 97) return say("💧 Not thirsty");
  G.busy = { kind: it.kind, i: it.i, t: 0, dur: BUSY_DUR[it.kind] };
  G.keys = {}; G.guide = null; sfx("pop");
  if (it.kind === "coffee") { p.x = COFFEE.x; p.y = COFFEE.y; p.dir = 0; }
  if (it.kind === "water") { const w = WATER[it.i]; p.x = w.x; p.y = w.y; p.dir = w.face; }
  if (it.kind === "wc") { p.x = WC_DOOR[it.i].x; p.y = WC_DOOR[it.i].y; p.dir = 2; }
}
function updateBusy(dt) {
  const b = G.busy, p = G.player; b.t += dt;
  if (b.kind === "coffee" && b.t > 1.3 && !b.ping) { b.ping = true; sfx("tick"); }
  if (b.t < b.dur) return;
  G.busy = null;
  if (b.kind === "coffee") {
    G.clock += 5; sfx("ok"); Prog.ev("coffee"); pep(Prog.coffeeEnergy() * 3);          // 45 s faster (90 s with Double Shot)
  } else if (b.kind === "water") {
    G.today.cups[b.i] = Math.max(0, G.today.cups[b.i] - 1); G.water = 100; G.thirstShown = false; sfx("ok");
    floatText(p.x, p.y - 210, "💧 Full!", "#9fdcff"); Prog.ev("water");
  } else if (b.kind === "wc") {
    sfx("done"); p.dir = 0; floatText(p.x, p.y - 210, "✨", "#fff8ef"); Prog.ev("wc");
  }
  saveProgress();
}
function busyBar(x, y, k, icon) {
  const { s, ox, oy } = view, w = 120;
  ctx.fillStyle = "#2b2230"; ctx.beginPath(); ctx.roundRect(ox + (x - w / 2 - 5) * s, oy + (y - 5) * s, (w + 10) * s, 24 * s, 9 * s); ctx.fill();
  ctx.fillStyle = "#e9dccb"; ctx.fillRect(ox + (x - w / 2) * s, oy + y * s, w * s, 14 * s);
  ctx.fillStyle = "#7cc6a6"; ctx.fillRect(ox + (x - w / 2) * s, oy + y * s, w * Math.min(1, k) * s, 14 * s);
  ctx.fillStyle = "#000"; ctx.font = `${30 * s}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(icon, ox + (x + w / 2 + 26) * s, oy + (y + 7) * s);
}
function drawBusy(t) {
  const b = G.busy, p = G.player, { s, ox, oy } = view, k = b.t / b.dur;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  if (b.kind === "coffee") {
    const CM = G.world.coffeeMachine, brewing = b.t < 1.3;
    for (let i = 0; i < 4; i++) {                    // steam from the machine / the cup
      const ph = (t * 0.9 + i / 4) % 1, sx = brewing ? CM.x + 34 : p.x + 26, sy = brewing ? CM.y + 4 : p.y - 112;
      ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - ph)})`; ctx.beginPath();
      ctx.arc(ox + (sx + Math.sin(ph * 7 + i) * 6) * s, oy + (sy - ph * 46) * s, (3 + ph * 7) * s, 0, 7); ctx.fill();
    }
    if (!brewing) {
      const sip = Math.sin((b.t - 1.3) * 5) > 0.3;
      ctx.fillStyle = "#000"; ctx.font = `${34 * s}px sans-serif`; ctx.fillText("☕", ox + (p.x + 26) * s, oy + (p.y - (sip ? 110 : 92)) * s);
    }
    busyBar(p.x - 18, p.y - 232, k, "☕");
  } else if (b.kind === "water") {
    const W = WATER[b.i], sip = b.t > 0.6 && Math.sin(b.t * 6) > 0;
    const cx = p.x + (W.face === 2 ? 26 : -26), cy = p.y - (sip ? 112 : 94);
    ctx.fillStyle = "#2b2230"; ctx.fillRect(ox + (cx - 9) * s, oy + (cy - 12) * s, 18 * s, 24 * s);
    ctx.fillStyle = "#dff3ff"; ctx.fillRect(ox + (cx - 7) * s, oy + (cy - 10) * s, 14 * s, 20 * s);
    ctx.fillStyle = "#5fb4f0"; const lvl = 1 - Math.min(1, b.t / b.dur); ctx.fillRect(ox + (cx - 7) * s, oy + (cy + 10 - 18 * lvl) * s, 14 * s, 18 * lvl * s);
    for (let i = 0; i < 3; i++) {                    // bubbles in the jug
      const ph = (t * 1.4 + i / 3) % 1;
      ctx.fillStyle = `rgba(220,245,255,${0.9 * (1 - ph)})`; ctx.beginPath(); ctx.arc(ox + (W.gx + (i - 1) * 10) * s, oy + (W.gy + 60 - ph * 50) * s, 4 * s, 0, 7); ctx.fill();
    }
    busyBar(p.x - 18, p.y - 232, k, "💧");
  } else if (b.kind === "wc") {
    const r = WC[b.i], seat = WC_SEAT[b.i];
    ctx.save();                                      // you, blurry behind frosted glass
    ctx.beginPath(); ctx.rect(ox + r.x0 * s, oy + (r.y0 - 4) * s, (r.x1 - r.x0) * s, (r.y1 - r.y0 + 6) * s); ctx.clip();
    ctx.filter = `blur(${Math.max(2, 5 * s)}px)`;
    drawSprite(G.img[G.save.char], 0, 0, seat.x + Math.sin(t * 2) * 3, seat.y);
    ctx.filter = "none";
    ctx.fillStyle = "rgba(236,240,248,.55)"; ctx.fillRect(ox + r.x0 * s, oy + (r.y0 - 4) * s, (r.x1 - r.x0) * s, (r.y1 - r.y0 + 6) * s);
    ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 6 * s;
    for (let x = r.x0 - 60; x < r.x1; x += 70) { ctx.beginPath(); ctx.moveTo(ox + x * s, oy + (r.y1 + 2) * s); ctx.lineTo(ox + (x + 60) * s, oy + (r.y0 - 4) * s); ctx.stroke(); }
    ctx.restore();
    ctx.font = `${26 * s}px sans-serif`; ctx.fillStyle = "#000";
    for (let i = 0; i < 2; i++) {                    // a little hum
      const ph = (t * 0.7 + i / 2) % 1;
      ctx.globalAlpha = 1 - ph; ctx.fillText("🎵", ox + (seat.x + 46 + i * 20) * s, oy + (r.y0 + 34 - ph * 26) * s); ctx.globalAlpha = 1;
    }
    nameTag(WC_DOOR[b.i].x, WC_DOOR[b.i].y - 140, "Occupied", "red");
    busyBar(WC_DOOR[b.i].x, WC_DOOR[b.i].y - 100, k, "🚽");
  }
}

// ================================================================== 🫘 bean bags (Perks → Services): rest spots like the couch
const BAGS = {
  denibag: { x: 932, y: 1420, box: [866, 1352, 994, 1470], sitY: 1428 },
  midbag:  { x: 637, y: 482, box: [585, 432, 690, 532], img: [585, 432], sitY: 486 },
};
const Bags = {
  owned() { return Object.keys(BAGS).filter((id) => Agency.has(id)); },
  block() {                         // the middle one is new furniture: you walk around it
    if (!Agency.has("midbag") || !G.walk || Bags.blocked) return; Bags.blocked = true;
    const [x0, , x1, y1] = BAGS.midbag.box, y0 = BAGS.midbag.box[1] + 30;
    for (let gy = Math.floor(y0 / CELL); gy <= Math.floor((y1 - 6) / CELL); gy++) for (let gx = Math.floor((x0 + 6) / CELL); gx <= Math.floor((x1 - 6) / CELL); gx++) G.walk[gy * G.gw + gx] = 0;
    for (let gy = Math.floor(y0 / CELL) - 3; gy <= Math.floor(y1 / CELL) + 3; gy++) for (let gx = Math.floor(x0 / CELL) - 3; gx <= Math.floor(x1 / CELL) + 3; gx++)
      if (gx >= 0 && gy >= 0 && gx < G.gw && gy < G.gh) G.free[gy * G.gw + gx] = feetFree(gx * CELL + 4, gy * CELL + 4) ? 1 : 0;
  },
  drawSitter(id, t) {               // sunk into the bag: just the top half shows, facing you
    const b = BAGS[id], { s, ox, oy } = view, me = G.save.char, k = 38, bob = Math.floor(t * 1.5) % 2;
    ctx.drawImage(G.img[me], 0, 0, FW, k, ox + (b.x - FW * S / 2) * s, oy + (b.sitY - k * S + bob) * s, FW * S * s, k * S * s);
  },
};

// ================================================================== sitting (desk / couch)
async function sitDown(where) {
  G.sitting = { where, recharge: where === "couch" || where === "bag" };
  G.guide = null; sfx("ok");
  if (G.sitting.recharge) say(G.energy < 100 ? "🛋️ Recharging…" : "🛋️ Chilling with the team");
}
function standUp() {
  if (!G.sitting) return;
  const where = G.sitting.where, stool = G.sitting.stool; G.sitting_o = G.sitting.o; G.sitting_bag = G.sitting.bag; G.sitting = null;
  const lo = where === "luxe" ? G.sitting_o : null;
  const bg = where === "bag" ? BAGS[G.sitting_bag] : null;
  const sp = bg ? { x: bg.box[2] + 30, y: bg.y + 20 } : lo ? { x: lo.x, y: lo.y + 40 } : where === "couch" ? COUCH : where === "stool" ? Shop.standSpot(stool) : { x: G.world.npcs[G.save.char].talk[0], y: G.world.npcs[G.save.char].talk[1] };
  const p = nearestFree(sp.x, sp.y); G.player.x = p.x; G.player.y = p.y; sfx("pop");
}

// ================================================================== teammates' natural breaks
function tiredLine(name) {
  if (name === "Gimi" || name === "Edin") return pick(TIRED_LINES[name]).replace("our couch", G.save.char === "Gimi" || G.save.char === "Edin" ? "the couch" : "our couch");
  return pick(TIRED_LINES.other);
}
function callBack(name) {           // cut the break short and walk back to the desk (you actually wait)
  const n = G.npc[name], talk = G.world.npcs[name].talk;
  if (Agency.has("lockedin")) {      // Locked In: they vanish and pop up at their desk
    if (n.errand === "pickup") setTimeout(() => Shop.sendPicker(true), 700);
    n.errand = null; n.stool = null; n.eatUntil = 0;
    if (!n.ninja) { n.ninja = { t: 0 }; sfx("step"); }
    n.path = []; n.moving = false; n.state = "idle"; n.until = Infinity; G.waitingFor = name;
    return;
  }
  if (n.errand === "pickup") n.errand = null;                // (the food gets picked up again once they're free)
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
      if (away >= 2 || (busy && (Agency.has("lockedin") || Math.random() < 0.6))) { n.next = G.time + rand(30, 90); continue; }
      const taken = Object.values(G.npc).filter((o) => o.state !== "sit").map((o) => o.spot);
      const wc = name === "Medina" ? "f" : "m";
      const mine = G.busy && G.busy.kind === "wc" ? WC[G.busy.i].who : null;
      n.spot = pick(spots.filter((sp) => !taken.includes(sp) && (!sp.wc || (sp.wc === wc && sp.wc !== mine))));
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
          else note(`✅ ${name} is back at their desk!`);
        }
      }
    }
  }
}

// ================================================================== Nona's Curse: a deal a day (a gift, and a price)
const DEALS = {
  tireless:   { icon: "🍔", name: "Iron Stomach",      gift: "You never get hungry today.",                   price: "Clients run out of patience 50% faster." },
  golden:     { icon: "💰", name: "Golden Touch",      gift: "Every client pays double today.",              price: "Clients run out of patience twice as fast." },
  swift:      { icon: "👟", name: "Swift Feet",        gift: "You walk 60% faster today.",                   price: "You get hungry 60% faster." },
  brilliance: { icon: "✨", name: "Stroke of Genius",  gift: "Your next 3 tasks finish instantly, 3 stars.", price: "The curse takes 30% of your money now." },
  patience:   { icon: "⏳", name: "Endless Patience",  gift: "Client timers freeze for the day.",            price: "Clients pay 40% less today." },
  hustle:     { icon: "🏃", name: "No Breaks",         gift: "Nobody takes a break today — no waiting.",     price: "Your food bar can't go above half." },
};
const curseOn = (id) => G.today && G.today.curse && G.today.curse.id === id;

function nonasCurse(badge) {
  const t = G.today;
  if (t.curse) {
    const d = DEALS[t.curse.id], left = t.curse.id === "brilliance" ? `<br><b>${t.curse.uses} left</b>` : "";
    const card = showModal(`<div class="curse"><h2>Nona's Curse</h2><p>${badge ? `Your deal for today.${left}` : "You already made a deal today…<br>Come back tomorrow, if you dare."}</p>
      <div class="deal taken"><span class="di">${d.icon}</span><b>${d.name}</b><div class="gift">✓ ${d.gift}</div><div class="price">✗ ${d.price}</div></div>
      <button class="cbtn ghost small" data-v="leave">${badge ? "Got it" : "Walk away"}</button></div>`);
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
  const home = document.querySelector(onPhone() ? "#hud .clock" : "#hud .stats");
  if (home && el.parentNode !== home) home.appendChild(el);
  el.innerHTML = onPhone() ? `${Shop.icon("i_nona")}${c.id === "brilliance" ? `<i>${c.uses}</i>` : ""}` : `🩸 ${d.icon} ${d.name}${c.id === "brilliance" ? ` · ${c.uses} left` : ""}`;
  el.title = "What does it do?";
  el.onclick = () => { if (G.state === "play" && !G.modal) { sfx("pop"); nonasCurse(true); } };
}

// ================================================================== losing the day: energy, water and food all at zero
async function restartDay() {
  const sv = G.save;
  await fade(800);
  if (G.lostShown) UI.close();                 // the "you lost" popup stays up (game paused) until the screen is dark
  if (typeof sv.dayStartMoney === "number") sv.money = sv.dayStartMoney;
  if (typeof sv.dayStartClients === "number") sv.clientsTotal = sv.dayStartClients;
  sv.today = null; sv.energy = 100; sv.water = 100; sv.hunger = DAY_HUNGER; writeSave();
  startDay(); toast(`🔁 Day ${sv.day} starts over…`);
}
function loseDay() {
  G.lostShown = true; G.hungerShown = G.tiredShown = G.thirstShown = true; Shop.stopPlacing();     // no other "empty bar" popup on top of this one G.sitting = null; G.busy = false; G.guide = null;
  sfx("bad");
  if (G.modal) UI.close();
  const card = showModal(`<div class="oot2"><div class="oot2-rain">${Array.from({ length: 22 }, (_, k) => `<i style="left:${(k * 37) % 100}%;animation-delay:${((k * 0.29) % 1.6).toFixed(2)}s;animation-duration:${(0.9 + (k % 4) * 0.18).toFixed(2)}s"></i>`).join("")}</div>
    <div class="oot2-cloud">${Shop.icon("raincloud")}</div>
    <h2 class="oot2-t">Out of fuel…</h2>
    <p class="oot2-sub">Energy, water and food all hit <b>zero</b></p>
    <div class="oot2-zero"><span>Energy<b>0</b></span><span>Water<b>0</b></span><span>Food<b>0</b></span></div>
    <p class="oot2-short">Rest, drink and eat <b>before</b> they run dry</p>
    ${onPhone() ? `<button class="oot2-btn ad" data-v="ad">${Shop.icon("play")}<span>Watch ad to continue</span></button>` : ""}
    <button class="oot2-btn" data-v="go">${Shop.icon("restart")}<span>${onPhone() ? "Restart day" : `Try day ${G.save.day} again`}</span></button>${onPhone() ? `<p class="oot2-soon" hidden>Coming soon with the App Store version</p>` : ""}</div>`);
  card.classList.add("swel"); $("#modal").classList.add("dim", "sad");
  card.querySelector("[data-v=go]").onclick = () => restartDay();
  const ad = card.querySelector("[data-v=ad]"); if (ad) ad.onclick = () => { sfx("pop"); card.querySelector(".oot2-soon").hidden = false; };
}

function outOfTime() {                       // 18:00 and the client goal isn't met: same day again
  if (G.lostShown) return;
  G.lostShown = true; G.hungerShown = G.tiredShown = G.thirstShown = true; Shop.stopPlacing(); if (G.modal) UI.close();
  G.sitting = null; G.busy = false; G.guide = null;
  sfx("bad");
  const t = G.today, goal = dayGoal(curDay());
  const short = goal - t.clients, pct = Math.round(Math.min(1, t.clients / goal) * 100);
  const card = showModal(`<div class="oot2"><div class="oot2-rain">${Array.from({ length: 22 }, (_, k) => `<i style="left:${(k * 37) % 100}%;animation-delay:${((k * 0.29) % 1.6).toFixed(2)}s;animation-duration:${(0.9 + (k % 4) * 0.18).toFixed(2)}s"></i>`).join("")}</div>
    <div class="oot2-cloud">${Shop.icon("raincloud")}</div>
    <h2 class="oot2-t">Out of time…</h2>
    <p class="oot2-sub">The office closed at <b>${fmtTime(DAY_END)}</b></p>
    <div class="oot2-bar"><em style="width:${pct}%"></em><span>${t.clients} / ${goal} clients</span></div>
    <p class="oot2-short">${short === 1 ? "So close… just <b>1 client</b> short" : `<b>${short} clients</b> short`}</p>
    ${onPhone() ? `<button class="oot2-btn ad" data-v="ad">${Shop.icon("play")}<span>Watch ad to continue</span></button>` : ""}
    <button class="oot2-btn" data-v="go">${Shop.icon("restart")}<span>${onPhone() ? "Restart day" : `Try day ${G.save.day} again`}</span></button>${onPhone() ? `<p class="oot2-soon" hidden>Coming soon with the App Store version</p>` : ""}</div>`);
  card.classList.add("swel"); $("#modal").classList.add("dim", "sad");
  card.querySelector("[data-v=go]").onclick = () => restartDay();
  const ad = card.querySelector("[data-v=ad]"); if (ad) ad.onclick = () => { sfx("pop"); card.querySelector(".oot2-soon").hidden = false; };
}

// ================================================================== pause menu (Esc)
function pauseMenu(away) {
  const sv = G.save;
  const show = (view) => {
    if (view === "restart") {                               // "are you sure?": it loses today's progress
      const card = UI.win({ icon: "", title: `Restart day ${sv.day}?`, wallet: false, wide: false, theme: "t-pause pz3", closable: false,
        body: `<button class="mback pz-back" data-v="back">${Shop.icon("back")}<span>Back</span></button>
          <p class="pz-warn">Today starts again from the morning. You keep everything from before today.</p>
          <div class="pz-confirm two"><button class="btn secondary" data-v="back">Never mind</button><button class="btn" data-v="go">Restart the day</button></div>` });
      const ic = card.querySelector(".win-ic"), bk = card.querySelector(".pz-back");      // Back sits top left, next to the title
      if (ic && bk) ic.replaceWith(bk);
      card.querySelectorAll('[data-v="back"]').forEach((x) => x.onclick = () => { sfx("pop"); show(null); });
      card.querySelector('[data-v="go"]').onclick = () => { sfx("pop"); UI.close(); restartDay(); };
      UI.onEsc = () => show(null);
      return;
    }
    if (view === "how") {
      const card = UI.win({ icon: Shop.icon("how"), title: "How to play", wallet: false, wide: true, theme: "t-pause pz3 pz-howwin", closable: false,
        body: `<button class="mback pz-back" data-v="back">${Shop.icon("back")}<span>Back</span></button>${howHTML()}` });
      paintHow(card);
      const ic = card.querySelector(".win-ic"), bk = card.querySelector(".pz-back");      // Back sits top left, where the icon was
      if (ic && bk) ic.replaceWith(bk);
      card.querySelector('[data-v="back"]').onclick = () => { sfx("pop"); show(null); };
      UI.onEsc = () => show(null);
      return;
    }
    const card = UI.win({ icon: onPhone() ? Shop.icon(away ? "sleep" : "alarm") : away ? "😴" : "⏸️", title: away ? "Welcome back!" : "Paused", sub: "Nothing drains while you're here.", wallet: false, wide: false, theme: "t-pause pz3",
      body: `<button class="btn green big pz-resume" data-v="resume">▶︎ Resume</button>
        <div class="mlist">
          <button class="mrow" data-v="sound">${icTile(UI.muted ? "mute" : "sound", "#8a5cf6")}<span>Sound</span><em class="tgl ${UI.muted ? "" : "on"}"><i></i></em></button>
          ${onPhone() && !away ? `<button class="mrow" data-v="stats">${icTile("star", "#2fb36b")}<span>My stats</span><em>›</em></button>` : ""}
          <button class="mrow" data-v="how">${icTile("how", "#3d7be0")}<span>How to play</span><em>›</em></button>
          <button class="mrow" data-v="restart">${icTile("restart", "#f08a3c")}<span>Restart day</span><em>›</em></button>
          <button class="mrow" data-v="menu">${icTile("home", "#ec5f97")}<span>Main menu</span><em>›</em></button>
        </div>` });
    card.querySelectorAll("[data-v]").forEach((b) => b.onclick = () => {
      const v = b.dataset.v; sfx("pop");
      if (v === "sound") { UI.toggleSound(); return show(null); }
      if (v === "stats") { UI.close(); return Phone.stats(); }
      if (v === "restart" || v === "how") return show(v);
      UI.close();
      if (v === "menu") { saveProgress(); G.clients = []; G.projects = []; titleScreen(); }
    });
  };
  show(null);
}

// ================================================================== ping pong
async function pingPong() {
  const me = G.save.char, others = TEAM_ORDER.filter((n) => n !== me);
  const who = await new Promise((resolve) => {
    const card = showModal(`<div class="pick opp"><h3>🏓 Who do you want to play?</h3><div class="pick-row">${others.map((n) =>
      `<button class="pick-who" data-n="${n}"><img src="${portraitURL(n)}"><span>${n}</span></button>`).join("")}</div>
      <div class="actions"><button class="btn secondary" data-n="">Not now</button></div></div>`);
    card.querySelectorAll("[data-n]").forEach((b) => b.onclick = () => { sfx("pop"); closeModal(); resolve(b.dataset.n || null); });
  });
  if (!who) return;
  const won = await MG.pong(who);
  G.clock += 20;
  toast(won ? `🏓 You beat ${who}! Good game.` : `🏓 ${who} won this time. Rematch later?`); Prog.ev("pong"); Prog.addXP(won ? 25 : 10);
  checkTired();
}

// ================================================================== energy
let lowWarned = false;
const ENERGY_EMPTY = 10;           // "out of energy": the popup, the zzz and the couch arrow all start here
const RELAX = {
  couch: () => {
    const p = G.player, spots = [{ x: COUCH.x, y: COUCH.y, ax: (COUCH_BOX[0] + COUCH_BOX[2]) / 2, ay: COUCH_BOX[1] - 38, label: "Couch" },
      ...Bags.owned().map((id) => ({ x: BAGS[id].x, y: BAGS[id].y, ax: BAGS[id].x, ay: BAGS[id].box[1] - 30, label: "Bean bag" }))];
    return spots.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
  },
  desk: () => ({ x: G.world.npcs[G.save.char].talk[0], y: G.world.npcs[G.save.char].talk[1], label: "Your desk" }),
  coffee: () => ({ x: COFFEE.x, y: COFFEE.y, label: "Coffee" }),
};
function checkTired() {
  if (G.energy >= 25) { lowWarned = false; G.tiredShown = false; return; }
  if (G.energy <= ENERGY_EMPTY && !G.tiredShown) showTired();
  else if (G.energy > ENERGY_EMPTY && !lowWarned) { lowWarned = true; say("😮‍💨 Getting tired…"); }
}
function showTired() {
  if (G.modal || G.placing || G.state !== "play") return;          // try again once the other window closes
  {
    G.tiredShown = true; sfx("bad");
    const friends = ["Gimi", "Edin"].filter((n) => n !== G.save.char).join(" & ");
    const card = showModal(`<div class="payday tired"><div class="pic"></div><h3>Out of energy 😮‍💨</h3>
      <p class="quote2">Rest on the couch with ${friends} to recharge.</p>
      <div class="rest-row"><button class="rest wide" data-v="couch"><span>🛋️</span>Show me the couch</button></div></div>`);
    card.querySelector(".pic").appendChild(portraitCanvas(G.img[G.save.char], 110));
    card.querySelectorAll(".rest").forEach((b) => b.onclick = () => {
      sfx("pop"); closeModal();
      G.guide = RELAX[b.dataset.v]();
    });
  }
}

// ================================================================== HUD
function patienceLeft(c) {        // real seconds until the client's coffee runs out
  if (curseOn("patience")) return 5999;
  return c.coffee / (MIN_PER_SEC * 0.5 * PERSONALITIES[c.proj.persona].drain * Prog.drainMult(c) * (curseOn("golden") ? 2 : curseOn("tireless") ? 1.5 : 1));
}
// a phone has no room for cards: one small chip per client. Their face, their name, the time left. Tap it and you walk to their next step.
function renderChips(el) {
  const now = Date.now();
  const html = G.projects.map((p, i) => {
    const c = p.client;
    const mg = Agency.mgrOn(c);
    if (p.stage < 0 && !mg) {          // someone new: their chip says hello for a few seconds, then stays away until you've talked to them
      if (p.newAt == null && !G.modal) p.newAt = now;
      if (p.newAt != null && now - p.newAt > 5000) return "";
    }
    let timer = "";
    const all = p.stages.flat(), got = all.filter((x) => x.done).length, done = p.stage >= 0 && p.ready;
    const st = mg ? `<i class="pc-st mona">${MANAGER_NAME}'s on it</i>` : p.stage < 0 ? `<i class="pc-st">New</i>` : !done ? `<i class="pc-prog">${got}/${all.length}</i>` : "";
    if (p.stage >= 0) {
      const left = patienceLeft(c), m = Math.floor(left / 60), sec = Math.floor(left % 60);
      timer = done ? `<span class="cd ok"><b class="pc-ok">✓</b>${left > 0 ? `${m}:${String(sec).padStart(2, "0")}` : ""}</span>` : curseOn("patience") ? `<span class="cd frozen">∞</span>` : left <= 0 ? `<span class="cd grumpy">0:00</span>` : `<span class="cd ${left < 30 ? "low" : ""}">${m}:${String(sec).padStart(2, "0")}</span>`;
    }
    return `<div data-i="${i}" class="pcard chip ${done ? "done " : ""}${c.diamond ? "diamond" : c.boss ? "boss" : c.vip ? "vip" : ""}"><img src="${clientPortraitURL(c.idx)}" alt=""><b class="pc-n">${c.name}</b>${st}${timer}</div>`;
  }).join("");
  if (el.dataset.h !== html) { el.innerHTML = html; el.dataset.h = html; }
}
function renderProjects() {
  const me = G.save ? G.save.char : "";
  const el = $("#projects");
  if (onPhone()) return renderChips(el);
  if (!G.projects.length) {
    if (G.state !== "play") { el.innerHTML = ""; el.dataset.h = ""; return; }
    const ghost = clientPortraitURL(G.ghostIdx ?? (G.ghostIdx = Math.floor(Math.random() * G.img.clients.length)));
    const html = `<div class="pcard waiting"><img class="ghost" src="${ghost}"><div class="pc-body">
      <div class="pc-top"><span class="pc-name">No client yet</span><span class="cd new">…</span></div>
      <div class="pc-what">${onPhone() ? "Waiting for a client" : "Waiting for a client to walk in"}</div></div></div>`;
    if (el.innerHTML !== html) el.innerHTML = html;
    el.dataset.h = "";
    return;
  }
  G.ghostIdx = null;
  const html = G.projects.map((p, i) => {
    const c = p.client;
    let what, timer;
    if (p.stage < 0) what = `Say hi in the meeting room`;
    else if (p.ready) what = `Deliver it in the meeting room`;
    else {
      const t = p.stages[p.stage][0], st = G.npc[t.who];
      what = st && st.state !== "sit" ? `${t.who} · ${st.state === "back" ? "coming back…" : "on a break"}` : `${t.who === me ? "Your desk" : t.who} · ${GAMES[t.game].task}`;
    }
    if (p.stage >= 0) {
      const left = patienceLeft(c), m = Math.floor(left / 60), sec = Math.floor(left % 60);
      timer = curseOn("patience") ? `<span class="cd frozen">⏳</span>` : left <= 0 ? `<span class="cd grumpy">😤</span>` : `<span class="cd ${left < 30 ? "low" : ""}">${m}:${String(sec).padStart(2, "0")}</span>`;
    } else timer = `<span class="cd new">new</span>`;
    return `<div data-i="${i}" class="pcard ${c.diamond ? "diamond" : c.boss ? "boss" : c.vip ? "vip" : ""}"><img src="${clientPortraitURL(c.idx)}"><div class="pc-body">
      <div class="pc-top"><span class="pc-name">${Prog.tag(c)}${c.name}</span>${timer}</div>
      <div class="pc-what">${what}</div>
      <div class="pc-meta"><span class="pc-steps">${p.stages.map((sg, i) => `<i class="${p.ready || i < p.stage ? "done" : i === p.stage ? "now" : ""}" title="${GAMES[sg[0].game].task}">${GAMES[sg[0].game].icon}</i>`).join("")}</span>
        <span class="pc-pay">💰 ~${money(projectValue(c))}</span></div></div></div>`;
  }).join("");
  if (el.dataset.h !== html) { el.innerHTML = html; el.dataset.h = html; }
}
// ---------------------------------------------------------------- small dark panels that open from the HUD (tap again or tap anywhere else to close)
const Pop = {
  el: null, kind: null, arg: null, iv: 0,
  open(kind, arg) {
    if (Pop.el && Pop.kind === kind && Pop.arg === arg) { Pop.close(); return; }
    Pop.close(); sfx("pop");
    const el = Pop.el = document.createElement("div"); el.className = "hpop hp-" + kind; document.body.appendChild(el);
    Pop.kind = kind; Pop.arg = arg; Pop.draw(); Pop.iv = setInterval(Pop.draw, 250);
  },
  close() { if (Pop.el) Pop.el.remove(); clearInterval(Pop.iv); Pop.el = Pop.kind = Pop.arg = null; },
  anchor() {
    if (Pop.kind === "task") { const i = G.projects.indexOf(Pop.arg); return i < 0 ? null : document.querySelector(`#projects .pcard[data-i="${i}"]`); }
    if (Pop.kind === "clock") return document.querySelector("#hud .clock");
    return onPhone() ? $("#hud-need") : document.querySelector("#hud .energy.hunger");
  },
  draw() {
    const el = Pop.el; if (!el) return;
    if (G.state !== "play" || G.modal || !G.today) return Pop.close();
    const html = Pop[Pop.kind](Pop.arg); if (html == null) return Pop.close();
    if (el.dataset.h !== html) {
      el.innerHTML = html; el.dataset.h = html;
      const go = el.querySelector(".hp-go"); if (go) go.onclick = () => { const p = Pop.arg; Pop.close(); Phone.goTask(p); };
    }
    const a = Pop.anchor(); if (!a) return;
    const r = a.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight, m = 8;
    const x = clamp(r.left + r.width / 2 - w / 2, m, innerWidth - w - m);
    const below = r.bottom + 10 + h < innerHeight - m;
    el.style.left = x + "px"; el.style.top = (below ? r.bottom + 10 : r.top - 10 - h) + "px";
    el.classList.toggle("up", !below); el.style.setProperty("--ax", clamp(r.left + r.width / 2 - x, 16, w - 16) + "px");
  },
  mmss(s) { s = Math.max(0, s); return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`; },
  bar(v, cls) { return `<div class="hp-bar ${cls || ""}"><i style="width:${clamp(v, 0, 1) * 100}%"></i></div>`; },
  task(p) {                                                  // who the client is, every step (done, in progress, next) and how long they will wait
    if (!G.projects.includes(p)) return null;
    const c = p.client, me = G.save.char, mg = Agency.mgrOn(c);
    const kind = c.diamond ? "Diamond" : c.boss ? "Boss" : c.vip ? "VIP" : "";
    let time = "";
    if (p.stage >= 0) {
      const left = patienceLeft(c);
      time = curseOn("patience") ? `<b>No rush</b>` : left <= 0 ? `<b class="bad">0:00</b>` : `<b class="${left < 30 ? "bad" : ""}">${Pop.mmss(left)}</b>`;
    }
    const rows = [];
    p.stages.forEach((sg, i) => sg.forEach((t) => {
      const st = t.done || p.ready || (p.stage >= 0 && i < p.stage) ? "done" : p.stage >= 0 && i === p.stage ? "now" : "next";
      const who = t.who === me ? "You" : t.who;
      const right = st === "done" ? `<span class="hp-st">${Array.from({ length: t.score != null ? stars(t.score) : 3 }, () => Shop.icon("star")).join("")}</span>` : st === "now" ? "In progress" : "Next";
      rows.push(`<li class="${st}"><i class="hp-dot"></i><span><b>${GAMES[t.game].task}</b><small>${who}</small></span><em>${right}</em></li>`);
    }));
    const state = mg ? `${MANAGER_NAME} is handling this client` : p.stage < 0 ? "New client. Say hi in the meeting room" : p.ready ? "All done. Deliver it in the meeting room" : "";
    return `<div class="hp-head"><img src="${clientPortraitURL(c.idx)}" alt=""><div class="hp-id"><b>${c.name}</b><small>${kind ? `<i class="hp-kind">${kind}</i>` : ""}${p.briefKnown ? p.brief.business : p.title}</small></div>
        ${time ? `<div class="hp-time"><small>Waits</small>${time}</div>` : ""}</div>
      ${state ? `<p class="hp-note">${state}</p>` : ""}
      <ul class="hp-steps">${rows.join("")}</ul>
      <div class="hp-foot"><span>Worth about <b>${money(projectValue(c))}</b></span>${onPhone() && !mg ? `<button class="hp-go">Go there</button>` : ""}</div>`;
  },
  clock() {                                                  // the time and today's clients
    const ck = Math.min(G.clock, DAY_END), goal = dayGoal(curDay()), n = G.today.clients, st = dayStarsOf(n, goal), half = Math.ceil(goal / 2);
    const more = n >= goal ? "Perfect day reached" : n >= half ? `${goal - n} more for 3 stars` : `${half - n} more for 2 stars`;
    return `<small class="hp-k">Day ${curDay()}</small>
      <div class="hp-row"><span>Time</span><b>${fmtTime(ck)} <i>/ ${fmtTime(DAY_END)}</i></b></div>${Pop.bar((ck - DAY_START) / (DAY_END - DAY_START), "time")}
      <div class="hp-row"><span>Clients</span><b>${n} <i>/ ${goal}</i></b></div>${Pop.bar(n / goal, "cl")}
      <div class="hp-stars"><span class="hp-st">${[1, 2, 3].map((k) => `<span class="${k <= st ? "" : "off"}">${Shop.icon("star")}</span>`).join("")}</span><small>${more}</small></div>`;
  },
  food() {                                                   // the food bar, in numbers
    const v = Math.round(clamp(G.hunger, 0, 100));
    return `<div class="hp-row"><span>Food</span><b>${v}% <i>/ 100%</i></b></div>${Pop.bar(v / 100, v < 25 ? "low" : "food")}
      <small class="hp-hint">${v < 25 ? "Eat something soon" : "Snacks top it up, lunch fills it"}</small>`;
  },
};
document.addEventListener("pointerdown", (e) => {                 // tap anywhere else: the panel closes
  if (!Pop.el || Pop.el.contains(e.target)) return;
  const a = Pop.anchor(); if (a && a.contains(e.target)) return;
  if (Pop.kind === "task" && e.target.closest("#projects .pcard")) return;
  Pop.close();
}, true);
document.addEventListener("click", (e) => {
  if (G.state !== "play" || G.modal || !G.today) return;
  const card = e.target.closest("#projects .pcard[data-i]");
  if (card) { const p = G.projects[+card.dataset.i]; if (p) Pop.open("task", p); return; }
  if (e.target.closest("#hud .clock")) return Pop.open("clock");
  if (e.target.closest("#hud-need, #hud .energy.hunger")) return Pop.open("food");
});
// ⏰ closing time is near: a big banner you can't miss. Waits until no window is open, and comes right back after a reload.
function closingWarn() {
  if (G.state !== "play" || !G.today || G.closing || G.modal || G.placing || (Safe.on() && !Safe.greeted)) return;     // the welcome-back screen goes first
  const ck = G.clock; if (ck >= DAY_END) return;
  const left = Math.max(0, dayGoal(curDay()) - G.today.clients), more = left ? `${left} more client${left === 1 ? "" : "s"} for 3 stars` : "Finish up!";
  if (ck >= DAY_END - 30) { if (!G.warnHalf) { G.warnHalf = G.warnHour = true; bigWarn("", "30 minutes left!", `Closes at ${fmtTime(DAY_END)} · ${more}`, true); } }
  else if (ck >= DAY_END - 60 && !G.warnHour) { G.warnHour = true; bigWarn("", "1 hour left!", `Closes at ${fmtTime(DAY_END)} · ${more}`, false); }
}
function bigWarn(icon, title, sub, urgent) {          // the game stops (it's a modal) until you've seen it
  const card = showModal(`<div class="bw2 ${urgent ? "urgent" : ""}"><div class="bw2-ic">${Shop.icon("alarm")}</div>
    <b class="bw2-t">${title}</b><p class="bw2-s">${sub}</p><button class="bw2-btn">Got it</button></div>`);
  card.classList.add("swel"); $("#modal").classList.add("dim");
  sfx("tick"); setTimeout(() => sfx("tick"), 220); setTimeout(() => sfx("tick"), 440);
  let shut = false;
  const go = () => { if (shut) return; shut = true; removeEventListener("keydown", key); sfx("pop"); closeModal(); };
  const key = (e) => { if (["Enter", " ", "e", "E"].includes(e.key)) { e.preventDefault(); go(); } };
  card.querySelector(".bw2-btn").onclick = go; UI.onEsc = go;
  setTimeout(() => { if (!shut) addEventListener("keydown", key); }, 600);
}
function updateHUD() {
  $("#hud-day").textContent = `Day ${curDay()}`;
  const tm = $("#hud-time"), ck = G.clock; tm.textContent = fmtTime(Math.min(ck, DAY_END));     // the hour warms up as closing gets near
  tm.classList.toggle("mid", ck >= DAY_END - 180 && ck < DAY_END - 60); tm.classList.toggle("late", ck >= DAY_END - 60 && ck < DAY_END - 30); tm.classList.toggle("end", ck >= DAY_END - 30);
  tm.closest(".clock").classList.toggle("closing", ck >= DAY_END - 30 && ck < DAY_END);
  if (onPhone()) { const gl = $("#hud-goal"), h = `${Phone.em("people")}${G.today.clients}/${dayGoal(curDay())}`; if (gl.dataset.h !== h) { gl.innerHTML = h; gl.dataset.h = h; } }      // a phone: a person icon, no word
  else $("#hud-goal").textContent = `${G.today.clients}/${dayGoal(curDay())} clients`;
  $("#hud-money").textContent = money(G.save.money);
  Prog.renderHUD();
  const e = $("#hud-energy"); e.style.width = G.energy + "%"; e.classList.toggle("low", G.energy < 25);
  const wv = $("#hud-water"); wv.style.width = G.water + "%"; wv.classList.toggle("low", G.water < 20);
  const hv = $("#hud-hunger"); hv.style.width = G.hunger + "%"; hv.classList.toggle("low", G.hunger < 25);
  for (const [b, v] of [[e, G.energy], [wv, G.water], [hv, G.hunger]]) b.closest(".energy").classList.toggle("empty", v <= 0.5);
  renderProjects();

}

// A phone: the three bars empty a bit slower (walking by tap and opening pages takes longer than keys and a mouse),
// and not at all while a full page (shop, perks, jobs, lunch) covers the office.
function needPace() { return !onPhone() ? 1 : G.modal ? 0 : 0.75; }
// ================================================================== update
function update(dt) {
  if (G.state !== "play") return;
  const control = !G.modal && !G.placing;                 // you can walk around and things can pop up
  const running = control || !!G.live || (!!G.placing && !G.modal);   // the office keeps going behind shop windows and while you decorate
  if (running) {
    const p = G.player, k = control ? G.keys : {};
    let vx = (k.ArrowRight || k.d ? 1 : 0) - (k.ArrowLeft || k.a ? 1 : 0);
    let vy = (k.ArrowDown || k.s ? 1 : 0) - (k.ArrowUp || k.w ? 1 : 0);
    let cap = Infinity;
    if (!vx && !vy && control && typeof Phone !== "undefined") { const st = Phone.steer(dt); if (st) { vx = st.x; vy = st.y; cap = st.d; } }      // phone: walking a tapped path
    if (G.eating || G.busy) { vx = 0; vy = 0; }
    if (G.sitting && (vx || vy)) { standUp(); vx = 0; vy = 0; }
    p.moving = !!(vx || vy);
    if (p.moving) {
      const len = Math.hypot(vx, vy); vx /= len; vy /= len;
      const sp = Math.min(cap, 370 * Boost.mult("walk") * (G.hunger <= 0.5 ? 0.75 : 1) * (curseOn("swift") ? 1.6 : 1) * Shop.speedMult() * Prog.speed() * dt);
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
      p.dist += sp; p.step = (p.step || 0) + Math.min(sp, 470 * dt);
      p.dir = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 1 : 2) : (vy < 0 ? 3 : 0);
    }
    G.time += dt;
    if (G.busy) updateBusy(dt);
    if (control) Prog.update(dt);
    Agency.update(dt);
    if (control) { Jobs.update(); closingWarn(); }
    if (control) Tut.tick();
    if (control && G.tourAt && G.time >= G.tourAt && !G.save.shopTour && !G.busy && !G.eating) { G.tourAt = 0; Shop.tour(); }
    if (G.energy <= ENERGY_EMPTY && !G.sitting && !G.busy && !G.guide) { const rs = RELAX.couch(); if (Math.hypot(p.x - rs.x, p.y - rs.y) > 170) G.guide = rs; }
    if (G.sitting && G.sitting.recharge) {          // recharging: ~12 s to full, time flies
      G.energy = Math.min(curseOn("hustle") ? 50 : 100, G.energy + dt * 8.5 * Prog.napMult() * (G.sitting.fast || 1)); G.clock += dt * MIN_PER_SEC * 4;
      if (curseOn("hustle") && G.energy >= 50) G.energy = 100;      // so the "fully recharged" check below fires; capped again right after
      if (G.energy >= 100) { G.sitting.recharge = false; if (G.tiredShown || G.energy - dt * 8.5 < 100) { sfx("done"); say("⚡ Fully recharged!"); } checkTired(); saveProgress(); }
    } else {
      G.clock += dt * MIN_PER_SEC;
      if (Agency.auto("rest") && G.energy < 30 && !G.sitting) { G.energy = curseOn("hustle") ? 50 : 100; floatText(p.x, p.y - 260, "Auto-rest"); }      // the last Energy upgrade: it fills itself up
    }
    const maxClients = curDay() === 1 ? 1 : Agency.maxClients();      // day 1: one at a time; then 2, more with the Meeting Room perk
    if (G.clock >= G.nextSpawn && G.clock < LAST_CLIENT && G.projects.length < maxClients && G.today.clients + G.projects.length < dayGoal(curDay())) spawnClient();
    G.energy = 100; G.water = 100;          // only hunger is a need now
    if (Agency.auto("water") && G.water < 30) { G.water = 100; floatText(p.x, p.y - 230, "Auto-drink"); }
    if (curseOn("hustle") && G.hunger > 50) G.hunger = 50;
    if (G.water <= 0 && !G.thirstShown) { G.thirstShown = true; sfx("bad"); say("💧 So thirsty… I'm slowing down"); }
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
  const it = control && !G.eating && !G.busy ? nearestInteractable() : null;
  if (it !== G.prompt) {
    G.prompt = it;
    const el = $("#prompt");
    if (it) { el.hidden = false; el.innerHTML = `<b>E</b><span>${it.label}</span>`; el.classList.toggle("side", !mainStep(it)); } else el.hidden = true;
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
    const lockedForMe = d.id === "wc1" || d.id === "wc2";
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
let view = { s: 1, ox: 0, oy: 0 }, baseView = { s: 1, ox: 0, oy: 0 };
function resize() {
  const dpr = window.devicePixelRatio || 1;
  cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
  cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
  const s = Math.min(cv.width / MAP_W, cv.height / MAP_H);
  baseView = { s, ox: (cv.width - MAP_W * s) / 2, oy: (cv.height - MAP_H * s) / 2 };
  view = { ...baseView };
}
// a tour card pointing at something on the map: zoom in on it (left of centre, the card sits on the right)
function camStep(dt) {
  const marks = G.tourMarks && G.tourMarks.length ? G.tourMarks : null;
  let tgt = baseView;
  if (marks) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    marks.forEach(([a0, b0, a1, b1]) => {
      const cx = (a0 + a1) / 2, cy = (b0 + b1) / 2, hw = Math.max(55, (a1 - a0) / 2), hh = Math.max(55, (b1 - b0) / 2);
      x0 = Math.min(x0, cx - hw); y0 = Math.min(y0, cy - hh); x1 = Math.max(x1, cx + hw); y1 = Math.max(y1, cy + hh);
    });
    const m = 40, w = x1 - x0 + 2 * m, h = y1 - y0 + 2 * m;
    const ts = clamp(Math.min(cv.width * 0.5 / w, cv.height * 0.6 / h), baseView.s, baseView.s * 3);
    tgt = { s: ts, ox: cv.width * 0.4 - ((x0 + x1) / 2) * ts, oy: cv.height * 0.5 - ((y0 + y1) / 2) * ts };
    if (typeof Phone !== "undefined" && Phone.on) tgt = Phone.tourView(marks);          // phone: zoomed in on it, with room for the bubble
  }
  const k = 1 - Math.pow(0.002, dt);           // smooth, ~1s to settle
  if (Math.abs(view.s - tgt.s) < 1e-4 && Math.abs(view.ox - tgt.ox) < 0.5 && Math.abs(view.oy - tgt.oy) < 0.5) view = { ...tgt };
  else view = { s: view.s + (tgt.s - view.s) * k, ox: view.ox + (tgt.ox - view.ox) * k, oy: view.oy + (tgt.oy - view.oy) * k };
  if (marks && G.tourCard && G.tourCard.isConnected) placeTourCard(G.tourCard, marks);
}
addEventListener("resize", resize);
// dock: middle-left, but always below the stats panel
function placeDock() {
  const d = document.getElementById("dock"), st = document.querySelector("#hud .stats");
  if (!d || !st) return;
  const h = d.offsetHeight, below = st.getBoundingClientRect().bottom + 16;
  d.style.transform = "none";
  d.style.top = Math.round(Math.max(below, (innerHeight - h) / 2)) + "px";
}
addEventListener("resize", placeDock);
setInterval(placeDock, 400);
// keep the clock saved, so a refresh can't turn it back to 09:00
setInterval(() => { if (G.state === "play" && G.today && !G.modal) saveProgress(); }, 10000);
addEventListener("pagehide", () => { if (G.state === "play" && G.today) saveProgress(); });
// the meeting room sits right under your stats: they fade while you're in there, or while someone there is waiting for you
setInterval(() => {
  const p = G.player, M = G.world && G.world.meeting, play = G.state === "play" && p && M;
  const touring = document.getElementById("modal").classList.contains("tour");
  const inRoom = play && !touring && p.x < M.room[2] + 20 && p.y < M.room[3] + 40;
  const calling = play && !touring && G.clients.some((c) => c.sat && !c.leaving && !c.mad && (c.proj.stage < 0 || c.proj.ready));
  const spotIn = play && touring && (G.tourMarks || []).some((r) => r[0] < M.room[2] + 40 && r[1] < M.room[3] + 40);     // Lav is pointing at something under the stats
  document.body.classList.toggle("peek", !!(inRoom || calling || spotIn));
  const pj = document.getElementById("projects"), r = pj && pj.getBoundingClientRect(), d = window.devicePixelRatio || 1;
  let under = false;
  if (play && !touring && r && r.height) {
    const X = (view.ox + p.x * view.s) / d, Y0 = (view.oy + (p.y - 180) * view.s) / d, Y1 = (view.oy + p.y * view.s) / d;
    under = X > r.left - 40 && X < r.right + 40 && Y1 > r.top - 20 && Y0 < r.bottom + 30;
  }
  document.body.classList.toggle("peek-r", under);
}, 150);

function drawSprite(img, col, row, x, y) {          // x,y = feet position in map px
  const { s, ox, oy } = view;
  ctx.drawImage(img, col * FW, row * FH, FW, FH, ox + (x - 24 * S) * s, oy + (y - 61 * S) * s, FW * S * s, FH * S * s);
}
function drawShadow(x, y) {
  const { s, ox, oy } = view;
  ctx.fillStyle = "rgba(40,30,50,.28)";
  ctx.beginPath(); ctx.ellipse(ox + x * s, oy + y * s, 38 * s, 11 * s, 0, 0, Math.PI * 2); ctx.fill();
}
function marker(x, y, kind, t, up, who) {       // up: the tail points up (the marker sits under what it's about). who: whose task (a phone shows their face)
  const { s, ox, oy } = view, bob = Math.sin(t * 5) * 6;
  const X = ox + x * s, Y = oy + (y + bob) * s, R = 22 * s;
  ctx.fillStyle = kind === "lock" ? "#cfc6d4" : kind === "coffee" ? "#fff8ef" : kind === "food" ? "#4cb6f2" : "#ffcf4a";
  ctx.strokeStyle = "#3a2e3f"; ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.arc(X, Y, R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  const k = up ? -1 : 1;
  ctx.beginPath(); ctx.moveTo(X - 7 * s, Y + k * (R - 2 * s)); ctx.lineTo(X, Y + k * (R + 11 * s)); ctx.lineTo(X + 7 * s, Y + k * (R - 2 * s)); ctx.fill(); ctx.stroke();
  if (kind === "arrow") {                        // a real arrow, not a glyph (the pixel font turns ⬇ into a "!")
    ctx.fillStyle = "#3a2e3f"; ctx.beginPath();
    [[-5, -12], [5, -12], [5, 0], [11, 0], [0, 12], [-11, 0], [-5, 0]].forEach(([dx, dy], i) => i ? ctx.lineTo(X + dx * s, Y + dy * s) : ctx.moveTo(X + dx * s, Y + dy * s));
    ctx.closePath(); ctx.fill(); return;
  }
  ctx.fillStyle = "#3a2e3f"; ctx.font = `bold ${26 * s}px 'ClearDigits', 'Pixelify Sans', sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const glyph = { task: "!", lock: "🔒", greet: "👋", deliver: "📦", coffee: "☕", arrow: "⬇", mad: "😠", food: "🛵", cigs: "🚬", eat: "🍽️" }[kind];
  if (kind === "lock" || kind === "greet" || kind === "deliver" || kind === "coffee" || kind === "mad" || kind === "food" || kind === "cigs" || kind === "eat") ctx.font = `${22 * s}px sans-serif`;
  ctx.fillText(glyph, X, Y + 1 * s);
}
function nameTag(x, y, text, hi) {
  const { s, ox, oy } = view;
  ctx.font = `600 ${20 * s}px 'ClearDigits', 'Pixelify Sans', sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const w = ctx.measureText(text).width + 16 * s, X = ox + x * s, Y = oy + y * s;
  ctx.fillStyle = hi === "blue" ? "#2f9be0" : hi === "red" ? "#d8443a" : hi === "vip" ? "#6c3fd1" : hi ? "#ffcf4a" : "rgba(43,34,48,.85)";
  ctx.beginPath(); ctx.roundRect(X - w / 2, Y - 13 * s, w, 26 * s, 8 * s); ctx.fill();
  ctx.fillStyle = hi === "blue" || hi === "red" ? "#ffffff" : hi === "vip" ? "#ffe08a" : hi ? "#2b2230" : "#fff8ef"; ctx.fillText(text, X, Y + 1 * s);
}
function signTag(x, y, text) {            // a little shop sign under a thing: brown plate, cream letters
  const { s, ox, oy } = view;
  ctx.font = `600 ${20 * s}px 'ClearDigits', 'Pixelify Sans', sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const w = ctx.measureText(text).width + 16 * s, X = ox + x * s, Y = oy + y * s, h = 26 * s;
  ctx.fillStyle = "#2b2230"; ctx.beginPath(); ctx.roundRect(X - w / 2 - 2 * s, Y - h / 2 - 2 * s, w + 4 * s, h + 4 * s, 7 * s); ctx.fill();
  ctx.fillStyle = "#7a4f2c"; ctx.beginPath(); ctx.roundRect(X - w / 2, Y - h / 2, w, h, 5 * s); ctx.fill();
  ctx.fillStyle = "#ffe9b8"; ctx.fillText(text, X, Y + 1 * s);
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
  if (G.state === "play" && G.world.curse) { drawCurseGlow(t); drawCurseArrow(t); }
  if (G.state === "play") { Shop.drawFlat(); Luxe.drawGlows(t); Shop.drawLunchGlow(t); Shop.addDraw(list, t); }
  TEAM_ORDER.forEach((n, i) => {
    if (G.state === "play" && n === me) return;
    const w = G.world.npcs[n], st = G.npc[n];
    if (G.state === "play" && st && st.state !== "sit") {          // on a break: walking around
      if (Shop.drawNpc(list, n, st, t)) return;
      list.push({ y: st.y, draw: () => {
        if (st.ninja) return Agency.drawSink(n, st);
        drawShadow(st.x, st.y);
        drawSprite(G.img[n], st.moving ? [1, 0, 2, 0][Math.floor(st.dist / 30) % 4] : 0, st.dir, st.x, st.y);
      }, over: () => {
        if (st.ninja) return;
        const top = st.y - 61 * S;
        if (tasks.some((x) => x.t.who === n)) { outlineWalker(G.img[n], st.moving ? [1, 0, 2, 0][Math.floor(st.dist / 30) % 4] : 0, st.dir, st.x, st.y, t); marker(st.x, top - 6, "task", t, false, n); nameTag(st.x, st.y + 24, n, true); }
        else if (Shop.npcMark(n)) { marker(st.x, top - 6, "cigs", t); nameTag(st.x, st.y + 24, n, true); }
        else if (Math.hypot(G.player.x - st.x, G.player.y - st.y) < 220) nameTag(st.x, st.y + 24, n, false);
      } });
      return;
    }
    const sortY = w.chair ? w.chair.y + 55 : w.sitY + 46 * S + 10;
    list.push({ y: sortY, draw: () => {
      const f = (Math.floor(t * 3.1 + i * 0.5) % 2);
      ctx.drawImage(G.img[n + "_sit"], f * FW, 0, FW, FH, ox + w.sitX * s, oy + w.sitY * s, FW * S * s, FH * S * s);
      const nk = Agency.ninjaIn(n); if (nk != null) Agency.drawRise(n, w, f, nk);
      if (w.chair) { const ci = Luxe.chairImg(n); ctx.drawImage(ci, ox + w.chair.x * s, oy + w.chair.y * s, ci.width * s, ci.height * s); }
    }, over: () => {
      const hx = w.sitX + 72, hy = w.sitY - 4;
      if (G.state !== "play") return;
      if (Shop.smoking(n)) Shop.drawDeskSmoke(w, t, i);
      if (tasks.some((x) => x.t.who === n)) {
        outlineAtDesk(n, w, Math.floor(t * 3.1 + i * 0.5) % 2, t);
        const ap = Agency.autoProgress(n);
        if (ap != null) busyBar(hx - 18, hy - 60, ap, "⚙️"); else marker(hx, hy - 20, "task", t, false, n);
        nameTag(hx, w.sitY + 200, n, true);
      }
      else if (G.tourBang === n) { outlineAtDesk(n, w, Math.floor(t * 3.1 + i * 0.5) % 2, t); marker(hx, hy - 20, "task", t, false, n); nameTag(hx, w.sitY + 200, n, true); }
      else if (Shop.npcMark(n)) { marker(hx, hy - 20, "cigs", t); nameTag(hx, w.sitY + 200, n, true); }
      else if (Shop.smoking(n)) nameTag(hx, w.sitY + 200, `${n} 🚬`, false);
      else if (Math.hypot(G.player.x - w.talk[0], G.player.y - w.talk[1]) < 200) nameTag(hx, w.sitY + 200, n, false);
    } });
  });
  if (G.state === "play") {
    const M = G.world.meeting.table, MI = G.img.meeting;
    for (const c of G.clients) list.push({ y: c.sat ? M.y + 10 : c.y, draw: () => {
      if (c.sat) {                                      // sitting behind the meeting table, legs hidden by it
        const top = c.y - 107;
        ctx.drawImage(G.img.clients[c.idx], 0, 0, FW, FH, ox + (c.x - 24 * S) * s, oy + top * s, FW * S * s, FH * S * s);
        ctx.drawImage(MI, ox + M.x * s, oy + M.y * s, MI.width * s, MI.height * s);
        return;
      }
      drawShadow(c.x, c.y);
      drawSprite(G.img.clients[c.idx], c.moving ? [1, 0, 2, 0][Math.floor(c.dist / 28) % 4] : 0, c.dir, c.x, c.y);
    }, over: () => {
      if (c.mad) { marker(c.x, c.y - 61 * S - 6, "mad", t); return; }
      if (c.state !== "waiting" && c.state !== "seated") return;
      const p = c.proj, seated = c.sat, top = seated ? c.y - 107 : c.y - 61 * S, mg = Agency.mgrOn(c), needsYou = (p.stage < 0 || p.ready) && !mg;
      if (needsYou && seated) {                     // sitting behind the table: outline what shows above it
        const im = G.img.clients[c.idx], x = c.x - 24 * S;
        drawRing(ringFor(`cm|${c.idx}|${Math.round(c.x)}`, x, top, FW * S, M.y + 40 - top, [frameAt(im, 0, 0, x, top)],
          [{ img: MI, sx: 0, sy: 0, sw: MI.width, sh: MI.height, x: M.x, y: M.y, w: MI.width, h: MI.height }]), t);
      } else if (needsYou) outlineWalker(G.img.clients[c.idx], c.moving ? [1, 0, 2, 0][Math.floor(c.dist / 28) % 4] : 0, c.dir, c.x, c.y, t);
      const my = seated ? M.surf + 86 : top - 6;          // at the table: under their name card, pointing up at them (the wall is right above them)
      if (mg) { /* Mona's on it */ }
      else if (p.stage < 0) marker(c.x, my, "greet", t, seated);
      else if (p.ready) marker(c.x, my, "deliver", t, seated);
      else coffeeBar(c.x, seated ? M.surf + 46 : top + 2, c.coffee);
      nameTag(c.x, seated ? M.surf + 24 : c.y + 24, Prog.tag(c) + c.name, needsYou ? true : (c.vip || c.boss || c.diamond) ? "vip" : false);
      if (c.vip || c.boss || c.diamond) for (let k = 0; k < 3; k++) {          // a little sparkle around the big spenders
        const ph = (t * 0.7 + k / 3) % 1, a = k * 2.1 + t * 0.6;
        ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.fillStyle = "#000"; ctx.font = `${20 * view.s}px sans-serif`; ctx.textAlign = "center";
        ctx.fillText(c.diamond ? "💎" : "✨", view.ox + (c.x + Math.cos(a) * 60) * view.s, view.oy + (top + 70 + Math.sin(a) * 50 - ph * 20) * view.s);
        ctx.globalAlpha = 1;
      }
    } });
    Agency.drawManager(list, t);
    const CM = G.world.coffeeMachine;
    list.push({ y: CM.y + 54, draw: () => ctx.drawImage(G.img.coffee, ox + CM.x * s, oy + CM.y * s, G.img.coffee.width * s, G.img.coffee.height * s),
      over: () => { if (onPhone() && !(G.tourMarks && G.tourMarks.length)) signTag(CM.x + G.img.coffee.width / 2, CM.y + G.img.coffee.height + 19, "COFFEE"); } });      // small on a phone: a sign under it
    const p = G.player, WB = G.world.whiteboard;
    list.push({ y: WB.base, draw: () => ctx.drawImage(G.img.whiteboard, ox + WB.x * s, oy + WB.y * s, G.img.whiteboard.width * s, G.img.whiteboard.height * s) });
    if (Agency.has("midbag") && G.img.midbag) { const b = BAGS.midbag; list.push({ y: b.box[3], draw: () => {
      const im = G.img.midbag; ctx.fillStyle = "rgba(0,0,0,.16)"; ctx.beginPath(); ctx.ellipse(ox + b.x * s, oy + (b.box[3] - 6) * s, 54 * s, 12 * s, 0, 0, 7); ctx.fill();
      ctx.drawImage(im, ox + b.img[0] * s, oy + b.img[1] * s, im.width * s, im.height * s); } }); }
    if (G.sitting && G.sitting.where === "bag") { const id = G.sitting.bag; list.push({ y: BAGS[id].box[3] + 1, draw: () => Bags.drawSitter(id, t) }); }
    const pw = G.world.npcs[me];
    if (!(G.sitting && G.sitting.where === "bag") && !Shop.playerDraw(list, t)) list.push({ y: G.sitting && G.sitting.where === "desk" ? (pw.chair ? pw.chair.y + 55 : pw.sitY + 46 * S + 10) : G.sitting ? COUCH_SEAT.y : p.y, draw: () => {
      if (G.sitting && G.sitting.where === "couch") {
        const ci = G.img[me + "_couch"];
        ctx.drawImage(ci, ox + (COUCH_SEAT.x - 23 * S) * s, oy + (COUCH_SEAT.y - 46 * S) * s, FW * S * s, FH * S * s);
        return;
      }
      if (G.sitting && G.sitting.where === "desk") {
        const w = G.world.npcs[me], f = Math.floor(t * 3) % 2;
        ctx.drawImage(G.img[me + "_sit"], f * FW, 0, FW, FH, ox + w.sitX * s, oy + w.sitY * s, FW * S * s, FH * S * s);
        if (w.chair) { const ci = Luxe.chairImg(me); ctx.drawImage(ci, ox + w.chair.x * s, oy + w.chair.y * s, ci.width * s, ci.height * s); }
        return;
      }
      if (G.busy && G.busy.kind === "wc") return;          // inside the bathroom (drawn behind the frosted glass)
      const beat = G.energy <= ENERGY_EMPTY, droop = beat ? 4 + Math.sin(t * 1.6) * 2 : 0;
      drawShadow(p.x, p.y);
      drawSprite(G.img[me], p.moving ? [1, 0, 2, 0][Math.floor((p.step || p.dist) / (beat ? 44 : 30)) % 4] : 0, p.dir, p.x, p.y + droop);
    }, over: () => {
      if (tasks.some((x) => x.t.who === me)) {
        const w = G.world.npcs[me];
        if (!(G.sitting && G.sitting.where === "desk")) outlineChair(me, w, t);
        const ap = Agency.autoProgress(me);
        if (ap != null) busyBar(w.sitX + 54, w.sitY - 64, ap, "⚙️"); else marker(w.sitX + 72, w.sitY - 24, "task", t, false, G.save.char);
        nameTag(w.sitX + 72, w.sitY + 200, "Your desk", true);
      }
      if (G.busy) drawBusy(t);
      if (Shop.smoking(me)) { if (G.sitting && G.sitting.where === "desk") Shop.drawDeskSmoke(pw, t, 3); else if (!G.sitting && !G.busy && !G.eating) Shop.drawCig(p.x, p.y, p.dir, t, 3); }
      if (!G.sitting && !G.busy && !G.eating && G.energy < 25) {          // tired: a sweat drop, then zzz when you're empty
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        if (G.energy <= ENERGY_EMPTY) {
          for (let i = 0; i < 3; i++) {
            const ph = (t * 0.6 + i / 3) % 1;
            ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.font = `700 ${(18 + ph * 14) * s}px 'Pixelify Sans', sans-serif`;
            ctx.lineWidth = 5 * s; ctx.strokeStyle = "#2b2230"; ctx.fillStyle = "#cfe3ff";
            const zx = ox + (p.x + 22 + ph * 34) * s, zy = oy + (p.y - 170 - ph * 60) * s;
            ctx.strokeText("z", zx, zy); ctx.fillText("z", zx, zy);
          }
          ctx.globalAlpha = 1;
        } else {
          const ph = (t * 0.8) % 1;
          ctx.globalAlpha = ph < 0.8 ? 1 : (1 - ph) * 5; ctx.font = `${22 * s}px sans-serif`; ctx.fillStyle = "#000";
          ctx.fillText("💦", ox + (p.x + 30) * s, oy + (p.y - 165 + ph * 18) * s); ctx.globalAlpha = 1;
        }
      }
    } });
  }
  if (G.state === "play" && G.energy < 25 && !G.sitting) list.push({ y: COUCH_BOX[3], draw: () => {}, over: () => {   // "rest here" glow on the couch
    glowBox(...COUCH_BOX, t);
    for (const id of Bags.owned()) glowBox(...BAGS[id].box, t);
  } });
  if (G.state === "play") WATER.forEach((w, i) => {          // jug gauge when you're close (or it's empty)
    const cups = G.today.cups ? G.today.cups[i] : CUPS_MAX, near = Math.hypot(G.player.x - w.x, G.player.y - w.y) < 260;
    if (!near && cups > 0) return;
    list.push({ y: 1e6, draw: () => {}, over: () => {
      const X = w.gx, Y = w.gy - 34, seg = 12, gap = 3, W = CUPS_MAX * (seg + gap) - gap;
      ctx.fillStyle = "#2b2230"; ctx.beginPath(); ctx.roundRect(ox + (X - W / 2 - 6) * s, oy + (Y - 6) * s, (W + 12) * s, 26 * s, 8 * s); ctx.fill();
      for (let k = 0; k < CUPS_MAX; k++) { ctx.fillStyle = k < cups ? "#5fb4f0" : "#4a4152"; ctx.fillRect(ox + (X - W / 2 + k * (seg + gap)) * s, oy + Y * s, seg * s, 14 * s); }
      if (!cups) { ctx.fillStyle = "#000"; ctx.font = `${24 * s}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("🫙", ox + (X + W / 2 + 26) * s, oy + (Y + 7 + Math.sin(t * 5) * 3) * s); }
    } });
  });
  list.sort((a, b) => a.y - b.y);
  list.forEach((e) => e.draw());
  list.forEach((e) => e.over && e.over());
  if (G.state === "play" && G.guide) marker(G.guide.ax ?? G.guide.x, G.guide.ay ?? G.guide.y - 150, "arrow", t);
  const rdt = Math.min(0.05, t - (G.lastT || t)); G.lastT = t;
  if (G.state === "play") { drawThirst(t); drawFloats(rdt); drawBubble(rdt); }
  if (G.state === "play") {                       // someone's using a toilet: dim the room
    const users = Object.values(G.npc).filter((n) => n.state !== "sit");
    WC.forEach((r, i) => {
      if (!users.some((u) => inWC(u.x, u.y) === i)) return;
      ctx.fillStyle = "rgba(20,14,30,.62)"; ctx.fillRect(ox + r.x0 * s, oy + (r.y0 - 4) * s, (r.x1 - r.x0) * s, (r.y1 - r.y0 + 6) * s);
      ctx.font = `${30 * s}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("🚽", ox + ((r.x0 + r.x1) / 2) * s, oy + ((r.y0 + r.y1) / 2) * s);
    });
  }

  if (G.state === "play" && Prog.golden()) {
    const a = 0.28 + 0.12 * Math.sin(t * 3), g = ctx.createRadialGradient(cv.width / 2, cv.height / 2, Math.min(cv.width, cv.height) * 0.35, cv.width / 2, cv.height / 2, Math.max(cv.width, cv.height) * 0.75);
    g.addColorStop(0, "rgba(255,200,60,0)"); g.addColorStop(1, `rgba(255,190,40,${a})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height);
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
// ---- glowing outline that hugs a character's silhouette (built once per sprite frame, then cached)
// parts: what to outline; cuts: things drawn in front of them (chair, table) — the ring stays open there
const RING_PAD = 10, RING_R = 6, ringCache = new Map();
function ringFor(key, x0, y0, w, h, parts, cuts = []) {
  const at = (cvs) => ({ cv: cvs, x: x0 - RING_PAD, y: y0 - RING_PAD });
  if (ringCache.has(key)) return at(ringCache.get(key));
  const W = Math.ceil(w + 2 * RING_PAD), H = Math.ceil(h + 2 * RING_PAD);
  const put = (g, L) => g.drawImage(L.img, L.sx, L.sy, L.sw, L.sh, L.x - x0 + RING_PAD, L.y - y0 + RING_PAD, L.w, L.h);
  const sil = document.createElement("canvas"); sil.width = W; sil.height = H;
  const sg = sil.getContext("2d"); sg.imageSmoothingEnabled = false;
  parts.forEach((L) => put(sg, L));
  sg.globalCompositeOperation = "source-in"; sg.fillStyle = "#ffcf4a"; sg.fillRect(0, 0, W, H);
  const ring = document.createElement("canvas"); ring.width = W; ring.height = H;
  const g = ring.getContext("2d"); g.imageSmoothingEnabled = false;
  for (let k = 0; k < 16; k++) {                    // grow the silhouette outward…
    const a = k / 16 * Math.PI * 2;
    for (const r of [RING_R, RING_R - 3]) g.drawImage(sil, Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r));
  }
  g.globalCompositeOperation = "destination-out";   // …then cut the character (and whatever stands in front) back out
  [...parts, ...cuts].forEach((L) => put(g, L));
  if (ringCache.size > 200) ringCache.clear();
  ringCache.set(key, ring);
  return at(ring);
}
function drawRing(r, t) {
  const { s, ox, oy } = view, pulse = 0.5 + 0.5 * Math.sin(t * 4);
  ctx.save(); ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = 0.7 + 0.3 * pulse; ctx.shadowColor = "#ffcf4a"; ctx.shadowBlur = (8 + 10 * pulse) * s;
  ctx.drawImage(r.cv, ox + r.x * s, oy + r.y * s, r.cv.width * s, r.cv.height * s);
  ctx.restore();
}
const frameAt = (img, col, row, x, y) => ({ img, sx: col * FW, sy: row * FH, sw: FW, sh: FH, x, y, w: FW * S, h: FH * S });
function outlineWalker(img, col, row, fx, fy, t) {          // someone standing / walking (feet at fx, fy)
  const x = fx - 24 * S, y = fy - 61 * S;
  drawRing(ringFor(`w|${img.src || img.id}|${col}|${row}`, x, y, FW * S, FH * S, [frameAt(img, col, row, 0, 0)].map((L) => ({ ...L, x, y }))), t);
}
function outlineAtDesk(name, w, f, t) {                       // a teammate in their desk chair (the chair stays in front)
  const img = G.img[name + "_sit"], parts = [frameAt(img, f, 0, w.sitX, w.sitY)], cuts = [];
  if (w.chair) { const ci = G.img[name + "_chair"]; cuts.push({ img: ci, sx: 0, sy: 0, sw: ci.width, sh: ci.height, x: w.chair.x, y: w.chair.y, w: ci.width, h: ci.height }); }
  const x0 = Math.min(w.sitX, w.chair ? w.chair.x : w.sitX), y0 = w.sitY;
  const x1 = Math.max(w.sitX + FW * S, w.chair ? w.chair.x + cuts[0].w : 0), y1 = Math.max(w.sitY + FH * S, w.chair ? w.chair.y + cuts[0].h : 0);
  drawRing(ringFor(`d|${name}|${img.src}|${f}`, x0, y0, x1 - x0, y1 - y0, parts, cuts), t);
}
function outlineChair(name, w, t) {                           // your own empty desk chair, when it's your turn to work
  if (!w.chair) return;
  const ci = G.img[name + "_chair"];
  drawRing(ringFor(`c|${name}`, w.chair.x, w.chair.y, ci.width, ci.height, [{ img: ci, sx: 0, sy: 0, sw: ci.width, sh: ci.height, x: w.chair.x, y: w.chair.y, w: ci.width, h: ci.height }]), t);
}
function glowBox(x0, y0, x1, y1, t) {          // the pulsing yellow "this one" outline (couch, tasks, clients)
  const { s, ox, oy } = view, pulse = 0.5 + 0.5 * Math.sin(t * 4);
  ctx.save(); ctx.lineWidth = (5 + pulse * 4) * s; ctx.strokeStyle = `rgba(255,207,74,${0.55 + 0.45 * pulse})`; ctx.shadowColor = "#ffcf4a"; ctx.shadowBlur = 18 * s;
  ctx.beginPath(); ctx.roundRect(ox + (x0 - 8) * s, oy + (y0 - 8) * s, (x1 - x0 + 16) * s, (y1 - y0 + 16) * s, 14 * s); ctx.stroke(); ctx.restore();
}
function drawCurseArrow(t) {          // a faint, flickering, dripping arrow pointing down into Nona's Curse
  const { s, ox, oy } = view, k = curseNear();
  const a = 0.13 + 0.04 * Math.sin(t * 1.6) + 0.34 * k;                       // barely there from far away, clearer as you walk up
  const X = ox + CURSE.cx * s, Y = oy + (1360 + Math.sin(t * 1.3) * 5) * s, Z = 0.62;
  const P = (x, y) => [X + x * Z * s, Y + y * Z * s];
  const shape = [[-16, -70], [-6, -62], [0, -76], [6, -62], [16, -70], [16, -52], [26, -47], [16, -40], [16, -28], [26, -23], [16, -16], [17, -8], [46, -14],
    [0, 48], [-46, -14], [-17, -8], [-16, -16], [-26, -23], [-16, -28], [-16, -40], [-26, -47], [-16, -52]];   // crown of spikes, thorns on the shaft, sharp head
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(0.85, a));
  ctx.shadowColor = "rgba(255,30,20,.8)"; ctx.shadowBlur = (6 + 14 * k) * s;
  ctx.beginPath(); shape.forEach(([x, y], i) => i ? ctx.lineTo(...P(x, y)) : ctx.moveTo(...P(x, y))); ctx.closePath();
  const g = ctx.createLinearGradient(0, Y - 74 * s, 0, Y + 46 * s); g.addColorStop(0, "#1e0103"); g.addColorStop(1, "#8a0a0a");
  ctx.fillStyle = g; ctx.fill();
  ctx.shadowBlur = 0; ctx.lineWidth = 3 * s; ctx.strokeStyle = "#ff2a1e"; ctx.stroke();
  ctx.lineWidth = 2 * s; ctx.strokeStyle = "rgba(255,70,50,.7)"; ctx.beginPath();           // cracks of light inside
  ctx.moveTo(...P(0, -60)); ctx.lineTo(...P(-5, -36)); ctx.lineTo(...P(4, -20)); ctx.lineTo(...P(-3, 0)); ctx.lineTo(...P(2, 24)); ctx.stroke();
  if (k > 0.25) for (const [dx, sp] of [[-30, 0.9], [8, 1.3], [33, 0.7]]) {        // blood drips, only when you're close
    const ph = (t * sp * 0.5 + dx * 0.01) % 1, dy = -6 + ph * 70;
    ctx.globalAlpha = Math.max(0, Math.min(0.85, a)) * (1 - ph);
    ctx.fillStyle = "#c4120f"; ctx.beginPath(); ctx.ellipse(...P(dx, dy), 3 * s, (4 + ph * 3) * s, 0, 0, 7); ctx.fill();
  }
  ctx.restore();
}
let tourBuf = null;
// Can this browser blur a canvas? Safari can't: there the office is drawn tiny and stretched back (that blurs it too), then darkened.
let tourBlurOK = null, tourTiny = null;
function canBlur() {
  if (tourBlurOK === null) {
    try {
      const c = document.createElement("canvas"); c.width = c.height = 9;
      const x = c.getContext("2d"); x.filter = "blur(2px)"; x.fillStyle = "#fff"; x.fillRect(4, 4, 1, 1);
      tourBlurOK = x.getImageData(2, 4, 1, 1).data[3] > 0;          // a real blur spreads the dot to its neighbours
    } catch (e) { tourBlurOK = false; }
  }
  return tourBlurOK;
}
function drawSpotlight(t) {
  const { s, ox, oy } = view, pad = 6 * s;
  tourBuf = tourBuf || document.createElement("canvas");
  if (tourBuf.width !== cv.width || tourBuf.height !== cv.height) { tourBuf.width = cv.width; tourBuf.height = cv.height; }
  const tx = tourBuf.getContext("2d");
  tx.filter = "none"; tx.clearRect(0, 0, cv.width, cv.height);
  if (canBlur()) { tx.filter = "blur(5px) brightness(0.3)"; tx.drawImage(cv, 0, 0); tx.filter = "none"; }
  else {
    tourTiny = tourTiny || document.createElement("canvas");
    const k = 6, w = Math.max(1, Math.ceil(cv.width / k)), h = Math.max(1, Math.ceil(cv.height / k));
    if (tourTiny.width !== w || tourTiny.height !== h) { tourTiny.width = w; tourTiny.height = h; }
    const sx = tourTiny.getContext("2d"); sx.imageSmoothingEnabled = true; sx.imageSmoothingQuality = "high"; sx.drawImage(cv, 0, 0, w, h);
    tx.imageSmoothingEnabled = true; tx.imageSmoothingQuality = "high"; tx.drawImage(tourTiny, 0, 0, w, h, 0, 0, cv.width, cv.height);
    tx.fillStyle = "rgba(0,0,0,.7)"; tx.fillRect(0, 0, cv.width, cv.height);
  }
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
    const lw = Math.max(3, 4 * s) * pulse;
    ctx.save(); ctx.shadowColor = "rgba(255,207,74,.9)"; ctx.shadowBlur = 18 * s * pulse;
    ctx.lineWidth = lw + 4; ctx.strokeStyle = "#2b2230"; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10 * s); ctx.stroke(); ctx.restore();
    ctx.lineWidth = lw; ctx.strokeStyle = "#ffcf4a"; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10 * s); ctx.stroke();
  });
}

// ================================================================== loop + input
let last = performance.now();
function frame(now) {
  let dt = Math.min(1, (now - last) / 1000); last = now;
  camStep(Math.min(0.1, dt));
  while (dt > 0) { const step = Math.min(0.03, dt); update(step); dt -= step; }   // real-time, tunnel-free
  render(now / 1000);
  requestAnimationFrame(frame);
}
addEventListener("wheel", () => { G.lastInput = performance.now(); }, { passive: true });
addEventListener("mousedown", (e) => {
  G.lastInput = performance.now();
  const q = $("#quests");
  if (q && q.classList.contains("open") && !e.target.closest("#quests, #btn-quests")) q.classList.remove("open");
});
addEventListener("keydown", (e) => {
  G.lastInput = performance.now();
  if (G.modal) { if (e.key === "Escape" && UI.onEsc) { e.preventDefault(); sfx("pop"); UI.onEsc(); } return; }
  if (e.key === "Escape" && G.state !== "play") { const bk = document.querySelector("#screen:not([hidden]) .mback"); if (bk) { e.preventDefault(); bk.click(); return; } }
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
  $("#hud-next").onclick = () => $("#hud-me").onclick();
  $("#hud-me").onclick = (e) => { if (G.state === "play" && !G.modal && !G.placing && !G.eating) { sfx("pop"); if (onPhone()) (e && e.target && e.target.closest && e.target.closest(".me-store") ? Phone.store() : Phone.stats()); else Prog.openRoad(); } };
  titleScreen();
  window.__G = G;   // handy for debugging in the browser console
})();
