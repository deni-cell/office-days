// Office Days — the role mini-games. Each game has a few variants (new ones unlock on later days), and every one of them
// gets tougher as the days go by (see mgHard). Each resolves with a score from 0 to 1.
"use strict";

const MG = {};
// how hard today is: 0 (days 1-4, as easy as ever), 1 (5-9), 2 (10-15), 3 (16+)
function mgHard() { const d = G.save ? curDay() : 1; return d >= 16 ? 3 : d >= 10 ? 2 : d >= 5 ? 1 : 0; }

// ------------------------------------------------------------------ shared frame (header, timer, hint)
function mgFrame(game, ctx, { ins, seconds }) {
  const card = showModal(`<div class="mg-head"><div class="pp"></div><div><h3>${titleOf(game, ctx)}</h3>
      <div class="ins">${ins}</div></div><button class="hint-btn" title="Show a hint">💡 Hint</button></div>
    ${seconds ? `<div class="timer"><i></i></div>` : ""}<div class="hint-box" hidden></div><div class="mg-body"></div>${onPhone() ? `<div class="mg-foot"><button class="mg-back">${Shop.icon("back")}<span>Back</span></button><button class="mg-skip">${Shop.icon("play")}<span>Watch ad to skip</span></button><p class="mg-soon" hidden>Coming soon with the App Store version</p></div>` : ""}`);
  card.querySelector(".pp").appendChild(portraitCanvas(G.img[ctx.who], 56));
  const body = card.querySelector(".mg-body"), hintBox = card.querySelector(".hint-box");
  let raf = 0, stopped = false, onHint = null;
  const back = card.querySelector(".mg-back");
  if (back) {                                 // a phone: leave the game (the step stays to do, like "Later"), or skip it with an ad
    back.onclick = () => { stopped = true; cancelAnimationFrame(raf); sfx("pop"); closeModal(); if (ctx.quit) ctx.quit(); };
    card.querySelector(".mg-skip").onclick = () => { sfx("pop"); card.querySelector(".mg-soon").hidden = false; };
  }
  card.querySelector(".hint-btn").onclick = () => {
    sfx("pop");
    const msg = onHint ? onHint() : null;
    if (msg) { hintBox.hidden = false; hintBox.innerHTML = "💡 " + msg; }
  };
  return {
    card, body,
    hint(fn) { onHint = fn; },
    start(onTimeout) {
      if (!seconds) return;
      const total = seconds * ctx.timeMult * (onPhone() ? 1.3 : 1) * 1000, t0 = performance.now(), bar = card.querySelector(".timer i");
      const tick = (now) => {
        if (stopped) return;
        const left = Math.max(0, 1 - (now - t0) / total);
        bar.style.width = left * 100 + "%";
        if (left <= 0) { stopped = true; onTimeout(); return; }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    },
    stop() { stopped = true; cancelAnimationFrame(raf); },
  };
}
const VARIANT_TITLE = {
  "chat:replies": "💬 Quick Replies", "chat:words": "🔎 Word Catcher", "brand:paint": "🎨 Paint the Logo",
  "video:steady": "🎬 Beat Cut", "video:tricky": "🎬 Beat Cut", "plan:normal": "🗂️ Icon Match", "spot:normal": "🔍 Spot the Difference",
  "code:builder": "🧱 Block Stack", "code:squash": "🐛 Bug Squash", "post:normal": "📱 Photo Pick",
  "chat:memory": "🧠 Remember the Brief", "brand:puzzle": "🧩 Logo Puzzle", "video:order": "🎞️ Scene Order", "plan:fit": "📅 Sprint Fit",
  "spot:pixel": "🔬 Pixel Check", "code:pairs": "🃏 Match the Pairs", "post:hashtags": "🫧 Hashtag Pop",
};
const titleOf = (game, ctx) => { const t = VARIANT_TITLE[`${game}:${ctx.variant}`] || `${GAMES[game].icon} ${GAMES[game].title}`; return onPhone() ? t.replace(/^\S+\s/, "") : t; };
const glow = (el) => { if (!el) return; el.classList.remove("glow"); void el.offsetWidth; el.classList.add("glow"); };

function mgResult(score, ctx) {
  return new Promise((resolve) => {
    const st = stars(score);
    const title = st === 3 ? "Amazing work!" : st === 2 ? "Nice job!" : "Done — it'll do!";
    const card = showModal(`<div class="result"><div class="stars">${starStr(st)}</div><h3>${title}</h3>
      <p style="color:var(--muted)">${ctx.who === G.save.char ? "Solid work." : `${ctx.who} gives you a thumbs up.`}</p>
      <div class="actions" style="justify-content:center"><button class="btn green">Continue</button></div></div>`);
    sfx(st === 3 ? "done" : "ok");
    let active = true;
    const go = () => { if (!active) return; active = false; removeEventListener("keydown", onKey); closeModal(); resolve(); };
    const onKey = (e) => { if (e.key === "Enter" || e.key === "e" || e.key === "E") { e.preventDefault(); e.stopImmediatePropagation(); go(); } };
    card.querySelector("button").onclick = go;
    setTimeout(() => { if (active) addEventListener("keydown", onKey); }, 250);
  });
}

// ------------------------------------------------------------------ variants, tutorials, previews
// [variant, first day it can show up, how often it comes up]
const VARIANTS = {
  chat:  [["replies", 1, 0.65], ["words", 1, 0.35], ["memory", 4, 0.8]],
  brand: [["paint", 1, 1], ["puzzle", 3, 1]],
  video: [["steady", 1, 0.75], ["tricky", 1, 0.25], ["order", 4, 0.8]],
  plan:  [["normal", 1, 1], ["fit", 5, 1]],
  spot:  [["normal", 1, 1], ["pixel", 3, 1]],
  code:  [["builder", 1, 0.55], ["squash", 1, 0.45], ["pairs", 4, 0.8]],
  post:  [["normal", 1, 1], ["hashtags", 3, 1]],
};
const LAST_VARIANT = {};                 // never the same variant twice in a row
const HOWTO = {
  chat: {
    replies: ["The client asks a few simple questions.", "Pick the <b>friendliest</b> answer each time."],
    memory: ["The client's wishes flash for a few seconds.", "Then <b>pick them</b> from the list."],
    words: ["Read what the client says.", "Tap the 3 important words: the <b>style</b>, <b>who it's for</b> and <b>what they need</b>."],
  },
  brand: {
    paint: ["Copy the logo on the left.", "Click a <b>colour</b>, then click a part of your logo to paint it."],
    puzzle: ["The logo got scrambled.", "<b>Click a tile</b> to turn it. Make the whole logo upright."],
  },
  video: {
    steady: ["White markers slide toward the <b>yellow line</b>.", "Press <b>SPACE</b> when one touches it."],
    tricky: ["White markers slide toward the <b>yellow line</b> — some come late.", "Press <b>SPACE</b> when one touches it."],
    order: ["The film frames are mixed up.", "Click them <b>in story order</b>, first to last."],
  },
  plan: { normal: ["Click a task, then click the person with the <b>same icon</b>."], fit: ["Every developer has a day to fill.", "Click a task, then a row. Fill <b>every row exactly</b>."] },
  spot: { normal: ["Click <b>everything</b> that looks different on the right website."], pixel: ["Compare the two pixel icons.", "Click the <b>wrong pixels</b> on the right."] },
  code: {
    builder: ["Click the blocks from top to bottom: <b>menu</b>, <b>big title</b>, <b>pictures</b>, <b>footer</b>."],
    squash: ["Bugs 🐛 pop up in the windows.", "<b>Click them</b> before they hide!"],
    pairs: ["Flip two cards at a time.", "Find all the <b>matching pairs</b>."],
  },
  post: { normal: ["Pick the photo that fits the business.", "3 photos, one at a time."], hashtags: ["Hashtag bubbles float up.", "Pop only the ones that fit the <b>vibe</b>."] },
};
// what the teammate says when you sit down with them (this is where you learn what the client wants)
const BRIEF = {
  chat: { replies: "{biz} is on the phone. Help me answer them nicely!", words: "{biz} is telling us what they need. Catch the important words!", memory: "{biz} is listing what they want. Remember it all!" },
  brand: { mood: "{biz} wants a <b>{mood}</b> logo — it's for <b>{aud}</b>. Let's make it!", memory: "I made a logo for {biz}. Remember it and build it again!", puzzle: "The {biz} logo file got scrambled. Help me fix it!" },
  video: { steady: "Let's cut the {biz} video to the beat!", tricky: "Let's cut the {biz} video — the music is a bit tricky!", order: "The {biz} clips are all mixed up. Let's put the story in order!" },
  plan: { normal: "{biz} needs some dev work. Let's give each task to the right person.", fit: "{biz} wants it all this sprint. Let's fit every task in!" },
  spot: { normal: "I built the {biz} website. Help me find what's different from Deni's design.", pixel: "The {biz} icon looks a bit off. Find the wrong pixels!" },
  code: { builder: "Let's put the {biz} website together!", squash: "There are bugs in the {biz} code — squash them!", pairs: "Let's sort the {biz} code into pairs!" },
  post: { normal: "Time to post for {biz}! Their vibe is <b>{mood}</b> and their followers are <b>{aud}</b>.", hashtags: "Let's pick the right hashtags for {biz}!" },
};
function pickVariant(game) {
  const day = G.save ? curDay() : 1;
  let pool = VARIANTS[game].filter(([, d]) => day >= d);
  if (pool.some(([, d]) => d > 1)) pool = pool.filter(([v]) => v !== LAST_VARIANT[game]);   // once a newer one is open, mix it up
  let r = Math.random() * pool.reduce((t, [, , w]) => t + w, 0), v = pool[pool.length - 1][0];
  for (const [id, , w] of pool) if ((r -= w) < 0) { v = id; break; }
  return (LAST_VARIANT[game] = v);
}

function mgIntro(game, ctx) {
  return new Promise((resolve) => {
    const solo = ctx.who === G.save.char;
    const card = showModal(`<div class="intro"><div class="intro-who"><div class="pic"></div><b>${solo ? "Your desk" : ctx.who}</b></div>
      <div class="intro-txt"><h3>${titleOf(game, ctx)}</h3>
        <ol class="steps">${HOWTO[game][ctx.variant].map((l) => `<li><span>${l}</span></li>`).join("")}</ol></div></div>
      <div class="actions"><button class="btn secondary" data-v="0">Later</button><button class="btn green" data-v="1">Start ▶︎</button></div>`);
    card.querySelector(".pic").appendChild(portraitCanvas(G.img[ctx.who], 96));
    let active = true;
    const go = (v) => { if (!active) return; active = false; removeEventListener("keydown", onKey); sfx(v ? "ok" : "pop"); if (!v) closeModal(); resolve(v); };
    const onKey = (e) => { if (e.key === "Enter" || e.key === "e" || e.key === "E") { e.preventDefault(); e.stopImmediatePropagation(); go(true); } };
    card.querySelectorAll("[data-v]").forEach((bt) => bt.onclick = () => go(bt.dataset.v === "1"));
    setTimeout(() => { if (active) addEventListener("keydown", onKey); }, 250);
  });
}

MG.play = async function (game, ctx) {
  ctx.variant = pickVariant(game);
  if (!(await mgIntro(game, ctx))) return null;
  const left = new Promise((r) => { ctx.quit = () => r(null); });       // the Back button of a game (phone) ends it like "Later"
  const sc = await Promise.race([MG[game](ctx), left]);
  return sc === null ? null : clamp(sc, 0, 1);          // the result screen (with what you earned) comes from main.js
};

// ================================================================== 1. Client Chat (Lav, Gimi, Edin)
const REPLIES = [
  { q: "Hi! Can it be ready by Friday?", good: "Let me check with the team — we'll do our best! 👍", bad: ["Friday? Haha, no.", "Whatever, sure."] },
  { q: "Our budget is a bit small this month...", good: "No problem, let's find a plan that fits you.", bad: ["Then come back next year.", "Money first, talk later."] },
  { q: "I'm not sure what I want yet.", good: "That's okay! Tell me what you love about your business.", bad: ["Then why are you here?", "Just pick anything."] },
  { q: "Can you make it a bit bigger?", good: "Sure! I'll make a bigger version so you can compare.", bad: ["No, it's perfect.", "Bigger is ugly."] },
  { q: "We want it to feel {mood}.", good: "Love that — we'll keep everything {mood}! ✨", bad: ["We'll just do something random.", "We don't do {mood}."] },
  { q: "Can I send feedback later?", good: "Of course — whenever it suits you.", bad: ["No feedback allowed.", "Now or never."] },
  { q: "Our customers are mostly {aud}.", good: "Perfect, we'll design it with {aud} in mind.", bad: ["Doesn't matter who they are.", "We'll ignore that."] },
  { q: "Thanks for meeting us today!", good: "Thanks for coming in — happy to help! 😊", bad: ["Yeah, yeah.", "Make it quick."] },
];
const RAMBLES = [
  "Hi! We're {biz} and we want our new {ITEM} to feel really {MOOD}. Most of our customers are {AUD}. Thanks so much!",
  "Hello! {biz} needs a {ITEM}. Something {MOOD} please — our customers are mostly {AUD}.",
  "Hey! Quick one: a {MOOD} {ITEM} for {biz}. It's mainly for {AUD}. You guys are the best!",
];
MG.chat = function (ctx) {
  const b = ctx.brief, moodW = MOODS[b.mood].words[0], audW = AUDIENCES[b.audience].word;
  if (ctx.variant === "words") {
    return new Promise((resolve) => {
      const ui = mgFrame("chat", ctx, { ins: "Tap the 3 words that matter.", seconds: 45 });
      const text = pick(RAMBLES).replace("{biz}", b.business);
      const keys = { "{ITEM}": b.item, "{MOOD}": moodW, "{AUD}": audW };
      ui.body.innerHTML = `<div class="ramble">${text.split(" ").map((w) => {
        const k = Object.keys(keys).find((kk) => w.includes(kk));
        return k ? `<span class="w" data-k="1">${w.replace(k, keys[k])}</span>` : `<span class="w">${w}</span>`;
      }).join(" ")}</div><p style="color:var(--muted);margin-top:10px">Found: <b class="found">0</b>/3 · the vibe, who it's for, what they need</p>`;
      let found = 0, miss = 0, over = false;
      const finish = () => { if (over) return; over = true; ui.stop(); setTimeout(() => resolve(found / 3 - miss * 0.05), 400); };
      ui.body.querySelectorAll(".w").forEach((w) => w.onclick = () => {
        if (over || w.classList.contains("hit")) return;
        if (w.dataset.k) { w.classList.add("hit"); found++; sfx("ok"); ui.body.querySelector(".found").textContent = found; if (found === 3) finish(); }
        else { w.classList.remove("miss"); void w.offsetWidth; w.classList.add("miss"); miss++; sfx("bad"); }
      });
      ui.hint(() => { glow(ui.body.querySelector(".w[data-k]:not(.hit)")); return "Look for words that describe the style, the customers, or the thing they want made."; });
      ui.start(finish);
    });
  }
  return new Promise((resolve) => {
    const ui = mgFrame("chat", ctx, { ins: "Pick the friendliest answer.", seconds: 45 });
    const Q = mgHard() >= 2 ? 4 : 3, rounds = shuffle(REPLIES).slice(0, Q), sub = (s) => s.replace(/\{mood\}/g, moodW).replace(/\{aud\}/g, audW);
    let i = 0, right = 0, over = false;
    const finish = () => { if (over) return; over = true; ui.stop(); resolve(right / Q); };
    const show = () => {
      if (i >= Q) return finish();
      const r = rounds[i], opts = shuffle([r.good, ...r.bad]);
      ui.body.innerHTML = `<div class="quote">“${sub(r.q)}”</div><div class="choices">${opts.map((o) => `<button>${sub(o)}</button>`).join("")}</div>
        <p style="color:var(--muted)">Question ${i + 1} of ${Q}</p>`;
      const btns = [...ui.body.querySelectorAll(".choices button")];
      btns.forEach((btn, k) => btn.onclick = () => {
        if (over) return;
        const ok = opts[k] === r.good; if (ok) right++;
        btn.classList.add(ok ? "good" : "bad"); sfx(ok ? "ok" : "bad");
        if (!ok) btns[opts.indexOf(r.good)].classList.add("good");
        btns.forEach((x) => x.disabled = true);
        setTimeout(() => { i++; show(); }, 750);
      });
      ui.hint(() => {
        const wrong = btns.filter((bt, k) => opts[k] !== r.good && !bt.disabled && bt.style.visibility !== "hidden");
        if (wrong.length) wrong[0].style.visibility = "hidden";
        return "Be kind and helpful — like you'd talk to a client you really like.";
      });
    };
    show(); ui.start(finish);
  });
};

// ================================================================== 2. Logo Maker (Deni, Gimi)
function shapeSVG(shape, fillC, stroke, size = 54) {
  const p = {
    blob: `<path d="M27 4c10 0 21 6 22 18s-6 26-20 26S4 42 5 28 17 4 27 4z"/>`,
    diamond: `<polygon points="27,3 51,27 27,51 3,27"/>`,
    square: `<rect x="6" y="6" width="42" height="42" rx="3"/>`,
    circle: `<circle cx="27" cy="27" r="23"/>`,
    hexagon: `<polygon points="27,3 48,15 48,39 27,51 6,39 6,15"/>`,
    leaf: `<path d="M8 46C8 22 22 6 48 6c0 26-16 40-40 40z"/><path d="M10 44L40 14" fill="none"/>`,
  }[shape];
  return `<svg width="${size}" height="${size}" viewBox="0 0 54 54" fill="${fillC}" stroke="${stroke}" stroke-width="3">${p}</svg>`;
}
const MOOD_HELP = {
  playful: "bright pink/yellow, the round bubbly font, the blob", elegant: "black & gold, the fancy serif font, the diamond",
  bold: "red & black, the tall heavy font, the square", calm: "soft green & sky blue, the light rounded font, the circle",
  techy: "dark blue & cyan, the typewriter font, the hexagon", natural: "green & brown, the handwritten font, the leaf",
};
MG.brand = function (ctx) {
  return new Promise((resolve) => {
    const moods = Object.keys(MOODS), m = pick(moods), pal = MOODS[m].palette;
    const target = { bg: pal[2], icon: pal[1], text: pal[0] };
    const extra = shuffle(moods.filter((x) => x !== m)).slice(0, 2).map((x) => MOODS[x].palette[1]);
    const swatches = shuffle([...new Set([pal[0], pal[1], pal[2], ...extra])]);
    const mine = { bg: null, icon: null, text: null };
    let brush = null, over = false;
    const ui = mgFrame("brand", ctx, { ins: "Make yours look the same.", seconds: 50 });
    const logo = (cols, clickable) => `<svg viewBox="0 0 200 150" class="paint-logo ${clickable ? "click" : ""}">
      <rect data-part="bg" x="4" y="4" width="192" height="142" rx="14" fill="${cols.bg || "#e9e2d6"}" stroke="#3a2e3f" stroke-width="4"/>
      <g data-part="icon" transform="translate(73 18)" fill="${cols.icon || "#cfc6bb"}" stroke="#3a2e3f" stroke-width="3">${shapeSVG(MOODS[m].shape, "", "", 54).replace(/<\/?svg[^>]*>/g, "")}</g>
      <text data-part="text" x="100" y="118" text-anchor="middle" font-size="${Math.min(24, Math.floor(260 / ctx.brief.business.length))}" ${ctx.brief.business.length > 11 ? 'textLength="172" lengthAdjust="spacingAndGlyphs"' : ""} font-family="${MOODS[m].font}" font-weight="700" fill="${cols.text || "#f3ece2"}" stroke="#3a2e3f" stroke-width="3.2" stroke-linejoin="round" paint-order="stroke">${ctx.brief.business}</text></svg>`;
    const finish = () => { if (over) return; over = true; ui.stop(); resolve(["bg", "icon", "text"].filter((k) => mine[k] === target[k]).length / 3); };
    const render = () => {
      ui.body.innerHTML = `<div class="paint"><figure>${logo(target, false)}<figcaption>Copy this</figcaption></figure>
        <figure>${logo(mine, true)}<figcaption>Yours — click a part to paint it</figcaption></figure></div>
        <div class="swatches">${swatches.map((c) => `<button class="swatch ${brush === c ? "sel" : ""}" data-c="${c}" style="background:${c}"></button>`).join("")}</div>
        <div class="actions"><button class="btn green" id="pa-done" ${mine.bg && mine.icon && mine.text ? "" : "disabled"}>Send ✉️</button></div>`;
      ui.body.querySelectorAll(".swatch").forEach((b) => b.onclick = () => { brush = b.dataset.c; sfx("pop"); render(); });
      ui.body.querySelectorAll(".paint-logo.click [data-part]").forEach((el) => el.onclick = (e) => {
        e.stopPropagation();
        if (!brush) { ui.body.querySelector(".swatches").classList.remove("glow"); void ui.body.offsetWidth; ui.body.querySelector(".swatches").classList.add("glow"); return; }
        mine[el.dataset.part] = brush; sfx("step"); render();
      });
      ui.body.querySelector("#pa-done").onclick = finish;
    };
    ui.hint(() => {
      const k = ["bg", "icon", "text"].find((kk) => mine[kk] !== target[kk]);
      if (k) glow(ui.body.querySelector(`.swatch[data-c="${target[k]}"]`));
      return k ? `The glowing colour goes on the ${k === "bg" ? "background" : k === "icon" ? "icon" : "name"}.` : "Looks right — press Send!";
    });
    render(); ui.start(finish);
  });
};

// ================================================================== 3. Beat Cut (Deni)
MG.video = function (ctx) {
  return new Promise((resolve) => {
    const tricky = ctx.variant === "tricky";
    const ui = mgFrame("video", ctx, { ins: "Press SPACE when a white marker touches the yellow line." });
    const H = mgHard(), beat = 0.85 - 0.08 * H;
    const marks = []; let tt = 2.0;
    for (let i = 0; i < 7 + 2 * H; i++) { marks.push({ t: tt, hit: false, miss: false }); tt += beat * (tricky && i % 3 === 1 ? 1.4 : H >= 2 && i % 4 === 3 ? 0.6 : 1); }
    const endT = tt + 0.6;
    let win = 0.2 * (1 - 0.1 * H) * (ctx.own ? 1.25 : 1), assist = false;
    const PX = onPhone(), CW = PX ? 380 : 760, CH = PX ? 230 : 150, K = CH / 150;
    ui.body.innerHTML = `<div class="beat"><canvas width="${CW}" height="${CH}"></canvas></div>
      <div class="actions" style="justify-content:space-between"><span style="color:var(--muted)">Cuts: <b class="hits">0</b>/${marks.length}</span><button class="btn">✂️ Cut</button></div>`;
    const cvs = ui.body.querySelector("canvas"), x = cvs.getContext("2d");
    let extra = 0, hits = 0, t0 = performance.now(), over = false, lastTick = -1;
    const cut = () => {
      if (over) return;
      const now = (performance.now() - t0) / 1000;
      const m = marks.find((mk) => !mk.hit && !mk.miss && Math.abs(mk.t - now) <= win);
      if (m) { m.hit = true; hits++; sfx("ok"); ui.body.querySelector(".hits").textContent = hits; } else { extra++; }
    };
    const onKey = (e) => { if (e.code === "Space") { e.preventDefault(); cut(); } };
    addEventListener("keydown", onKey);
    const cutBtn = ui.body.querySelector("button");
    cutBtn.onmousedown = (e) => e.preventDefault();
    cutBtn.onclick = cut; cvs.onclick = cut;
    ui.hint(() => { assist = true; win *= 1.3; return "The yellow line now flashes when it's time to press — and timing is a bit more forgiving."; });
    const cols = ["#f08fb0", "#7aa7e8", "#7cc6a6", "#f2d06b", "#c79be8"];
    const draw = () => {
      if (over) return;
      if (!cvs.isConnected) { over = true; removeEventListener("keydown", onKey); return; }      // the game was left
      const now = (performance.now() - t0) / 1000, px = PX ? 90 : 160, pps = (200 + 30 * H) * (PX ? 0.62 : 1);
      x.fillStyle = "#2d2638"; x.fillRect(0, 0, CW, CH);
      let prev = 0;
      marks.concat([{ t: endT }]).forEach((mk, i) => {
        const a = px + (prev - now) * pps, b2 = px + (mk.t - now) * pps;
        x.fillStyle = cols[i % cols.length]; x.globalAlpha = 0.85; x.fillRect(a + 2, 52 * K, b2 - a - 4, 46 * K); x.globalAlpha = 1; prev = mk.t;
      });
      let inWin = false;
      marks.forEach((mk) => {
        const mx = px + (mk.t - now) * pps;
        if (!mk.hit && !mk.miss && now - mk.t > win) mk.miss = true;
        if (!mk.hit && !mk.miss && Math.abs(mk.t - now) <= win) inWin = true;
        x.fillStyle = mk.hit ? "#7cff9a" : mk.miss ? "#ff7a7a" : "#fff8ef";
        x.fillRect(mx - 3, 36 * K, 6, 78 * K);
        x.beginPath(); x.moveTo(mx - 9, 36 * K - 6); x.lineTo(mx + 9, 36 * K - 6); x.lineTo(mx, 36 * K + 6); x.fill();
      });
      x.fillStyle = assist && inWin ? "#ffffff" : "#ffcf4a"; x.fillRect(px - (assist && inWin ? 4 : 2), 14 * K, assist && inWin ? 8 : 4, 122 * K);
      x.fillStyle = "#fff8ef"; x.font = "16px 'ClearDigits', 'Pixelify Sans'"; x.fillText(now < 1.6 ? "Get ready…" : "♪", 14, 24);
      const idx = marks.findIndex((mk) => mk.t > now) - 1;
      if (idx >= 0 && idx !== lastTick) { lastTick = idx; sfx("tick"); }
      if (now > endT) { over = true; removeEventListener("keydown", onKey); resolve(hits / marks.length - extra * 0.02); return; }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  });
};

// ================================================================== 4. Hand Out Tasks (Ado)
const DEV_SKILLS = { Veton: ["🗄️", "Data"], Artan: ["🎨", "Screens"], Edin: ["🐛", "Bugs"] };
const TICKETS = {
  Veton: ["Save the orders", "Connect the payments", "Speed up the search"],
  Artan: ["Make the homepage pretty", "Design the menu", "Animate the buttons"],
  Edin: ["Fix the login bug", "Fix the broken form", "Fix the crashing page"],
};
MG.plan = function (ctx) {
  return new Promise((resolve) => {
    const ui = mgFrame("plan", ctx, { ins: "Match each task to the developer with the same icon.", seconds: 50 });
    const devs = Object.keys(DEV_SKILLS);
    const H = mgHard(), [extra, extra2] = shuffle(devs);
    const many = (d) => 1 + (d === extra ? 1 : 0) + (H >= 2 && d === extra2 ? 1 : 0) + (H >= 3 && d === extra ? 1 : 0);
    const cards = shuffle(devs.flatMap((d) => shuffle(TICKETS[d]).slice(0, many(d)).map((name) => ({ owner: d, name }))))
      .map((c, i) => ({ ...c, id: i, to: null }));
    let sel = null, over = false;
    const finish = () => { if (over) return; over = true; ui.stop(); resolve(cards.filter((c) => c.to === c.owner).length / cards.length); };
    const render = () => {
      const cardHTML = (c) => `<div class="tcard ${sel === c.id ? "sel" : ""}" data-id="${c.id}">${DEV_SKILLS[c.owner][0]} ${c.name}</div>`;
      ui.body.innerHTML = `<div class="cardpool">${cards.filter((c) => !c.to).map(cardHTML).join("") || `<span style="color:var(--muted)">All tasks handed out!</span>`}</div>
        <div class="plan">${devs.map((d) => `<div class="col" data-d="${d}"><h4><img src="${portraitURL(d)}" width="26" height="26" style="image-rendering:pixelated;border:2px solid var(--line);border-radius:5px">${d} <span style="font-size:22px">${DEV_SKILLS[d][0]}</span></h4>
          <div class="skills">${DEV_SKILLS[d][1]}</div>${cards.filter((c) => c.to === d).map(cardHTML).join("")}</div>`).join("")}</div>
        <div class="actions"><button class="btn green" id="p-done" ${cards.every((c) => c.to) ? "" : "disabled"}>Done ✓</button></div>`;
      ui.body.querySelectorAll(".tcard").forEach((el) => el.onclick = (e) => {
        e.stopPropagation(); const c = cards[+el.dataset.id];
        if (c.to) { c.to = null; sel = c.id; } else sel = sel === c.id ? null : c.id;
        sfx("pop"); render();
      });
      ui.body.querySelectorAll(".col").forEach((col) => col.onclick = () => { if (sel === null) return; cards[sel].to = col.dataset.d; sel = null; sfx("step"); render(); });
      ui.body.querySelector("#p-done").onclick = finish;
    };
    ui.hint(() => {
      const c = sel !== null ? cards[sel] : cards.find((cc) => !cc.to);
      if (c) glow(ui.body.querySelector(`.col[data-d="${c.owner}"]`));
      return "Look at the icon on the task — the glowing developer has the same one.";
    });
    render(); ui.start(finish);
  });
};

// ================================================================== 5. Spot the Difference (Artan)
MG.spot = function (ctx) {
  return new Promise((resolve) => {
    const n = mgHard() >= 2 ? 4 : 3;
    const ui = mgFrame("spot", ctx, { ins: `Click the ${n} differences on the right.`, seconds: 60 });
    const pal = MOODS[ctx.brief.mood].palette;
    const base = { header: pal[0], button: pal[1] === "#ffffff" ? "#e8322c" : pal[1], card2: "#cfe0f2", footer: "#3a2e3f", image: true, cards3: true, badge: false };
    const DIFFS = [
      { k: "header", v: "#e8a33d", r: [0, 0, 320, 34] }, { k: "image", v: false, r: [190, 52, 110, 80] },
      { k: "button", v: "#3a9a5c", r: [20, 110, 70, 20] }, { k: "cards3", v: false, r: [220, 150, 80, 50] },
      { k: "footer", v: "#e85d8a", r: [0, 214, 320, 26] }, { k: "badge", v: true, r: [130, 40, 40, 40] },
    ];
    const diffs = shuffle(DIFFS).slice(0, n);
    const build = { ...base }; diffs.forEach((d) => build[d.k] = d.v);
    ui.body.innerHTML = `<div class="spot"><figure><canvas width="640" height="480"></canvas><figcaption>Design</figcaption></figure>
      <figure><canvas width="640" height="480" class="click"></canvas><figcaption>Build — click what's different</figcaption></figure></div>
      <p style="color:var(--muted)">Found <b class="f">0</b>/${n}</p>`;
    const [cA, cB] = ui.body.querySelectorAll("canvas");
    let hintR = null;
    const paint = (c, d, marks) => {
      const x = c.getContext("2d"); x.setTransform(2, 0, 0, 2, 0, 0);
      x.fillStyle = "#fff"; x.fillRect(0, 0, 320, 240);
      x.fillStyle = d.header; x.fillRect(0, 0, 320, 34); x.fillStyle = "#2b2230"; x.fillRect(0, 33, 320, 1.5);
      const hc = parseInt(d.header.slice(1), 16), light = ((hc >> 16) * 0.299 + ((hc >> 8) & 255) * 0.587 + (hc & 255) * 0.114) > 150;
      x.fillStyle = light ? "#2b2230" : "#fff"; x.beginPath(); x.arc(20, 17, 10, 0, 7); x.fill();
      [200, 236, 272].forEach((nx) => x.fillRect(nx, 14, 28, 6));
      x.fillStyle = "#2b2230"; x.fillRect(20, 60, 150, 14);
      x.fillStyle = "#b9b0bd"; x.fillRect(20, 82, 140, 6); x.fillRect(20, 94, 110, 6);
      x.fillStyle = d.button; x.beginPath(); x.roundRect(20, 110, 70, 20, 6); x.fill(); x.strokeStyle = "#2b2230"; x.lineWidth = 1.5; x.stroke();
      if (d.image) { x.fillStyle = "#e6dccf"; x.fillRect(190, 52, 110, 80); x.fillStyle = "#c9b9a4"; x.beginPath(); x.moveTo(200, 122); x.lineTo(235, 82); x.lineTo(262, 112); x.lineTo(275, 98); x.lineTo(292, 122); x.fill(); x.beginPath(); x.arc(278, 70, 7, 0, 7); x.fill(); }
      [[20, "#f6e3b4"], [120, d.card2], [220, "#d6efe1"]].forEach(([cx, col], i) => { if (i === 2 && !d.cards3) return; x.fillStyle = col; x.beginPath(); x.roundRect(cx, 150, 80, 50, 6); x.fill(); x.fillStyle = "rgba(0,0,0,.18)"; x.fillRect(cx + 8, 160, 40, 5); x.fillRect(cx + 8, 170, 56, 4); });
      if (d.badge) { x.fillStyle = "#e8322c"; x.beginPath(); x.arc(150, 60, 16, 0, 7); x.fill(); x.fillStyle = "#fff"; x.font = "bold 16px sans-serif"; x.textAlign = "center"; x.fillText("!", 150, 66); }
      x.fillStyle = d.footer; x.fillRect(0, 214, 320, 26);
      (marks || []).forEach((m) => { x.strokeStyle = m.ok ? "#2fae61" : "#e06464"; x.lineWidth = 3; x.beginPath();
        if (m.ok) x.ellipse(m.r[0] + m.r[2] / 2, m.r[1] + m.r[3] / 2, m.r[2] / 2 + 6, m.r[3] / 2 + 6, 0, 0, 7);
        else { x.moveTo(m.x - 6, m.y - 6); x.lineTo(m.x + 6, m.y + 6); x.moveTo(m.x + 6, m.y - 6); x.lineTo(m.x - 6, m.y + 6); }
        x.stroke(); });
      if (hintR && c === cB) { x.setLineDash([6, 4]); x.strokeStyle = "#f2a65a"; x.lineWidth = 3; x.beginPath(); x.ellipse(hintR[0] + hintR[2] / 2, hintR[1] + hintR[3] / 2, hintR[2] / 2 + 10, hintR[3] / 2 + 10, 0, 0, 7); x.stroke(); x.setLineDash([]); }
    };
    const marks = [], found = new Set(); let miss = 0, over = false;
    const redraw = () => { paint(cA, base, marks.filter((m) => m.ok)); paint(cB, build, marks); };
    const finish = () => { if (over) return; over = true; ui.stop(); setTimeout(() => resolve(found.size / n - miss * 0.03), 500); };
    cB.onclick = (e) => {
      if (over) return;
      const rc = cB.getBoundingClientRect(), mx = (e.clientX - rc.left) / rc.width * 320, my = (e.clientY - rc.top) / rc.height * 240;
      const d = diffs.find((df) => !found.has(df.k) && mx >= df.r[0] - 14 && mx <= df.r[0] + df.r[2] + 14 && my >= df.r[1] - 14 && my <= df.r[1] + df.r[3] + 14);
      if (d) { found.add(d.k); marks.push({ ok: true, r: d.r }); hintR = null; sfx("ok"); ui.body.querySelector(".f").textContent = found.size; if (found.size === n) finish(); }
      else { miss++; marks.push({ ok: false, x: mx, y: my }); sfx("bad"); }
      redraw();
    };
    ui.hint(() => { const d = diffs.find((df) => !found.has(df.k)); if (d) { hintR = d.r; redraw(); } return "Look inside the dashed orange circle."; });
    redraw(); ui.start(finish);
  });
};

// ================================================================== 6. Website Builder / Bug Squash (Veton, Edin)
const BLOCKS = [
  { k: "menu", label: "☰ Menu bar", h: 26, draw: "#3a2e3f" },
  { k: "hero", label: "Big title", h: 54, draw: "#f2a65a" },
  { k: "pics", label: "🖼 Pictures", h: 46, draw: "#7aa7e8" },
  { k: "footer", label: "Footer", h: 22, draw: "#8a7f8c" },
];
MG.code = function (ctx) {
  if (ctx.variant === "builder") {
    return new Promise((resolve) => {
      const ui = mgFrame("code", ctx, { ins: "Stack the website blocks from top to bottom.", seconds: 45 });
      const pool = shuffle(BLOCKS), placed = []; let over = false;
      const finish = () => {
        if (over) return; over = true; ui.stop();
        const ok = placed.filter((b, i) => b.k === BLOCKS[i].k).length;
        ui.body.querySelectorAll(".pg-block").forEach((el, i) => el.classList.add(placed[i] && placed[i].k === BLOCKS[i].k ? "good" : "bad"));
        setTimeout(() => resolve(ok / BLOCKS.length), 900);
      };
      const render = () => {
        ui.body.innerHTML = `<div class="builder"><div><h4>Blocks</h4><div class="blk-pool">${pool.map((b, i) => `<button class="blk" data-i="${i}"><span style="background:${b.draw}"></span>${b.label}</button>`).join("") || `<span style="color:var(--muted)">All placed!</span>`}</div></div>
          <div><h4>Your website</h4><div class="page">${placed.map((b, i) => `<div class="pg-block" data-p="${i}" style="height:${b.h}px;background:${b.draw}">${b.label}</div>`).join("") || `<div class="pg-empty">click blocks to stack them here ↓</div>`}</div></div></div>
          <div class="actions"><button class="btn green" id="w-done" ${pool.length ? "disabled" : ""}>Launch 🚀</button></div>`;
        ui.body.querySelectorAll(".blk").forEach((el) => el.onclick = () => { placed.push(pool.splice(+el.dataset.i, 1)[0]); sfx("pop"); render(); });
        ui.body.querySelectorAll(".pg-block").forEach((el) => el.onclick = () => { if (over) return; pool.push(placed.splice(+el.dataset.p, 1)[0]); sfx("step"); render(); });
        ui.body.querySelector("#w-done").onclick = finish;
      };
      ui.hint(() => {
        const next = BLOCKS[placed.length];
        if (next) { const i = pool.findIndex((b) => b.k === next.k); glow(ui.body.querySelectorAll(".blk")[i]); }
        return "Websites go: menu on top → big title → pictures → footer at the very bottom.";
      });
      render(); ui.start(finish);
    });
  }
  return new Promise((resolve) => {
    const ui = mgFrame("code", ctx, { ins: "Click the bugs before they hide!" });
    ui.body.innerHTML = `<div class="squash">${Array.from({ length: 9 }, (_, i) => `<div class="win" data-i="${i}"><span class="bar"></span><span class="ln"></span><span class="ln s"></span><span class="bug" hidden>🐛</span></div>`).join("")}</div>
      <p style="color:var(--muted)">Squashed: <b class="sq">0</b>/${10 + 2 * mgHard()}</p>`;
    const wins = [...ui.body.querySelectorAll(".win")], H = mgHard(), TOTAL = 10 + 2 * H;
    let shown = 0, got = 0, over = false, stay = 1500 * (1 - 0.12 * H) * (ctx.own ? 1.2 : 1) * (onPhone() ? 1.35 : 1), timer = 0;
    const pop = () => {
      if (over) return;
      if (!ui.body.isConnected) { over = true; return; }      // the game was left
      if (shown >= TOTAL) { setTimeout(() => { over = true; resolve(got / TOTAL); }, stay); return; }
      const free = wins.filter((w) => w.querySelector(".bug").hidden);
      const w = pick(free), bug = w.querySelector(".bug"); bug.hidden = false; shown++;
      const myShown = shown;
      setTimeout(() => { if (!bug.hidden && bug.dataset.n == myShown) bug.hidden = true; }, stay);
      bug.dataset.n = myShown;
      timer = setTimeout(pop, 950 * (1 - 0.1 * H));
    };
    wins.forEach((w) => w.onclick = () => {
      const bug = w.querySelector(".bug"); if (over || bug.hidden) return;
      bug.hidden = true; got++; sfx("ok"); ui.body.querySelector(".sq").textContent = got;
      w.classList.remove("splat"); void w.offsetWidth; w.classList.add("splat");
    });
    ui.hint(() => { stay *= 1.4; return "Bugs now stay a little longer. Just click the window the 🐛 is in."; });
    setTimeout(pop, 700);
  });
};

// ================================================================== 7. Post It (Medina)
const MOOD_EMOJI = { playful: "🎈", elegant: "🥂", bold: "⚡", calm: "🌿", techy: "🤖", natural: "🌻" };
const MOOD_CAPTION = {
  playful: "Fun just got an upgrade! 🎉", elegant: "Quietly luxurious. Made to last.", bold: "LOUDER. FASTER. BETTER.",
  calm: "Slow down. Breathe. Enjoy.", techy: "The future is here — and it's smart.", natural: "Grown with care, straight from nature.",
};
const SLOTS = [{ k: "morning", label: "🌅 Morning", h: 8 }, { k: "afternoon", label: "☀️ Afternoon", h: 14 }, { k: "evening", label: "🌙 Evening", h: 20 }];
const BIZ_ALL = {
  "Bloom Bakery": ["🧁", "🥐", "🍰"], "Pixel Pets": ["🐶", "🐱", "🐹"], "Nordic Brew": ["☕", "🫘", "🥛"],
  "Kiwi Travel": ["✈️", "🏝️", "🧳"], "Atlas Gym": ["🏋️", "💪", "🥊"], "Moon Spa": ["🧖", "🕯️", "🛁"],
  "Byte Labs": ["💻", "🤖", "🖥️"], "Green Fork": ["🥗", "🥑", "🥕"], "Sunny Toys": ["🧸", "🪀", "🎲"],
  "Velvet Art": ["🎨", "🖌️", "🖼️"], "Orbit Games": ["🎮", "🕹️", "👾"], "Peak Climb": ["🧗", "⛰️", "🪢"],
  "Olive & Co.": ["🫒", "🍝", "🧀"], "Neon Noodles": ["🍜", "🥢", "🥟"], "Cloud Nine": ["🏨", "🛏️", "🛎️"],
  "Paper Plane": ["📚", "📖", "🔖"], "Lumen Lights": ["💡", "🪔", "🔦"], "Maple Kids": ["🧒", "🎈", "🖍️"],
  "Wave Surf": ["🏄", "🌊", "🩱"], "Fern Florist": ["💐", "🌷", "🌻"],
};
// a phone: [what kind of business it is, three of our own pictures]. Two of a kind are never each other's wrong answer.
const BIZ_PX = {
  "Bloom Bakery": ["food", "i_croissant", "i_donut", "i_cookie"], "Pixel Pets": ["pets", "i_nona", "paw", "i_treats"], "Nordic Brew": ["food", "s_coffee", "i_beans", "i_milk"],
  "Kiwi Travel": ["trip", "plane", "suitcase", "pin"], "Atlas Gym": ["sport", "dumbbell", "i_protein", "shoe"], "Moon Spa": ["spa", "candle", "sleep", "drop"],
  "Byte Labs": ["tech", "monitor", "robot", "saves"], "Green Fork": ["food", "carrot", "i_smoothie", "i_wraps"], "Sunny Toys": ["play", "teddy", "dice", "balloon"],
  "Velvet Art": ["art", "palette", "picture", "edit"], "Orbit Games": ["play", "gamepad", "slot", "pong"], "Peak Climb": ["sport", "mountain", "backpack", "shoe"],
  "Olive & Co.": ["food", "i_pasta", "i_pizza", "i_steak"], "Neon Noodles": ["food", "i_ramen", "i_sushi", "i_bubbletea"], "Cloud Nine": ["trip", "bed", "bell", "key"],
  "Paper Plane": ["books", "i_course", "page", "gradcap"], "Lumen Lights": ["light", "bulb", "spark", "battery"], "Maple Kids": ["play", "teddy", "balloon", "i_gummies"],
  "Wave Surf": ["sport", "wave", "sun", "i_coconut"], "Fern Florist": ["plants", "flower", "plant", "gift"],
};
MG.post = function (ctx) {
  return new Promise((resolve) => {
    const PX = onPhone(), pic = (k) => Shop.ICONS[k] ? Shop.icon(k) : Shop.icon("star");
    const BIZ_EMOJI = PX ? Object.fromEntries(Object.entries(BIZ_PX).map(([k, v]) => [k, v.slice(1).map(pic)])) : BIZ_ALL;
    const biz = ctx.brief.business, mineSet = BIZ_EMOJI[biz] || (PX ? ["star", "spark", "gem"].map(pic) : ["⭐", "✨", "🌟"]);
    const FOOD = ["Bloom Bakery", "Nordic Brew", "Green Fork", "Olive & Co.", "Neon Noodles"];
    const kin = (k) => PX ? !!BIZ_PX[biz] && BIZ_PX[k][0] === BIZ_PX[biz][0] : FOOD.includes(biz) && FOOD.includes(k);
    const others = Object.keys(BIZ_EMOJI).filter((k) => k !== biz && !kin(k));
    const ui = mgFrame("post", ctx, { ins: `Pick the photo that fits <b>${biz}</b>.`, seconds: 45 });
    let round = 0, right = 0, over = false, opts = [];
    const finish = () => {
      if (over) return; over = true; ui.stop();
      const score = right / 3, likes = Math.round(120 + score * score * 4800);
      ui.body.innerHTML = `<div class="likes-big">❤️ <b>0</b> likes</div>`;
      const el = ui.body.querySelector(".likes-big b"); let k = 0; sfx("coin");
      const iv = setInterval(() => { k++; el.textContent = Math.round(likes * k / 20).toLocaleString(); if (k >= 20) { clearInterval(iv); setTimeout(() => resolve(score), 700); } }, 50);
    };
    const show = () => {
      if (round >= 3) return finish();
      const good = mineSet[round % mineSet.length];
      const bad = shuffle(others).slice(0, 2).map((k) => pick(BIZ_EMOJI[k]));
      opts = shuffle([good, ...bad]);
      ui.body.innerHTML = `<div class="photo-q">@${biz.replace(/[^A-Za-z]/g, "").toLowerCase()} · photo ${round + 1} of 3</div>
        <div class="photo-row">${opts.map((o, i) => `<button class="photo" data-i="${i}">${o}</button>`).join("")}</div>`;
      const btns = [...ui.body.querySelectorAll(".photo")];
      btns.forEach((b) => b.onclick = () => {
        if (over) return;
        const ok = opts[+b.dataset.i] === good; if (ok) right++;
        b.classList.add(ok ? "good" : "bad"); sfx(ok ? "ok" : "bad");
        if (!ok) btns[opts.indexOf(good)].classList.add("good");
        btns.forEach((x) => x.disabled = true);
        setTimeout(() => { round++; show(); }, 700);
      });
      ui.hint(() => {
        const wrong = btns.filter((bt, i) => opts[i] !== good && bt.style.visibility !== "hidden");
        if (wrong.length) wrong[0].style.visibility = "hidden";
        return `Which one has something to do with ${biz}?`;
      });
    };
    show(); ui.start(finish);
  });
};

// ================================================================== the newer variants (they unlock on later days, see VARIANTS)
const NEW_MG = { chat: {}, brand: {}, video: {}, plan: {}, spot: {}, code: {}, post: {} };
const AUD_EMOJI = { kids: "🧒", students: "🎓", families: "👪", startups: "🚀", gamers: "🎮", foodies: "🍕", fitness: "🏃", travelers: "🧳" };
const ITEM_EMOJI = { logo: "🎨", post: "📱", video: "🎬", website: "🌐", app: "📲", brand: "🏷️", page: "📄" };
const ITEM_KIN = [["logo", "brand"], ["website", "page", "app"], ["post", "video"]];   // too alike to be a fair wrong answer
const WISHES = [["⏰", "fast"], ["💸", "cheap"], ["🌙", "dark mode"], ["🔠", "big text"], ["📸", "photos"], ["🎵", "music"],
  ["🌈", "colourful"], ["⚪", "simple"], ["🐾", "a mascot"], ["📍", "a map"], ["💬", "a chat"], ["🎁", "a discount"]];

// ---------------------------------------------------------------- 🧠 Remember the Brief (chat): wishes flash, then pick them
NEW_MG.chat.memory = (ctx) => new Promise((resolve) => {
  const PX = onPhone(), H = mgHard(), b = ctx.brief, n = PX ? [3, 3, 4, 4][H] : [3, 3, 4, 5][H], look = [5, 4.5, 4, 3.5][H] + (PX ? 1.5 : 0);
  const want = [[MOOD_EMOJI[b.mood], MOODS[b.mood].words[0]], [AUD_EMOJI[b.audience] || "👥", AUDIENCES[b.audience].word], [ITEM_EMOJI[b.item] || "✨", b.item]];
  const extras = shuffle(PX ? WISHES.filter((w) => Phone.EMO[w[0]]) : WISHES); while (want.length < n) want.push(extras.pop());
  const fakes = [
    ...shuffle(Object.keys(MOODS).filter((m) => m !== b.mood)).slice(0, 2).map((m) => [MOOD_EMOJI[m], MOODS[m].words[0]]),
    ...shuffle(Object.keys(AUDIENCES).filter((a) => a !== b.audience)).slice(0, 2).map((a) => [AUD_EMOJI[a] || "👥", AUDIENCES[a].word]),
    ...shuffle(Object.keys(ITEM_EMOJI).filter((i) => !ITEM_KIN.some((g) => g.includes(i) && g.includes(b.item)))).slice(0, 1).map((i) => [ITEM_EMOJI[i], i]),
    ...extras.slice(0, 3)];
  const opts = shuffle([...want.map((w) => ({ w, ok: true })), ...shuffle(fakes).slice(0, 5).map((w) => ({ w, ok: false }))]);
  const ui = mgFrame("chat", ctx, { ins: "Remember the wishes!", seconds: 25 });
  let over = false, picked = 0, right = 0, wrong = 0, phase = 0;
  const finish = () => { if (over) return; over = true; ui.stop(); setTimeout(() => resolve(clamp((right - wrong * 0.5) / n, 0, 1)), 700); };
  ui.body.innerHTML = `<div class="m2-bubble"><p>“${b.business} wants…”</p><div class="m2-wishes">${want.map((w) => `<div class="m2-wish"><span>${w[0]}</span><b>${w[1]}</b></div>`).join("")}</div></div>
    <div class="m2-look"><i style="transition-duration:${look}s"></i></div>`;
  const bar = ui.body.querySelector(".m2-look i"); requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = "0%"; }));
  setTimeout(() => {
    if (!ui.body.isConnected) return;
    phase = 1;
    ui.body.innerHTML = `<p class="m2-q">What did they ask for? Pick <b>${n}</b>.</p>
      <div class="m2-opts" style="grid-template-columns:repeat(${PX ? 2 : Math.ceil(opts.length / 2)},1fr)">${opts.map((o, i) => `<button class="m2-opt" data-i="${i}"><span>${o.w[0]}</span>${o.w[1]}</button>`).join("")}</div>
      <p class="m2-count">Picked <b>0</b>/${n}</p>`;
    const els = [...ui.body.querySelectorAll(".m2-opt")];
    els.forEach((el) => el.onclick = () => {
      if (over || el.disabled) return;
      const o = opts[+el.dataset.i]; el.disabled = true; picked++;
      if (o.ok) { right++; el.classList.add("good"); sfx("ok"); } else { wrong++; el.classList.add("bad"); sfx("bad"); }
      ui.body.querySelector(".m2-count b").textContent = picked;
      if (picked >= n) { els.forEach((x, i) => { if (opts[i].ok) x.classList.add("good"); }); finish(); }
    });
    ui.start(finish);
  }, look * 1000);
  ui.hint(() => {
    if (!phase) return "Say them in your head: the vibe, who it's for, what they need…";
    const els = [...ui.body.querySelectorAll(".m2-opt")], i = opts.findIndex((o, k) => o.ok && !els[k].disabled);
    if (i >= 0) glow(els[i]);
    return "The glowing one was on their list.";
  });
});

