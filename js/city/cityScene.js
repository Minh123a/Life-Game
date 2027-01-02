// OUR CITY — cảnh 3D: dựng hình, người, xe, máy quay. Không đọc dữ liệu; trạng thái công trình do cityView đưa vào.
import * as T from "../vendor/city/three-city.min.js";
const { RoundedBoxGeometry, mergeGeometries, mergeVertices, EffectComposer, N8AOPass, OutputPass } = T;

/** host: khung chứa · opts: { states: {id: trạng thái}, small, calm(), onPick(id), onFrame(info) } */
export function createCity(c, host, opts) {
const small = opts.small;
const rnd = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(11);
const pick = a => a[Math.floor(rnd() * a.length)];
const R = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true });
R.shadowMap.enabled = true; R.shadowMap.autoUpdate = !small; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
const S = new T.Scene();

/* ================= trời phản chiếu ================= */
{
  const env = new T.Scene(), g = new T.SphereGeometry(50, 32, 24), col = [], p = g.attributes.position, a = new T.Color("#6fa8e8"), b = new T.Color("#f4ead9"), d = new T.Color("#8a8170");
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 50; const k = y > 0 ? b.clone().lerp(a, Math.min(1, y * 1.6)) : b.clone().lerp(d, Math.min(1, -y * 3)); col.push(k.r, k.g, k.b); }
  g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
  env.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  for (let i = 0; i < 7; i++) { const m = new T.Mesh(new T.BoxGeometry(9, 5 + i % 3 * 4, 1), new T.MeshBasicMaterial({ color: i % 2 ? "#dfe6ee" : "#7c8799" })); const t = i * .9; m.position.set(Math.cos(t) * 40, 2, Math.sin(t) * 40); m.lookAt(0, 2, 0); env.add(m); }
  const pm = new T.PMREMGenerator(R); S.environment = pm.fromScene(env, .02).texture; S.environmentIntensity = .55;
}

/* ================= vân vật liệu ================= */
function canvasTex(w, h, draw, data) { const v = document.createElement("canvas"); v.width = w; v.height = h; draw(v.getContext("2d"), w, h); const t = new T.CanvasTexture(v); if (!data) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; }
const noise = (g, w, h, n, a, r = 2) => { for (let i = 0; i < n; i++) { g.fillStyle = rnd() < .5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * r, 1 + rnd() * r); } };
const TX = {
  plaster: canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#f4f4f4"; g.fillRect(0, 0, w, h); noise(g, w, h, 5000, .06); }),
  brick: canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#c9c2ba"; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = -1; x < 8; x++) { const l = 225 + rnd() * 30; g.fillStyle = `rgb(${l},${l - 8},${l - 14})`; g.fillRect(x * 32 + (y % 2) * 16 + 1, y * 16 + 1, 30, 14); } noise(g, w, h, 2500, .07); }),
  tile: canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = -1; x < 9; x++) { const px = x * 32 + (y % 2) * 16, py = y * 32; const gr = g.createLinearGradient(0, py, 0, py + 32); gr.addColorStop(0, "#fff"); gr.addColorStop(1, "#b9b9b9"); g.fillStyle = gr; g.beginPath(); g.roundRect(px + 1, py, 30, 31, [0, 0, 12, 12]); g.fill(); g.strokeStyle = "rgba(0,0,0,.35)"; g.stroke(); } }),
  asphalt: canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#4b515c"; g.fillRect(0, 0, w, h); noise(g, w, h, 9000, .09); }),
  pave: canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#a9a49b"; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) { const l = 196 + rnd() * 26; g.fillStyle = `rgb(${l},${l - 4},${l - 12})`; g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28); } noise(g, w, h, 3000, .06); }),
  plaza: canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#b8ad9c"; g.fillRect(0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const l = 206 + rnd() * 20; g.fillStyle = `rgb(${l},${l - 7},${l - 20})`; g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60); } noise(g, w, h, 4000, .05); }),
  grass: canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#6f9a4a"; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const x = rnd() * w, y = rnd() * h, r = 20 + rnd() * 60, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rnd() < .5 ? "rgba(150,180,80,.35)" : "rgba(60,100,45,.3)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); } for (let i = 0; i < 9000; i++) { g.strokeStyle = rnd() < .5 ? "rgba(190,215,110,.35)" : "rgba(40,75,30,.3)"; const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 3 - 1.5, y - 2 - rnd() * 4); g.stroke(); } }),
  soil: canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#a07c58"; g.fillRect(0, 0, w, h); noise(g, w, h, 7000, .12, 4); }),
  wood: canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#e9e1d8"; g.fillRect(0, 0, w, h); for (let y = 0; y < 256; y += 32) { g.fillStyle = `rgba(90,50,20,${.08 + rnd() * .2})`; g.fillRect(0, y, w, 30); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(0, y + 30, w, 2); } noise(g, w, h, 2000, .06); })
};
const cache = {};
/** m(màu, {tex, r: độ nhám, k: kim loại, sc: số lần lặp vân trên một đơn vị}) */
function m(color, o = {}) {
  const key = color + JSON.stringify(o); if (cache[key]) return cache[key];
  const x = new T.MeshStandardMaterial({ color, roughness: o.r ?? .82, metalness: o.k ?? 0 });
  if (o.tex) { x.map = TX[o.tex]; x.bumpMap = TX[o.tex]; x.bumpScale = o.b ?? 1.2; }
  if (o.e) { x.emissive = new T.Color(o.e); x.emissiveIntensity = o.ei ?? .6; }
  if (o.side) x.side = o.side;
  x.userData.sc = o.sc ?? .8; return (cache[key] = x);
}
const GLASS = m("#6f93ad", { r: .07, k: .85 }), GLASS2 = m("#8fb4c4", { r: .05, k: .8 }), WARM = m("#ffd9a0", { r: .3, e: "#ffb45e", ei: .55 });
const WHITE = m("#f1ede6", { tex: "plaster", b: .5 }), STONE = m("#d8cfc0", { tex: "plaza", sc: 1.4 }), CONC = m("#b9b5ac", { tex: "plaster" }), DARK = m("#3a4150", { r: .45, k: .5 }), METAL = m("#aab3bd", { r: .3, k: .8 }), GOLD = m("#e3b04b", { r: .22, k: 1 }), SILVER = m("#d5dde6", { r: .18, k: 1 }), WOOD = m("#a9744a", { tex: "wood", sc: 1.6 }), YELLOW = m("#e9a81c", { r: .45, k: .3 });

/* ================= khối cơ bản ================= */
const world = new T.Group(); S.add(world);            // vật đứng yên, sẽ được gộp
const GEO = {};
const grp = (x = 0, y = 0, z = 0, p = world, ry = 0) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
function mesh(geo, mat, x, y, z, p = world) { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; }
function box(w, h, d, mat, x, y, z, p = world, r = .025) {
  r = Math.min(r, w / 2.05, h / 2.05, d / 2.05); const key = [w, h, d, r].map(n => n.toFixed(3)).join();
  GEO[key] ||= r > .008 ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d);
  return mesh(GEO[key], mat, x, y + h / 2, z, p);
}
const cyl = (a, b, h, mat, x, y, z, p = world, s = 20) => mesh(GEO[`c${a},${b},${h},${s}`] ||= new T.CylinderGeometry(a, b, h, s), mat, x, y + h / 2, z, p);
const ball = (r, mat, x, y, z, p = world, s = 20) => mesh(GEO[`s${r},${s}`] ||= new T.SphereGeometry(r, s, s * .7 | 0), mat, x, y, z, p);
const cap = (r, l, mat, x, y, z, p) => mesh(GEO[`k${r},${l}`] ||= new T.CapsuleGeometry(r, l, 5, 12), mat, x, y, z, p);
const cone = (r, h, mat, x, y, z, p = world, s = 16) => mesh(GEO[`o${r},${h},${s}`] ||= new T.ConeGeometry(r, h, s), mat, x, y + h / 2, z, p);
const beam = (a, b, t, mat, p = world) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), o = box(t, d.length(), t, mat, 0, 0, 0, p, 0); o.position.copy(A.add(B).multiplyScalar(.5)); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return o; };
function text(t, o, w, x, y, z, p = world, ry = 0) {
  const W = 1024, H = Math.round(W * (o.h || .2)), tex = canvasTex(W, H, g => { if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, W, H); } g.fillStyle = o.fg || "#fff"; g.font = `700 ${H * .56}px system-ui`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, W / 2, H * .53, W * .92); });
  const s = new T.Mesh(new T.PlaneGeometry(w, w * H / W), new T.MeshStandardMaterial({ map: tex, transparent: !o.bg, roughness: .5, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: .12 })); s.position.set(x, y, z); s.rotation.y = ry; s.userData.keep = true; p.add(s); return s;
}

/* ================= vật thể lặp: InstancedMesh ================= */
const inst = new Map();
function put(key, geo, mat, x, y, z, sx = 1, sy = sx, sz = sx, ry = 0, color) {
  let e = inst.get(key); if (!e) inst.set(key, e = { geo, mat, list: [] });
  e.list.push({ m: new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), ry), new T.Vector3(sx, sy, sz)), color });
}
function leafy(r, n) { const g = new T.IcosahedronGeometry(r, n), p = g.attributes.position, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .13 * Math.sin(v.x * 23 + v.y * 7) * Math.cos(v.z * 19 - v.y * 13) + .07 * Math.sin(v.x * 41) * Math.sin(v.z * 37); p.setXYZ(i, v.x * k, v.y * k, v.z * k); } g.deleteAttribute("normal"); g.deleteAttribute("uv"); const q = mergeVertices(g); q.computeVertexNormals(); return q; }
const LEAF = leafy(1, 2), LEAFM = new T.MeshStandardMaterial({ color: "#ffffff", roughness: .96 });
const TRUNK = new T.CylinderGeometry(.6, 1, 1, 8), PINE = (() => { const g = new T.ConeGeometry(1, 1, 11, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) { const k = i % 2 ? 1.12 : .88; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return g; })();
const GREENS = ["#46682f", "#557a38", "#647f3c", "#748a45", "#395c33"];
function tree(x, z, s = 1, kind = "oak", y = .1) {
  put("trunk", TRUNK, m("#6e4b33", { tex: "wood" }), x, y + .45 * s, z, .11 * s, .9 * s, .11 * s);
  if (kind === "pine") for (let i = 0; i < 4; i++) put("pine", PINE, LEAFM, x, y + (.62 + i * .33) * s, z, (.56 - i * .11) * s, .56 * s, (.56 - i * .11) * s, rnd() * 6, new T.Color(GREENS[i % 2 ? 4 : 0]));
  else if (kind === "palm") { put("trunk", TRUNK, m("#8a6a48", { tex: "wood" }), x, y + 1.2 * s, z, .08 * s, .9 * s, .08 * s); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; put("leaf", LEAF, LEAFM, x + Math.cos(a) * .36 * s, y + 1.65 * s, z + Math.sin(a) * .36 * s, .46 * s, .06 * s, .13 * s, -a, new T.Color("#5d9440")); } }
  else { const base = kind === "bloom" ? ["#b9929a", "#c8a6ab", "#a87d86"] : kind === "autumn" ? ["#9c7436", "#ab8840", "#8a5c2e"] : [pick(GREENS), pick(GREENS), pick(GREENS)];
    [[0, 1.2, 0, .5], [.28, 1.38, .1, .34], [-.27, 1.34, .14, .32], [.02, 1.62, -.08, .33], [-.1, 1.25, -.28, .3], [.16, 1.08, .24, .28]].forEach((q, i) => put("leaf", LEAF, LEAFM, x + q[0] * s, y + q[1] * s, z + q[2] * s, q[3] * s, q[3] * s * .88, q[3] * s, rnd() * 6, new T.Color(base[i % 3]))); }
}
const bush = (x, z, s = 1, y = .1) => { for (let i = 0; i < 3; i++) put("leaf", LEAF, LEAFM, x + (rnd() - .5) * .34 * s, y + .12 * s, z + (rnd() - .5) * .34 * s, .19 * s, .15 * s, .19 * s, rnd() * 6, new T.Color(pick(GREENS))); };
const BLOOM = new T.IcosahedronGeometry(1, 1), BLOOMM = new T.MeshStandardMaterial({ roughness: .8 });
function bed(x, z, w, d, y = .1) { box(w + .12, .14, d + .12, STONE, x, y - .02, z); box(w, .05, d, m("#5b4330", { tex: "soil" }), x, y + .11, z); const n = Math.round(w * d * 55);
  for (let i = 0; i < n; i++) { const px = x + (rnd() - .5) * w * .92, pz = z + (rnd() - .5) * d * .92; put("leaf", LEAF, LEAFM, px, y + .17, pz, .07, .05, .07, rnd() * 6, new T.Color("#4f7f36")); put("bloom", BLOOM, BLOOMM, px, y + .23, pz, .038, .03, .038, 0, new T.Color(pick(["#e4566f", "#f2c14e", "#f5f1ea", "#a779d6", "#f08a4b"]))); } }
