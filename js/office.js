// Office Days — the office makeover: floors, wall paint, desk colours and wall art.
// The map itself is never redrawn by hand: tools/build_makeover.py marks where the floor, the wall blocks and the
// desk tops are (assets/style/mask.png: what each pixel is, how bright the colour goes on, how much of it) and this
// file repaints those pixels, so outlines and shadows stay and edges come out clean. Loaded after shop.js.
"use strict";

// price = what it costs · lvl = level you need to buy it. Things without a price are Road gifts: ROAD (progress.js)
// says which level hands them over, and load() writes that level into `road`
const STYLES = {
  floor: [
    { id: "concrete", name: "Concrete" },
    { id: "sand", name: "Warm Sand", c: [236, 212, 172], price: 150, lvl: 1 },
    { id: "mint", name: "Mint Tiles", c: [176, 226, 204], price: 200, lvl: 2 },
    { id: "blush", name: "Blush Tiles", c: [246, 196, 204], price: 250, lvl: 3 },
    { id: "oak", name: "Oak Planks", pat: "oak" },   // Road gift, level 4
    { id: "sky", name: "Sky Tiles", c: [170, 206, 244], price: 250, lvl: 5 },
    { id: "checker", name: "Checkers", pat: "checker", price: 600, lvl: 6 },
    { id: "honey", name: "Honey Tiles", c: [250, 208, 110] },   // Road gift, level 8
    { id: "midnight", name: "Midnight", c: [70, 76, 122], price: 500, lvl: 9 },
    { id: "terrazzo", name: "Terrazzo", pat: "terrazzo" },   // Road gift, level 10
    { id: "grass", name: "Indoor Lawn", pat: "grass" },   // Road gift, level 14
    { id: "carpet", name: "Royal Carpet", pat: "carpet" },   // Road gift, level 18
    { id: "gold", name: "Golden Floor", pat: "goldfloor" },   // Road gift, level 19
  ],
  wall: [
    { id: "charcoal", name: "Charcoal" },
    { id: "forest", name: "Forest Green", c: [62, 122, 92], price: 200, lvl: 2 },
    { id: "navy", name: "Navy Blue", c: [52, 78, 150] },   // Road gift, level 3
    { id: "terracotta", name: "Terracotta", c: [206, 106, 74], price: 250, lvl: 4 },
    { id: "plum", name: "Plum", c: [126, 70, 140], price: 300, lvl: 6 },
    { id: "cream", name: "Cream", c: [240, 226, 200], price: 350, lvl: 7 },
    { id: "pink", name: "Hot Pink", c: [240, 96, 150], price: 600, lvl: 9 },
    { id: "brick", name: "Red Brick", pat: "brick" },   // Road gift, level 11
    { id: "black", name: "Jet Black", c: [40, 38, 50], price: 500, lvl: 13 },
    { id: "royal", name: "Royal Purple", c: [112, 70, 220] },   // Road gift, level 15
    { id: "gold", name: "Legend Gold", c: [246, 190, 60] },   // Road gift, level 20
  ],
  desk: [
    { id: "black", name: "Black" },
    { id: "oak", name: "Oak Desks", pat: "deskwood", price: 350, lvl: 3 },
    { id: "pink", name: "Bubblegum", c: [248, 150, 190], price: 400, lvl: 5 },
    { id: "white", name: "Snow White", c: [236, 234, 230] },   // Road gift, level 6
    { id: "mint", name: "Fresh Mint", c: [130, 214, 178], price: 400, lvl: 7 },
    { id: "blue", name: "Ocean Blue", c: [84, 150, 236], price: 450, lvl: 9 },
    { id: "red", name: "Racing Red", c: [226, 72, 72], price: 500, lvl: 11 },
    { id: "gold", name: "Solid Gold", c: [250, 200, 70] },   // Road gift, level 17
  ],
};
const STYLE_DEFAULT = { floor: "concrete", wall: "charcoal", desk: "black" };
const STYLE_WORD = { floor: "floor", wall: "wall paint", desk: "desks", art: "wall art" };
// where each door's "floor seen through the open doorway" picture is cut from (same offsets as the asset tool)
const DOOR_SRC = { office1: [0, 103], office2: [0, 103], kitchen: [80, 0], lounge: [0, 60], entrance: [0, 30], office3: [-40, 0], wc1: [-30, 0], wc2: [-30, 0], meeting: [0, 70], front2: [0, 30] };