// ---------------------------------------------------------------- 🧩 Logo Puzzle (brand): turn the tiles upright
const SHAPE_PATH = {
  blob: "M27 4c10 0 21 6 22 18s-6 26-20 26S4 42 5 28 17 4 27 4z", diamond: "M27 3L51 27L27 51L3 27Z", square: "M6 6H48V48H6Z",
  circle: "M27 4a23 23 0 1 0 0.01 0Z", hexagon: "M27 3L48 15L48 39L27 51L6 39L6 15Z", leaf: "M8 46C8 22 22 6 48 6c0 26-16 40-40 40z",
};
function logoCanvas(biz, mood, S) {
  const c = document.createElement("canvas"); c.width = c.height = S;
  const x = c.getContext("2d"), pal = MOODS[mood].palette; x.scale(S / 320, S / 320);
  x.fillStyle = pal[2]; x.fillRect(0, 0, 320, 320);
  const gr = x.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, "rgba(255,255,255,.45)"); gr.addColorStop(1, "rgba(0,0,0,.28)");
  x.fillStyle = gr; x.fillRect(0, 0, 320, 320);                         // light at the top, darker at the bottom: every tile shows which way is up
  x.fillStyle = "rgba(43,34,48,.10)"; for (let yy = 44; yy < 306; yy += 14) x.fillRect(0, yy, 320, 3);
  x.fillStyle = pal[0]; x.fillRect(0, 0, 320, 36);                         // a stripe on top, so you can tell which way is up
  x.fillStyle = pal[1]; x.beginPath(); x.arc(30, 18, 9, 0, 7); x.fill();
  x.save(); x.translate(79, 50); x.scale(3, 3);
  const pth = new Path2D(SHAPE_PATH[MOODS[mood].shape]); x.fillStyle = pal[1]; x.fill(pth); x.lineWidth = 1.3; x.strokeStyle = "#3a2e3f"; x.stroke(pth); x.restore();
  x.font = `700 ${Math.min(40, Math.floor(540 / biz.length))}px ${MOODS[mood].font}`; x.textAlign = "center"; x.lineJoin = "round";
  x.lineWidth = 7; x.strokeStyle = "#3a2e3f"; x.strokeText(biz, 160, 270); x.fillStyle = pal[0] === pal[2] ? "#fff" : pal[0]; x.fillText(biz, 160, 270);
  x.fillStyle = "#3a2e3f"; x.fillRect(0, 306, 320, 14);
  return c;
}
NEW_MG.brand.puzzle = (ctx) => new Promise((resolve) => {
  const H = mgHard(), N = H >= 2 ? 4 : 3, S = onPhone() ? Math.floor(Math.min(312, innerWidth - 56, Phone.H - 400) / N) * N : 312, T = S / N, url = logoCanvas(ctx.brief.business, ctx.brief.mood, S).toDataURL();
  const rot = Array.from({ length: N * N }, () => 1 + Math.floor(Math.random() * 3)), deg = rot.map((r) => r * 90);
  const ui = mgFrame("brand", ctx, { ins: "Turn every tile upright.", seconds: N === 4 ? 70 : 50 });
  ui.body.innerHTML = `<div class="m2-pz"><figure class="m2-goal"><img src="${url}" alt=""><figcaption>Goal</figcaption></figure>
    <div class="m2-tiles" style="grid-template-columns:repeat(${N},${T}px)">${rot.map((r, i) => `<button class="m2-tile" data-i="${i}" style="width:${T}px;height:${T}px;background-image:url(${url});background-size:${S}px ${S}px;background-position:-${(i % N) * T}px -${Math.floor(i / N) * T}px;transform:rotate(${deg[i]}deg)"></button>`).join("")}</div></div>
    <p class="m2-count">Upright: <b>0</b>/${N * N}</p>`;
  const els = [...ui.body.querySelectorAll(".m2-tile")];
  let over = false;
  const up = () => rot.filter((r) => r === 0).length;
  const finish = () => { if (over) return; over = true; ui.stop(); const u = up(); setTimeout(() => resolve(u === N * N ? 1 : u / (N * N) * 0.9), 700); };
  const refresh = () => { ui.body.querySelector(".m2-count b").textContent = up(); els.forEach((el, i) => el.classList.toggle("ok", rot[i] === 0)); };
  els.forEach((el, i) => el.onclick = () => {
    if (over) return;
    rot[i] = (rot[i] + 1) % 4; deg[i] += 90; el.style.transform = `rotate(${deg[i]}deg)`; sfx(rot[i] === 0 ? "ok" : "pop");
    refresh(); if (up() === N * N) { ui.body.querySelector(".m2-tiles").classList.add("done"); finish(); }
  });
  ui.hint(() => { const i = rot.findIndex((r) => r !== 0); if (i >= 0) glow(els[i]); return "Look at the goal: the dark stripe is at the top, the name near the bottom."; });
  refresh(); ui.start(finish);
});