const POLE = new T.CylinderGeometry(1, 1.4, 1, 8), LAMPM = m("#fff0c4", { e: "#ffc35a", ei: 1.1 });
function lamp(x, z, y = .1, ry = 0) { const dx = Math.cos(ry) * .3, dz = -Math.sin(ry) * .3; put("pole", POLE, DARK, x, y + .85, z, .032, 1.7, .032); put("arm", new T.BoxGeometry(1, 1, 1), DARK, x + dx / 2, y + 1.7, z + dz / 2, .34, .035, .05, ry); put("shade", POLE, DARK, x + dx, y + 1.67, z + dz, .075, .08, .075); put("bulb", BLOOM, LAMPM, x + dx, y + 1.61, z + dz, .058, .04, .058); put("base", POLE, STONE, x, y + .07, z, .08, .14, .08); }

/* ================= chi tiết kiến trúc ================= */
/** Cửa sổ nằm trên mặt tường, mặt quay ra +z của nhóm */
function win(p, x, y, w, h, frame = WHITE, o = {}) {
  box(w + .09, h + .09, .05, frame, x, y - .045, .012, p, .008);
  box(w, h, .03, o.lit ?? rnd() < .16 ? WARM : GLASS, x, y, .036, p, 0);
  box(.025, h, .02, frame, x, y, .055, p, 0); box(w, .025, .02, frame, x, y + h * .62, .055, p, 0);
  box(w + .17, .045, .11, STONE, x, y - .075, .05, p, .01);
  if (o.shut) for (const k of [-1, 1]) { box(w * .42, h + .04, .035, o.shut, x + k * (w * .72 + .04), y - .02, .025, p, .008); for (let i = 1; i < 6; i++) box(w * .34, .018, .015, frame, x + k * (w * .72 + .04), y + i * h / 6, .048, p, 0); }
  if (o.box) { box(w + .1, .11, .13, WOOD, x, y - .2, .09, p, .02); for (let i = 0; i < 6; i++) ball(.04, m(pick(["#e4566f", "#f2c14e", "#f5f1ea"])), x - w / 2 + i * w / 5, y - .07, .11, p, 8); }
}
/** 4 mặt của khối nhà: fn(nhóm mặt, bề rộng mặt, thứ tự 0 trước, 1 phải, 2 sau, 3 trái) */
function faces(g, w, d, fn) { [[0, d / 2, 0, w], [w / 2, 0, Math.PI / 2, d], [0, -d / 2, Math.PI, w], [-w / 2, 0, -Math.PI / 2, d]].forEach(([x, z, ry, fw], i) => fn(grp(x, 0, z, g, ry), fw, i)); }
function rail(p, x, y, z, w, mat = DARK) { box(w, .03, .03, mat, x, y + .27, z, p, 0); for (let i = 0; i <= Math.round(w / .11); i++) box(.016, .27, .016, mat, x - w / 2 + i * w / Math.round(w / .11), y, z, p, 0); }
function balcony(p, x, y, w) { box(w, .07, .36, STONE, x, y, .17, p, .015); rail(p, x, y + .07, .33, w - .04); for (const k of [-1, 1]) box(.03, .27, .3, DARK, x + k * (w / 2 - .02), y + .07, .18, p, 0); bushPot(p, x - w / 2 + .13, y + .07, .2); bushPot(p, x + w / 2 - .13, y + .07, .2); }
function bushPot(p, x, y, z, s = 1) { cyl(.07 * s, .055 * s, .12 * s, m("#a85f45"), x, y, z, p, 12); mesh(GEO.pot ||= leafy(.1, 2), m(pick(GREENS)), x, y + .18 * s, z, p).scale.setScalar(s); }
function gable(g, w, d, rise, y, mat, wall) {
  const L = Math.hypot(w / 2 + .16, rise * (w / 2 + .16) / (w / 2)), a = Math.atan2(rise, w / 2);
  for (const k of [-1, 1]) { const s = grp(k * (w / 2 + .16) / 2, y + rise - L * Math.sin(a) / 2, 0, g); s.rotation.z = -k * a; box(L, .09, d + .34, mat, 0, -.02, 0, s, .012); box(L, .11, .06, WHITE, 0, -.06, d / 2 + .16, s, 0); box(L, .11, .06, WHITE, 0, -.06, -d / 2 - .16, s, 0); box(.07, .09, d + .36, DARK, k * L / 2, -.06, 0, s, .01); }
  const sh = new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(0, rise - .03)]), gg = new T.ExtrudeGeometry(sh, { depth: d - .02, bevelEnabled: false }); gg.translate(0, 0, -(d - .02) / 2); mesh(gg, wall, 0, y, 0, g);
  box(.16, .09, d + .38, mat, 0, y + rise - .03, 0, g, .03);
}
function ac(p, x, y) { box(.34, .22, .14, WHITE, x, y, .08, p, .03); cyl(.075, .075, .02, DARK, x + .06, y + .1, .155, p, 14).rotation.x = Math.PI / 2; }
function solar(g, x, y, z, n) { for (let i = 0; i < n; i++) { const s = grp(x + i * .52, y, z, g); s.rotation.x = .35; box(.46, .04, .66, DARK, 0, .1, 0, s, .005); box(.42, .02, .62, m("#223a6b", { r: .12, k: .8 }), 0, .14, 0, s, 0); } }
function door(p, x, w, h, mat, o = {}) { box(w + .14, h + .07, .06, o.frame || WHITE, x, 0, .02, p, .01); box(w, h, .05, mat, x, 0, .045, p, .008); box(w * .6, h * .3, .02, o.glass || GLASS, x, h * .6, .07, p, 0); ball(.025, GOLD, x + w * .32, h * .45, .09, p, 8); box(w + .3, .07, .3, STONE, x, -.07, .2, p, .015); box(w + .46, .07, .46, STONE, x, -.14, .22, p, .015); }

/** Nhà phố 2–3 tầng */
function townhouse(g, o) {
  const { w = 2.1, d = 1.9, floors = 2, wall, roof, accent, trim = WHITE } = o, fh = .78, H = floors * fh + .1;
  box(w + .14, .2, d + .14, STONE, 0, 0, 0, g);
  const body = grp(0, .18, 0, g); box(w, H, d, wall, 0, 0, 0, body, .03);
  for (let i = 1; i <= floors; i++) box(w + .07, .055, d + .07, trim, 0, i * fh + .04, 0, body, .012);
  faces(body, w, d, (f, fw, side) => {
    for (let i = 0; i < floors; i++) {
      const y = i * fh + .24;
      if (side === 0 && i === 0) { door(f, -fw * .24, .36, .62, accent); win(f, fw * .2, .24, .62, .42, trim, { box: true, lit: true }); box(.82, .05, .42, accent, -fw * .24, .72, .18, f, .01).rotation.x = .2; ball(.04, WARM, -fw * .24 + .3, .55, .06, f, 8); }
      else if (side === 0 && i === 1) { balcony(f, 0, i * fh + .06, fw * .86); win(f, -fw * .2, y - .06, .4, .54, trim); win(f, fw * .2, y - .06, .4, .54, trim); }
      else if (side === 2 && i === 0) { win(f, 0, y, .36, .4, trim); ac(f, fw * .3, .4); }
      else for (let j = 0; j < 2; j++) win(f, (j - .5) * fw * .46, y, .34, .44, trim, { shut: side === 0 ? accent : null, box: side === 1 && i === 1 });
    }
  });
  if (roof) { gable(body, w, d, .68, H, roof, wall); box(.2, .6, .2, m("#a35e47", { tex: "brick" }), -w * .26, H + .2, -d * .22, body); box(.27, .06, .27, DARK, -w * .26, H + .8, -d * .22, body); if (o.solar) { } const a = grp(0, 0, d / 2 + .02, body); cyl(.15, .15, .05, trim, 0, H + .14, 0, a, 24).rotation.x = Math.PI / 2; cyl(.11, .11, .06, GLASS, 0, H + .18, .005, a, 24).rotation.x = Math.PI / 2; }
  else { box(w, .06, d, m("#8f8a82", { tex: "plaza" }), 0, H, 0, body); faces(body, w, d, (f, fw) => box(fw + .04, .2, .08, trim, 0, H, -.02, f, .015)); solar(body, -w * .3, H + .06, -d * .18, 3); box(.6, .42, .5, wall, w * .22, H, -d * .2, body); box(.7, .05, .6, trim, w * .22, H + .42, -d * .2, body); bushPot(body, -w * .35, H + .06, d * .3, 1.4); bushPot(body, w * .35, H + .06, d * .3, 1.4); }
  return body;
}
function fence(x1, z1, x2, z2, y = .1) { const L = Math.hypot(x2 - x1, z2 - z1), n = Math.max(1, Math.round(L / .16)), a = -Math.atan2(z2 - z1, x2 - x1); for (let i = 0; i <= n; i++) box(.045, .32, .03, WHITE, x1 + (x2 - x1) * i / n, y, z1 + (z2 - z1) * i / n, world, .012).rotation.y = a; for (const h of [.08, .23]) box(L, .035, .02, WHITE, (x1 + x2) / 2, y + h, (z1 + z2) / 2, world, 0).rotation.y = a; }
function bench(x, z, ry = 0, y = .1) { const g = grp(x, y, z, world, ry); for (let i = 0; i < 3; i++) { box(.86, .035, .085, WOOD, 0, .24, -.1 + i * .1, g, .01); box(.86, .075, .03, WOOD, 0, .32 + i * .09, -.17 - i * .012, g, .01); } for (const a of [-.34, .34]) { box(.05, .25, .28, DARK, a, 0, -.02, g); box(.04, .34, .04, DARK, a, .24, -.19, g); } }
function signpost(x, z, t, ry = .6, y = .1) { cyl(.025, .03, 1.05, DARK, x, y, z, world, 8); box(1.02, .27, .05, m("#1f5f4d", { r: .4 }), x, y + .86, z, world, .02).rotation.y = ry; text(t, { h: .24 }, .96, x + Math.sin(ry) * .03, y + .995, z + Math.cos(ry) * .03, world, ry); }

/* ================= công trình và thông tin ================= */
const places = [], hits = [], booms = [];
const st = id => opts.states[id] || "plan";
function place(x, z, id, hw, hd, hh) {
  const g = grp(x, .1, z);
  const h = new T.Mesh(new T.BoxGeometry(hw, hh, hd), new T.MeshBasicMaterial({ visible: false })); h.position.set(x, hh / 2, z); h.userData = { id, x, z, hw, hd, hh }; S.add(h); hits.push(h); places.push(h.userData);
  return g;
}

