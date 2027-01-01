// CẢNH 3D KHU PHỐ — chỉ vẽ, không biết gì về Finance. Nạp muộn (dynamic import) nên trang khác không phải tải Three.js.
// Nhà cửa đứng yên được gộp thành vài khối lớn để điện thoại chạy nhẹ; chỉ nhân vật, xe, mây, mưa là chuyển động.
import * as T from "../vendor/three.module.min.js";
import { mix } from "./skyLight.js";
import { makeCollectors, makeCustomers, makeRent, makeWeather } from "./streetLife.js";

const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const rng = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(20261);

/* ---------- gộp khối: mỗi mặt một màu, nhìn low-poly ---------- */
const G = {
  box: (w, h, d) => new T.BoxGeometry(w, h, d), cyl: (r1, r2, h, s = 10) => new T.CylinderGeometry(r1, r2, h, s),
  ball: (r, d = 1) => new T.IcosahedronGeometry(r, d), ring: (r, t, a = PI * 2) => new T.TorusGeometry(r, t, 6, 18, a), cone: (r, h, s = 8) => new T.ConeGeometry(r, h, s)
};
class Batch {
  constructor() { this.p = []; this.n = []; this.c = []; }
  add(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz)));
    if (!(geo instanceof T.IcosahedronGeometry && geo.parameters.detail > 1)) g.computeVertexNormals();
    const c = new T.Color(color), a = g.attributes;
    for (let i = 0; i < a.position.count; i++) { this.p.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i)); this.n.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)); this.c.push(c.r, c.g, c.b); }
    return this;
  }
  box(w, h, d, c, x, y, z, rx, ry, rz) { return this.add(G.box(w, h, d), c, x, y, z, rx, ry, rz); }
  mesh(mat, shadow = 3) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(this.p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(this.n, 3)); g.setAttribute("color", new T.Float32BufferAttribute(this.c, 3));
    const m = new T.Mesh(g, mat); m.castShadow = !!(shadow & 1); m.receiveShadow = !!(shadow & 2); return m;
  }
}
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
const glowTex = () => canvasTex(128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.25, "rgba(255,255,255,.45)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, w, w); });
const signTex = (text, bg, fg, W = 512, px = 0) => canvasTex(W, 128, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 5; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = fg; g.font = `800 ${px || (text.length > 6 ? 66 : 80)}px "Segoe UI",system-ui,sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, h / 2 + 5); });

export function createStreet(canvas, { small = false } = {}) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 2, 1, 160); scene.fog = new T.Fog("#ffffff", 42, 95);
  const mat = new T.MeshLambertMaterial({ vertexColors: true }), road = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 }), winLit = new T.MeshBasicMaterial({ vertexColors: true }), winDark = new T.MeshBasicMaterial({ vertexColors: true }), lampMat = new T.MeshBasicMaterial({ color: "#fff" });
  const glow = glowTex(), glowMat = (color, o = {}) => new T.SpriteMaterial({ map: glow, color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, ...o });
  const S = new Batch(), W1 = new Batch(), W2 = new Batch(), R = new Batch(), LB = new Batch(); // nhà, cửa sổ sáng, cửa sổ tối, mặt đường, bóng đèn
  const win = (w, h, x, y, z, lit) => (lit ? W1 : W2).box(w, h, .06, lit ? ["#ffffff", "#ffe6bf", "#ffd59a"][Math.floor(rng() * 3)] : "#ffffff", x, y, z);

  /* ---------- mặt đất ---------- */
  R.box(120, .3, 5.4, "#4a505c", 0, -.2, 5.3);
  for (let x = -39; x <= 39; x += 2.6) R.box(1.3, .02, .12, "#e9e4d2", x, -.045, 5.3);
  for (let i = 0; i < 6; i++) R.box(.34, .02, 4.6, "#eceae0", 9.6 + i * .68, -.045, 5.3);
  S.box(120, .4, 14, "#c9bfae", 0, -.1, -4.4).box(120, .44, .22, "#e8e2d4", 0, -.1, 2.6).box(120, .44, .22, "#e8e2d4", 0, -.1, 8).box(120, .4, 14, "#7fae6c", 0, -.12, 15);
  S.box(120, .06, 3.2, "#d8cdb9", 0, .1, 9.6);
  for (let x = -40; x < 40; x += 1.6) S.box(.04, .02, 2.4, "#b3a896", x, .11, 1.3);
  S.box(120, .02, .04, "#b3a896", 0, .11, 1.3);

  /* ---------- nhà ống Việt Nam ---------- */
  const PAL = ["#f0cf8e", "#e9a990", "#a9cfc3", "#f3e6cf", "#c5b7dd", "#f2b8a0", "#9fc3dd", "#e6d3a3"], DOOR = ["#5a7f73", "#8a5a44", "#41617f", "#a14d42"];
  function tube(x, w, floors, z = -2.6, k = 0) {
    const c = PAL[k % PAL.length], h = floors * 1.55, d = 4.4, f = z + d / 2;
    S.box(w - .08, h, d, c, x, h / 2, z).box(w + .02, .16, d + .16, mix(c, "#ffffff", .5), x, h + .06, z);
    S.box(w - .5, 1.15, .08, DOOR[k % 4], x, .68, f + .02); for (let i = 1; i < 5; i++) S.box(.03, 1.1, .1, mix(DOOR[k % 4], "#000000", .3), x - (w - .5) / 2 + i * (w - .5) / 5, .68, f + .03);
    if (k % 2) S.box(w - .2, .08, .95, ["#d9574a", "#3f8f7c", "#e0a13c"][k % 3], x, 1.5, f + .42, .28); // mái hiên
    for (let i = 1; i < floors; i++) {
      const y = i * 1.55 + .8, n = w > 2.3 ? 2 : 1;
      for (let j = 0; j < n; j++) { const wx = x + (n === 1 ? 0 : (j - .5) * w * .46); S.box(.78, 1, .06, mix(c, "#ffffff", .65), wx, y, f + .01); win(.6, .82, wx, y, f + .04, rng() < .6); S.box(.03, .82, .1, "#f7f2e6", wx, y, f + .05); }
      if ((i + k) % 2) { S.box(w - .3, .09, .55, mix(c, "#ffffff", .5), x, y - .66, f + .27); for (let b = 0; b <= 6; b++) S.box(.035, .42, .035, "#4b5563", x - (w - .4) / 2 + b * (w - .4) / 6, y - .42, f + .5); S.box(w - .3, .04, .05, "#4b5563", x, y - .2, f + .5); for (let b = 0; b < 3; b++) S.add(G.ball(.15, 0), ["#4f9a56", "#e8697a", "#5fae63"][b], x - w * .28 + b * .32, y - .5, f + .36); }
    }
    if (k % 3 === 0) S.add(G.cyl(.34, .34, .7), "#c7d0d8", x + w * .15, h + .6, z); else if (k % 3 === 1) S.box(w * .5, .6, 1.4, mix(c, "#000000", .12), x - w * .1, h + .4, z - .4);
  }
  let x0 = 9.6; [[2.3, 4], [2.6, 3], [2, 5], [2.5, 3], [2.2, 4], [2.6, 5], [2.4, 3], [2.2, 4]].forEach(([w, f], i) => { tube(x0 + w / 2, w, f, -2.6, i); tube(-x0 - w / 2, w, ((f + i) % 3) + 3, -2.6, i + 3); x0 += w; });
  // dãy phố phía sau và nhà cao tầng xa
  const far = new Batch(), farWin = new Batch();
  for (let i = 0, x = -34; x < 34; i++) { const w = 2.4 + rng() * 2.4, h = 4.6 + rng() * 2.6; far.box(w, h, 3, mix(PAL[i % 8], "#8fa3b8", .45), x + w / 2, h / 2, -9 - rng() * 2); for (let y = 4.2; y < h - .5; y += 1.1) for (let q = x + .5; q < x + w - .3; q += .8) if (rng() < .4) farWin.box(.34, .5, .06, "#ffe2a8", q, y, -7.4); x += w + .15; }
  for (let i = 0; i < 12; i++) { const x = -52 + i * 9.4 + rng() * 4, w = 2.6 + rng() * 2, h = 8 + rng() * 6.5; far.box(w, h, 4, "#8ba0bb", x, h / 2, -26 - rng() * 5); for (let y = 6; y < h - 1; y += 1.3) for (let q = -w / 2 + .5; q < w / 2 - .3; q += .8) if (rng() < .42) farWin.box(.36, .56, .06, "#ffd998", x + q, y, -23.5); }
  scene.add(far.mesh(mat, 0)); const farWinM = farWin.mesh(new T.MeshBasicMaterial({ vertexColors: true, transparent: true }), 0); scene.add(farWinM);

  /* ---------- ba cửa hàng và nhà cho thuê đang xây ---------- */
  const SX = { gold: -7.05, silver: -2.35, saving: 2.35, rent: 7.05 };
  const shops = {}, signs = [];
  function shop(id, x, o) {
    const w = 4.5, d = 4.6, z = -2.7, f = z + d / 2;
    S.box(w, 3.5, d, o.wall, x, 1.85, z).box(w + .24, .24, d + .3, o.trim, x, 3.68, z).box(w + .1, .3, d + .1, mix(o.wall, "#3b3340", .45), x, .22, z);
    for (const s of [-1, 1]) S.box(.26, 3.4, .22, o.trim, x + s * (w / 2 - .13), 1.85, f + .06);
    win(1.5, 1.35, x - 1.05, 1.28, f + .04, true); S.box(1.66, .1, .2, o.trim, x - 1.05, .56, f + .08); S.box(.05, 1.35, .1, o.trim, x - 1.05, 1.28, f + .06);
    S.box(1.02, 1.86, .06, o.trim, x + 1.1, 1.05, f + .02); win(.8, 1.66, x + 1.1, 1.02, f + .05, true); S.box(.06, .3, .1, o.trim, x + .82, 1, f + .1);
    for (let i = 0; i < 9; i++) S.box(w / 9, .07, 1.15, i % 2 ? "#fff8ec" : o.awn, x - w / 2 + (i + .5) * w / 9, 2.28, f + .52, .34).box(w / 9, .2, .05, i % 2 ? "#fff8ec" : o.awn, x - w / 2 + (i + .5) * w / 9, 1.99, f + 1.06);
    const sm = new T.MeshBasicMaterial({ map: signTex(o.text, o.sbg, o.sfg) }), sg = new T.Mesh(new T.PlaneGeometry(3.2, .8), sm); sg.position.set(x, 3, f + .15); scene.add(sg); signs.push(sm); S.box(3.34, .92, .1, o.trim, x, 3, f + .06);
    const shut = new Batch(); for (let i = 0; i < 9; i++) shut.box(1.62, .15, .08, i % 2 ? "#98a1ad" : "#a9b2bd", x - 1.05, .68 + i * .16, f + .12); for (let i = 0; i < 12; i++) shut.box(1, .15, .08, i % 2 ? "#98a1ad" : "#a9b2bd", x + 1.1, .2 + i * .155, f + .12);
    const sh = shut.mesh(mat); sh.visible = false; scene.add(sh); shops[id] = { shut: sh, x };
    for (const s of [-1, 1]) S.add(G.cyl(.2, .15, .34), "#b9633f", x + s * 2, .28, f + .4).add(G.ball(.3, 1), "#4f9a56", x + s * 2, .66, f + .4);
  }
  shop("gold", SX.gold, { wall: "#fbe3ae", trim: "#b9791f", awn: "#e0a02c", text: "VÀNG", sbg: "#7a2418", sfg: "#ffd874" });
  shop("silver", SX.silver, { wall: "#dbe4ee", trim: "#64748b", awn: "#5f7fa8", text: "BẠC", sbg: "#22324a", sfg: "#eaf2ff" });
  shop("saving", SX.saving, { wall: "#f7dfe0", trim: "#c0697d", awn: "#e2798f", text: "TIẾT KIỆM", sbg: "#5c2140", sfg: "#ffd9e4" });
  const kit = { T, G, Batch, scene, mat, S, signTex, signs, rng, small }, rentFrame = makeRent(kit, SX.rent);

  /* ---------- cây, đèn, dây điện, đồ trên phố ---------- */
  const tree = (x, z, k = 1) => { S.add(G.cyl(.1 * k, .15 * k, 1.5 * k, 7), "#7b5b43", x, .8 * k, z); [[0, 2.1, 0, .85], [-.5, 1.75, .15, .6], [.52, 1.8, -.1, .62], [.1, 2.6, -.1, .55]].forEach(([a, b, c, r], i) => S.add(G.ball(r * k, 1), ["#5fa659", "#4d9150", "#6db562", "#7cc06c"][i], x + a * k, b * k, z + c * k, i, i * 2)); };
  [[-4.7, 2.05], [0, 2.05], [-9.6, 2.05], [9.9, 2.05], [14.2, 2.05], [-14.2, 2.05], [18.5, 2.05], [-18.5, 2.05]].forEach(([x, z], i) => tree(x, z, .82 + (i % 3) * .08));
  [[-9.4, 11.6, 1.1], [9.6, 11.8, 1.15], [-15, 11.4, 1.2], [15.4, 11.4, 1.1]].forEach(a => tree(...a));
  for (let i = 0; i < 26; i++) S.add(G.ball(.32, 0), i % 4 ? "#5b9f57" : ["#f08aa0", "#ffd166"][i % 2], -19 + i * 1.52, .2, 11.5 + (i % 2) * .3, i);
  const LAMPS = [-9.3, 9.3], pools = [], halos = [], points = [];
  const pool = new T.MeshBasicMaterial({ map: glow, color: "#ffb866", transparent: true, depthWrite: false, blending: T.AdditiveBlending });
  [...LAMPS, -16, 16].forEach((x, i) => {
    S.add(G.cyl(.06, .09, 3.9, 8), "#33404f", x, 2, 8.35).box(.08, .08, 1.1, "#33404f", x, 3.95, 7.85).box(.34, .1, .5, "#33404f", x, 3.92, 7.35); LB.box(.26, .06, .4, "#ffffff", x, 3.85, 7.35);
    const p = new T.Mesh(new T.PlaneGeometry(7, 4.6), pool); p.rotation.x = -PI / 2; p.position.set(x, .16, 7); scene.add(p); pools.push(p);
    const h = new T.Sprite(glowMat("#ffc27a")); h.scale.set(2.6, 2.6, 1); h.position.set(x, 3.8, 7.35); scene.add(h); halos.push(h);
    if (i < 2) { const l = new T.PointLight("#ffb46a", 0, 11, 1.6); l.position.set(x, 3.5, 6.9); scene.add(l); points.push(l); }
  });
  { const l = new T.PointLight("#ffb46a", 0, 11, 1.6); l.position.set(0, 3.6, 6.4); scene.add(l); points.push(l); } // ánh đèn lồng giữa phố
  const shopGlow = Object.values(shops).map(s => { const l = new T.Mesh(new T.PlaneGeometry(5.4, 4), pool.clone()); l.material.color.set("#ffc98a"); l.rotation.x = -PI / 2; l.position.set(s.x, .14, 1.1); scene.add(l); s.glow = l; return l; });
  for (const x of [-11.8, 11.8]) { S.box(.2, 6, .2, "#8b8f94", x, 3, 2.2).box(1.5, .1, .1, "#6b7280", x, 5.5, 2.2).box(1.1, .1, .1, "#6b7280", x, 5.1, 2.2); }
  const wires = []; for (let k = 0; k < 4; k++) for (const [a, b] of [[-32, -11.8], [-11.8, 11.8], [11.8, 32]]) for (let i = 0; i < 14; i++) { const at = u => [a + (b - a) * u, (k < 2 ? 5.55 : 5.15) - Math.sin(PI * u) * (.8 + k * .13), 2.2 + (k % 2 - .5) * .7]; wires.push(...at(i / 14), ...at((i + 1) / 14)); }
  const wg = new T.BufferGeometry(); wg.setAttribute("position", new T.Float32BufferAttribute(wires, 3)); scene.add(new T.LineSegments(wg, new T.LineBasicMaterial({ color: "#39414d", transparent: true, opacity: .55 })));
  // đèn lồng căng ngang phố
  const LANT = ["#e5533d", "#f0a33a", "#e5533d", "#d94f7a"];
  for (let i = 0; i < 9; i++) { const u = i / 8, x = -9 + u * 18, y = 4.75 - Math.sin(PI * u) * .55; LB.add(G.ball(.17, 1), LANT[i % 4], x, y, .7, 0, 0, 0, 1, 1.15, 1); S.box(.1, .05, .1, "#c9973b", x, y + .2, .7); }
  // ghế, chỗ làm của Hiếu và Vi
  S.box(2.3, .1, .6, "#a56f45", 0, .62, 9.5).box(2.3, .55, .08, "#a56f45", 0, 1.02, 9.19, -.14); for (const s of [-1, 1]) S.box(.1, .5, .5, "#3e4754", s * .95, .36, 9.45);
  const HX = -2.95, VX = 2.95, PZ = 9.3;
  S.box(1.9, .12, .62, "#d29a5b", HX + .55, .92, PZ + .2, 0, .12); for (const s of [-1, 1]) for (const q of [-1, 1]) S.box(.08, .92, .08, "#96653c", HX + .55 + s * .68, .5, PZ + .2 + q * .22, q * .16, 0, 0);
  for (let i = 0; i < 9; i++) S.box(.42, .2, .24, i % 2 ? "#c65f43" : "#d5735a", HX - 1.35 + (i % 3) * .44 + (Math.floor(i / 3) % 2) * .1 - .44, .24 + Math.floor(i / 3) * .21, PZ + .1);
  S.add(G.cone(.2, .55, 10), "#f07b2e", HX + 1.75, .4, PZ + .75).add(G.cyl(.13, .15, .1, 10), "#ffffff", HX + 1.75, .42, PZ + .75);
  S.box(1.7, .1, .8, "#f3e4cf", VX - .1, .96, PZ + .35); for (const s of [-1, 1]) for (const q of [-1, 1]) S.box(.07, .9, .07, "#c08a63", VX - .1 + s * .75, .52, PZ + .35 + q * .3);
  S.box(.62, .04, .42, "#cbd5e1", VX - .1, 1.03, PZ + .35).box(.62, .42, .04, "#94a3b8", VX - .1, 1.24, PZ + .58, .2).add(G.cyl(.08, .07, .16), "#e2798f", VX + .52, 1.08, PZ + .35).add(G.ball(.16, 0), "#5fae63", VX - .72, 1.2, PZ + .35).add(G.cyl(.09, .07, .12), "#ffffff", VX - .72, 1.06, PZ + .35);
  scene.add(S.mesh(mat), R.mesh(road, 2), W1.mesh(winLit, 0), W2.mesh(winDark, 0), LB.mesh(lampMat, 0));

  /* ---------- nhân vật ---------- */
  const part = (draw, parent, x = 0, y = 0, z = 0) => { const b = new Batch(); draw(b); const m = b.mesh(mat); m.position.set(x, y, z); parent.add(m); return m; };
  function person(o) {
    const g = new T.Group(), body = new T.Group(); g.add(body); body.position.y = .62;
    part(b => { b.add(G.cyl(.25, .33, .72, 12), o.top, 0, .34); if (o.vest) b.add(G.cyl(.262, .338, .1, 12), "#fff3a6", 0, .22).add(G.cyl(.27, .28, .07, 12), "#fff3a6", 0, .5); if (o.skirt) b.add(G.cyl(.32, .46, .34, 12), o.pants, 0, -.04); else b.add(G.cyl(.33, .31, .18, 12), o.pants, 0, -.02); b.add(G.cyl(.1, .1, .1, 8), o.skin, 0, .72); }, body);
    const head = part(b => {
      b.add(G.ball(.4, 3), o.skin, 0, .36).add(G.ball(.07, 1), o.skin, -.4, .34).add(G.ball(.07, 1), o.skin, .4, .34);
      for (const s of [-1, 1]) b.add(G.ball(.055, 2), "#2b2230", s * .15, .36, .365, 0, 0, 0, 1, 1.35, .6).add(G.ball(.016, 1), "#ffffff", s * .15 + .018, .395, .405).add(G.ball(.06, 1), "#f39a90", s * .24, .25, .31, 0, 0, 0, 1, .6, .4).add(G.box(.12, .022, .02), o.hair, s * .15, .485, .365, -.2, 0, s * -.12);
      b.add(G.ring(.065, .014, PI), "#a4483f", 0, .255, .378, .1, 0, PI);
      b.add(G.ball(.43, 2), o.hair, 0, .45, -.07, 0, 0, 0, 1, .92, .94);
      if (o.long) { b.add(G.ball(.4, 2), o.hair, 0, .2, -.17, 0, 0, 0, 1.02, 1.3, .62); for (const s of [-1, 1]) b.add(G.ball(.12, 1), o.hair, s * .36, .2, .08, 0, 0, 0, .8, 2.3, 1); for (let i = 0; i < 4; i++) b.add(G.ball(.15, 1), o.hair, -.24 + i * .16, .64, .27, 0, 0, 0, 1.1, .7, .6); b.add(G.cone(.1, .18, 6), "#ef7f94", .28, .76, .16, 0, 0, 1.2).add(G.cone(.1, .18, 6), "#ef7f94", .42, .7, .16, 0, 0, -1.9); }
      if (o.hat) b.add(new T.SphereGeometry(.47, 14, 8, 0, PI * 2, 0, PI / 2), "#ffc93c", 0, .5, -.02).add(G.cyl(.5, .52, .05, 16), "#f2b21f", 0, .5, .03).box(.1, .1, .8, "#ffe08a", 0, .95, -.02, 0, 0, 0);
      else if (!o.long) for (let i = 0; i < 4; i++) b.add(G.ball(.14, 1), o.hair, -.21 + i * .14, .64, .25);
    }, body, 0, .74);
    const limb = (x, y, len, c1, c2, r, foot) => part(b => { b.add(G.cyl(r, r * .9, len, 8), c1, 0, -len / 2); foot ? b.box(.19, .12, .3, c2, 0, -len - .02, .05) : b.add(G.ball(r * 1.15, 1), c2, 0, -len - .03); }, body, x, y);
    const armL = limb(.32, .62, .4, o.sleeve || o.top, o.skin, .085), armR = limb(-.32, .62, .4, o.sleeve || o.top, o.skin, .085), legL = limb(.15, -.05, .44, o.skirt ? o.skin : o.pants, o.shoe, .105, 1), legR = limb(-.15, -.05, .44, o.skirt ? o.skin : o.pants, o.shoe, .105, 1);
    armL.rotation.order = armR.rotation.order = "YXZ";
    const tool = o.hat ? part(b => b.add(G.cyl(.03, .03, .5, 6), "#a56f45", 0, 0, .2, PI / 2).box(.13, .16, .3, "#5b6675", 0, .02, .44, PI / 2), armR, 0, -.44, 0) : null;
    const umb = part(b => { b.add(G.cyl(.02, .02, 1.25, 6), "#4b5563", 0, .5); for (let i = 0; i < 8; i++) b.add(new T.ConeGeometry(.92, .42, 1, 1, true, i / 8 * PI * 2, PI / 4), i % 2 ? o.umb : mix(o.umb, "#ffffff", .35), 0, 1.25); }, body, .34, .9, .12); umb.visible = false; umb.material = mat.clone(); umb.material.side = T.DoubleSide;
    scene.add(g); return { g, body, head, armL, armR, legL, legR, tool, umb };
  }
  const hieu = person({ skin: "#f3c19b", hair: "#2a2026", top: "#ff8a3c", sleeve: "#3f6fb5", vest: true, pants: "#34496b", shoe: "#6b4a33", hat: true, umb: "#3b82c4" });
  const vi = person({ skin: "#fbd3b4", hair: "#4a2c28", top: "#fdf3ea", pants: "#7ea6e0", shoe: "#ef7f94", skirt: true, long: true, umb: "#ef7f94" });

  // Vàng, Bạc, Tiết kiệm có tay chân và biết làm việc
  function buddy(x, z, draw, c) {
    const g = new T.Group(), body = new T.Group(); g.position.set(x, .1, z); g.add(body); body.position.y = .34; part(draw, body);
    const face = (y, zz, w = .16) => ({ ok: part(b => { b.add(G.ring(.09, .02, PI), "#3a2222", 0, y - .13, zz, 0, 0, PI); }, body), sad: part(b => { b.add(G.ring(.09, .02, PI), "#3a2222", 0, y - .24, zz).add(G.ball(.05, 1), "#7cc7ff", w + .09, y - .13, zz, 0, 0, 0, .8, 1.4, .8); }, body), eyes: part(b => { for (const s of [-1, 1]) b.add(G.ball(.06, 2), "#2b2230", s * w, y, zz, 0, 0, 0, 1, 1.3, .5).add(G.ball(.018, 1), "#fff", s * w + .02, y + .035, zz + .03); }, body) });
    const limb = (lx, ly, len, r) => part(b => b.add(G.cyl(r, r, len, 6), c, 0, -len / 2).add(G.ball(r * 1.6, 1), "#ffffff", 0, -len), body, lx, ly, 0);
    scene.add(g); return { g, body, face, limb };
  }
  const gold = buddy(SX.gold, 1.25, b => { b.add(new T.CylinderGeometry(.44, .66, .86, 4, 1), "#ffc832", 0, .48, 0, 0, PI / 4, 0, 1.12, 1, .72).box(.68, .06, .4, "#ffe58c", 0, .93, 0).add(G.cyl(.25, .3, .2, 12), "#ffffff", 0, 1.04).add(G.ball(.3, 1), "#ffffff", 0, 1.22, 0, 0, 0, 0, 1, .7, 1); }, "#e2a51c");
  gold.f = gold.face(.62, .37); gold.aL = gold.limb(.55, .6, .36, .06); gold.aR = gold.limb(-.55, .6, .36, .06); gold.limb(.22, .08, .36, .07); gold.limb(-.22, .08, .36, .07);
  part(b => b.add(G.cyl(.035, .035, .55, 6), "#8a5a34", 0, 0, .2, PI / 2).box(.16, .18, .32, "#64748b", 0, 0, .46, PI / 2), gold.aR, 0, -.38, 0);
  const anvil = part(b => b.box(.34, .4, .4, "#475569", 0, .3).box(.86, .2, .44, "#64748b", 0, .58).box(.42, .1, .22, "#ffd45c", 0, .72), scene, SX.gold - 1.15, .1, 1.75);
  const silver = buddy(SX.silver, 1.25, b => { b.add(G.cyl(.56, .56, .24, 24), "#dfe7f0", 0, .6, 0, PI / 2).add(G.ring(.52, .06), "#b4c0ce", 0, .6, .11).add(G.ring(.52, .06), "#b4c0ce", 0, .6, -.11).box(.7, .12, .32, "#3f5f8a", 0, 1.08, 0).box(.8, .05, .5, "#3f5f8a", 0, 1.02, .1); }, "#9fb0c3");
  silver.f = silver.face(.66, .14); silver.aL = silver.limb(.58, .6, .36, .06); silver.aR = silver.limb(-.58, .6, .36, .06); silver.limb(.2, .1, .38, .07); silver.limb(-.2, .1, .38, .07);
  const pot = part(b => b.add(G.cyl(.42, .36, .46, 14), "#8d9aab", 0, .72).add(G.cyl(.37, .37, .04, 14), "#fff4d8", 0, .95).box(.9, .4, .7, "#a56f45", 0, .28).add(G.cyl(.03, .03, .7, 6), "#d9a066", .1, 1.15, 0, 0, 0, -.35), scene, SX.silver - .98, .1, 1.7);
  const pig = buddy(SX.saving, 1.35, b => { b.add(G.ball(.62, 2), "#f79ab0", 0, .56, 0, 0, 0, 0, 1.08, .92, 1).add(G.cyl(.2, .22, .16, 14), "#f27f9a", 0, .5, .62, PI / 2).box(.34, .05, .1, "#7c2f45", 0, 1.13, 0); for (const s of [-1, 1]) b.add(G.ball(.035, 1), "#7c2f45", s * .075, .5, .71).add(G.cone(.17, .28, 4), "#f27f9a", s * .36, 1.08, .12, .2, 0, s * -.4); }, "#f27f9a");
  pig.f = pig.face(.72, .56, .22); pig.limb(.3, .12, .3, .11); pig.limb(-.3, .12, .3, .11); pig.aL = pig.limb(.62, .6, .28, .07); pig.aR = pig.limb(-.62, .6, .28, .07);

  /* ---------- xe máy chạy ngang ---------- */
  function bike(c, shirt, helm, dir, z, speed, off) {
    const g = new T.Group();
    part(b => { for (const s of [-.62, .62]) b.add(G.ring(.25, .07), "#22262e", s, .28).add(G.cyl(.14, .14, .08, 10), "#aeb6c0", s, .28, 0, PI / 2); b.box(1, .18, .26, c, 0, .46).box(.55, .14, .3, "#2a2e37", -.22, .7).box(.12, .56, .3, c, .5, .66, 0, 0, 0, .25).box(.06, .05, .66, "#2a2e37", .42, .98);
      b.box(.3, .55, .36, shirt, -.18, 1.04, 0, 0, 0, -.12).box(.5, .13, .13, "#3c4a63", .06, .78, .13).box(.5, .13, .13, "#3c4a63", .06, .78, -.13).box(.52, .1, .1, shirt, .14, 1.14, .2, 0, 0, -.25).box(.52, .1, .1, shirt, .14, 1.14, -.2, 0, 0, -.25).add(G.ball(.19, 2), "#f3c19b", -.1, 1.5).add(G.ball(.23, 2), helm, -.13, 1.56).box(.36, .34, .36, "#d9574a", -.62, .92); }, g);
    const l = new T.Sprite(glowMat("#fff0c0")); l.position.set(.75, .78, 0); l.scale.set(1.3, 1.3, 1); g.add(l); g.rotation.y = dir > 0 ? 0 : PI; scene.add(g);
    return { g, l, dir, z, speed, off };
  }
  const bikes = [bike("#d9574a", "#5b8def", "#ffffff", 1, 6.5, 3.1, 0), bike("#3f8f7c", "#f4c95d", "#ef7f94", -1, 4, 2.5, 17), bike("#5b6ee1", "#e8eef7", "#3b4252", 1, 6.2, 2.7, 34)];

  /* ---------- trời, mây, sao, mưa, đồng xu ---------- */
  const orb = new T.Sprite(new T.SpriteMaterial({ map: canvasTex(128, 128, (g, w) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 3, 0, 7); g.fill(); }), transparent: true, depthWrite: false, fog: false, toneMapped: false })), aura = new T.Sprite(glowMat("#ffffff", { toneMapped: false })); orb.renderOrder = -9; aura.renderOrder = -10; scene.add(aura, orb);
  const sp = []; for (let i = 0; i < 170; i++) sp.push(-75 + rng() * 150, 9 + rng() * 48, -70); const sg = new T.BufferGeometry(); sg.setAttribute("position", new T.Float32BufferAttribute(sp, 3)); const stars = new T.Points(sg, new T.PointsMaterial({ color: "#fff", size: 2.6, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false })); stars.renderOrder = -11; scene.add(stars);
  const cloudMat = new T.MeshLambertMaterial({ vertexColors: true, transparent: true, fog: false }), clouds = [];
  for (let i = 0; i < 13; i++) { const b = new Batch(), k = 4 + Math.floor(rng() * 3); for (let j = 0; j < k; j++) b.add(G.ball(1.5 + rng() * 1.1, 2), "#ffffff", (j - k / 2) * 1.8, rng() * .8, rng(), 0, 0, 0, 1.15, .72, .8); const m = b.mesh(cloudMat, 0); m.scale.setScalar(.75 + rng() * .7); m.position.set(-50 + i * 8, 17.5 + (i % 4) * 3.1, -38 - (i % 3) * 4); scene.add(m); clouds.push({ m, v: .16 + rng() * .22 }); }
  const coinB = new Batch().add(G.cyl(.17, .17, .05, 16), "#ffcf3f", 0, 0, 0, PI / 2).add(G.cyl(.11, .11, .07, 4), "#fff0ae", 0, 0, 0, PI / 2), coinG = coinB.mesh(mat, 0).geometry, coins = { hieu: [], vi: [], saving: [] };
  for (const k in coins) for (let i = 0; i < 2; i++) { const m = new T.Mesh(coinG, lampMat.clone()); m.material.vertexColors = true; m.visible = false; scene.add(m); coins[k].push(m); }
  const customers = makeCustomers(kit, SX), collect = makeCollectors(kit, coinG, Object.assign(lampMat.clone(), { vertexColors: true })), weather = makeWeather(kit, glow); let guest = ""; const guestAt = new T.Vector3();
  const steam = [0, 1, 2].map(() => { const s = new T.Sprite(new T.SpriteMaterial({ map: glow, color: "#fff", transparent: true, opacity: .4, depthWrite: false })); scene.add(s); return s; });

  const hemi = new T.HemisphereLight("#fff", "#8a7f70", 1), sun = new T.DirectionalLight("#fff", 2); sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04; sun.shadow.radius = 4;
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 15, bottom: -12, near: 1, far: 70 }); sun.target.position.set(0, 0, 4); const fill = new T.DirectionalLight("#ffd3a0", 0); fill.position.set(-4, 7, 22); scene.add(hemi, sun, sun.target, fill);

  /* ---------- vùng bấm ---------- */
  const spot = new T.MeshBasicMaterial({ visible: false }), hit = (id, w, h, d, x, y, z, parent = scene) => { const m = new T.Mesh(G.box(w, h, d), spot); m.position.set(x, y, z); m.userData.id = id; parent.add(m); return m; };
  const hits = [...Object.keys(SX).map(id => hit(id, 4.6, 4, 6.6, SX[id], 2, -1)), hit("hieu", 1.6, 2.3, 1.4, 0, 1.1, 0, hieu.g), hit("vi", 1.6, 2.3, 1.4, 0, 1.1, 0, vi.g)];

  const guestHit = hit("", 1.3, 2.4, 1, 0, -50, 0); hits.push(guestHit);
  let W = 0, Hh = 0, env = null, data = null, hot = "", px = 0, cx = 0, dpr = 1, tNow = 0, mode = "work", baseY = 0, dist = 30, look = new T.Vector3(), dir = new T.Vector3(), slow = 0, seen = 0, lastFlash = 0, far0 = 17, expo = 1.2;
  const pop = { gold: 0, silver: 0, saving: 0, hieu: 0, vi: 0, f1: 0, f2: 0 }, v3 = new T.Vector3(), ray = new T.Raycaster();

  function resize(w, h) {
    W = w; Hh = h; const wide = w / h, tall = clamp((1.5 - wide) / .7); dpr = Math.min(window.devicePixelRatio || 1, slow ? 1 : small ? 1.75 : 2);
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); cam.aspect = wide;
    const v = Math.tan(cam.fov * PI / 360), pitch = .2 + tall * .07, needW = 8.9 / v / wide - 4, needH = 6.2 / v; dist = Math.max(needW, needH);
    look.set(0, 3.05 + tall * 1.75, 3.6); far0 = Math.min(17, (dist + 64) * v * wide * .72); dir.set(0, Math.sin(pitch), Math.cos(pitch)); baseY = pitch; cam.updateProjectionMatrix(); placeOrb(); haze();
  }
  function setEnv(e) { // e: kết quả skyLight() + { mode, storm }
    env = e; mode = e.mode; const d = e.dark, wet = e.kind === "rain";
    sun.color.set(e.sun); sun.intensity = e.sunI; hemi.color.set(e.amb); hemi.groundColor.set(mix("#a08e78", "#2b2f52", clamp(d))); hemi.intensity = e.ambI; fill.intensity = clamp(d) * .7;
    const u = e.isDay ? e.day : e.moon, a = (u - .5) * 2; sun.position.set(a * 20, 9 + 15 * Math.sin(PI * u), 15); if (!e.isDay) sun.position.set(a * 12, 20, 14);
    scene.fog.color.set(mix(e.hor, e.mid, .25)); haze();
    const veil = e.kind === "rain" ? 0 : e.kind === "cloud" ? .35 : 1, arc = Math.sin(PI * u); orbAt = [a, 12 + arc * 11]; placeOrb();
    orb.material.color.set(e.isDay ? mix("#ff9a52", "#fff7d2", clamp(e.e * 1.6)) : "#eef2ff"); orb.scale.setScalar(e.isDay ? 4.4 : 3.2); orb.material.opacity = veil; aura.material.color.set(e.isDay ? "#ffcf8a" : "#8fa4e8"); aura.scale.setScalar(e.isDay ? 26 : 15); aura.material.opacity = (e.isDay ? .75 : .5) * veil;
    stars.material.opacity = clamp(-e.e * 1.3 - .15) * veil;
    winLit.color.set(mix("#7fa6bf", "#ffce7a", clamp(d * 1.3))); winDark.color.set(mix("#86aec6", "#27304f", clamp(d * 1.2))); farWinM.material.opacity = clamp(d * 1.1 - .1); farWinM.visible = d > .1;
    lampMat.color.set(mix("#d8cfc0", "#fff1cf", clamp(d * 1.5))); signs.forEach(m => m.color.set(mix("#c9c9c9", "#ffffff", d)));
    points.forEach(p => (p.intensity = d * 26)); pool.opacity = clamp(d) * .42; pools.forEach(p => (p.visible = d > .05)); halos.forEach(h => { h.material.opacity = clamp(d) * .8; h.visible = d > .05; }); shopGlow.forEach(g => (g.material.opacity = clamp(d) * .5)); bikes.forEach(b => (b.l.material.opacity = clamp(d * 1.3)));
    road.roughness = wet ? .32 : .95; road.metalness = 0; road.color.set(wet ? "#a3adbd" : "#ffffff"); weather.set(e);
    const n = wet ? 13 : e.kind === "cloud" ? 12 : 5; clouds.forEach((c, i) => (c.m.visible = i < n || (i * 5) % 13 < n)); cloudMat.color.set(mix(wet ? "#7c8898" : e.kind === "cloud" ? "#dfe5ec" : "#ffffff", "#39406b", clamp(-e.e * 1.4 + .1) * .85)); cloudMat.opacity = e.isDay ? .95 : .75;
    applyData(); seen = 0;
  }
  let orbAt = [0, 12]; const placeOrb = () => { orb.position.set(orbAt[0] * far0, orbAt[1], -60); aura.position.set(orbAt[0] * far0, orbAt[1], -61); };
  function applyData() {
    if (!data || !env) return;
    for (const [k, b] of [["gold", gold], ["silver", silver], ["saving", pig]]) { const s = data[k]; b.g.visible = s.has; shops[k].shut.visible = !s.has; shops[k].glow.visible = s.has && env.dark > .05; b.f.sad.visible = s.mood < 0; b.f.ok.visible = s.mood >= 0; }
    anvil.visible = data.gold.has; pot.visible = data.silver.has; steam.forEach(s => (s.visible = data.silver.has));
  }
  /** Sương: độ xa tính theo khoảng cách máy quay để điện thoại (đứng xa hơn) không bị mờ. */
  function haze() { if (!env) return; const c = +env.code, [a, b] = c === 45 || c === 48 ? [-5, 24] : env.kind === "rain" ? [5, 46] : [16, 74]; scene.fog.near = dist + a; scene.fog.far = dist + b; }
  const swing = (p, a) => { p.legL.rotation.x = a; p.legR.rotation.x = -a; p.armL.rotation.set(-a * .8, 0, 0); p.armR.rotation.set(a * .8, 0, 0); };
  function people(t) {
    const wet = env.kind === "rain", m = wet && mode === "work" ? "stroll" : mode;
    for (const p of [hieu, vi]) { p.umb.visible = wet; p.body.position.y = .62; p.body.rotation.set(0, 0, 0); p.head.rotation.set(0, 0, 0); if (p.tool) p.tool.visible = m === "work"; }
    if (m === "work") {
      hieu.g.position.set(HX, .13, PZ - .35); vi.g.position.set(VX - .1, .13, PZ - .3); hieu.g.rotation.y = .5; vi.g.rotation.y = 0; swing(hieu, 0); swing(vi, 0);
      const k = (t * 1.5) % 1, s = k < .6 ? k / .6 : 1 - (k - .6) / .4; hieu.armR.rotation.set(-1.05 - s * 1.25, -.1, 0); hieu.armL.rotation.set(-1, .35, 0); hieu.body.rotation.x = .12 - s * .1; hieu.head.rotation.x = .16;
      vi.armL.rotation.set(-1.2 + Math.sin(t * 11) * .07, -.3, 0); vi.armR.rotation.set(-1.2 + Math.cos(t * 12) * .07, .3, 0); vi.head.rotation.set(.12 + Math.sin(t * .9) * .04, Math.sin(t * .6) * .18, 0);
    } else if (m === "stroll") {
      const L = 9, u = (t * .55) % (L * 2), f = u < L ? 1 : -1, x = (u < L ? u : L * 2 - u) - L / 2, a = Math.sin(t * 5.2) * .5;
      [[hieu, -.72, 0], [vi, .72, .5]].forEach(([p, o, h]) => { p.g.position.set(x + o, .13, PZ - .75); p.g.rotation.y = f * 1.05; swing(p, Math.sin(t * 5.2 + h) * .5); p.body.position.y = .62 + Math.abs(Math.sin(t * 5.2 + h)) * .04; p.head.rotation.y = -f * .45; if (wet) p.armL.rotation.set(-1.1, 0, 0); });
    } else {
      [[hieu, -.55], [vi, .55]].forEach(([p, o]) => { p.g.position.set(o, .2, 9.5); p.g.rotation.y = 0; p.body.position.y = .6; swing(p, 0); p.legL.rotation.x = p.legR.rotation.x = -1.35; p.armL.rotation.x = p.armR.rotation.x = -.5; p.head.rotation.set(Math.sin(t * 1.1) * .03 + .06, 0, o < 0 ? -.1 : .16); if (wet) p.armL.rotation.x = -1.1; });
    }
  }
  function frame(t, dt) {
    if (!env || !W) return; tNow = t; people(t);
    const night = mode === "rest", k = t * 1.3 % 1, s = night ? 0 : k < .6 ? k / .6 : 1 - (k - .6) / .4;
    gold.aR.rotation.set(-.75 - s * 1.2, -.75, 0); gold.aL.rotation.x = -.5; gold.g.rotation.y = -.3; gold.body.position.y = .34 + s * .03;
    const c = night ? 0 : t * 2.6; silver.aR.rotation.set(-1.2 + Math.sin(c) * .22, .45 + Math.cos(c) * .25, 0); silver.aL.rotation.x = -.3; silver.g.rotation.y = -.35; silver.body.rotation.z = Math.sin(c) * .04; pot.rotation.y = c * .4;
    const j = night ? 0 : Math.max(0, Math.sin(t * 2.2)); pig.body.position.y = .34 + j * .12; pig.aL.rotation.z = .5 + j * .9; pig.aR.rotation.z = -.5 - j * .9; pig.g.rotation.y = Math.sin(t * .7) * .15; pig.body.scale.set(1, night ? 1 + Math.sin(t * 1.4) * .02 : 1, 1);
    steam.forEach((q, i) => { const u = (t * .35 + i / 3) % 1; q.position.set(SX.silver - .98 + Math.sin(u * 5 + i) * .12, 1.15 + u * 1.3, 1.7); q.scale.setScalar(.35 + u * .7); q.material.opacity = (1 - u) * .38; });
    const rainWork = mode === "work" && env.kind !== "rain";
    for (const [id, x, z, y, on] of [["hieu", hieu.g.position.x + .1, PZ - .35, 2.75, rainWork && data?.hieu.has], ["vi", vi.g.position.x, PZ - .3, 2.65, rainWork && data?.vi.has], ["saving", SX.saving, 1.35, 0, data?.saving.earn && !night]])
      coins[id].forEach((m, i) => { const u = (t * .32 + i / 2) % 1; m.visible = !!on; if (!on) return; m.rotation.y = t * 4; if (id === "saving") { m.position.set(x, 3 - u * u * 1.45, z); m.material.opacity = 1; m.visible = u < .97; } else { m.position.set(x, y + u * .8, z); m.material.transparent = true; m.material.opacity = Math.sin(PI * u); } });
    bikes.forEach(b => { const x = ((t * b.speed + b.off) % 52) - 26; b.g.position.set(b.dir * x, -.05 + Math.abs(Math.sin(t * 9 + b.off)) * .015, b.z); });
    clouds.forEach(q => { q.m.position.x += q.v * Math.min(dt, .1); if (q.m.position.x > 54) q.m.position.x = -54; });
    const out = mode !== "rest", wet = env.kind === "rain", flash = env.storm && lastFlash - t > -.18 && lastFlash - t < 0;
    customers(t, data ? ["gold", "silver", "saving"].filter(id => data[id].has) : [], out, wet); rentFrame(t, mode === "work", wet); weather.frame(t, flash);
    guest = collect(t, data?.funds || {}, out, wet, [hieu.g, vi.g], guestAt); guestHit.userData.id = guest; guestHit.position.set(guestAt.x, guest ? 1.2 : -50, guestAt.z);
    renderer.toneMappingExposure = expo; if (env.storm && t - lastFlash > 7) { lastFlash = t + Math.random() * 6; } if (flash) renderer.toneMappingExposure = 2.1;
    for (const id in pop) { const to = hot === id ? 1 : 0; pop[id] += (to - pop[id]) * Math.min(1, dt * 9); }
    [["gold", gold.g], ["silver", silver.g], ["saving", pig.g], ["hieu", hieu.g], ["vi", vi.g]].forEach(([id, g]) => g.scale.setScalar((id === "hieu" || id === "vi" ? 1.18 : 1.12) * (1 + pop[id] * .14)));
    cx += (px - cx) * Math.min(1, dt * 3); const yaw = cx * .2 + Math.sin(t * .12) * .035, y = Math.sin(baseY) * dist, r = Math.cos(baseY) * dist;
    cam.position.set(look.x + Math.sin(yaw) * r, look.y + y, look.z + Math.cos(yaw) * r); cam.lookAt(look);
    renderer.render(scene, cam);
  }
  /** Máy yếu: hạ độ nét rồi tắt bóng đổ. Trả về true nếu vừa hạ. */
  function lighter() { slow++; if (slow === 1) resize(W, Hh); else if (slow === 2) { sun.castShadow = false; } return slow <= 2; }
  const shopAt = id => () => v3.set(SX[id], 4.5, -.4), guestTop = () => v3.copy(guestAt).add({ x: 0, y: 2.65, z: 0 });
  const AT = { gold: shopAt("gold"), silver: shopAt("silver"), saving: shopAt("saving"), rent: shopAt("rent"), f1: guestTop, f2: guestTop, hieu: () => v3.copy(hieu.g.position).add({ x: 0, y: -.15, z: 1.25 }), vi: () => v3.copy(vi.g.position).add({ x: 0, y: -.15, z: 1.25 }) };
  return {
    resize, setEnv, frame, lighter, renderer,
    setData(d) { data = d; applyData(); }, setHot(id) { hot = id; }, look(x) { px = clamp(x, -1, 1); },
    at(id) { const p = AT[id]().project(cam); return { x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * Hh }; },
    pick(x, y) { ray.setFromCamera({ x: x / W * 2 - 1, y: 1 - y / Hh * 2 }, cam); return ray.intersectObjects(hits)[0]?.object.userData.id || ""; },
    guest: () => guest,
    dispose() { renderer.dispose(); renderer.forceContextLoss(); }
  };
}