// ---------------------------------------------------------------- 🎞️ Scene Order (video): click the frames in story order
const STORIES = [
  ["🥚", "🐣", "🐥", "🐔"], ["🌅", "☀️", "🌇", "🌙"], ["👶", "🧒", "🧑", "🧓"], ["📦", "🧱", "🏗️", "🏠"], ["🍞", "🥬", "🥪", "😋"],
  ["⚽", "🥅", "🎉", "🏆"], ["🧊", "💧", "♨️", "☁️"], ["🌑", "🌒", "🌓", "🌔", "🌕"], ["🛒", "🥕", "🔪", "🍲", "😋"],
  ["😴", "⏰", "🚿", "👕", "☕", "💼"], ["📝", "🎬", "✂️", "📺", "❤️"], ["🌰", "🌱", "🌿", "🌳", "🌸", "🍎"], ["🧳", "🚕", "🛫", "🛬", "🏖️"],
];
// A phone: each story is drawn frame by frame on a 16 x 16 grid (R paints a rectangle). k = which frame, n = how many.
const PX_STORY = {
  plant(R, k, n) {
    R(0, 0, 16, 16, "#dff3ff"); R(0, 13, 16, 3, "#c8b08a"); R(5, 10, 6, 4, "#c0673a"); R(4, 9, 8, 1, "#8f4526");
    const h = Math.round(k / (n - 1) * 7);
    if (!k) return R(7, 8, 2, 1, "#6b4a2a");
    R(7, 9 - h, 2, h, "#3fa34d");
    if (h >= 3) R(5, 6, 2, 1, "#5cc861");
    if (h >= 4) R(9, 5, 2, 1, "#5cc861");
    if (k === n - 1) { R(6, 0, 4, 3, "#ff7fb0"); R(7, 1, 2, 1, "#ffd23f"); }
  },
  tower(R, k, n) {
    R(0, 0, 16, 16, "#e8f1ff"); R(0, 14, 16, 2, "#8d8496");
    const cols = ["#ef6a5a", "#ffb03a", "#5cc861", "#4d8df0", "#9b6bdf"], bh = n > 4 ? 2 : 3;
    for (let i = 0; i <= k; i++) { R(4, 14 - (i + 1) * bh, 8, bh, cols[i % 5]); R(4, 14 - i * bh - 1, 8, 1, "rgba(0,0,0,.22)"); }
  },
  battery(R, k, n) {
    R(0, 0, 16, 16, "#fff6e0"); R(2, 4, 11, 8, "#2b2230"); R(13, 6, 2, 4, "#2b2230"); R(3, 5, 9, 6, "#fff");
    const f = k / (n - 1); R(3, 5, Math.max(1, Math.round(9 * f)), 6, f < 0.4 ? "#ef4a3f" : f < 1 ? "#ffb03a" : "#5cc861");
  },
  sky(R, k, n) {
    const night = k === n - 1, f = k / Math.max(1, n - 2);
    R(0, 0, 16, 16, night ? "#141d46" : f < 0.2 ? "#ffc27a" : f > 0.8 ? "#f6a3a0" : "#8ecbff");
    if (night) { R(10, 3, 4, 4, "#fff3c8"); R(12, 3, 2, 2, "#141d46"); R(3, 2, 1, 1, "#fff"); R(6, 6, 1, 1, "#fff"); R(2, 8, 1, 1, "#fff"); }
    else R(Math.round(1 + f * 11), Math.round(8 - Math.sin(f * Math.PI) * 7), 3, 3, "#ffd23f");
    R(0, 12, 16, 4, night ? "#0d1230" : "#5fae5f"); R(3, 11, 4, 1, night ? "#0d1230" : "#5fae5f");
  },
  pizza(R, k, n) {
    R(0, 0, 16, 16, "#e8f6ee"); R(2, 1, 12, 14, "#fff"); R(1, 2, 14, 12, "#fff");
    const left = Math.round(4 * (1 - k / (n - 1)));
    [[3, 3], [8, 3], [8, 8], [3, 8]].slice(0, left).forEach(([X, Y]) => { R(X, Y, 5, 5, "#e9b24a"); R(X + 1, Y + 1, 3, 3, "#ffd76a"); R(X + 2, Y + 2, 1, 1, "#d8432f"); });
    if (!left) { R(5, 6, 1, 1, "#e9b24a"); R(9, 9, 1, 1, "#e9b24a"); R(7, 11, 1, 1, "#e9b24a"); }
  },
  rocket(R, k, n) {
    const f = k / (n - 1), top = Math.round(9 - f * 8);
    R(0, 0, 16, 16, f > 0.7 ? "#1a2556" : f > 0.3 ? "#5b8fe0" : "#9fd0ff");
    if (f > 0.7) { R(2, 3, 1, 1, "#fff"); R(13, 6, 1, 1, "#fff"); R(3, 11, 1, 1, "#fff"); R(12, 13, 1, 1, "#fff"); }
    if (f <= 0.3) R(0, 14, 16, 2, "#6aa84f");
    R(7, top, 2, 1, "#ef4a3f"); R(6, top + 1, 4, 4, "#fff"); R(7, top + 2, 2, 1, "#4d8df0"); R(5, top + 4, 1, 2, "#ef4a3f"); R(10, top + 4, 1, 2, "#ef4a3f");
    if (k) { R(7, top + 5, 2, 2, "#ffb03a"); R(7, top + 7, 2, 1, "#ffd23f"); }
  },
  cup(R, k, n) {
    R(0, 0, 16, 16, "#fff1dc"); R(3, 4, 9, 9, "#2b2230"); R(4, 5, 7, 7, "#fff"); R(12, 6, 2, 1, "#2b2230"); R(13, 7, 1, 3, "#2b2230"); R(12, 10, 2, 1, "#2b2230");
    const h = Math.round(7 * k / (n - 1)); R(4, 12 - h, 7, h, "#8a5a34");
    if (k === n - 1) { R(6, 1, 1, 2, "#cfc6bb"); R(9, 0, 1, 3, "#cfc6bb"); }
  },
};
function storyPic(kind, k, n) {
  const c = document.createElement("canvas"); c.width = c.height = 16;
  const x = c.getContext("2d"); PX_STORY[kind]((X, Y, W, H, col) => { x.fillStyle = col; x.fillRect(X, Y, W, H); }, k, n);
  return c.toDataURL();
}
function orderPx(ctx) {
  return new Promise((resolve) => {
    const H = mgHard(), n = H >= 2 ? 5 : 4, rounds = 2, kinds = shuffle(Object.keys(PX_STORY)).slice(0, rounds);
    const ui = mgFrame("video", ctx, { ins: "Tap the pictures in order.", seconds: 30 * rounds });
    let r = 0, next = 1, miss = 0, over = false; const scores = [];
    const finish = () => {
      if (over) return; over = true; ui.stop();
      while (scores.length < rounds) scores.push(scores.length === r ? (next - 1) / (n - 1) * 0.6 : 0);
      setTimeout(() => resolve(scores.reduce((a, c) => a + c, 0) / rounds), 600);
    };
    const show = () => {
      const pics = Array.from({ length: n }, (_, k) => storyPic(kinds[r], k, n)), order = shuffle(Array.from({ length: n - 1 }, (_, i) => i + 1));
      next = 1; miss = 0;
      ui.body.innerHTML = `<p class="m2-q">Clip ${r + 1} of ${rounds}</p>
        <div class="m2-reel px n${n}">${pics.map((p, i) => `<div class="m2-slot ${i ? "" : "on"}" data-s="${i}">${i ? `<small>${i + 1}</small>` : `<img src="${p}" alt="">`}</div>`).join("")}</div>
        <p class="m2-q">What comes next?</p>
        <div class="m2-frames px">${order.map((k) => `<button class="m2-frame" data-k="${k}"><img src="${pics[k]}" alt=""></button>`).join("")}</div>`;
      const slots = [...ui.body.querySelectorAll(".m2-slot")];
      ui.body.querySelectorAll(".m2-frame").forEach((el) => el.onclick = () => {
        if (over || el.classList.contains("used")) return;
        if (+el.dataset.k !== next) { miss++; sfx("bad"); el.classList.remove("no"); void el.offsetWidth; el.classList.add("no"); return; }
        slots[next].innerHTML = `<img src="${pics[next]}" alt="">`; slots[next].classList.add("on"); el.classList.add("used"); next++; sfx("ok");
        if (next === n) {
          scores.push(Math.max(0.5, 1 - miss * 0.1)); r++;
          ui.body.querySelector(".m2-reel").classList.add("done");
          if (r >= rounds) finish(); else setTimeout(() => { if (!over) show(); }, 800);
        }
      });
    };
    ui.hint(() => { glow(ui.body.querySelector(`.m2-frame[data-k="${next}"]`)); return "Look at the first picture, then find the one that comes right after it."; });
    show(); ui.start(finish);
  });
}
NEW_MG.video.order = (ctx) => onPhone() ? orderPx(ctx) : new Promise((resolve) => {
  const H = mgHard(), rounds = H >= 2 ? 3 : 2;
  const pool = STORIES.filter((st) => (H === 0 ? st.length === 4 : H === 1 ? st.length <= 5 : H === 2 ? st.length >= 4 : st.length >= 5));
  const reels = shuffle(pool).slice(0, rounds);
  const ui = mgFrame("video", ctx, { ins: "Click the frames in story order.", seconds: 22 * rounds });
  let r = 0, next = 0, miss = 0, over = false, frames = [];
  const scores = [];
  const finish = () => {
    if (over) return; over = true; ui.stop();
    while (scores.length < rounds) scores.push(scores.length === r ? next / reels[r].length * 0.6 : 0);
    setTimeout(() => resolve(scores.reduce((a, c) => a + c, 0) / rounds), 600);
  };
  const show = () => {
    const st = reels[r]; next = 0; miss = 0; frames = shuffle(st);
    ui.body.innerHTML = `<p class="m2-q">Clip ${r + 1} of ${rounds}</p>
      <div class="m2-reel">${st.map((_, i) => `<div class="m2-slot" data-s="${i}"><small>${i + 1}</small></div>`).join("")}</div>
      <div class="m2-frames">${frames.map((f, i) => `<button class="m2-frame" data-i="${i}">${f}</button>`).join("")}</div>`;
    const els = [...ui.body.querySelectorAll(".m2-frame")], slots = [...ui.body.querySelectorAll(".m2-slot")];
    els.forEach((el) => el.onclick = () => {
      if (over || el.classList.contains("used")) return;
      if (frames[+el.dataset.i] === st[next]) {
        slots[next].innerHTML = `<span>${st[next]}</span>`; slots[next].classList.add("on"); el.classList.add("used"); next++; sfx("ok");
        if (next === st.length) {
          scores.push(Math.max(0, 1 - miss * 0.2)); r++;
          ui.body.querySelector(".m2-reel").classList.add("done");
          if (r >= rounds) finish(); else setTimeout(() => { if (!over) show(); }, 650);
        }
      } else { miss++; sfx("bad"); el.classList.remove("no"); void el.offsetWidth; el.classList.add("no"); }
    });
  };
  ui.hint(() => {
    const st = reels[r]; if (!st) return "";
    const i = frames.findIndex((f) => f === st[next]); if (i >= 0) glow(ui.body.querySelectorAll(".m2-frame")[i]);
    return "Think about what happens first, then what comes after.";
  });
  show(); ui.start(finish);
});