/* ---------- nền đảo, đường, kênh ---------- */
{
  box(36, 1.1, 30, m("#8c6a4c", { tex: "soil", sc: .35 }), 0, -1.35, 0, world, .25); box(36.4, .3, 30.4, STONE, 0, -.28, 0, world, .1);
  const land = (x, z, w, d, mat) => box(w, .1, d, mat, x, 0, z, world, .02);
  const grass = m("#ffffff", { tex: "grass", sc: .16, b: 2 }), plaza = m("#ffffff", { tex: "plaza", sc: .45 }), soil = m("#d9c3a3", { tex: "soil", sc: .3 });
  land(-10, -8.2, 15.2, 12.8, grass); land(8.6, -8.2, 17.6, 12.8, plaza); land(-10, 7.6, 15.2, 11.6, grass); land(8.6, 7.6, 17.6, 11.6, soil);
  const road = m("#ffffff", { tex: "asphalt", sc: .3, r: .9 }), walk = m("#ffffff", { tex: "pave", sc: .7 }), paint = m("#e9e6da", { r: .6 }), yel = m("#e8b83f", { r: .6 });
  box(35.6, .08, 2.2, road, 0, 0, -.4, world, 0); box(2.2, .082, 29.6, road, -1.3, 0, 0, world, 0);
  for (const z of [-1.8, 1]) for (const [x, w] of [[-10.5, 15.2], [8.8, 17.2]]) { box(w, .14, .6, walk, x, 0, z, world, .02); box(w, .16, .08, STONE, x, 0, z < -.4 ? z + .33 : z - .33, world, .01); }
  for (const x of [-2.7, .1]) for (const [z, d] of [[-8.3, 12.4], [7.5, 11.8]]) { box(.6, .14, d, walk, x, 0, z, world, .02); box(.08, .16, d, STONE, x < -1.3 ? x + .33 : x - .33, 0, z, world, .01); }
  for (let x = -17; x < 17.5; x += 1.5) if (x < -4 || x > 1.6) box(.75, .012, .07, yel, x, .08, -.4, world, 0);
  for (let z = -14; z < 14; z += 1.5) if (z < -3 || z > 2.2) box(.07, .012, .75, yel, -1.3, .083, z, world, 0);
  for (let i = 0; i < 6; i++) { for (const x of [-3.15, .55]) box(.62, .012, .17, paint, x, .082, -1.27 + i * .35, world, 0); for (const z of [-2.25, 1.45]) box(.17, .012, .62, paint, -2.17 + i * .35, .084, z, world, 0); }
  // kênh nước phía trước và hai cây cầu nhỏ
  box(36, .06, 1.5, m("#3f93b8", { r: .06, k: .55 }), 0, .06, 14.1, world, 0); for (const z of [13.3, 14.9]) box(36, .22, .18, STONE, 0, 0, z, world, .04);
  for (const x of [-1.3, 9]) { box(1.5, .16, 2, WOOD, x, .12, 14.1); for (const k of [-.7, .7]) rail(grp(x + k, .28, 14.1, world, Math.PI / 2), 0, 0, 0, 1.9, WOOD); }
}

/* ---------- KHU 1: NỀN MÓNG ---------- */
{
  let g = place(-13, -10.4, "home", 3.6, 3.4, 4);
  townhouse(g, { w: 2.7, d: 2.2, floors: 2, wall: m("#efd5a8", { tex: "plaster" }), roof: m("#8f4a3d", { tex: "tile", sc: 1.3, b: 3 }), accent: m("#2f7d6d", { r: .5 }) });
  fence(-15.4, -8.1, -13.9, -8.1); fence(-12.4, -8.1, -10.6, -8.1); fence(-15.4, -8.1, -15.4, -12); fence(-10.6, -8.1, -10.6, -12);
  bed(-14.5, -8.7, 1.1, .5); bed(-11.5, -8.7, 1.1, .5); box(.8, .03, 1.3, STONE, -13.6, .1, -8.5);
  g = place(-6.4, -10.2, "wedding", 4.6, 3.6, 4.4);
  const hall = grp(0, 0, 0, g), cream = m("#f5e7df", { tex: "plaster" }), roofR = m("#6f4652", { tex: "tile", sc: 1.3, b: 3 });
  box(3.5, .3, 2.6, STONE, 0, 0, 0, hall); box(3.2, 1.7, 2.3, cream, 0, .28, 0, hall); gable(hall, 3.2, 2.3, .95, 1.98, roofR, cream);
  box(.8, 1.3, .8, cream, 0, 2.2, .3, hall); gable(grp(0, 0, .3, hall), .8, .8, .55, 3.5, roofR, cream); const bell = grp(0, 2.85, .72, hall); cyl(.17, .17, .05, GOLD, 0, 0, 0, bell).rotation.x = Math.PI / 2;
  faces(grp(0, .3, 0, hall), 3.2, 2.3, (f, fw, s) => { const arch = (x, w, h) => { win(f, x, .35, w, h, WHITE, { lit: true }); const t = mesh(new T.TorusGeometry(w / 2, .035, 8, 20, Math.PI), WHITE, x, .35 + h, .05, f); mesh(new T.CircleGeometry(w / 2, 20, 0, Math.PI), WARM, x, .35 + h, .04, f); };
    if (s === 0) { door(f, 0, .74, 1.05, WOOD); arch(-1.05, .36, .68); arch(1.05, .36, .68); } else for (let i = -1; i < 2; i++) arch(i * fw * .3, .32, .68); });
  const ar = grp(-6.4, .1, -7.6); for (const k of [-1, 1]) cyl(.05, .06, 1.15, WHITE, k * .95, 0, 0, ar);
  for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI, px = -6.4 - .95 * Math.cos(a), py = 1.25 + .85 * Math.sin(a); for (let j = 0; j < 2; j++) put("bloom", BLOOM, BLOOMM, px + (rnd() - .5) * .13, py + (rnd() - .5) * .13, -7.6 + (rnd() - .5) * .14, .095, .095, .095, 0, new T.Color(pick(["#e4566f", "#f6c9d2", "#faf4ee"]))); put("leaf", LEAF, LEAFM, px, py, -7.65, .1, .1, .07, 0, new T.Color("#5f9240")); }
  box(1, .02, 3.4, m("#b8313f", { r: .95 }), -6.4, .11, -7.4);
  for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { const x = -6.4 + k * 1.75, z = -8 + i * 1.05; cyl(.04, .05, .34, GOLD, x, .1, z); cyl(.26, .26, .035, WHITE, x, .44, z); ball(.07, m("#e4566f"), x, .53, z, world, 10); for (const q of [-.34, .34]) { box(.17, .04, .17, WHITE, x + q, .3, z); box(.04, .22, .17, WHITE, x + q * 1.25, .33, z); box(.03, .22, .03, GOLD, x + q, .1, z); } }
  bed(-9.4, -7.6, .6, 1.8); bed(-3.9, -7.6, .6, 1.8); signpost(-8.9, -4.2, "KỶ NIỆM 2026", .6);
  box(13.6, .025, 1.1, m("#ffffff", { tex: "pave", sc: .8 }), -10.2, .1, -4.7); for (let x = -16.5; x < -4; x += 3.1) { lamp(x, -3.9, .1, Math.PI / 2); bench(x + 1.5, -5.6, 0); }
  [[-16.9, -13.6, 1.2], [-9.8, -13.6, 1.3, "pine"], [-16.6, -9.6, 1, "bloom"], [-3.9, -13.4, 1.1], [-3.9, -10, .9, "bloom"], [-16.8, -5.6, 1.1, "autumn"], [-16.6, -3, .8], [-13.4, -2.9, .75, "bloom"], [-9.7, -2.9, .75, "bloom"], [-6, -2.9, .75, "bloom"], [-9.4, -11.6, .8, "pine"], [-3.8, -4.8, .85]].forEach(a => tree(...a));
  for (let x = -17.2; x < -3.5; x += .75) { bush(x, -14.3, 1.1); }
}