// ---------------------------------------------------------------- patterns: small tiles that repeat
function rng(seed) { let s = seed; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
function tileCanvas(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x, w, h); return c; }
function planks(w, h, row, cols, line, seed) {
  return tileCanvas(w, h, (x) => {
    const r = rng(seed);
    for (let y = 0, k = 0; y < h; y += row, k++) {
      const off = (k * 67) % w;
      for (let px = -w; px < w * 2; px += w / 2) {
        const x0 = px + off;
        x.fillStyle = cols[Math.floor(r() * cols.length)]; x.fillRect(x0, y, w / 2, row);
        x.fillStyle = "rgba(255,255,255,.10)"; x.fillRect(x0, y + 1, w / 2, 2);
        x.fillStyle = line; x.fillRect(x0, y, 2, row);
        x.fillStyle = "rgba(60,30,10,.16)"; for (let i = 0; i < 3; i++) x.fillRect(x0 + 6 + r() * (w / 2 - 30), y + 5 + Math.floor(r() * (row - 9)), 10 + r() * 22, 1);
      }
      x.fillStyle = line; x.fillRect(0, y + row - 2, w, 2);
    }
  });
}
const PATTERNS = {
  oak: () => planks(192, 96, 24, ["#d9a066", "#cf9459", "#e0ab72", "#c98b52"], "#9a6434", 7),
  deskwood: () => planks(160, 60, 20, ["#e0b078", "#d6a26a", "#e8bb86"], "#a8743c", 11),
  checker: () => tileCanvas(192, 192, (x) => { x.fillStyle = "#f4f1ea"; x.fillRect(0, 0, 192, 192); x.fillStyle = "#3a3644"; x.fillRect(0, 0, 96, 96); x.fillRect(96, 96, 96, 96); }),
  terrazzo: () => tileCanvas(160, 160, (x, w, h) => {
    x.fillStyle = "#f3ead9"; x.fillRect(0, 0, w, h);
    const r = rng(23), cols = ["#eba68c", "#93c9bd", "#f3d27e", "#a3b0e0", "#8d8794", "#efbccb"];
    for (let i = 0; i < 46; i++) {
      const cx = r() * w, cy = r() * h, a = 4 + r() * 7, b = 3 + r() * 4, rot = r() * 3.14; x.fillStyle = cols[Math.floor(r() * cols.length)];
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { x.beginPath(); x.ellipse(cx + dx, cy + dy, a, b, rot, 0, 6.3); x.fill(); }
    }
  }),
  grass: () => tileCanvas(128, 128, (x, w, h) => {
    x.fillStyle = "#6cbf5c"; x.fillRect(0, 0, w, h);
    const r = rng(5);
    for (let i = 0; i < 500; i++) { x.fillStyle = ["#58a94c", "#7fd06c", "#4f9a44", "#93dc7a"][Math.floor(r() * 4)]; x.fillRect(Math.floor(r() * (w - 3)), Math.floor(r() * (h - 8)), 3, 4 + Math.floor(r() * 5)); }
    for (let i = 0; i < 7; i++) { const fx = 8 + r() * (w - 16), fy = 8 + r() * (h - 16); x.fillStyle = i % 2 ? "#fff6c4" : "#ffd0e0"; x.fillRect(fx - 3, fy, 9, 3); x.fillRect(fx, fy - 3, 3, 9); x.fillStyle = "#f2b63c"; x.fillRect(fx, fy, 3, 3); }
  }),
  carpet: () => tileCanvas(128, 128, (x) => {           // deep plum velvet, a faint woven lattice
    x.fillStyle = "#3e2154"; x.fillRect(0, 0, 128, 128);
    const r = rng(9);
    for (let i = 0; i < 1400; i++) { x.fillStyle = r() < 0.5 ? "rgba(255,255,255,.035)" : "rgba(0,0,0,.07)"; x.fillRect(Math.floor(r() * 128), Math.floor(r() * 128), 1, 2); }
    x.fillStyle = "rgba(240,200,130,.09)";
    for (let i = 0; i < 128; i++) { x.fillRect(i, i, 1, 1); x.fillRect(127 - i, i, 1, 1); x.fillRect((i + 64) % 128, i, 1, 1); x.fillRect((191 - i) % 128, i, 1, 1); }
  }),
  goldfloor: () => tileCanvas(128, 128, (x) => {         // brushed champagne gold, big tiles
    const g = x.createLinearGradient(0, 0, 128, 128); g.addColorStop(0, "#dcb86a"); g.addColorStop(0.5, "#c39a4e"); g.addColorStop(1, "#d3ac5f");
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const r = rng(31);
    for (let i = 0; i < 90; i++) { x.fillStyle = r() < 0.5 ? "rgba(255,240,205,.10)" : "rgba(90,60,20,.08)"; x.fillRect(Math.floor(r() * 128), Math.floor(r() * 128), 10 + Math.floor(r() * 40), 1); }
    x.fillStyle = "rgba(255,248,220,.10)"; x.beginPath(); x.moveTo(0, 70); x.lineTo(70, 0); x.lineTo(100, 0); x.lineTo(0, 100); x.fill();   // a soft sheen
    x.fillStyle = "#7d5c26"; x.fillRect(0, 0, 128, 2); x.fillRect(0, 0, 2, 128);
    x.fillStyle = "rgba(255,240,205,.28)"; x.fillRect(2, 2, 126, 1); x.fillRect(2, 2, 1, 126);
  }),
  brick: () => tileCanvas(96, 48, (x) => {
    x.fillStyle = "#e9dcc8"; x.fillRect(0, 0, 96, 48);
    const r = rng(3), cols = ["#b5523c", "#c05e44", "#a94a36", "#bd6a4c"];
    for (let row = 0; row < 2; row++) for (let i = -1; i < 2; i++) { x.fillStyle = cols[Math.floor(r() * 4)]; x.fillRect(i * 48 + row * 24 + 2, row * 24 + 2, 44, 20); x.fillStyle = "rgba(255,255,255,.14)"; x.fillRect(i * 48 + row * 24 + 2, row * 24 + 2, 44, 3); }
  }),
};