// ---------------------------------------------------------------- 📅 Sprint Fit (plan): pack every developer's day exactly
NEW_MG.plan.fit = (ctx) => new Promise((resolve) => {
  const PX = onPhone(), H = mgHard(), S = [6, 6, 7, 8][H], CELL = PX ? Math.floor((Math.min(innerWidth, 460) - 56) / S) : S >= 8 ? 50 : 56, devs = Object.keys(DEV_SKILLS);
  const COL = [null, "#f6d27a", "#8fd0b0", "#9fb8f2", "#e9a6c0"], ICONS = ["🧾", "🔧", "🧩", "📊", "🔌", "🎨", "🐛", "🗄️", "📱", "🔒"];
  const blocks = []; let id = 0;
  devs.forEach(() => { let left = S; while (left > 0) { const L = Math.min(left, 1 + Math.floor(Math.random() * 4)); blocks.push({ id: id++, len: L, to: null, ic: PX ? "" : pick(ICONS) }); left -= L; } });
  const order = shuffle(blocks.map((b) => b.id)), rows = Object.fromEntries(devs.map((d) => [d, []]));
  const used = (d) => rows[d].reduce((t, i) => t + blocks[i].len, 0);
  let sel = null, fails = 0, over = false;
  const ui = mgFrame("plan", ctx, { ins: "Fill every row exactly.", seconds: 60 + 8 * H });
  const full = () => devs.filter((d) => used(d) === S).length;
  const finish = () => { if (over) return; over = true; ui.stop(); const f = full(); setTimeout(() => resolve(f === devs.length ? clamp(1 - fails * 0.05, 0.6, 1) : f / devs.length * 0.85), 600); };
  const blk = (b) => `<button class="m2-blk ${sel === b.id ? "sel" : ""}" data-b="${b.id}" style="width:${b.len * CELL - 6}px;background:${COL[b.len]}">${b.ic}<i>${b.len}h</i></button>`;
  const render = () => {
    ui.body.innerHTML = `<div class="m2-fit">${devs.map((d) => `<div class="m2-row ${used(d) === S ? "full" : ""}" data-d="${d}">
        <div class="m2-who"><img src="${portraitURL(d)}" alt=""><b>${d}</b></div>
        <div class="m2-track" style="width:${S * CELL}px;background-size:${CELL}px 100%">${rows[d].map((i) => blk(blocks[i])).join("")}</div>
        <span class="m2-left">${used(d) === S ? "✓" : `${S - used(d)}h`}</span></div>`).join("")}</div>
      <div class="m2-pool">${order.filter((i) => blocks[i].to === null).map((i) => blk(blocks[i])).join("") || `<span class="m2-q">All tasks placed!</span>`}</div>`;
    ui.body.querySelectorAll(".m2-blk").forEach((el) => el.onclick = (e) => {
      e.stopPropagation(); if (over) return;
      const b = blocks[+el.dataset.b];
      if (b.to) { rows[b.to] = rows[b.to].filter((i) => i !== b.id); b.to = null; sel = b.id; sfx("step"); }
      else { sel = sel === b.id ? null : b.id; sfx("pop"); }
      render();
    });
    ui.body.querySelectorAll(".m2-row").forEach((row) => row.onclick = () => {
      if (over || sel === null) return;
      const d = row.dataset.d, b = blocks[sel];
      if (used(d) + b.len > S) { fails++; sfx("bad"); row.classList.remove("no"); void row.offsetWidth; row.classList.add("no"); return; }
      rows[d].push(b.id); b.to = d; sel = null; sfx("ok"); render();
      if (full() === devs.length) finish();
    });
  };
  ui.hint(() => {
    if (sel !== null) { const d = devs.find((dd) => used(dd) + blocks[sel].len <= S && (S - used(dd) - blocks[sel].len === 0 || S - used(dd) - blocks[sel].len >= 1)); if (d) glow(ui.body.querySelector(`.m2-row[data-d="${d}"]`)); }
    return "Place the biggest blocks first, then fill the gaps with small ones.";
  });
  render(); ui.start(finish);
});