/* ---------- KHU 2: TÀI CHÍNH ---------- */
function curtain(g, w, d, y, h, floors, frame = METAL, glass = GLASS2) { box(w, h, d, glass, 0, y, 0, g, .02); faces(grp(0, y, 0, g), w, d, (f, fw) => { for (let x = -fw / 2; x <= fw / 2 + .01; x += fw / Math.round(fw / .34)) box(.028, h, .045, frame, x, 0, .01, f, 0); for (let i = 0; i <= floors; i++) box(fw, .05, .06, frame, 0, i * h / floors - .025, .015, f, 0); }); }
{
  // Nhà Hiếu và nhà Vi
  let g = place(2.6, -11.8, "hieu", 2.9, 2.9, 4);
  townhouse(g, { w: 2.2, d: 2, floors: 3, wall: m("#dfe6ee", { tex: "plaster" }), accent: m("#2b4f7e", { r: .5 }), trim: m("#3c4a63", { r: .5 }) }); text("HIẾU", { bg: "#2b4f7e", h: .32 }, .7, -.53, 1.08, 1.4, g);
  g = place(5.9, -11.8, "vi", 2.9, 2.9, 4);
  townhouse(g, { w: 2.2, d: 2, floors: 2, wall: m("#f2d3d0", { tex: "plaster" }), roof: m("#5b4a55", { tex: "tile", sc: 1.3, b: 3 }), accent: m("#8a4a60", { r: .5 }) }); text("VI", { bg: "#8a4a60", h: .32 }, .7, -.53, 1.08, 1.4, g);
  for (const x of [2.6, 5.9]) { fence(x - 1.5, -10, x - 1, -10); fence(x + .2, -10, x + 1.5, -10); bed(x + .75, -10.4, 1, .35); }
  // Kho vàng, kho bạc
  for (const [x, id, mt, label, col] of [[10.2, "gold", GOLD, "VÀNG", "#7d5a12"], [14.4, "silver", SILVER, "BẠC", "#48586e"]]) {
    g = place(x, -11.4, id, 3.4, 3.4, 3.6);
    const dk = m(mt === GOLD ? "#4a3a2c" : "#3d4756", { r: .5, k: .4 });
    box(3.3, .16, 2.8, STONE, 0, 0, 0, g); box(3.05, .14, 2.55, STONE, 0, .16, 0, g); box(2.6, 1.75, 2.1, dk, 0, .3, 0, g, .08);
    faces(grp(0, .3, 0, g), 2.6, 2.1, (f, fw, s) => { const n = Math.round(fw / .24); for (let i = 0; i <= n; i++) { const px = -fw / 2 + .06 + i * (fw - .12) / n; if (s === 0 && Math.abs(px) < .55) continue; box(.065, 1.72, .1, mt, px, 0, .02, f, .02); } });
    box(2.85, .17, 2.35, mt, 0, 2.05, 0, g, .04); box(2.3, .22, 1.8, dk, 0, 2.22, 0, g, .04); box(2.45, .07, 1.95, mt, 0, 2.44, 0, g, .02); mesh(new T.SphereGeometry(.62, 40, 20, 0, 7, 0, Math.PI / 2), mt, 0, 2.5, 0, g); cyl(.02, .02, .35, mt, 0, 3.1, 0, g, 8); ball(.07, mt, 0, 3.5, 0, g);
    const v = grp(0, .95, 1.09, g); cyl(.47, .47, .09, mt, 0, -.045, 0, v, 40).rotation.x = Math.PI / 2; const wheel = grp(0, 0, .08, v); mesh(new T.TorusGeometry(.24, .028, 10, 30), METAL, 0, 0, 0, wheel); for (let i = 0; i < 3; i++) box(.48, .03, .03, METAL, 0, -.015, 0, wheel).rotation.z = i * 1.047; ball(.06, mt, 0, 0, .03, wheel); for (let i = 0; i < 10; i++) ball(.022, METAL, Math.cos(i * .628) * .39, Math.sin(i * .628) * .39, .06, v, 8);
    box(1.55, .3, .08, dk, 0, 1.55, 1.08, g); text(label, { bg: col, h: .2 }, 1.45, 0, 1.7, 1.125, g);
    for (let i = 0; i < 9; i++) { const row = i < 4 ? 0 : i < 7 ? 1 : 2, k = i - [0, 4, 7][row]; box(.26, .09, .14, mt, 1.15 + k * .28 + row * .14 - .6 + (x > 12 ? 0 : 0), .3 + row * .095, 1.33, g, .02); }
    for (const k of [-1.45, 1.45]) bushPot(g, k, .16, 1.15, 2);
  }
  // Ngân hàng tiết kiệm: mặt kính, sảnh cột
  g = place(3.6, -5.8, "bank", 4.6, 3.4, 3.4);
  box(4.4, .16, 3.2, STONE, 0, 0, 0, g); box(4.1, .12, 2.9, STONE, 0, .16, 0, g);
  const bank = grp(0, .28, -.35, g); curtain(bank, 3.3, 1.8, 0, 1.75, 2);
  for (const k of [-1.78, 1.78]) box(.28, 1.85, 2, WHITE, k, 0, 0, bank, .04);
  box(4.15, .22, 2.6, WHITE, 0, 1.75, .18, bank, .05); box(4.3, .07, 2.75, m("#1f6b57", { r: .4, k: .3 }), 0, 1.97, .18, bank, .02);
  for (let i = 0; i < 6; i++) { const px = -1.75 + i * .7; cyl(.085, .1, 1.62, WHITE, px, .06, 1.25, bank, 18); box(.25, .08, .25, STONE, px, 0, 1.25, bank); box(.25, .08, .25, STONE, px, 1.67, 1.25, bank); }
  text("TIẾT KIỆM", { bg: "#1f6b57", h: .14 }, 1.9, 0, 1.77, 1.5, bank);
  box(2.2, .34, 1.3, curtainDummy(), 0, 2.04, -.1, bank); box(2.35, .07, 1.45, WHITE, 0, 2.38, -.1, bank); solar(bank, -.75, 2.46, -.3, 4);
  for (const k of [-1.9, 1.9]) { bushPot(g, k, .28, 1.2, 2.4); }
  // Tháp đầu tư: phần dưới đã lắp kính, phần trên đang thi công
  g = place(9.2, -6, "tower", 3.4, 3.4, 6.2);
  box(3, .35, 2.7, STONE, 0, 0, 0, g); const tw = grp(0, .35, 0, g); curtain(tw, 2.1, 1.9, 0, 2.7, 5, METAL, m("#5d8fb5", { r: .04, k: .92 }));
  if (st("tower") === "done") { curtain(tw, 2.1, 1.9, 2.7, 1.6, 3, METAL, GLASS2); box(2.25, .16, 2.05, WHITE, 0, 4.3, 0, tw, .04); solar(tw, -.5, 4.46, -.2, 3); }
  else { skeleton(tw, 2.1, 1.9, 2.7, 3, .52); scaffold(g, -1.25, 1.1, .35, 3.6); hoarding(g, 3.3, 3, "ĐẦU TƯ · 06/2027", "#24477a"); crane(11.4, -7.6, 7, -2.6); }
  // Nhà cho thuê: căn hộ có cửa hàng tầng trệt
  g = place(14.6, -6, "rent", 3.6, 3.2, 4);
  const rn = grp(0, .1, -.1, g), brick = m("#c9785a", { tex: "brick", sc: 1.1 });
  box(3, .16, 2.4, STONE, 0, -.1, 0, rn); box(2.8, .85, 2.15, WHITE, 0, .06, 0, rn);
  faces(grp(0, .06, 0, rn), 2.8, 2.15, (f, fw, s) => { if (s === 0) { for (const x of [-.75, .75]) { win(f, x, .14, 1.05, .5, DARK, { lit: true }); for (let i = 0; i < 8; i++) box(.15, .03, .36, i % 2 ? WHITE : m("#23765c"), x - .53 + i * .15, .7, .18, f, 0).rotation.x = .35; } } else for (const x of [-.5, .5]) win(f, x, .18, .45, .45, DARK); });
  box(2.8, 1.65, 2.15, brick, 0, .91, 0, rn); box(2.9, .07, 2.25, WHITE, 0, .91, 0, rn);
  faces(grp(0, .91, 0, rn), 2.8, 2.15, (f, fw) => { for (let i = 0; i < 2; i++) for (const x of [-.65, .65]) { win(f, x, i * .8 + .2, .4, .48, WHITE); if (i === 0) balcony(f, x, .09, .9); else ac(f, x, .02); } });
  if (st("rent") !== "done") { skeleton(rn, 2.8, 2.15, 2.56, 1, .7); scaffold(g, -1.55, 1.15, .1, 3.2); hoarding(g, 3.5, 3, "CHO THUÊ · 03/2027", "#1e5a46"); crane(16.6, -8.2, 5.4, -2.2); }
  else gable(rn, 2.8, 2.15, .75, 2.56, m("#8f4a3d", { tex: "tile", sc: 1.3, b: 3 }), brick);
  text("CHO THUÊ", { bg: "#1e5a46", h: .18 }, 1.7, 0, 1.01, 1.46, rn); 
  // bãi đỗ xe và quảng trường
  box(6.4, .02, 2.1, m("#ffffff", { tex: "asphalt", sc: .3 }), 13.9, .1, -2.9); for (let i = 0; i <= 5; i++) box(.05, .01, 1.5, m("#e9e6da"), 10.9 + i * 1.2, .125, -3.1, world, 0);
  [[11.5, "#b9c2cc"], [12.7, "#b8443c"], [15.1, "#2f5f9e"]].forEach(([x, col]) => car(col, grp(x, .1, -3, world, Math.PI / 2)));
  for (let i = 0; i < 4; i++) moto(grp(16.2 + i * .35, .1, -3.6, world, Math.PI / 2 + .2), pick(["#c83f45", "#30343d", "#2e7da6"]));
  box(.7, .7, .05, m("#2f73d8"), 10.4, .75, -2.1); cyl(.03, .03, .7, METAL, 10.4, .1, -2.1); text("P", { h: 1 }, .6, 10.4, 1.1, -2.07);
  cyl(1.05, 1.15, .2, STONE, 7.2, .1, -3.6, world, 40); cyl(.9, .9, .04, m("#4aa6c9", { r: .05, k: .5 }), 7.2, .27, -3.6, world, 40); cyl(.1, .16, .6, STONE, 7.2, .25, -3.6); cyl(.32, .12, .1, STONE, 7.2, .8, -3.6);
  for (const x of [1.4, 5.8, 8.8, 13, 16.8]) lamp(x, -2.45, .1, -Math.PI / 2);
  for (let x = 1.4; x < 17; x += 2.25) { box(.62, .16, .62, STONE, x, .1, -14); tree(x, -14, .85, "oak", .2); }
  [[1.2, -8.6, .8], [1.2, -3.4, .75], [6.4, -8.6, .7, "palm"], [8.2, -2.6, .7, "palm"], [12.4, -8.6, .75], [17.3, -11, .9], [17.3, -5.4, .9]].forEach(a => tree(...a));
  for (let x = 1.6; x < 11; x += .42) bush(x, -8.75, .65);
}
function curtainDummy() { return GLASS; }
/** Khung bê tông đang thi công */
function skeleton(g, w, d, y0, floors, fh) {
  for (let i = 0; i < floors; i++) { const y = y0 + i * fh; for (const x of [-w / 2 + .09, 0, w / 2 - .09]) for (const z of [-d / 2 + .09, d / 2 - .09]) box(.12, fh, .12, CONC, x, y, z, g); box(w + .06, .07, d + .06, CONC, 0, y + fh - .03, 0, g); rail(g, 0, y + fh + .03, d / 2, w, YELLOW); }
  const y = y0 + floors * fh; for (const x of [-w / 2 + .09, 0, w / 2 - .09]) for (const z of [-d / 2 + .09, d / 2 - .09]) for (let i = 0; i < 4; i++) box(.016, .34, .016, m("#7a4b35", { k: .6 }), x - .04 + (i % 2) * .08, y, z - .04 + (i >> 1) * .08, g, 0);
  for (let i = 0; i < 6; i++) box(.3, .09, .16, m("#b96a4a", { tex: "brick" }), -w * .25 + (i % 3) * .31, y + .03 + (i / 3 | 0) * .09, 0, g);
}
function scaffold(g, x, z, y, h) { const tube = METAL, plank = WOOD; for (const a of [0, .55, 1.1]) for (const b of [0, .32]) box(.03, h, .03, tube, x + a, y, z + b, g, 0); for (let i = 1; i * .62 <= h; i++) { box(1.14, .04, .36, plank, x + .55, y + i * .62, z + .16, g, .005); box(1.14, .025, .025, tube, x + .55, y + i * .62 + .25, z + .33, g, 0); beam([x, y + (i - 1) * .62, z + .34], [x + .55, y + i * .62, z + .34], .018, tube, g); beam([x + .55, y + i * .62, z + .34], [x + 1.1, y + (i - 1) * .62, z + .34], .018, tube, g); } }
function hoarding(g, w, d, label, col) { const pm = m(col, { r: .6 }), n = Math.round(w / .5); for (let i = 0; i < n; i++) { const x = -w / 2 + (i + .5) * w / n; box(w / n - .03, .46, .05, i % 2 ? WHITE : pm, x, 0, d / 2 + .15, g, .008); } for (const k of [-1, 1]) for (let i = 0; i < 5; i++) box(.05, .46, d / 5 - .04, i % 2 ? WHITE : pm, k * w / 2, 0, -d / 2 + .35 + i * d / 5, g, .008); text(label, { bg: col, h: .17 }, w * .62, 0, .6, d / 2 + .19, g); }

function crane(x, z, h, turn = 0) {
  const g = grp(x, .1, z); box(.85, .22, .85, CONC, 0, 0, 0, g);
  const P = [[-.16, -.16], [.16, -.16], [.16, .16], [-.16, .16]]; P.forEach(([a, b]) => box(.05, h, .05, YELLOW, a, .2, b, g, 0));
  for (let y = .2; y < h; y += .36) P.forEach(([a, b], i) => { const [c2, d2] = P[(i + 1) % 4]; beam([a, y, b], [c2, y + .36, d2], .02, YELLOW, g); });
  const top = grp(x, h + .3, z, S, turn); const t = grp(0, 0, 0, top);
  for (const [a, b] of [[.13, 0], [-.13, 0]]) box(4.6, .045, .045, YELLOW, 1.6, 0, a, t, 0); box(5.4, .045, .045, YELLOW, 1.2, .34, 0, t, 0);
  for (let px = -.6; px < 3.8; px += .34) { beam([px, .02, .13], [px + .17, .35, 0], .018, YELLOW, t); beam([px + .17, .35, 0], [px + .34, .02, -.13], .018, YELLOW, t); }
  box(.75, .34, .45, CONC, -1.2, -.12, 0, t); box(.4, .36, .38, YELLOW, .2, -.4, .2, t); box(.34, .22, .02, GLASS, .2, -.3, .4, t);
  box(.014, 1.5, .014, DARK, 3.3, -1.5, 0, t, 0); box(.5, .07, .3, WOOD, 3.3, -1.6, 0, t); for (let i = 0; i < 4; i++) box(.1, .14, .26, m("#b96a4a", { tex: "brick" }), 3.14 + i * .11, -1.53, 0, t);
  booms.push([top, turn, rnd() * 6]);
}