const Office = {
  data: null, mask: null, tab: "floor", key: "", pats: {}, sw: {},

  // ---------------------------------------------------------------- loading
  load(jobs) {
    jobs.push(fetch("assets/style/style.json?v=4").then((r) => r.json()).then((d) => {
      Office.data = d;
      d.wallRects = d.wallRects.concat(d.glassRects || []);            // a sign can hang on a glass wall too
      d.art.forEach((a) => { a.road = 0; });
      for (let L = 2; L <= ROAD_MAX; L++) for (const [k, id] of Office.gifts(L)) Office.def(k, id).road = L;
      return Promise.all(d.art.map((a) => loadImg(`assets/style/art/${a.id}.png`).then((i) => { Shop.img[a.id] = i; })));
    }));
    jobs.push(loadImg("assets/style/mask.png?v=4").then((i) => { Office.maskImg = i; }));
  },
  // wall art behaves like decor (your stuff, edit mode), it just hangs on a wall
  artDef(id) { const a = Office.data && Office.data.art.find((x) => x.id === id); return a ? Object.assign(a, { flat: true, wall: true }) : null; },
  def(kind, id) { return kind === "art" ? Office.artDef(id) : STYLES[kind].find((s) => s.id === id); },
  onWall([x0, y0, x1, y1]) { return Office.data.wallRects.some(([a, b, c, d]) => x0 >= a && y0 >= b && x1 <= c && y1 <= d); },

  // ---------------------------------------------------------------- save defaults + Road gifts you already walked past
  init() {
    const sv = G.save;
    sv.style = Object.assign({}, STYLE_DEFAULT, sv.style || {}); sv.styles = sv.styles || {}; sv.gifts = sv.gifts || {};
    for (const k of Object.keys(STYLE_DEFAULT)) if (!Office.owned(k, sv.style[k])) sv.style[k] = STYLE_DEFAULT[k];
    if (!sv.meetV) {                                   // v87: the dark block top left is the meeting room now: what hung there drops into your stuff
      sv.meetV = 1; sv.decor = sv.decor || []; sv.decorBag = sv.decorBag || {};
      const gone = sv.decor.filter((o) => { const d = Shop.decorDef(o.id); if (!d || !d.wall) return false;
        const r = Shop.base(o.id, o.x, o.y); return r[0] < 742 && r[1] < 320 && !Office.onWall(r); });
      for (const o of gone) { sv.decorBag[o.id] = (sv.decorBag[o.id] || 0) + 1; Fresh.add("office:decor:" + o.id); if (Office.artDef(o.id)) Fresh.add("office:art:" + o.id); }
      if (gone.length) {
        sv.decor = sv.decor.filter((o) => !gone.includes(o));
        setTimeout(() => toast(`📦 New meeting room! ${gone.length} thing${gone.length > 1 ? "s" : ""} from that wall dropped into your stuff.`), 2200);
      }
    }
    let late = 0;
    for (let L = 2; L <= Math.min(sv.level || 1, ROAD_MAX); L++) if (!Prog.queue.includes(L)) late += Office.giveLevel(L);   // (a level-up still waiting to be shown hands over its own)
    if (late) setTimeout(() => note(`🎁 ${late} Road reward${late > 1 ? "s" : ""} waiting for you in Office.`), 2600);
    Office.apply();
  },
  gifts(L) { const r = ROAD[L]; return r && r.gift ? r.gift : []; },
  giveLevel(L) {                       // hands over that level's things once; returns how many
    const sv = G.save; if (sv.gifts[L]) return 0;
    sv.gifts[L] = true;
    for (const [kind, id] of Office.gifts(L)) {
      if (kind === "art") sv.decorBag[id] = (sv.decorBag[id] || 0) + 1; else sv.styles[kind + ":" + id] = true;
      Fresh.add(`office:${kind}:${id}`);
    }
    return Office.gifts(L).length;
  },
  unlockAt(L) {                        // things you can buy from this level on get a "new" mark too
    for (const k of Object.keys(STYLES)) for (const it of STYLES[k]) if (it.price && it.lvl === L && L > 1) Fresh.add(`office:${k}:${it.id}`);
    for (const a of Office.data.art) if (!a.road && a.lvl === L && L > 1) Fresh.add(`office:art:${a.id}`);
  },
  owned(kind, id) { return id === STYLE_DEFAULT[kind] || !!G.save.styles[kind + ":" + id]; },

  // ---------------------------------------------------------------- pictures: a small swatch per style, the sprite for art
  pattern(name) {
    if (!Office.pats[name]) { const c = PATTERNS[name](); Office.pats[name] = { c, w: c.width, h: c.height, d: c.getContext("2d").getImageData(0, 0, c.width, c.height).data }; }
    return Office.pats[name];
  },
  pic(kind, id) {
    if (kind === "art") return Shop.img[id].src;
    const key = kind + ":" + id; if (Office.sw[key]) return Office.sw[key];
    const st = Office.def(kind, id), W = 96, H = 72;
    const base = { floor: "rgb(203,202,208)", wall: "rgb(84,82,96)", desk: "rgb(46,45,56)" }[kind];
    const cv = tileCanvas(W, H, (x) => {
      x.imageSmoothingEnabled = false;
      const paint = (x0, y0, w, h) => {
        if (st.fx && kind === "desk" && typeof DESKTOP_FX !== "undefined") {
          const im = x.createImageData(w, h), o = [0, 0, 0];
          for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
            DESKTOP_FX[st.fx](xx * 2 + 400, yy * 2 + 300, o);
            const q = (yy * w + xx) * 4; im.data[q] = o[0]; im.data[q + 1] = o[1]; im.data[q + 2] = o[2]; im.data[q + 3] = 255;
          }
          x.putImageData(im, x0, y0);
        } else if (st.pat) { const p = Office.pattern(st.pat); x.save(); x.beginPath(); x.rect(x0, y0, w, h); x.clip(); x.scale(0.5, 0.5); x.fillStyle = x.createPattern(p.c, "repeat"); x.fillRect(0, 0, W * 2, H * 2); x.restore(); }
        else { x.fillStyle = st.c ? `rgb(${st.c})` : base; x.fillRect(x0, y0, w, h); }
      };
      const ink = "#2b2230";
      if (kind === "floor" && st.fx && typeof FLOOR_FX !== "undefined") {   // a corner of the real floor, at half size
        const im = x.createImageData(W, H), o = [0, 0, 0];
        for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) {
          FLOOR_FX[st.fx](xx * 2 + 1000, yy * 2 + 600, o);
          const q = (yy * W + xx) * 4; im.data[q] = o[0]; im.data[q + 1] = o[1]; im.data[q + 2] = o[2]; im.data[q + 3] = 255;
        }
        x.putImageData(im, 0, 0);
      } else if (kind === "floor") {
        paint(0, 0, W, H);
        if (!st.pat) { x.fillStyle = "rgba(0,0,0,.14)"; for (let i = 1; i < 3; i++) { x.fillRect(i * 32 - 1, 0, 2, H); x.fillRect(0, i * 24 - 1, W, 2); } }
      } else if (kind === "wall" && st.fx && typeof WALL_FX !== "undefined") {   // a little piece of wall, trim and all
        x.fillStyle = "rgb(203,202,208)"; x.fillRect(0, 0, W, H);
        const im = x.createImageData(W, 50), o = [0, 0, 0];
        for (let yy = 0; yy < 50; yy++) for (let xx = 0; xx < W; xx++) {
          WALL_FX[st.fx](xx + 300, yy + 300, yy, 50, xx, W, o);
          const q = (yy * W + xx) * 4; im.data[q] = o[0]; im.data[q + 1] = o[1]; im.data[q + 2] = o[2]; im.data[q + 3] = 255;
        }
        x.putImageData(im, 0, 0); x.fillStyle = ink; x.fillRect(0, 48, W, 4);
      } else if (kind === "wall") {
        x.fillStyle = "rgb(203,202,208)"; x.fillRect(0, 0, W, H); paint(0, 0, W, 50);
        x.fillStyle = "rgba(255,255,255,.16)"; x.fillRect(0, 0, W, 4); x.fillStyle = ink; x.fillRect(0, 48, W, 4);
      } else {
        x.fillStyle = "rgb(203,202,208)"; x.fillRect(0, 0, W, H); x.fillStyle = "rgba(0,0,0,.18)"; x.fillRect(14, 58, 72, 6);
        x.fillStyle = ink; x.fillRect(10, 12, 76, 46); paint(13, 15, 70, 40);
        x.fillStyle = ink; x.fillRect(34, 18, 28, 10); x.fillStyle = "#dfe4ee"; x.fillRect(36, 20, 24, 6);
        x.fillStyle = ink; x.fillRect(32, 36, 32, 12); x.fillStyle = "#c9ccd6"; x.fillRect(34, 38, 28, 8);
      }
      x.strokeStyle = ink; x.lineWidth = 6; x.strokeRect(0, 0, W, H);
    });
    return Office.sw[key] = cv.toDataURL();
  },

  // ---------------------------------------------------------------- the mask, unpacked once
  // kind: 0 thing / 1 floor / 2 wall / 3 desk top / 4 free wooden top · shade, blend: how the new colour goes on ·
  // base: for everything that isn't floor, the y where it meets the floor (straight down). That's its depth:
  // a plant standing higher up than that is BEHIND it, so shop.js cuts the plant where this pixel covers it
  ensure() {
    if (Office.mask || !Office.maskImg) return Office.mask;
    const W = Office.maskImg.width, H = Office.maskImg.height, n = W * H;
    const c = tileCanvas(W, H, (x) => x.drawImage(Office.maskImg, 0, 0)), d = c.getContext("2d").getImageData(0, 0, W, H).data;
    const kind = new Uint8Array(n), shade = new Uint8Array(n), blend = new Uint8Array(n), base = new Uint16Array(n);
    for (let i = 0, j = 0; i < n; i++, j += 4) { kind[i] = Math.round(d[j] / 60); shade[i] = d[j + 1]; blend[i] = d[j + 2]; }
    for (let x = 0; x < W; x++) for (let y = H - 1, b = H; y >= 0; y--) {
      const i = y * W + x;
      if (kind[i] === 1) b = 0; else { if (!b) b = y + 1; base[i] = b; }
    }
    return Office.mask = { kind, shade, blend, base, W, H };
  },
  // the shape of every wall: for each wall pixel, how far down its wall it is (and how tall that wall is), how far along
  // (and how wide). Lets each wall get its own crown, rail, panels and skirting that fit it exactly.
  wallGeo() {
    if (Office.wgeo) return Office.wgeo;
    const { kind, W, H } = Office.ensure(), n = W * H;
    const up = new Uint16Array(n), vh = new Uint16Array(n), left = new Uint16Array(n), hw = new Uint16Array(n);
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
      if (kind[y * W + x] !== 2) continue;
      let e = y; while (e < H && kind[e * W + x] === 2) e++;
      for (let k = y; k < e; k++) { up[k * W + x] = k - y; vh[k * W + x] = e - y; }
      y = e;
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (kind[y * W + x] !== 2) continue;
      let e = x; while (e < W && kind[y * W + e] === 2) e++;
      for (let k = x; k < e; k++) { left[y * W + k] = k - x; hw[y * W + k] = e - x; }
      x = e;
    }
    return Office.wgeo = { up, vh, left, hw };
  },
  kindAt(x, y) { const m = Office.ensure(); x = Math.floor(x); y = Math.floor(y); return m && x >= 0 && y >= 0 && x < m.W && y < m.H ? m.kind[y * m.W + x] : 0; },
  share(r, kinds) {                    // how much of a rectangle lies on these kinds of pixel (0..1)
    let hit = 0, all = 0;
    for (let y = r[1]; y <= r[3]; y += 5) for (let x = r[0]; x <= r[2]; x += 5) { all++; if (kinds.includes(Office.kindAt(x, y))) hit++; }
    return all ? hit / all : 0;
  },

  // ---------------------------------------------------------------- repaint the map
  apply() {
    const st = G.save.style, key = `${st.floor}|${st.wall}|${st.desk}`;
    if (!Office.base) Office.base = G.img.map;                        // the map as it was drawn
    if (Office.key === key || !Office.maskImg) return;
    Office.key = key;
    if (key === "concrete|charcoal|black") { G.img.map = Office.base; return Office.doors(); }
    const W = Office.base.width, H = Office.base.height, n = W * H;
    Office.ensure();
    const cv = Office.cv || (Office.cv = document.createElement("canvas")); cv.width = W; cv.height = H;
    const cx = cv.getContext("2d", { willReadFrequently: true }); cx.drawImage(Office.base, 0, 0);
    const img = cx.getImageData(0, 0, W, H), d = img.data, { kind, shade, blend } = Office.mask, fref = Office.data.ref.floor;
    const F = Office.def("floor", st.floor), Wl = Office.def("wall", st.wall), D = Office.def("desk", st.desk);
    const plan = [null, F, Wl, D].map((s) => s && (s.c || s.pat || s.fx) ? { c: s.c, p: s.pat ? Office.pattern(s.pat) : null } : null);
    const wfx = Wl && Wl.fx && typeof WALL_FX !== "undefined" ? WALL_FX[Wl.fx] : null, wg = wfx ? Office.wallGeo() : null, o = [0, 0, 0];
    const ffx = F && F.fx && typeof FLOOR_FX !== "undefined" ? FLOOR_FX[F.fx] : null;
    const dfx = D && D.fx && typeof DESKTOP_FX !== "undefined" ? DESKTOP_FX[D.fx] : null;
    for (let y = 0, i = 0, j = 0; y < H; y++) for (let x = 0; x < W; x++, i++, j += 4) {
      const k = kind[i]; if (!k) continue;
      const pl = plan[k]; if (!pl) continue;
      const t = blend[i] / 255;
      let s = shade[i] / 200, r, g, b;                                // the mask's own smooth light: flat surfaces, soft shadows, no paint grain
      if (k === 1 && !pl.p && !ffx && t === 1) {                              // a plain floor keeps its tile lines: light straight from the drawing
        s = (d[j] * 0.299 + d[j + 1] * 0.587 + d[j + 2] * 0.114) / fref; if (s > 1.05) s = 1.05;
      }
      if (k === 2 && wfx) { wfx(x, y, wg.up[i], wg.vh[i], wg.left[i], wg.hw[i], o); r = o[0]; g = o[1]; b = o[2]; }
      else if (k === 1 && ffx) { ffx(x, y, o); r = o[0]; g = o[1]; b = o[2]; }
      else if (k === 3 && dfx) { dfx(x, y, o); r = o[0]; g = o[1]; b = o[2]; }
      else if (pl.p) { const q = ((y % pl.p.h) * pl.p.w + (x % pl.p.w)) * 4, pd = pl.p.d; r = pd[q]; g = pd[q + 1]; b = pd[q + 2]; }
      else { r = pl.c[0]; g = pl.c[1]; b = pl.c[2]; }
      d[j] += (r * s - d[j]) * t; d[j + 1] += (g * s - d[j + 1]) * t; d[j + 2] += (b * s - d[j + 2]) * t;   // outlines (t = 0) stay as drawn, soft edges mix
    }
    cx.putImageData(img, 0, 0);
    G.img.map = cv; Office.doors();
  },
  doors() {                            // an open door shows the floor behind it: cut that from the repainted map
    for (const dr of G.doors || []) {
      const off = DOOR_SRC[dr.id]; if (!off || !dr.imgs) continue;
      dr.panels.forEach(([x0, y0, x1, y1], k) => {
        const im = dr.imgs[k]; if (!im) return;
        if (!im.floor0) im.floor0 = im.floor;
        im.floor = G.img.map === Office.base ? im.floor0 : tileCanvas(x1 - x0, y1 - y0, (x) => x.drawImage(G.img.map, x0 + off[0], y0 + off[1], x1 - x0, y1 - y0, 0, 0, x1 - x0, y1 - y0));
      });
    }
  },

  // ---------------------------------------------------------------- the Office window
  open(tab) {
    if (onPhone()) { if (tab && tab !== "decor") Office.fc = tab; return Shop.open("decor"); }      // a phone: decor lives in the shop, as one tab
    if (tab) Office.tab = tab;
    if (Office.tab === "luxe" || Office.tab === "art") Office.tab = "decor";
    const sv = G.save, t = Office.tab;
    if (t !== Office.shown) Shop.hold.clear(); Office.shown = t;      // a new page: bought things move to the top
    const tabs = [["decor", "🪴", "Decor"], ["floor", "🪵", "Floors"], ["wall", "🧱", "Walls"], ["desk", "🖥️", "Desks"]];
    if (!tabs.some((x) => x[0] === t)) { Office.tab = "decor"; return Office.open(); }
    const sub = { decor: "Things for the office. Decor and wall art add +1% pay each, luxe pieces pay big.", floor: "Fancy floors raise pay.", wall: "Fancy walls bring more clients.", desk: "Fancy desks make work faster." }[t];
    const canMove = t === "decor" && sv.decor.length > 0;
    UI.win({ icon: "🪴", title: "Decor", sub, theme: "t-office", tabs: Fresh.tabs("office", tabs), tab: t, onTab: (k) => Office.open(k),
      extra: canMove ? `<button class="win-move" data-edit="1">✋ Move things</button>` : "" });
    document.querySelectorAll(".win-move").forEach((b) => b.onclick = () => { UI.close(); Shop.startPlacing(null); });
    Office.fill(UI.body(), t);
  },
  // What's inside the window. The Decor tab of the shop on a phone uses it too, with all = true:
  // then floors, walls and desks are in the same list, each with its own filter.
  fill(body, t, all) {
    const sv = G.save, lv = sv.level;
    const lockOf = (it) => it.road ? (sv.gifts[it.road] ? "" : `🔒 Level ${it.road}`) : lv < (it.lvl || 1) ? `🔒 Level ${it.lvl}` : "";
    const sorter = (k) => {
      const mine = (it) => k === "art" ? (sv.decorBag[it.id] || 0) > 0 || sv.decor.some((o) => o.id === it.id) : Office.owned(k, it.id);
      const rank = (it) => mine(it) && !Shop.hold.has(it.id) ? 0 : it.road ? 3 : lockOf(it) ? 2 : 1;     // yours, then what you can buy, then locked, road rewards last
      return (a, b) => rank(a) - rank(b) || (rank(a) === 3 ? a.road - b.road : Office.price(a) - Office.price(b));   // cheapest first
    };
    const bind = (el) => {
      el.querySelectorAll("[data-buy]").forEach((b) => b.onclick = () => Office.buy(...b.dataset.buy.split(":")));
      el.querySelectorAll("[data-use]").forEach((b) => b.onclick = () => Office.use(...b.dataset.use.split(":")));
      el.querySelectorAll("[data-peek]").forEach((b) => b.onclick = () => Office.peek(...b.dataset.peek.split(":")));
      el.querySelectorAll("[data-place]").forEach((b) => b.onclick = () => { UI.close(); Shop.startPlacing(b.dataset.place); });
      el.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => { UI.close(); Shop.startPlacing(null); });
    };
    const styleCards = (t) => {
      const isNew = (id) => Fresh.has(`office:${t}:${id}`);
      return [...STYLES[t]].sort(sorter(t)).map((s) => {
        const own = Office.owned(t, s.id), on = sv.style[t] === s.id, lock = own ? "" : lockOf(s) || (s.boost ? Boost.useless(s.boost[0]) : ""), c = Prog.cost(s.price || 0);
        const act = on ? `<span class="done-tag">✓ In use</span>` : own ? `<button class="suse" data-use="${t}:${s.id}">Use</button>`
          : s.road ? "" : `<button class="sbuy" data-buy="${t}:${s.id}" ${sv.money < c ? "disabled" : ""}>${bigMoney(c)}</button>`;
        const peek = own || lock ? "" : `<button class="speek" data-peek="${t}:${s.id}" title="Try it in your office" aria-label="Try it in your office">${Shop.icon("peek")}</button>`;
        return Shop.card({ img: Office.pic(t, s.id), name: s.name, badge: s.boost, line: s.road && !own ? "<span>🗺️ Road reward</span>" : "", act, peek, locked: !!lock, lockText: lock, cls: "c2fill " + (on ? "owned on " : "") + (s.road && !own ? "gift" : ""), fresh: isNew(s.id) });
      });
    };
    if (t === "decor") {
      const isNew = (id) => Fresh.has(`office:art:${id}`);
      const art = [...Office.data.art].sort(sorter("art")).map((a) => {
        const have = sv.decorBag[a.id] || 0, own = Shop.ownedN(a.id), lock = lockOf(a) && !own ? lockOf(a) : "";
        const c = Prog.cost(Office.price(a));               // got one already (even a Road gift)? buy another
        const buy = a.road && !own ? "" : `<button class="sbuy" data-buy="art:${a.id}" ${sv.money < c ? "disabled" : ""}>${money(c)}</button>`;
        const act = own ? Shop.duo(buy, a.id, have, "Hang") : buy;
        return Shop.card({ img: Office.pic("art", a.id), name: a.name, own, line: own ? Shop.ownTag(own) : a.road ? "<span>🗺️ Road reward</span>" : "", act, locked: !!lock, lockText: lock, cls: own ? "mine" : a.road ? "gift" : "", fresh: isNew(a.id) });
      });
      const CATS = [["all", "✨", "All"], ["plants", "🌿", "Plants"], ["furniture", "🛋️", "Furniture"], ["rugs", "🧶", "Rugs"], ["lights", "💡", "Lights"], ["fun", "🎮", "Fun"], ["art", "🖼️", "Wall art"], ["luxe", "💎", "Luxe"],
        ...(all ? [["floor", "", "Floors"], ["wall", "", "Walls"], ["desk", "", "Desks"]] : []), ["mine", "✓", "Owned"]];
      const th = (src) => src ? `<img class="dc-th" src="${src}" alt="">` : "", di = (id) => th(Shop.img[id] && Shop.img[id].src);
      const CHIPS = !all ? CATS : [["all", "", "All", "#2fb36b"], ["best", Phone.em("star"), "Best bonus", "#e8a317"], ["can", Phone.em("coin"), "Can buy", "#2fb36b"], ["mine", Phone.em("backpack"), "Owned", "#1fa7a0"],
        ["plants", Phone.em("plant"), "Plants", "#3aa655"], ["furniture", di("armchair"), "Furniture", "#b8763a"], ["rugs", di("roundrug"), "Rugs", "#e0578f"], ["lights", di("lamp"), "Lights", "#f0a01e"], ["fun", Phone.em("pong"), "Fun", "#8a5cf6"],
        ["art", th(Office.data.art[0] && Office.pic("art", Office.data.art[0].id)), "Wall art", "#3d7be0"], ["luxe", Phone.em("gem"), "Luxe", "#9a6bff"],
        ["floor", th(Office.pic("floor", STYLES.floor[0].id)), "Floors", "#7a8aa0"], ["wall", th(Office.pic("wall", STYLES.wall[0].id)), "Walls", "#c4705a"], ["desk", Phone.em("monitor"), "Desks", "#5b7be0"]];
      const fc = Office.fc || "all", ic = (e) => all ? "" : e + " ";            // a phone: words only, no emoji
      const KIND = { floor: ["Floors", "raise pay"], wall: ["Walls", "bring more clients"], desk: ["Desks", "make work faster"] };
      body.innerHTML = `<div class="dfilt">${all ? `<div class="dfrow">` : ""}<label class="dsearch">${all ? Shop.icon("search") : "<span>🔍</span>"}<input type="search" placeholder="${all ? "Search…" : "Search decor…"}" value="${(Office.fq || "").replace(/"/g, "")}"></label>${all ? `${sv.decor.length ? `<button class="dmove" data-edit="1" title="Move things" aria-label="Move things">${Shop.icon("edit")}</button>` : ""}</div>` : ""}
          <div class="dchips">${CHIPS.map(([k, e, l, c]) => `<button class="dchip ${k === fc ? "on" : ""}" data-fc="${k}"${c ? ` style="--cc:${c}"` : ""}>${all ? e : `<span>${e}</span>`}${l}</button>`).join("")}</div></div>
        <p class="dnone" hidden>Nothing here yet. Try another filter.</p>
        <section class="dsec"><h4>${ic("🪴")}Decoration <small>+1% pay each</small></h4><div class="ds-decor"></div></section>
        <section class="dsec"><h4>${ic("🖼️")}Wall art <small>+1% pay each</small></h4><div class="ds-art"><div class="c2-grid of-grid">${art.join("")}</div></div></section>
        <section class="dsec lux"><h4>${ic("💎")}Luxe <small>one of each · big bonuses</small></h4><div class="ds-luxe"></div></section>
        ${all ? Object.keys(KIND).map((k) => `<section class="dsec" data-k="${k}"><h4>${KIND[k][0]} <small>${KIND[k][1]}</small></h4><div class="c2-grid of-grid">${styleCards(k).join("")}</div></section>`).join("") : ""}`;
      const centre = (c) => { const row = c && c.parentNode; if (row) row.scrollLeft += c.getBoundingClientRect().left - row.getBoundingClientRect().left - (row.clientWidth - c.offsetWidth) / 2; };     // the filter you picked, in the middle of the row
      const was = Shop.tab; Shop.tab = "decor"; Office.filling = true; Shop.renderTab(body.querySelector(".ds-decor")); Office.filling = false; Shop.tab = was;
      bind(body.querySelector(".ds-art"));
      Luxe.renderTab(body.querySelector(".ds-luxe"));
      if (all) { body.querySelectorAll(".dsec[data-k], .dfrow").forEach(bind); for (const k of Object.keys(KIND)) Fresh.seen(`office:${k}:`); centre(body.querySelector(".dchip.on")); }
      Fresh.seen("office:decor:");
      const inp = body.querySelector(".dsearch input");
      inp.oninput = () => { Office.fq = inp.value; Office.filter(body); };
      body.querySelectorAll("[data-fc]").forEach((b) => b.onclick = () => { sfx("pop"); Office.fc = b.dataset.fc; body.querySelectorAll(".dchip").forEach((c) => c.classList.toggle("on", c === b)); Office.filter(body); if (all) { centre(b); body.scrollTop = 0; } });
      Office.filter(body);
      const row = all && body.querySelector(".dchips");            // a phone: the row of filters fades out on the side that has more
      if (row) { const fade = () => { row.classList.toggle("fl", row.scrollLeft > 4); row.classList.toggle("fr", row.scrollLeft < row.scrollWidth - row.clientWidth - 4); }; row.addEventListener("scroll", fade, { passive: true }); fade(); }
      return;
    }
    body.innerHTML = `<div class="c2-grid of-grid">${styleCards(t).join("")}</div>`;
    Fresh.show(body); Fresh.seen(`office:${t}:`);
    bind(body);
  },
  // ---------------------------------------------------------------- Decor filters: what kind of thing each piece is
  DECOR_CAT: { plant: "plants", monstera: "plants", cactus: "plants", bonsai: "plants", lamp: "lights", lavalamp: "lights", neon: "lights",
    rug: "rugs", roundrug: "rugs", runner: "rugs", pawrug: "rugs", razemat: "rugs", mossrug: "rugs", checker: "rugs", nonarug: "rugs", rainbow: "rugs", persian: "rugs", nonaxraze: "rugs", teamrug: "rugs",
    beanbag: "furniture", bookshelf: "furniture", armchair: "furniture", fridge: "furniture", vending: "furniture", cattree: "furniture" },
  filter(body) {
    const sv = G.save, q = (Office.fq || "").trim().toLowerCase(), fc = Office.fc || "all", info = {};
    const mineD = (id) => (sv.decorBag[id] || 0) > 0 || sv.decor.some((o) => o.id === id);
    for (const d of Shop.data.decor) info[d.name] = { cat: Office.DECOR_CAT[d.id] || "fun", mine: mineD(d.id), fx: (DECOR_FX[d.id] || [0, 0])[1] };
    for (const a of Office.data.art) info[a.name] = { cat: "art", mine: mineD(a.id) };
    for (const L of LUXE) info[L.name] = { cat: "luxe", mine: Luxe.lv(L.id) > 0, fx: L.v };
    let any = false;
    const WORD = { plants: "plants", furniture: "furniture", rugs: "rugs", lights: "lights lamps", art: "wall art", luxe: "luxe", floor: "floors", wall: "walls paint", desk: "desks" };
    body.querySelectorAll(".dsec").forEach((sec) => {
      let n = 0;
      const k = sec.dataset.k, st = k && STYLES[k];              // a floors / walls / desks section (the shop on a phone)
      sec.querySelectorAll(".c2").forEach((c) => {
        const nm = (c.querySelector(".c2-name") || {}).textContent || "", sx = st && st.find((x) => x.name === nm);
        const it = st ? { cat: k, mine: !!sx && Office.owned(k, sx.id), fx: sx && sx.boost ? sx.boost[1] : 0 } : info[nm] || { cat: "fun" };
        const ok = (fc === "all" || (fc === "mine" ? it.mine : fc === "best" ? it.fx > 0 : fc === "can" ? !!c.querySelector(".sbuy:not([disabled])") : it.cat === fc)) && (!q || nm.toLowerCase().includes(q) || (onPhone() && (WORD[it.cat] || "").includes(q)));
        c.hidden = !ok; if (ok) n++;
        c.style.order = fc === "best" ? (c.classList.contains("locked") ? 1 : -Math.round((it.fx || 0) * 1000)) : "";      // Best bonus: the biggest one first
      });
      sec.hidden = !n; if (n) any = true;
    });
    const none = body.querySelector(".dnone"); if (none) none.hidden = any;
  },
  price(it) { return it.price || (it.road ? 40 + it.road * 30 : 0); },     // Road gifts are free once; another copy costs a little
  // try a floor / wall / desk on the real office for a few seconds, then it goes back
  peek(kind, id) {
    const sv = G.save, it = Office.def(kind, id);
    if (Office.peeking) Office.peeking.end(true);
    const was = sv.style[kind];
    UI.close(); sfx("pop");
    sv.style[kind] = id; Office.apply();
    const bar = document.createElement("div"); bar.className = "peek-bar";
    bar.innerHTML = `<span>${Shop.icon("peek")} Trying <b>${it.name}</b></span><i><b style="animation-duration:6s"></b></i><button>Done</button>`;
    document.body.appendChild(bar);
    const end = (quiet) => {
      if (Office.peeking !== P) return;
      Office.peeking = null; clearTimeout(P.tm); bar.remove();
      if (sv.style[kind] === id) sv.style[kind] = was;
      Office.apply();
      if (!quiet && G.state === "play" && !G.modal) Office.open(kind);
    };
    const P = Office.peeking = { end, kind, was };
    P.tm = setTimeout(() => end(), 6000);
    bar.querySelector("button").onclick = () => end();
  },
  buy(kind, id) {
    const sv = G.save, it = Office.def(kind, id), c = Prog.cost(Office.price(it));
    const own = kind === "art" && ((sv.decorBag[id] || 0) > 0 || sv.decor.some((o) => o.id === id));
    if ((it.road && !own) || sv.money < c || (sv.level < (it.lvl || 1) && !own) || (!own && it.boost && Boost.useless(it.boost[0]))) return;
    if (!own && !(kind !== "art" && Office.owned(kind, id))) Shop.hold.add(id);
    sv.money -= c; sfx("coin"); Prog.ev("buy");
    if (kind === "art") { sv.decorBag[id] = (sv.decorBag[id] || 0) + 1; saveProgress(); updateHUD(); UI.close(); return Shop.startPlacing(id); }   // straight onto the wall
    sv.styles[kind + ":" + id] = true; updateHUD(); Office.use(kind, id);
  },
  use(kind, id) {                      // put it on and close the window, so you see it right away
    if (!Office.owned(kind, id)) return;
    G.save.style[kind] = id; saveProgress(); UI.close(); Office.apply(); sfx("done");
    const it = Office.def(kind, id); note(`✨ New ${STYLE_WORD[kind]}: ${it.name}${it.boost ? ` · ${boostText(...it.boost)}` : ""}`);
  },
};