// ---------------------------------------------------------------- 🔬 Pixel Check (spot): find the wrong pixels
NEW_MG.spot.pixel = (ctx) => new Promise((resolve) => {
  const PX = onPhone(), H = mgHard(), N = PX ? 6 : [6, 6, 7, 8][H], n = PX ? [3, 3, 4, 4][H] : [3, 3, 4, 5][H], BG = "#f6f1ea";
  const CS = PX ? Math.max(26, Math.min(44, Math.floor((Phone.H - 410) / 2 / N), Math.floor((innerWidth - 60) / N))) : N <= 6 ? 40 : N === 7 ? 36 : 32;
  const rgb = (c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16)), far = (a, c) => Math.hypot(...rgb(a).map((v, k) => v - rgb(c)[k])) > 90;
  const cols = [];                                   // three colours that are easy to tell apart (and apart from the background)
  for (const c of [...MOODS[ctx.brief.mood].palette, "#3a2e3f", "#f2a65a", "#7aa7e8", "#e8705a"]) if (cols.length < 3 && far(c, BG) && cols.every((d) => far(c, d))) cols.push(c);
  const grid = new Array(N * N).fill(BG), half = Math.ceil(N / 2);
  for (let y = 0; y < N; y++) for (let x = 0; x < half; x++) { const v = Math.random() < 0.58 ? pick(cols) : BG; grid[y * N + x] = v; grid[y * N + (N - 1 - x)] = v; }
  const wrong = shuffle([...grid.keys()]).slice(0, n), build = grid.slice();
  wrong.forEach((i) => { build[i] = pick([BG, ...cols].filter((c) => c !== grid[i])); });
  const ui = mgFrame("spot", ctx, { ins: `Click the ${n} wrong pixels on the right.`, seconds: 45 });
  const cell = (c, i, click) => `<${click ? "button" : "div"} class="m2-px" data-i="${i}" style="background:${c}"></${click ? "button" : "div"}>`;
  ui.body.innerHTML = `<div class="m2-pix"><figure><div class="m2-grid" style="grid-template-columns:repeat(${N},${CS}px)">${grid.map((c, i) => cell(c, i, false)).join("")}</div><figcaption>Design</figcaption></figure>
    <figure><div class="m2-grid click" style="grid-template-columns:repeat(${N},${CS}px)">${build.map((c, i) => cell(c, i, true)).join("")}</div><figcaption>Build — click what's wrong</figcaption></figure></div>
    <p class="m2-count">Found <b>0</b>/${n}</p>`;
  const els = [...ui.body.querySelectorAll(".m2-grid.click .m2-px")], found = new Set();
  let miss = 0, over = false;
  const finish = () => { if (over) return; over = true; ui.stop(); wrong.forEach((i) => els[i].classList.add(found.has(i) ? "ok" : "late")); setTimeout(() => resolve(clamp(found.size / n - miss * 0.05, 0, 1)), 700); };
  els.forEach((el) => el.onclick = () => {
    if (over) return; const i = +el.dataset.i;
    if (found.has(i)) return;
    if (wrong.includes(i)) { found.add(i); el.classList.add("ok"); sfx("ok"); ui.body.querySelector(".m2-count b").textContent = found.size; if (found.size === n) finish(); }
    else { miss++; sfx("bad"); el.classList.remove("no"); void el.offsetWidth; el.classList.add("no"); }
  });
  ui.hint(() => { const i = wrong.find((w) => !found.has(w)); if (i != null) glow(els[i]); return "Go row by row, left to right."; });
  ui.start(finish);
});