/* ---------- KHU 3: SỨC KHỎE & GIA ĐÌNH ---------- */
{
  let g = place(-11.6, 4.8, "health", 6, 4, 3.8);
  const med = grp(0, 0, -.2, g), teal = m("#2f6f6b", { r: .45 });
  box(5.8, .16, 3.4, STONE, 0, 0, 0, med); box(2.4, 2.9, 2.3, WHITE, 0, .16, 0, med, .05); curtain(grp(0, 0, 1.08, med), 1.5, .18, .16, 2.5, 3);
  for (const k of [-1, 1]) { const wg = grp(k * 2, .16, -.1, med); box(1.6, 1.85, 2, WHITE, 0, 0, 0, wg, .05); faces(wg, 1.6, 2, (f, fw) => { for (let i = 0; i < 2; i++) { box(fw - .16, .42, .03, GLASS2, 0, i * .82 + .34, .012, f, 0); for (let x = -fw / 2 + .16; x < fw / 2; x += .33) box(.025, .42, .04, METAL, x, i * .82 + .34, .022, f, 0); box(fw - .1, .05, .16, teal, 0, i * .82 + .8, .06, f, .01); } }); box(1.72, .1, 2.12, teal, 0, 1.85, 0, wg, .02); solar(wg, -.52, 1.95, -.3, 3); }
  box(2.52, .1, 2.42, teal, 0, 3.06, 0, med, .02); cyl(.75, .75, .06, m("#55606e"), 0, 3.16, 0, med, 40); text("H", { h: 1 }, .9, 0, 3.23, 0, med).rotation.x = -Math.PI / 2;
  const red = m("#dd4350", { r: .4, e: "#dd4350", ei: .2 }); box(.62, .19, .07, red, 0, 2.64, 1.2, med); box(.19, .62, .07, red, 0, 2.425, 1.2, med);
  box(2.2, .09, 1, teal, 0, 1.02, 1.5, med, .02); for (const k of [-.98, .98]) cyl(.03, .03, .9, METAL, k, .16, 1.9, med, 8); text("SỨC KHỎE", { bg: "#2f6f6b", h: .18 }, 1.7, 0, 1.28, 2.02, med);
  const am = grp(-8.9, .1, 7.2, world, 0); car("#f3f4f6", am, true);
  box(5.4, .02, .9, m("#ffffff", { tex: "pave", sc: .8 }), -11.6, .1, 7.2);
  // Quỹ sinh con: mái ấm gia đình
  g = place(-5.6, 7.6, "baby", 3.2, 3, 3);
  // đang quy hoạch: móng, cọc mốc và biển phối cảnh
  if (st("baby") === "done") townhouse(g, { w: 2.2, d: 1.9, floors: 2, wall: m("#f3d6bd", { tex: "plaster" }), roof: m("#8a4a60", { tex: "tile", sc: 1.3, b: 3 }), accent: m("#8a4a60", { r: .5 }) });
  else if (st("baby") === "build") site(g, 2.6, 2.2, 2, "MÁI ẤM", "#8a4a60");
  else plot(g, 2.8, 2.5, "MÁI ẤM", "#8a4a60", (p) => { box(.9, .55, .04, m("#f3d6bd"), 0, 0, 0, p); gable(grp(0, 0, 0, p), .9, .04, .34, .55, m("#8a4a60"), m("#f3d6bd")); box(.18, .3, .02, WOOD, 0, 0, .03, p); });
  // công viên, hồ và sân chơi
  const PX = -13.2, PZ = 10.4;
  cyl(2.1, 2.2, .16, STONE, PX, .08, PZ, world, 48); cyl(1.88, 1.88, .03, m("#3d93b5", { r: .04, k: .6 }), PX, .23, PZ, world, 48);
  for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; put("leaf", LEAF, m("#b4ada0"), PX + Math.cos(a) * 2.06, .24, PZ + Math.sin(a) * 2.06, .17, .11, .14, -a, new T.Color("#d8d2c8")); }
  cyl(.14, .2, .55, STONE, PX, .2, PZ); cyl(.42, .16, .12, STONE, PX, .72, PZ); cyl(.07, .1, .3, STONE, PX, .84, PZ);
  box(8, .025, .8, m("#ffffff", { tex: "pave", sc: .9 }), -7, .1, 11.5); box(.8, .025, 3.6, m("#ffffff", { tex: "pave", sc: .9 }), -10.7, .1, 9.6);
  const sl = grp(-8, .1, 10, world); box(.06, .9, .06, YELLOW, -.3, 0, -.2, sl); box(.06, .9, .06, YELLOW, .3, 0, -.2, sl); box(.7, .07, .45, m("#2e7da6"), 0, .88, -.2, sl); beam([0, .92, 0], [0, .08, .95], .06, m("#d9534f"), sl); box(.36, .05, 1.2, m("#d9534f"), 0, .47, .48, sl).rotation.x = .72; gable(grp(0, 0, -.2, sl), .75, .45, .35, 1.35, m("#d9534f"), WHITE); for (const a of [-.32, .32]) box(.04, .45, .04, YELLOW, a, .9, -.2, sl);
  const sw = grp(-5.8, .1, 10.2, world); for (const k of [-.75, .75]) { beam([k, 0, -.35], [k, 1.15, 0], .06, m("#2e7da6"), sw); beam([k, 0, .35], [k, 1.15, 0], .06, m("#2e7da6"), sw); } box(1.6, .06, .06, m("#2e7da6"), 0, 1.13, 0, sw); for (const k of [-.33, .33]) { for (const q of [-.13, .13]) box(.012, .8, .012, DARK, k + q, .36, 0, sw, 0); box(.34, .04, .18, WOOD, k, .34, 0, sw); }
  box(3.8, .03, 2.1, m("#d99b6c", { tex: "soil" }), -6.9, .1, 10.1);
  signpost(-3.9, 3.2, "CÔNG VIÊN"); bench(-10.6, 12.3, Math.PI); bench(-8.4, 12.3, Math.PI); bench(-16, 8, 1.2); bed(-15.8, 12.6, 1.4, .8); bed(-8, 3.2, 2, .55);
  for (const x of [-15, -10, -4]) lamp(x, 2, .1, -Math.PI / 2); lamp(-10, 11, .1); lamp(-4, 11, .1);
  [[-16.8, 2.8, 1.1], [-16.4, 5.6, .9, "pine"], [-16.9, 10, 1.15], [-16.6, 12.4, 1, "bloom"], [-14.8, 2.8, .8, "bloom"], [-10.4, 2.9, .8], [-3.8, 5.2, .9, "bloom"], [-3.8, 9.4, 1], [-3.9, 12.6, 1.1, "pine"], [-10.6, 7.2, .7], [-7, 12.8, .85], [-12.4, 13, .8, "pine"], [-9.2, 8.8, .75, "autumn"]].forEach(a => tree(...a));
}
/** Công trình đã kích hoạt: khung bê tông, giàn giáo, rào che */
function site(g, w, d, floors, label, col) { box(w + .4, .16, d + .4, STONE, 0, 0, 0, g); skeleton(g, w, d, .16, floors, .7); scaffold(g, -w / 2 - .3, d / 2 - .35, .16, floors * .7); hoarding(g, w + .6, d + .5, label, col); }
/* ---------- khu đất quy hoạch: móng, hàng rào, biển phối cảnh ---------- */
function plot(g, w, d, name, col, mini) {
  box(w, .06, d, m("#c3ab8b", { tex: "soil" }), 0, 0, 0, g);
  for (const x of [-w / 2 + .3, 0, w / 2 - .3]) for (const z of [-d / 2 + .3, .05]) { box(.4, .14, .4, CONC, x, .05, z, g); for (let i = 0; i < 4; i++) box(.018, .24, .018, m("#7a4b35", { k: .6 }), x - .07 + (i % 2) * .14, .18, z - .07 + (i >> 1) * .14, g, 0); }
  for (const z of [-d / 2 + .3, .05]) box(w - .6, .09, .14, CONC, 0, .08, z, g);
  for (let i = 0; i <= 8; i++) for (const z of [-d / 2, d / 2]) box(.04, .24, .04, WHITE, -w / 2 + i * w / 8, .05, z, g, .005);
  for (const z of [-d / 2, d / 2]) box(w, .03, .02, m("#e85d3a"), 0, .23, z, g, 0); for (const x of [-w / 2, w / 2]) box(.02, .03, d, m("#e85d3a"), x, .23, 0, g, 0);
  const bb = grp(.15, .1, d / 2 - .38, g); for (const k of [-.65, .65]) box(.06, .5, .06, DARK, k, 0, -.04, bb); box(1.6, 1.15, .07, DARK, 0, .42, -.04, bb); box(1.5, 1.05, .02, m("#dcecf5"), 0, .47, .005, bb, 0); box(1.5, .24, .02, m("#93b86e"), 0, .47, .012, bb, 0); mini(grp(0, .66, .04, bb)); text(name, { bg: col, h: .17 }, 1.5, 0, 1.69, .006, bb);
  const pile = grp(-w / 2 + .5, .06, d / 2 - .55, g); for (let i = 0; i < 9; i++) cyl(.05, .05, .7, METAL, (i % 5) * .11 + (i > 4 ? .055 : 0), (i > 4 ? .09 : 0), 0, pile, 8).rotation.x = Math.PI / 2;
  cone(.3, .26, m("#d9bd86", { tex: "soil" }), w / 2 - .4, .05, d / 2 - .5, g);
}

/* ---------- KHU 4: TƯƠNG LAI ---------- */
{
  let g = place(5, 6, "shop", 5.4, 4.4, 2.6);
  if (st("shop") === "done") { box(4.8, .16, 3.6, STONE, 0, 0, 0, g); curtain(g, 4.2, 2.8, .16, 1.9, 2); box(4.5, .16, 3.1, WHITE, 0, 2.06, 0, g, .04); text("MUA SẮM GIA ĐÌNH", { bg: "#8a5a16", h: .13 }, 3, 0, 1.9, 1.62, g); solar(g, -1.2, 2.24, -.3, 5); }
  else if (st("shop") === "build") site(g, 4.4, 3.2, 2, "TRUNG TÂM MUA SẮM", "#8a5a16");
  else plot(g, 5, 4, "TRUNG TÂM MUA SẮM", "#8a5a16", p => { for (let i = 0; i < 3; i++) { box(1.2 - i * .12, .18, .04, m("#d8a15a"), 0, i * .21, 0, p); box(1.1 - i * .12, .09, .05, GLASS2, 0, i * .21 + .05, 0, p); } });
  g = place(12.6, 8.4, "upgrade", 5, 4.6, 4);
  if (st("upgrade") === "done") { box(3.4, .3, 3, STONE, 0, 0, 0, g); curtain(g, 2.4, 2.2, .3, 4.4, 8); box(2.6, .18, 2.4, WHITE, 0, 4.7, 0, g, .04); cyl(.03, .03, .9, METAL, 0, 4.88, 0, g, 8); }
  else if (st("upgrade") === "build") site(g, 3.2, 2.8, 4, "THÁP NÂNG CẤP", "#2a4a7e");
  else plot(g, 4.6, 4.2, "THÁP NÂNG CẤP", "#2a4a7e", p => { box(.34, .74, .04, GLASS2, 0, 0, 0, p); box(.22, .18, .04, GLASS, 0, .74, 0, p); for (let i = 1; i < 6; i++) box(.36, .014, .05, WHITE, 0, i * .12, 0, p, 0); });
  crane(15.6, 5.2, 5.6, 2.6);
  const lawn = m("#ffffff", { tex: "grass", sc: .16, b: 2 });
  for (const [x, z, w, d] of [[2.1, 7.6, 2.2, 11.2], [16.8, 7.6, 1.4, 11.2], [9.5, 12.5, 12.4, 1.4]]) box(w, .03, d, lawn, x, .095, z, world, .01);
  box(1.5, .028, 10, m("#ffffff", { tex: "pave", sc: .7 }), 8.8, .1, 7, world, 0);
  for (let i = 0; i < 40; i++) bush(2 + rnd() * 15, 12.2 + rnd() * .8, .8);
  excavator(8.9, 4, -.7); excavator(9.4, 10.6, 2.4); truck(3.2, 10.8, .25);
  const office = grp(15.4, .1, 11.6, world); box(2, .75, 1, m("#2f73a8", { r: .5 }), 0, .05, 0, office); box(2.1, .08, 1.1, WHITE, 0, .8, 0, office); const f = grp(0, 0, .5, office); door(f, -.6, .3, .6, WHITE); win(f, .2, .3, .5, .3); win(f, .75, .3, .3, .3);
  for (let i = 0; i < 16; i++) { const x = 2 + rnd() * 15, z = 2.4 + rnd() * .6; cone(.07, .22, m("#ef6a2d"), x, .1, z); cyl(.046, .052, .04, WHITE, x, .18, z, world, 10); }
  for (const x of [2, 9, 16.6]) lamp(x, 2, .1, -Math.PI / 2);
  [[1.4, 12.6, .9], [6, 12.6, .75], [12, 12.7, .85], [17.2, 12.6, 1], [17.2, 3, .85], [1.3, 2.9, .7]].forEach(a => tree(...a));
}
function excavator(x, z, ry) { const g = grp(x, .1, z, world, ry); for (const k of [-.3, .3]) { box(1.15, .22, .22, DARK, 0, 0, k, g, .1); for (const a of [-.4, 0, .4]) cyl(.07, .07, .23, METAL, a, .04, k, g, 10).rotation.x = Math.PI / 2; } box(.8, .3, .55, YELLOW, -.08, .24, 0, g, .07); box(.38, .45, .36, YELLOW, .02, .52, .08, g, .04); box(.3, .28, .38, GLASS, .06, .62, .085, g, .02); box(.3, .2, .5, DARK, -.4, .4, 0, g, .05); beam([.3, .45, -.16], [.85, 1.15, -.16], .11, YELLOW, g); beam([.85, 1.15, -.16], [1.3, .45, -.16], .09, YELLOW, g); box(.34, .2, .34, DARK, 1.33, .22, -.16, g, .03); }
function truck(x, z, ry) { const g = grp(x, .1, z, world, ry); box(1.9, .12, .7, DARK, 0, .2, 0, g); box(.55, .62, .74, m("#d9763a", { r: .4, k: .3 }), .68, .3, 0, g, .09); box(.02, .26, .6, GLASS, .96, .6, 0, g, 0); box(1.25, .36, .78, m("#7c8794", { r: .5, k: .5 }), -.3, .32, 0, g, .03); cone(.46, .3, m("#b49366", { tex: "soil" }), -.3, .66, 0, g); for (const a of [-.7, -.28, .65]) for (const b of [-.37, .37]) cyl(.17, .17, .13, m("#202632", { r: .6 }), a, .02, b, g, 16).rotation.x = Math.PI / 2; }
/* ---------- xe ---------- */
function car(color, g, van) {
  const paint = m(color, { r: .25, k: .45 });
  const prof = van ? [[-.72, .16], [.72, .16], [.72, .42], [.5, .5], [.34, .78], [-.72, .78]] : [[-.72, .16], [.74, .16], [.75, .38], [.42, .45], [.18, .66], [-.36, .68], [-.56, .45], [-.72, .42]];
  const key = "car" + !!van; if (!GEO[key]) { const s = new T.Shape(prof.map(p => new T.Vector2(...p))); GEO[key] = new T.ExtrudeGeometry(s, { depth: .52, bevelEnabled: true, bevelSize: .06, bevelThickness: .08, bevelSegments: 3 }); GEO[key].translate(0, 0, -.26); }
  mesh(GEO[key], paint, 0, 0, 0, g);
  const gl = van ? [[.28, .56, .3, .18]] : [[-.08, .52, .42, .13]];
  gl.forEach(([x, y, w, h]) => { box(w, h, .7, GLASS, x, y, 0, g, .02); box(.035, h, .705, paint, x, y, 0, g, 0); });
  beam([van ? .53 : .43, .5, 0], [van ? .38 : .21, van ? .75 : .66, 0], .03, GLASS, g).scale.z = 17;
  for (const a of [-.45, .47]) for (const b of [-.33, .33]) { cyl(.15, .15, .1, m("#1f2530", { r: .7 }), a, .15 - .05, b, g, 18).rotation.x = Math.PI / 2; cyl(.075, .075, .11, METAL, a, .15 - .055, b, g, 12).rotation.x = Math.PI / 2; }
  for (const b of [-.2, .2]) { box(.03, .06, .11, m("#fff3c0", { e: "#ffd980", ei: .9 }), .8, .29, b, g); box(.03, .06, .11, m("#d33c3c", { e: "#d33c3c", ei: .5 }), -.78, .3, b, g); }
  if (van) { box(.24, .07, .34, m("#e4434f", { e: "#e4434f", ei: .6 }), .1, .82, 0, g); for (const b of [-.345, .345]) { box(.3, .09, .01, m("#dd4350"), -.34, .46, b, g, 0); box(.09, .3, .01, m("#dd4350"), -.34, .355, b, g, 0); } }
}
function moto(g, color) { const p = m(color, { r: .3, k: .4 }); for (const a of [-.22, .22]) mesh(GEO.tyre ||= new T.TorusGeometry(.1, .035, 8, 18), m("#1f2530"), a, .12, 0, g); box(.34, .13, .13, p, -.03, .17, 0, g, .05); box(.24, .06, .11, DARK, -.09, .3, 0, g, .025); beam([.22, .12, 0], [.15, .46, 0], .04, METAL, g); box(.03, .03, .26, DARK, .15, .45, 0, g); box(.1, .17, .14, p, .17, .24, 0, g, .04); }

/* ================= người ================= */
const live = new T.Group(); S.add(live); const movers = [];
const SKIN = m("#f2c6a4", { r: .75 });
function person(o = {}) {
  const g = grp(0, .1, 0, live); g.scale.setScalar(o.s || 1);
  const blob = new T.Mesh(new T.CircleGeometry(.2, 20), new T.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: .18, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.position.y = .012; g.add(blob);
  const hero = !!o.hero, seg = hero ? 20 : 10;
  const pants = m(o.pants || "#39445c"), top = m(o.top || "#4d7fb8"), shoe = m(o.shoe || "#2c2f38", { r: .5 }), sole = m("#e8e4da"), hair = m(o.hair || "#33231a", { r: .55 }), sleeve = m(o.sleeve || o.top || "#4d7fb8"), belt = m("#2a2620", { r: .5 });
  const legs = [], arms = [], knees = [], elbows = [];
  for (const k of [-1, 1]) {
    // Chân: đùi, (đầu gối), ống chân, giày có đế
    const leg = grp(k * .07, .63, 0, g); let low = leg, ly = 0;
    cap(.062, .2, pants, 0, -.14, 0, leg);
    if (hero) { low = grp(0, -.29, 0, leg); ly = .29; knees.push(low); }
    cap(.048, .22, pants, 0, -.43 + ly, 0, low);
    box(.1, .065, .19, shoe, 0, -.615 + ly, .038, low, .03); box(.108, .022, .2, o.boot ? shoe : sole, 0, -.632 + ly, .038, low, .008);
    if (o.boot) box(.11, .11, .115, shoe, 0, -.575 + ly, 0, low, .03);
    legs.push(leg);
    // Tay: vai, bắp tay, (khuỷu), cẳng tay, bàn tay có ngón cái
    const arm = grp(k * .188, 1.04, 0, g); arm.rotation.z = k * .07; let fore = arm, ay = 0;
    ball(.054, sleeve, -k * .012, -.012, 0, arm, seg); cap(.04, .13, sleeve, 0, -.11, 0, arm);
    if (hero) { fore = grp(0, -.21, 0, arm); ay = .21; elbows.push(fore); }
    cap(.034, .13, o.rolled ? SKIN : sleeve, 0, -.3 + ay, 0, fore);
    ball(.036, SKIN, 0, -.43 + ay, 0, fore, seg).scale.set(.8, 1.15, 1); if (hero) cap(.012, .03, SKIN, -k * .022, -.42 + ay, .028, fore).rotation.x = -.5;
    arms.push(arm);
  }
  const torso = grp(0, 0, 0, g), chest = grp(0, .14, 0, torso); chest.scale.set(.95, 1.12, .95);
  // Thân: hông, eo, ngực, vai dốc xuống
  mesh(GEO["torso" + seg] ||= new T.LatheGeometry([[0, .43], [.118, .43], [.108, .52], [.128, .64], [.152, .73], [.16, .785], [.128, .835], [.056, .865], [0, .87]].map(p => new T.Vector2(...p)), seg + 8), top, 0, 0, 0, chest).scale.z = .68;
  ball(.115, pants, 0, .61, 0, torso, seg).scale.set(1.06, .7, .74);
  const waist = mesh(GEO["waist" + seg] ||= new T.TorusGeometry(.112, .014, 6, seg + 8), belt, 0, .665, 0, torso); waist.rotation.x = Math.PI / 2; waist.scale.y = .72;
  cyl(.04, .046, .1, SKIN, 0, .84, 0, chest, seg);
  const head = grp(0, 1.065, 0, chest); head.scale.setScalar(.93);
  ball(.165, SKIN, 0, .01, 0, head, hero ? 28 : 16).scale.set(.98, 1.08, .96);
  ball(.1, SKIN, 0, -.075, .03, head, seg + 4).scale.set(1.08, .82, 1.06); // cằm
  for (const k of [-1, 1]) {
    ball(.026, m("#f7f4ef", { r: .4 }), k * .056, .012, .145, head, 10).scale.set(1.15, .75, .5);
    ball(.015, m("#2a1a12", { r: .25 }), k * .056, .011, .158, head, 8).scale.set(1, 1, .6);
    box(.056, .012, .016, hair, k * .058, .05, .156, head, 0).rotation.z = -k * (o.long ? .14 : .05);
    ball(.028, SKIN, k * .162, -.004, 0, head, 8).scale.set(.6, 1.1, .9);
  }
  cone(.019, .048, SKIN, 0, -.052, .16, head, 8).rotation.x = .25;
  box(.052, .012, .012, m(o.long ? "#c0545c" : "#9c5248"), 0, -.077, .15, head, .004);
  mesh(GEO["hair" + seg] ||= new T.SphereGeometry(.179, seg + 10, seg + 4, 0, Math.PI * 2, 0, Math.PI * .52), hair, 0, .022, -.01, head).rotation.x = -.5;
  ball(.152, hair, 0, .02, -.046, head, seg + 4);
  if (hero) for (const k of [-1, 1]) ball(.055, hair, k * .128, .045, .02, head, 10).scale.set(.55, 1.2, 1.1); // tóc mai
  let pony = null;
  if (o.long) {
    // Đuôi ngựa buộc cao, đung đưa theo bước đi
    pony = grp(.07, .11, -.15, head);
    mesh(new T.TorusGeometry(.045, .017, 8, 14), m("#8a4a60"), .02, 0, -.01, pony).rotation.y = .5;
    ball(.082, hair, .04, .005, -.06, pony, 14); const t1 = cap(.062, .12, hair, .075, -.08, -.115, pony); t1.rotation.set(.55, 0, .35); const t2 = cap(.05, .13, hair, .1, -.22, -.15, pony); t2.rotation.set(.12, 0, .1); cone(.043, .14, hair, .106, -.44, -.153, pony, 12).rotation.x = Math.PI;
    box(.2, .05, .05, hair, 0, .115, .12, head, .022).rotation.z = -.12; // mái
    for (const k of [-1, 1]) { cap(.022, .12, hair, k * .15, -.035, .045, head).rotation.z = k * .14; ball(.015, GOLD, k * .168, -.055, .018, head, 8); }
  }
  if (o.bun) ball(.08, hair, 0, .185, -.07, head, 12);
  if (o.helmet) {
    const w = m("#fbfbf8", { r: .2, k: .1 });
    mesh(new T.SphereGeometry(.19, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), w, 0, .066, -.004, head).scale.set(1, .92, 1.06);
    cyl(.212, .214, .02, w, 0, .056, .01, head, 32); box(.14, .016, .08, w, 0, .056, .2, head, .007);
    for (const x of [-.07, 0, .07]) box(.026, .03, .3, w, x, x ? .208 : .228, -.004, head, .011);
    box(.05, .032, .008, m("#1f6fb2"), 0, .12, .196, head, 0); // logo
    for (const k of [-1, 1]) box(.012, .17, .012, DARK, k * .155, -.1, .05, head, 0).rotation.z = -k * .22;
  }
  if (o.hat) { mesh(new T.SphereGeometry(.185, seg + 8, 10, 0, Math.PI * 2, 0, Math.PI / 2), m(o.hat, { r: .4 }), 0, .065, 0, head); cyl(.21, .21, .018, m(o.hat), 0, .056, 0, head, 20); }
  if (o.vest) {
    const v = m("#5fc43a", { r: .55 }), tape = m("#dfe6ec", { r: .18, k: .75 });
    mesh(new T.LatheGeometry([[.125, .47], [.118, .54], [.137, .64], [.161, .73], [.17, .787], [.137, .84], [.075, .867]].map(p => new T.Vector2(...p)), 28, .2, Math.PI * 2 - .4), v, 0, 0, 0, chest).scale.z = .73;
    for (const [y, r] of [[.545, .122], [.625, .137]]) { const t = mesh(new T.TorusGeometry(r, .012, 6, 30), tape, 0, y, 0, chest); t.rotation.x = Math.PI / 2; t.scale.y = .73; }
    for (const k of [-1, 1]) { box(.028, .16, .012, tape, k * .072, .7, .113, chest, 0).rotation.x = -.14; box(.066, .052, .022, v, k * .066, .575, .092, chest, .006); }
    // Dây đeo thẻ, đai dụng cụ, ống bản vẽ
    box(.04, .055, .012, WHITE, .004, .66, .118, chest, .003); box(.008, .13, .008, DARK, .004, .715, .118, chest, 0);
    box(.08, .09, .055, m("#8a5a2b", { r: .7 }), -.14, .595, .02, torso, .018); cyl(.01, .01, .09, METAL, -.15, .63, .05, torso, 8);
    const roll = cyl(.03, .03, .34, m("#2f6fae"), .03, .72, -.15, torso, 12); roll.rotation.z = .85; 
  }
  if (o.coat) {
    // Áo blouse trắng dài qua hông, cổ ve, túi, ống nghe, dây chuyền vàng
    const w = m("#fbfbfd", { r: .55, side: T.DoubleSide });
    mesh(new T.LatheGeometry([[.178, .25], [.142, .44], [.122, .53], [.14, .64], [.165, .73], [.172, .787], [.138, .842], [.072, .868]].map(p => new T.Vector2(...p)), 32, .3, Math.PI * 2 - .6), w, 0, 0, 0, chest).scale.z = .74;
    for (const k of [-1, 1]) { box(.042, .17, .016, w, k * .05, .66, .112, chest, .004).rotation.z = -k * .38; box(.062, .012, .016, m("#d5dae2"), k * .078, .52, .105, chest, 0); }
    const neck = mesh(new T.TorusGeometry(.058, .007, 6, 24, Math.PI), GOLD, 0, .815, .098, torso); neck.rotation.z = Math.PI; ball(.018, GOLD, 0, .752, .112, torso, 8);
    const st = mesh(new T.TorusGeometry(.095, .01, 6, 24, Math.PI), DARK, 0, .79, .09, torso); st.rotation.z = Math.PI; st.scale.y = 1.5; ball(.028, METAL, .095, .66, .125, torso, 10);
    ball(.016, GOLD, .002, -.215, .036, elbows[1] || arms[1], 8);
  }
  if (o.skirt) cyl(.115, .14, .2, m(o.skirt), 0, .48, 0, torso, 16);
  if (o.bag) { box(.1, .14, .07, m(o.bag), .23, .37, 0, g, .024); box(.014, .3, .014, m(o.bag), .215, .5, 0, g, 0); }
  return { g, legs, arms, knees, elbows, pony, head, torso };
}
const stride = (p, t, a = .52) => {
  p.legs.forEach((l, i) => l.rotation.x = Math.sin(t + i * Math.PI) * a); p.arms.forEach((q, i) => q.rotation.x = -Math.sin(t + i * Math.PI) * a * .65);
  p.knees?.forEach((q, i) => q.rotation.x = Math.max(0, Math.cos(t + i * Math.PI)) * a * 1.5);
  p.elbows?.forEach((q, i) => q.rotation.x = -.18 - Math.max(0, -Math.sin(t + i * Math.PI)) * a * .7);
  if (p.pony) p.pony.rotation.z = Math.sin(t * 1.1) * a * .35;
};
const route = pts => { const v = pts.map(q => new T.Vector3(q[0], .1, q[1])), len = v.map((q, i) => q.distanceTo(v[(i + 1) % v.length])), tot = len.reduce((a, b) => a + b); return d => { let u = ((d % tot) + tot) % tot, i = 0; while (u > len[i]) u -= len[i++]; const a = v[i], b = v[(i + 1) % v.length]; return { a, b, k: u / len[i] }; }; };
/** Đi theo tuyến, thỉnh thoảng đứng nghỉ (idle) */
function walk(p, pts, speed, off, rest = 0) {
  const r = route(pts);
  movers.push(t => { const cyc = rest ? 7 + rest : 1, u = rest ? t + off : 0, moving = !rest || u % cyc < 7, d = (rest ? Math.floor(u / cyc) * 7 + Math.min(u % cyc, 7) : t + off) * speed + off;
    const { a, b, k } = r(d); p.g.position.lerpVectors(a, b, k); p.g.rotation.y = moving ? Math.atan2(b.x - a.x, b.z - a.z) : .6;
    if (moving) { stride(p, t * 7.5 * speed / .5 + off); p.torso.position.y = Math.abs(Math.sin(t * 7.5 * speed / .5 + off)) * .016; p.head.rotation.y = 0; }
    else { stride(p, 0, 0); p.torso.position.y = Math.sin(t * 2.2) * .007; p.head.rotation.y = Math.sin(t * .8 + off) * .35; if (p.pony) p.pony.rotation.z = Math.sin(t * 1.6) * .05; if (p.elbows?.length && (t + off) % 12 > 9) { p.arms[1].rotation.x = -.5; p.elbows[1].rotation.x = -1.5; p.head.rotation.x = .18; } else p.head.rotation.x = 0; } });
}
const tags = [];
const hieu = person({ hero: 1, s: 1.34, top: "#252830", pants: "#1e2028", shoe: "#101216", boot: 1, helmet: 1, vest: 1, hair: "#1d140f" });
walk(hieu, [[2, -9.2], [8.4, -9.2], [8.4, -8.6], [2, -8.6]], .5, 1.6, 4);
const vi = person({ hero: 1, s: 1.27, top: "#2d3a63", sleeve: "#fbfbfd", pants: "#2d3a63", shoe: "#f7f7f5", long: 1, coat: 1, hair: "#3a2316" });
walk(vi, [[-14, 7.25], [-9.9, 7.25], [-9.9, 7.5], [-14, 7.5]], .42, 2, 5);
const TOPS = ["#c8584e", "#3f7fb0", "#d9a23a", "#7562ae", "#3a8f76", "#c96d8b", "#e4e1da", "#4d5f8a"], HAIRS = ["#241710", "#4a2f1e", "#18181d", "#6d4628"];
const look = i => ({ s: i % 9 === 4 ? .66 : .92, top: TOPS[i % 8], pants: ["#39445c", "#5c6579", "#54402f", "#2f343f", "#b3a58c"][i % 5], hair: HAIRS[i % 4], bun: i % 5 === 2, long: i % 4 === 1, hat: i % 11 === 6 ? "#d8c08a" : 0, bag: i % 4 === 0 ? TOPS[(i + 3) % 8] : 0 });
const ROUTES = [[[-16, -1.65], [-3.2, -1.65], [-3.2, -1.95], [-16, -1.95]], [[1, -1.65], [17, -1.65], [17, -1.95], [1, -1.95]], [[-16, .9], [-3.2, .9], [-3.2, 1.2], [-16, 1.2]], [[1, .9], [17, .9], [17, 1.2], [1, 1.2]], [[-2.65, -13.8], [-2.65, -2.5], [-2.85, -2.5], [-2.85, -13.8]], [[.05, 2], [.05, 13], [.25, 13], [.25, 2]], [[-15.6, -4.9], [-4.4, -4.9], [-4.4, -4.5], [-15.6, -4.5]], [[-16, 11.5], [-4, 11.5], [-4, 11.3], [-16, 11.3]]];
for (let i = 0; i < (small ? 14 : 26); i++) walk(person(look(i)), ROUTES[i % ROUTES.length], .36 + rnd() * .22, rnd() * 60, i % 3 === 0 ? 3 : 0);
for (const [x, z] of [[8.1, -4.3], [10.5, -4.4], [13.3, -4.35], [16, -4.5], [6.6, 4.6], [13.4, 11.4]]) { const p = person({ top: "#e8762c", pants: "#37425a", hat: "#f2c11c", boot: 1, shoe: "#3a2a1e" }); p.g.position.set(x, .1, z); p.g.rotation.y = rnd() * 2 - 1; movers.push(t => { p.arms[1].rotation.x = -1 + Math.max(0, Math.sin(t * 5 + x)) * .9; p.torso.position.y = Math.sin(t * 2 + x) * .006; }); }
for (const [x, z, i] of [[-7.5, -6.3, 1], [-5.3, -6.4, 5], [-7.8, -7, 2], [-5, -7.1, 9]]) { const p = person(look(i)); p.g.position.set(x, .1, z); p.g.rotation.y = Math.atan2(-6.4 - x, -6.3 - z); movers.push(t => { p.arms[0].rotation.x = p.arms[1].rotation.x = -1.5 + Math.sin(t * 7 + i) * .25; p.torso.position.y = Math.sin(t * 2 + i) * .008; }); }
/* ---------- động vật ---------- */
function beast(color, s, cat) {
  const g = grp(0, .1, 0, live); g.scale.setScalar(s); const f = m(color, { r: .9 }), w = m("#f7f1e8", { r: .9 });
  cap(.095, .19, f, 0, .23, 0, g).rotation.x = Math.PI / 2; const head = grp(0, .36, .18, g); ball(.105, f, 0, 0, 0, head, 16); ball(.052, w, 0, -.028, .085, head, 10); ball(.019, DARK, 0, -.012, .137, head, 8);
  for (const k of [-1, 1]) { ball(.014, DARK, k * .045, .025, .095, head, 8); const e = cone(cat ? .04 : .035, cat ? .09 : .1, f, k * .065, .06, 0, head, 10); if (!cat) { e.rotation.z = -k * 2.2; e.position.set(k * .11, .02, 0); } else e.rotation.z = -k * .2; }
  const legs = []; for (const x of [-.062, .062]) for (const z of [-.11, .11]) { const l = grp(x, .18, z, g); cap(.028, .1, f, 0, -.08, 0, l); legs.push(l); }
  const tail = grp(0, .28, -.19, g); cap(.022, cat ? .2 : .11, f, 0, .09, 0, tail); tail.rotation.x = -.7; return { g, legs, tail, torso: g, head, arms: [] };
}
function roam(b, pts, v, off) { const r = route(pts); movers.push(t => { const { a, b: q, k } = r(t * v + off); b.g.position.lerpVectors(a, q, k); b.g.rotation.y = Math.atan2(q.x - a.x, q.z - a.z); b.legs.forEach((l, i) => l.rotation.x = Math.sin(t * 10 + (i === 0 || i === 3 ? 0 : Math.PI)) * .5); b.tail.rotation.z = Math.sin(t * 6 + off) * .4; }); }
roam(beast("#c98b45", 1.05), [[-10, 9], [-9, 12], [-4.6, 12.2], [-4.6, 9]], .75, 2); roam(beast("#efe7da", .85), [[-15.6, -6.4], [-9.6, -6], [-11, -5.4], [-16, -5.6]], .55, 5); roam(beast("#7d5136", .9), ROUTES[3], .5, 9);
roam(beast("#8a909c", .75, true), [[2, -3.2], [5.4, -2.8], [5, -3.8], [2.4, -3.9]], .3, 1); roam(beast("#d98a3d", .75, true), [[-15, -7.3], [-11, -7], [-12, -6.5], [-15.4, -6.8]], .26, 3);
for (let i = 0; i < 7; i++) { const g = grp(0, .27, 0, live), big = i < 4, col = m(big ? "#f7f5ef" : "#f4cf4a"), q = big ? 1 : .6; g.scale.setScalar(q); ball(.12, col, 0, .04, 0, g, 14).scale.set(1, .75, 1.4); ball(.068, col, 0, .17, .12, g, 12); cone(.028, .08, m("#f08a24"), 0, .12, .2, g, 8).rotation.x = Math.PI / 2; cone(.05, .11, col, 0, .06, -.18, g, 8).rotation.x = -1.1; for (const k of [-1, 1]) { ball(.01, DARK, k * .035, .19, .175, g, 6); ball(.07, col, k * .095, .06, -.02, g, 8).scale.set(.4, .6, 1.2); }
  movers.push(t => { const a = t * .25 + i * (big ? 1.6 : .8), r = big ? 1.35 : .72; g.position.set(-13.2 + Math.cos(a) * r, .28 + Math.sin(t * 2.5 + i) * .012, 10.4 + Math.sin(a) * r); g.rotation.y = -a; }); }
const drops = []; for (let i = 0; i < 70; i++) { const d = ball(.022, m("#dff4ff", { e: "#8fd0ee", ei: .6 }), 0, 1, 0, live, 6); drops.push(d); } movers.push(t => drops.forEach((d, i) => { const u = (t * .7 + i / 70) % 1, a = i * 2.4, [cx, cz, y0, r] = i < 45 ? [-13.2, 10.4, 1.1, .85] : [7.2, -3.6, .95, .55]; d.position.set(cx + Math.cos(a) * u * r, y0 + u * 1.2 - u * u * 2, cz + Math.sin(a) * u * r); }));
for (let i = 0; i < 9; i++) { const g = grp(0, 0, 0, live), wings = []; ball(.055, m("#fbfbfb"), 0, 0, 0, g, 8).scale.set(.8, .8, 2); for (const k of [-1, 1]) { const w = grp(0, 0, 0, g); box(.24, .012, .09, m("#f1f4f8"), k * .13, 0, 0, w, 0); wings.push([w, k]); }
  movers.push(t => { const a = t * .2 + i * .28, r = 8 + (i % 3) * .8, cx = i < 5 ? -6 : 8; g.position.set(cx + Math.cos(a) * r, 7.4 + (i % 4) * .3 + Math.sin(t + i) * .2, Math.sin(a) * r * .7); g.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a) * .7); wings.forEach(([w, k]) => w.rotation.z = k * Math.sin(t * 9 + i) * .55); }); }