// ---------------------------------------------------------------- 🃏 Match the Pairs (code): flip-card memory
const TECH_PX = ["monitor", "bug", "lock", "j_std", "agency", "saves", "gear", "robot", "battery", "database", "chat", "bulb"];
const TECH = ["💻", "🐛", "🖱️", "⌨️", "🧠", "🔒", "☁️", "📦", "🚀", "🧪", "💾", "🛠️"];
NEW_MG.code.pairs = (ctx) => new Promise((resolve) => {
  const PX = onPhone(), H = mgHard(), P = PX ? (H >= 3 ? 8 : 6) : [6, 6, 7, 8][H], cols = P === 7 ? 7 : 4;
  const deck = shuffle(shuffle(PX ? TECH_PX.map((k) => Shop.icon(k)) : TECH).slice(0, P).flatMap((e) => [e, e])).map((e, i) => ({ e, i, open: false, done: false }));
  const ui = mgFrame("code", ctx, { ins: "Find all the pairs.", seconds: [55, 55, 60, 65][H] });
  ui.body.innerHTML = `<div class="m2-pairs" style="grid-template-columns:repeat(${cols},1fr)">${deck.map((c) => `<button class="m2-card" data-i="${c.i}"><span class="f">${c.e}</span><span class="b">&lt;/&gt;</span></button>`).join("")}</div>
    <p class="m2-count">Pairs <b>0</b>/${P}</p>`;
  const els = [...ui.body.querySelectorAll(".m2-card")];
  let first = null, lock = false, got = 0, flips = 0, over = false;
  const finish = () => { if (over) return; over = true; ui.stop(); setTimeout(() => resolve(got === P ? clamp(1 - Math.max(0, flips - P * 1.6) * 0.04, 0.5, 1) : got / P * 0.85), 600); };
  els.forEach((el) => el.onclick = () => {
    const c = deck[+el.dataset.i];
    if (over || lock || c.open || c.done) return;
    c.open = true; el.classList.add("open"); sfx("pop");
    if (!first) { first = c; return; }
    const a = first; first = null; flips++;
    if (a.e === c.e) {
      a.done = c.done = true; els[a.i].classList.add("done"); el.classList.add("done"); got++; sfx("ok");
      ui.body.querySelector(".m2-count b").textContent = got; if (got === P) finish();
    } else { lock = true; setTimeout(() => { a.open = c.open = false; els[a.i].classList.remove("open"); el.classList.remove("open"); lock = false; }, 750); }
  });
  ui.hint(() => {
    const a = deck.find((c) => !c.done && !c.open), b = a && deck.find((c) => c !== a && c.e === a.e && !c.done);
    if (a && b) [a, b].forEach((c) => { els[c.i].classList.add("peek"); setTimeout(() => els[c.i].classList.remove("peek"), 900); });
    return "Peek! Those two are a pair.";
  });
  ui.start(finish);
});