/* ---------- xe chạy ---------- */
[["#b8c0ca", -.9, "x", 1.5, 3, 0], ["#2f6aa8", .1, "x", -1.4, 14, 0], ["#b5463f", -.9, "x", 1.5, 22, 0], ["#e0a52e", .1, "x", -1.4, 30, 0], ["#30343d", -1.8, "z", 1.2, 8, 0], ["#3a8f76", -.8, "z", -1.3, 21, 0]].forEach(([col, lane, axis, v, off, van]) => {
  const g = grp(0, .09, 0, live); car(col, g, van);
  movers.push(t => { const u = (((t * v + off) % 34) + 34) % 34 - 17; if (axis === "x") { g.position.set(u, .09, lane); g.rotation.y = v > 0 ? 0 : Math.PI; } else { g.position.set(lane, .09, u * .82); g.rotation.y = v > 0 ? -Math.PI / 2 : Math.PI / 2; } });
});
for (const [lane, v, off, col] of [[-.6, 2, 9, "#c83f45"], [-.2, -1.8, 26, "#2e7da6"]]) { const g = grp(0, .09, 0, live); moto(g, col); const p = person(look(off)); live.remove(p.g); g.add(p.g); p.g.position.set(-.08, -.22, 0); p.g.rotation.y = Math.PI / 2; p.g.scale.setScalar(.72); p.legs.forEach(l => l.rotation.x = -1.35); p.arms.forEach(a => a.rotation.x = -.9); movers.push(t => { g.position.set((((t * v + off) % 34) + 34) % 34 - 17, .09, lane); g.rotation.y = v > 0 ? 0 : Math.PI; }); }
movers.push(t => booms.forEach(([g, a, o]) => g.rotation.y = a + Math.sin(t * .11 + o) * .28));

/* ================= gộp khối đứng yên theo vật liệu ================= */
function bake(root) {
  root.updateMatrixWorld(true); const by = new Map(), gone = [];
  root.traverse(o => {
    if (!o.isMesh || o.userData.keep) return;
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrixWorld);
    for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k);
    const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2), sc = o.material.userData.sc || .8;
    for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); const [u, v] = ay > ax && ay > az ? [p.getX(i), p.getZ(i)] : ax > az ? [p.getZ(i), p.getY(i)] : [p.getX(i), p.getY(i)]; uv[i * 2] = u * sc; uv[i * 2 + 1] = v * sc; }
    g.setAttribute("uv", new T.BufferAttribute(uv, 2)); g.clearGroups();
    (by.get(o.material) || by.set(o.material, []).get(o.material)).push(g); gone.push(o);
  });
  gone.forEach(o => o.removeFromParent());
  by.forEach((list, mat) => { const o = new T.Mesh(mergeGeometries(list), mat); o.castShadow = o.receiveShadow = true; S.add(o); });
}
bake(world);
const skinMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .62, side: T.DoubleSide });
function slim(g) {
  const own = g.children.filter(o => o.isMesh && !o.userData.keep && !o.material.transparent && !drops.includes(o));
  if (own.length > 1) {
    const list = own.map(o => { o.updateMatrix(); const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); q.applyMatrix4(o.matrix); for (const k of Object.keys(q.attributes)) if (k !== "position" && k !== "normal") q.deleteAttribute(k); const col = o.material.color, n = q.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) col.toArray(a, i * 3); q.setAttribute("color", new T.BufferAttribute(a, 3)); q.clearGroups(); return q; });
    const o = new T.Mesh(mergeGeometries(list), skinMat); o.castShadow = o.receiveShadow = true; own.forEach(q => q.removeFromParent()); g.add(o);
  }
  g.children.filter(o => o.isGroup).forEach(slim);
}
live.children.filter(o => o.isGroup).forEach(slim);
// Điện thoại: người, vật, xe chỉ dùng bóng tròn dưới chân, bóng công trình tính một lần
if (small) live.traverse(o => { o.castShadow = false; });
booms.forEach(([g]) => slim(g));
inst.forEach(({ geo, mat, list }) => { const o = new T.InstancedMesh(geo, mat, list.length); list.forEach((q, i) => { o.setMatrixAt(i, q.m); if (q.color) o.setColorAt(i, q.color); }); o.castShadow = o.receiveShadow = true; S.add(o); });

/* ================= ánh sáng ================= */
S.add(new T.HemisphereLight("#d6e7ff", "#b89a76", 1.05));
const sun = new T.DirectionalLight("#ffe2b8", 2.9); sun.position.set(-12, 22, 16); sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 2048 : 4096); sun.shadow.bias = -.00025; sun.shadow.normalBias = .025; sun.shadow.radius = 3; Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 24, bottom: -24, near: 4, far: 70 }); S.add(sun);

/* ================= máy quay ================= */
const cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 300), EL = 36 * Math.PI / 180;
const cur = { x: 0, z: 0, k: 1, az: .62 }, goal = { ...cur };
const VIEWS = [[0, 0, 1], [-10, -8.3, 2.25], [9, -8, 2.15], [-10, 7.4, 2.25], [9, 7.4, 2.25]];
const ZONES = [[-14, 3.6, -14.5], [10, 3.6, -15], [-17, 2.4, 9], [12, 0, 14.5]];
if (small) R.shadowMap.needsUpdate = true;
const W = () => host.clientWidth || 1, H = () => host.clientHeight || 1;
let view = 0, sel = null, hover = null, time = 0, frame = 0, last = 0, on = false;
const ring = new T.Mesh(new T.RingGeometry(.94, 1, 4, 1, Math.PI / 4), new T.MeshBasicMaterial({ color: "#fff", transparent: true, opacity: .9, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.visible = false; S.add(ring);

const ray = new T.Raycaster(), ptrs = new Map(); let moved = 0, pinch = 0;
const hitAt = e => { const r = c.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), cam); return ray.intersectObjects(hits)[0]?.object.userData || null; };
const zoom = k => { goal.k = T.MathUtils.clamp(k, .8, 4); wake(); };
c.addEventListener("pointerdown", e => { c.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (ptrs.size === 1) moved = 0; pinch = 0; });
c.addEventListener("pointermove", e => {
  const o = ptrs.get(e.pointerId);
  if (!o) { const h = hitAt(e); if (h !== hover) { hover = h; c.style.cursor = h ? "pointer" : "grab"; wake(); } return; }
  ptrs.set(e.pointerId, [e.clientX, e.clientY]);
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(goal.k * d / pinch); pinch = d; moved = 99; }
  else { moved += Math.abs(e.clientX - o[0]) + Math.abs(e.clientY - o[1]); goal.az -= (e.clientX - o[0]) * .005; wake(); }
});
const up = e => { if (ptrs.has(e.pointerId) && moved < 7 && e.type === "pointerup") { const p = hitAt(e); opts.onPick(p?.id || ""); } ptrs.delete(e.pointerId); };
c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
c.addEventListener("pointerleave", () => { hover = null; wake(); });
c.addEventListener("wheel", e => { e.preventDefault(); zoom(goal.k * Math.exp(-e.deltaY * .0012)); }, { passive: false });

const composer = new EffectComposer(R, new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples: 4 }));
const ao = new N8AOPass(S, cam, 1, 1); Object.assign(ao.configuration, { aoRadius: .9, distanceFalloff: .8, intensity: 2.6, aoSamples: small ? 8 : 16, denoiseSamples: small ? 4 : 8, halfRes: small, gammaCorrection: false }); composer.addPass(ao);
composer.addPass(new OutputPass());
let low = false;
function size() { const pr = low ? 1 : Math.min(devicePixelRatio, small ? 1.5 : 2); R.setPixelRatio(pr); R.setSize(W(), H(), false); composer.setPixelRatio(pr); composer.setSize(W(), H()); wake(); }

const V = new T.Vector3();
const screen = (x, y, z) => { V.set(x, y, z).project(cam); return [(V.x + 1) / 2 * W(), (1 - V.y) / 2 * H()]; };
function draw(t, dt) {
  const k = opts.calm() ? 1 : 1 - Math.exp(-dt * 7); for (const p in cur) cur[p] += (goal[p] - cur[p]) * k;
  const w = W(), h = H(), vw = Math.max(w < 700 ? 39 : 50, 31 * w / h) / cur.k, vh = vw * h / w;
  Object.assign(cam, { left: -vw / 2, right: vw / 2, top: vh / 2, bottom: -vh / 2 }); cam.updateProjectionMatrix();
  cam.position.set(cur.x + 80 * Math.cos(EL) * Math.sin(cur.az), 80 * Math.sin(EL), cur.z + 80 * Math.cos(EL) * Math.cos(cur.az)); cam.lookAt(cur.x, .8, cur.z); cam.updateMatrixWorld();
  movers.forEach(f => f(t));
  const p = sel || hover;
  ring.visible = !!p; if (p) { ring.position.set(p.x, .2, p.z); ring.scale.set(p.hw * .74, p.hd * .74, 1); }
  // Máy yếu: bỏ lớp đổ bóng góc (AO), vẽ thẳng cảnh
  if (quality) R.render(S, cam); else composer.render();
  // Báo vị trí trên màn hình để lớp chữ HTML bám theo cảnh
  let box2 = null;
  if (p) { const q = []; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const y of [0, p.hh]) q.push(screen(p.x + a * p.hw / 2, y, p.z + b * p.hd / 2)); const xs = q.map(v => v[0]), ys = q.map(v => v[1]); box2 = { id: p.id, left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) }; }
  opts.onFrame({ zones: ZONES.map(([x, y, z]) => screen(x, y, z)), overview: view === 0 && !sel && cur.k < 1.45, focus: box2, selected: sel?.id || "" });
}
/** Đo tốc độ khung hình; chậm thì hạ dần chất lượng, không tăng lại để khỏi giật qua lại. */
let quality = 0, slow = 0, count = 0;
function measure(sec) {
  if (quality > 1 || sec > .5) return;
  slow += sec; if (++count < 60) return;
  if (slow / count > (small ? 1 / 22 : 1 / 30)) { quality++; if (quality > 1) { low = true; size(); } }
  slow = 0; count = 0;
}
function tick(ms) {
  if (!on) return;
  // Điện thoại vẽ tối đa khoảng 30 khung/giây cho đỡ nóng máy
  if (small && last && ms - last < 30 && !opts.calm()) { frame = requestAnimationFrame(tick); return; }
  if (last && !opts.calm()) measure((ms - last) / 1000);
  const dt = Math.min(.05, (ms - last) / 1000 || .016); last = ms; if (!opts.calm()) time += dt; draw(time, dt);
  // Giảm chuyển động: chỉ vẽ lại khi người dùng thao tác
  frame = opts.calm() ? 0 : requestAnimationFrame(tick);
}
function wake() { if (on && !frame) frame = requestAnimationFrame(tick); }
return {
  start() { if (on) return; on = true; last = 0; wake(); },
  stop() { on = false; cancelAnimationFrame(frame); frame = 0; },
  size,
  view(i) { view = i; sel = null; const [x, z, k] = VIEWS[i]; Object.assign(goal, { x, z, k }); wake(); },
  select(id, focus) { sel = places.find(p => p.id === id) || null; if (sel && focus) {
    const k = Math.max(goal.k, 1.9), narrow = W() < 700;
    // Màn hẹp: thẻ nằm ở nửa dưới, nên đẩy công trình lên phía trên
    const d = narrow ? (39 / k) * (H() / W()) * .26 / Math.sin(EL) : 0;
    Object.assign(goal, { x: sel.x + d * Math.sin(goal.az), z: sel.z + d * Math.cos(goal.az), k });
  } wake(); },
  /** Đưa máy quay tới Hiếu hoặc Vi. */
  look(name) { const p = (name === "vi" ? vi : hieu).g.position; sel = null; Object.assign(goal, { x: p.x, z: p.z, k: 4 }); wake(); },
  stats() { R.info.autoReset = false; R.info.reset(); R.render(S, cam); const r = { drawCalls: R.info.render.calls, triangles: R.info.render.triangles }; R.info.autoReset = true; return r; },
  dispose() { this.stop(); S.traverse(o => { o.geometry?.dispose(); [o.material].flat().forEach(x => { x?.map?.dispose(); x?.dispose(); }); }); composer.dispose(); R.dispose(); R.forceContextLoss(); },
};
}