// ---------------------------------------------------------------- 🫧 Hashtag Pop (post): pop only the hashtags that fit the vibe
NEW_MG.post.hashtags = (ctx) => new Promise((resolve) => {
  const H = mgHard(), b = ctx.brief, good = [...MOODS[b.mood].words, AUDIENCES[b.audience].word];
  const bad = [...Object.keys(MOODS).filter((m) => m !== b.mood).flatMap((m) => MOODS[m].words), ...Object.keys(AUDIENCES).filter((a) => a !== b.audience).map((a) => AUDIENCES[a].word)];
  const PX = onPhone(), total = PX ? 10 + 2 * H : 14 + 3 * H, gap = PX ? 1500 - 100 * H : 1000 - 130 * H;
  let speed = PX ? 44 + 8 * H : 70 + 22 * H;
  const seq = shuffle(Array.from({ length: total }, (_, i) => i < Math.round(total / 2))), goodTotal = seq.filter(Boolean).length;
  const ui = mgFrame("post", ctx, { ins: "Pop the hashtags that fit the vibe." });
  const chips = `<div class="m2-chips">${good.map((w) => `<i>#${w}</i>`).join("")}</div>`;
  ui.body.innerHTML = `<div class="m2-vibe"><span>${MOOD_EMOJI[b.mood]}</span><div><b>${b.business}</b><small>${MOODS[b.mood].words[0]} · for ${AUDIENCES[b.audience].word}</small></div>${H <= 1 || PX ? chips : ""}</div>
    <div class="m2-sky"></div><p class="m2-count">❤️ <b class="g">0</b>/${goodTotal} &nbsp; ✖ <b class="x">0</b></p>`;
  const sky = ui.body.querySelector(".m2-sky"), SH = PX ? Math.max(260, Phone.H - 470) : 330, live = [];
  if (PX) sky.style.height = SH + "px";
  let spawned = 0, pops = 0, badPops = 0, over = false, last = performance.now(), t = 0, nextAt = 500;
  const finish = () => { if (over) return; over = true; live.forEach((x) => x.el.remove()); setTimeout(() => resolve(clamp(pops / goodTotal - badPops * (PX ? 0.05 : 0.1), 0, 1)), 500); };
  const spawn = () => {
    const ok = seq[spawned++], w = pick(ok ? good : bad), el = document.createElement("button");
    el.className = "m2-bub"; el.textContent = "#" + w; sky.appendChild(el);
    const W = sky.clientWidth || 700, bub = { el, ok, x: 8 + Math.random() * Math.max(10, W - el.offsetWidth - 16), y: SH, ph: Math.random() * 6.3, gone: false };
    el.onclick = () => {
      if (over || bub.gone) return; bub.gone = true;
      if (ok) { pops++; sfx("ok"); } else { badPops++; sfx("bad"); }
      el.classList.add(ok ? "pop" : "nope"); setTimeout(() => el.remove(), 300);
      ui.body.querySelector(".m2-count .g").textContent = pops; ui.body.querySelector(".m2-count .x").textContent = badPops;
    };
    live.push(bub);
  };
  const frame = (now) => {
    if (over) return;
    if (!sky.isConnected) { over = true; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt * 1000;
    if (spawned < total && t >= nextAt) { spawn(); nextAt = t + gap * rand(0.7, 1.25); }
    for (let i = live.length - 1; i >= 0; i--) {
      const x = live[i];
      if (x.gone) { live.splice(i, 1); continue; }
      x.y -= speed * dt; x.ph += dt * 2.2;
      x.el.style.transform = `translate(${x.x + Math.sin(x.ph) * 10}px, ${x.y}px)`;
      if (x.y < -50) { x.el.remove(); live.splice(i, 1); }
    }
    if (spawned >= total && !live.length) return finish();
    requestAnimationFrame(frame);
  };
  ui.hint(() => {
    if (!ui.body.querySelector(".m2-chips")) ui.body.querySelector(".m2-vibe").insertAdjacentHTML("beforeend", chips);
    speed *= 0.8; return "Pop these words. Bubbles float a bit slower now.";
  });
  requestAnimationFrame(frame);
});

// each game's own function stays in charge of its older variants; the new ones are routed here
for (const [g, vs] of Object.entries(NEW_MG)) { const base = MG[g]; MG[g] = (ctx) => (vs[ctx.variant] ? vs[ctx.variant](ctx) : base(ctx)); }

// ================================================================== Ping pong (break time, no score)
// A tall table seen from above, drawn on a small pixel grid: they play from the top, you from the bottom.
// You steer your paddle with the slider under the table (or drag on the table, or the arrow keys). Be under the ball when it
// reaches you and it goes back; dead centre = a smash, which they rarely return.
MG.pong = function (who) {
  return new Promise((resolve) => {
    const me = G.save.char;
    const card = showModal(`<div class="mg-head"><div class="pp"></div><div><h3>🏓 Ping pong vs ${who}</h3>
      <div class="ins">Slide your paddle under the ball. First to 3 wins.</div></div></div>
      <div class="pp2">
        <div class="pp2-p them"><i class="pp2-f"></i><b>${who}</b><em>0</em></div>
        <div class="pp2-t"><canvas width="180" height="260"></canvas><div class="pp2-say" hidden></div></div>
        <div class="pp2-p you"><i class="pp2-f"></i><b>You</b><em>0</em></div>
        <input class="pp2-sl" type="range" min="28" max="152" step="0.5" value="90" aria-label="Your paddle">
      </div>`);
    card.querySelector(".pp").appendChild(portraitCanvas(G.img[who], 56));
    card.querySelector(".them .pp2-f").appendChild(portraitCanvas(G.img[who], 32));
    card.querySelector(".you .pp2-f").appendChild(portraitCanvas(G.img[me], 32));
    const cv = card.querySelector(".pp2-t canvas"), x = cv.getContext("2d"), sayEl = card.querySelector(".pp2-say"), sl = card.querySelector(".pp2-sl");
    x.imageSmoothingEnabled = false;
    // the table on the grid (180 x 260)
    const T = { l: 18, r: 162, t: 22, b: 230 }, NET = 126, ME_Y = 220, THEM_Y = 32, REACH = 13;
    let you = 0, them = 0, over = false, last = performance.now();
    let dir = 1, t = 0, dur = 1.5, x0 = 90, x1 = 90, rally = 0, smash = false, wait = 1, swing = 0, myX = 90, opX = 90, sayT = 0, flash = 0, keyDir = 0;
    const R = (v) => Math.round(v);
    const say = (txt, cls) => { sayEl.textContent = txt; sayEl.className = `pp2-say ${cls || ""}`; sayEl.hidden = false; sayT = 0.9; };
    const ballY = () => (dir > 0 ? THEM_Y + (ME_Y - THEM_Y) * t : ME_Y - (ME_Y - THEM_Y) * t);
    const ballX = () => x0 + (x1 - x0) * t;
    const shot = (d, fast) => {                       // a new ball flies from one end to the other
      x0 = ballX(); dir = d; t = 0; x1 = T.l + 16 + Math.random() * (T.r - T.l - 32);
      dur = Math.max(0.62, 1.5 - rally * 0.09 - (fast ? 0.25 : 0));
    };
    const serve = (towards) => { rally = 0; smash = false; x0 = x1 = 90; t = 0; dir = towards; wait = 0.9; say("Ready…", "soft"); shot(towards); x0 = 90; };
    const score = () => { card.querySelector(".them em").textContent = them; card.querySelector(".you em").textContent = you; };
    const point = (mine) => {
      if (mine) you++; else them++;
      sfx(mine ? "ok" : "bad"); score();
      card.querySelector(mine ? ".you" : ".them").classList.remove("pop"); void cv.offsetWidth;
      card.querySelector(mine ? ".you" : ".them").classList.add("pop");
      if (you >= 3 || them >= 3) {
        over = true; removeEventListener("keydown", onKey); removeEventListener("keyup", onKey);
        say(you > them ? "You win!" : `${who} wins`, you > them ? "good" : "bad"); sayT = 9;
        setTimeout(() => { closeModal(); resolve(you > them); }, 1300);
      } else { serve(mine ? -1 : 1); say(mine ? "Point!" : "Missed", mine ? "good" : "bad"); }
    };
    // ---- your paddle: the slider, a finger on the table, or the arrow keys
    const setX = (v) => { myX = clamp(v, 28, 152); sl.value = myX; };
    sl.addEventListener("input", () => { myX = +sl.value; });
    const fromTable = (e) => { const r = cv.getBoundingClientRect(); setX((e.clientX - r.left) / r.width * 180); };
    cv.addEventListener("pointerdown", (e) => { cv.setPointerCapture(e.pointerId); fromTable(e); });
    cv.addEventListener("pointermove", (e) => { if (e.buttons || e.pointerType === "touch") fromTable(e); });
    const onKey = (e) => { if (e.code === "ArrowLeft" || e.code === "ArrowRight") { e.preventDefault(); keyDir = e.type === "keyup" ? 0 : e.code === "ArrowLeft" ? -1 : 1; } };
    addEventListener("keydown", onKey); addEventListener("keyup", onKey);
    const fitSlider = () => { const w = cv.getBoundingClientRect().width; if (w) sl.style.width = Math.round(w * 124 / 180 + 46) + "px"; };   // the slider spans exactly where the paddle can go
    const reach = () => {                              // the ball got to you: were you under it?
      const d = Math.abs(ballX() - myX);
      if (d > REACH) return false;
      rally++; smash = d <= 4; swing = 0.16; flash = 0.15;
      say(smash ? "Smash!" : "Nice", smash ? "good" : ""); sfx("pop");
      shot(-1, smash); return true;
    };
    // ---- pixel drawing helpers
    const rect = (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(R(a), R(b), R(w), R(h)); };
    const disc = (cx, cy, r, c) => { x.fillStyle = c; for (let dy = -r; dy <= r; dy++) { const w = Math.floor(Math.sqrt(r * r - dy * dy + r * 0.8)); x.fillRect(R(cx) - w, R(cy) + dy, w * 2 + 1, 1); } };
    const paddle = (cx, cy, up, lift) => {            // a red round paddle with a wooden handle (pointing away from the table)
      const y = cy - lift;
      rect("#2b2230", cx - 2, up ? y + 7 : y - 15, 5, 9); rect("#b06a2c", cx - 1, up ? y + 8 : y - 14, 3, 7);
      disc(cx, y, 9, "#2b2230"); disc(cx, y, 8, "#e8322c"); disc(cx - 2, y - 2, 4, "#ff6a5c"); rect("#ffb3a8", cx - 4, y - 5, 2, 2);
    };
    const frame = (now) => {
      if (!card.isConnected) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!over) {
        if (wait > 0) wait -= dt;
        else {
          t += dt / dur;
          if (dir < 0 && t >= 1) {                    // it reached them: they return it, less often the longer it goes (and rarely after a smash)
            const keep = Math.max(0.2, 0.92 - rally * 0.1 - (smash ? 0.35 : 0));
            if (Math.random() < keep) { sfx("tick"); smash = false; shot(1); } else point(true);
          } else if (dir > 0 && t >= 1 && reach()) { /* back it goes */ }
          else if (dir > 0 && t >= 1.12) point(false);              // it went past you
        }
      }
      swing = Math.max(0, swing - dt); flash = Math.max(0, flash - dt);
      if (keyDir) setX(myX + keyDir * 170 * dt);
      fitSlider();
      if (sayT > 0) { sayT -= dt; if (sayT <= 0) sayEl.hidden = true; }
      const by = ballY(), bx = ballX();
      opX += ((dir < 0 ? bx : 90) - opX) * Math.min(1, dt * 7);
      // ---- the table
      x.clearRect(0, 0, 180, 260);
      rect("rgba(43,34,48,.18)", T.l + 4, T.t + 6, T.r - T.l, T.b - T.t + 6);                  // its shadow
      rect("#2b2230", T.l - 2, T.t - 2, T.r - T.l + 4, T.b - T.t + 10);                       // outline + front edge
      rect("#24509e", T.l, T.b, T.r - T.l, 6);
      rect("#3a74d6", T.l, T.t, T.r - T.l, T.b - T.t);
      rect("#4c86e6", T.l, T.t, T.r - T.l, 2);
      rect("#fff8ef", T.l + 3, T.t + 3, T.r - T.l - 6, 2); rect("#fff8ef", T.l + 3, T.b - 5, T.r - T.l - 6, 2);
      rect("#fff8ef", T.l + 3, T.t + 3, 2, T.b - T.t - 6); rect("#fff8ef", T.r - 5, T.t + 3, 2, T.b - T.t - 6);
      rect("rgba(255,248,239,.7)", 89, T.t + 5, 2, T.b - T.t - 10);
      // where the ball will cross your end: a small yellow mark, once it is past the net
      if (dir > 0 && wait <= 0 && by > NET && !over) { const lx = x1; rect("#ffd23f", lx - 6, ME_Y - 1, 12, 2); rect("#ffd23f", lx - 1, ME_Y - 5, 2, 10); }
      // the net
      rect("#2b2230", T.l - 6, NET - 2, T.r - T.l + 12, 6); rect("#e9e4f0", T.l - 5, NET - 1, T.r - T.l + 10, 3);
      for (let i = T.l - 3; i < T.r + 4; i += 4) rect("#b9b0c8", i, NET, 1, 1);
      rect("#2b2230", T.l - 8, NET - 4, 4, 9); rect("#2b2230", T.r + 4, NET - 4, 4, 9);
      // the ball: a shadow on the table, the ball above it (it bounces once on the far half)
      if (!over || sayT > 0) {
        const hgt = wait > 0 ? 6 : t < 0.68 ? Math.sin(Math.PI * t / 0.68) * 18 : Math.sin(Math.PI * Math.min(1, (t - 0.68) / 0.32)) * 9;
        if (by > T.t - 4 && by < T.b + 14) rect("rgba(20,30,70,.35)", bx - 3, by - 1, 6, 3);
        rect("#2b2230", bx - 3, by - hgt - 3, 6, 6); rect("#fff8ef", bx - 2, by - hgt - 2, 4, 4); rect("#ffffff", bx - 2, by - hgt - 2, 2, 2);
      }
      // the paddles (yours lifts when you swing)
      paddle(opX, THEM_Y - 4, false, 0);
      paddle(myX, ME_Y + 6, true, swing > 0 ? 6 : 0);
      if (flash > 0) disc(myX, ME_Y + 6 - 6, 14, `rgba(255,248,239,${flash * 3})`);
      requestAnimationFrame(frame);
    };
    serve(1);
    requestAnimationFrame(frame);
  });
};
