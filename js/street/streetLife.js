// NGƯỜI QUA LẠI, NHÀ ĐANG XÂY VÀ THỜI TIẾT của khu phố — chỉ là hình ảnh, không đọc và không ghi số liệu Finance.
// kit: các công cụ dựng khối của street3d.js { T, G, Batch, scene, mat, S, signTex, rng, small }.
import { actor } from "./people3d.js";

const PI = Math.PI;

const FOLK = {
  c0: { top: "#5b8def", pants: "#3b4560", hair: "#2a2026", shoe: "#5a4030" }, c1: { top: "#f08aa0", pants: "#e7dcc6", hair: "#4a2c28", style: "long", shoe: "#a84c63" },
  c2: { top: "#58a787", pants: "#5a4a3f", hair: "#8d8f98", shoe: "#33251f" }, c3: { top: "#f4c95d", pants: "#41617f", hair: "#2a2026", style: "tail", shoe: "#f4f4f4" },
  f1: { top: "#2f9e7d", pants: "#33504a", hair: "#3a2a26", style: "bun", shoe: "#3a2a22" }, f2: { top: "#7c6ae0", pants: "#3b3a5c", hair: "#2a2026", shoe: "#2a2433" },
  worker: { top: "#3d6fb4", vest: "#ff8a24", pants: "#41506b", hair: "#2a2026", hat: "#ffc928", shoe: "#6b4a33" }
};
/** Người đi bộ: nhân vật dựng sẵn; nón, túi và ô là khối riêng. */
function walker({ T, G, Batch, scene, mat }, role, o) {
  const a = actor(FOLK[role], o.k || 1), { g } = a, part = draw => { const b = new Batch(); draw(b); return b.mesh(mat); };
  if (o.hat === "non") a.head.add(part(b => b.add(G.cone(.48, .24, 20), "#ecd9a4", 0, .52).add(G.ring(.29, .012), "#d9574a", 0, .42, 0, PI / 2)));
  const bag = o.bag ? part(b => b.box(.28, .32, .16, o.bag, 0, 0).box(.16, .1, .03, "#ffffff", 0, .2).box(.29, .06, .17, "#ffffff", 0, .02)) : null;
  if (bag) { bag.position.set(.5, .68, .06); g.add(bag); }
  const umb = part(b => { b.add(G.cyl(.02, .02, .9, 5), "#4b5563", 0, 0).add(G.cone(.85, .36, 9), o.umb || "#5b8def", 0, .55); }); umb.position.set(.3, 2.05, .1); g.add(umb);
  g.visible = umb.visible = false; scene.add(g);
  return { ...a, bag, umb, step(t, on) { a.pose(on ? "walk" : "idle", t); } };
}

/** Khách mua hàng: đi trên vỉa hè, vào một cửa hàng đang mở, vài giây sau xách túi ra và đi tiếp. Vị trí chỉ phụ thuộc thời gian. */
export function makeCustomers(kit, shopX) {
  const looks = [{ bag: "#f4a93d", umb: "#f4c95d" }, { bag: "#e2798f", umb: "#7ea6e0" }, { bag: "#5f7fa8", umb: "#58a787" }, { bag: "#58a787", umb: "#d9574a" }];
  const list = looks.slice(0, kit.small ? 3 : 4).map((o, i) => ({ ...walker(kit, "c" + i, { ...o, k: i === 2 ? .94 : .9 + i * .03 }), off: 9 + i * 10.5, v: 1.75 + i * .12, lane: 2.28 + (i % 2) * .24 }));
  const P = 36, FAR = 16, IN = 1.3, STAY = 4;
  return (t, open, on, wet) => list.forEach((w, i) => {
    const q = t + w.off, n = Math.floor(q / P), u = q % P, id = open.length ? open[(n + i) % open.length] : "", side = (n + i) % 2 ? 1 : -1;
    if (!on || !id) { w.g.visible = false; return; }
    const door = shopX[id] + 1.1, t1 = Math.abs(FAR * side - door) / w.v, t2 = t1 + IN, t3 = t2 + STAY, t4 = t3 + IN, t5 = t4 + Math.abs(-FAR * side - door) / w.v;
    let x = door, z = w.lane, ry = side > 0 ? -PI / 2 : PI / 2, show = true;
    if (u < t1) x = side * (FAR - u * w.v); else if (u < t2) { z = w.lane - (u - t1) / IN * 2.7; ry = PI; } else if (u < t3) show = false; else if (u < t4) { z = w.lane - 2.7 + (u - t3) / IN * 2.7; ry = 0; } else if (u < t5) x = door - side * (u - t4) * w.v; else show = false;
    w.g.visible = show; if (!show) return; w.g.position.set(x, .12, z); w.g.rotation.y = ry; w.bag.visible = u > t3; w.umb.visible = wet; w.step(t + i, true);
  });
}

/** Quỹ 1 và Quỹ 2 thay nhau đến gặp Hiếu rồi Vi, nhận một đồng xu từ mỗi người. Trả về mã người đang có mặt ("" là không ai), chép chỗ đứng vào `at`. */
export function makeCollectors(kit, coinG, coinMat) {
  const { T, scene, signTex } = kit, list = [{ id: "f1", n: "1", c: "#2f9e7d", hat: "non", bag: "#a56f45", umb: "#2f9e7d" }, { id: "f2", n: "2", c: "#7c6ae0", bag: "#a56f45", umb: "#7c6ae0" }].map(o => {
    const w = walker(kit, o.id, { ...o, k: 1 }), s = new T.Mesh(new T.PlaneGeometry(.34, .34), new T.MeshBasicMaterial({ map: signTex(o.n, "#f6f1df", o.c, 128, 110) })); s.position.set(0, 1.28, .24); w.g.add(s); return { ...w, id: o.id }; });
  const coin = new T.Mesh(coinG, coinMat); coin.visible = false; scene.add(coin);
  const C = 44, V = 2.3, STAY = 2.6, FAR = 15, Z = 8.15, STOP = [-1.75, 1.55];
  return (t, has, on, wet, folk, at) => {
    const q = t + 41, n = Math.floor(q / C), u = q % C; let w = list[(n + 1) % 2]; if (!has[w.id]) w = list[n % 2];
    list.forEach(o => { o.g.visible = false; }); coin.visible = false; if (!on || !has[w.id]) return "";
    const a = (STOP[0] + FAR) / V, b = a + STAY, c = b + (STOP[1] - STOP[0]) / V, d = c + STAY, e = d + (FAR - STOP[1]) / V; if (u >= e) return "";
    const who = u >= a && u < b ? 0 : u >= c && u < d ? 1 : -1, k = who < 0 ? 0 : (u - (who ? c : a)) / STAY;
    const x = u < a ? -FAR + u * V : who === 0 ? STOP[0] : u < c ? STOP[0] + (u - b) * V : who === 1 ? STOP[1] : STOP[1] + (u - d) * V;
    w.g.visible = true; w.g.position.set(x, .12, Z); at.copy(w.g.position); w.g.rotation.y = who < 0 ? PI / 2 - .35 : who ? .75 : -.75; w.umb.visible = wet; w.step(t, who < 0);
    if (k > .2 && k < .8) { const p = folk[who].position, s = (k - .2) / .6; coin.visible = true; coin.position.set(p.x + (x + .4 - p.x) * s, 1.5 + Math.sin(PI * s) * 1.1, p.z + (Z + .3 - p.z) * s); coin.rotation.y = t * 7; }
    return w.id;
  };
}

/** Nhà cho thuê: cao dần theo tiến độ p (0 đến 1); đủ 1 thì thành nhà hoàn thiện. */
export function makeRent(kit, x, o = { text: "CHO THUÊ", sbg: "#234a3f", sfg: "#c9f2dc", frame: "#2f6a58", wall: "#a9cfc3" }) {
  const { T, G, Batch, scene, mat, S, signTex, signs } = kit, w = 3.7, d = 4.4, z = -2.7, f = z + d / 2, CON = "#b9b4aa", BR = ["#c65f43", "#d5735a", "#b9553c"];
  S.box(w, .3, d, "#a49e93", x, .2, z);
  const sm = new T.MeshBasicMaterial({ map: signTex(o.text, o.sbg, o.sfg) }), sg = new T.Mesh(new T.PlaneGeometry(2.3, .64), sm); sg.position.set(x - .55, 2.72, f + .3); scene.add(sg); signs.push(sm); S.box(2.42, .76, .08, o.frame, x - .55, 2.72, f + .23);
  const man = walker(kit, "worker", { hat: "helm", umb: "#e9b23a", k: .95 }); man.g.position.set(x - .7, .12, 1.3); man.g.rotation.y = -.55;
  man.hand.add(new Batch().add(G.cyl(.025, .025, .4, 6), "#a56f45", 0, -.34, .16, PI / 2).box(.12, .15, .24, "#5b6675", 0, -.34, .38).mesh(mat));
  const mixer = new Batch().add(G.cyl(.3, .42, .5, 8), "#e98b3a", 0, .2).add(G.cyl(.42, .22, .35, 8), "#d5772a", 0, -.2).box(.06, .9, .88, "#c96a22", 0, .1, 0).mesh(mat); mixer.position.set(x - 1.5, .85, .55); mixer.rotation.set(.35, 0, -.55); scene.add(mixer);
  const jib = new Batch().box(7, .2, .2, "#e9b23a", 1.9, 0, 0).box(.9, .5, .5, "#6b7280", -1.4, -.1, 0).box(.5, .6, .5, "#f4d27a", 0, -.35, .2).box(.04, 2.2, .04, "#39414d", 4.6, -1.15, 0).box(.5, .3, .4, "#c65f43", 4.6, -2.35, 0).mesh(mat, 1); jib.position.set(x + 1.2, 11.5, -7.2); scene.add(jib);
  let built = null, site = null, done = false, at = -1;
  const wall = (b, y, rows, n) => { for (let r = 0; r < rows; r++) for (let i = 0; i < n - Math.floor(r / 2); i++) b.box(.215, .15, .16, BR[(r * 3 + i) % 3], x - w / 2 + .36 + i * .23 + (r % 2) * .1, y + r * .165, f - .12); };
  const cols = (b, y, h) => { for (const sx of [-1, 0, 1]) for (const sz of [-1, 1]) { const px = x + sx * (w / 2 - .16), pz = z + sz * (d / 2 - .16); b.box(.26, h, .26, CON, px, y + h / 2, pz); for (let i = 0; i < 3; i++) b.box(.03, .4, .03, "#8a5a3c", px - .07 + i * .07, y + h + .2, pz); } };
  function progress(p) {
    p = Math.max(0, Math.min(1, p)); if (p === at) return; at = p; done = p >= 1;
    for (const m of [built, site]) if (m) { scene.remove(m); m.geometry.dispose(); }
    const b = new Batch(), s = new Batch(), part = (from, to) => Math.max(0, Math.min(1, (p - from) / (to - from)));
    if (done) { // xây xong: sơn tường, cửa, cửa sổ, mái
      b.box(w - .1, 4.5, d, o.wall, x, 2.6, z).box(w + .2, .22, d + .3, o.frame, x, 4.95, z).box(1.1, 1.8, .08, "#5a7f73", x + .9, 1.25, f + .02).box(1.5, 1.2, .08, "#eaf6ff", x - .85, 1.35, f + .02);
      for (const s2 of [-1, 1]) b.box(.9, 1, .08, "#eaf6ff", x + s2 * .85, 3.9, f + .02);
    } else {
      cols(b, .35, .5 + part(0, .35) * 1.75); wall(b, .44, Math.round(1 + part(0, .4) * 8), 8);
      if (p >= .4) { b.box(w, .22, d, CON, x, 2.62, z); cols(b, 2.72, .4 + part(.4, .65) * 1.7); wall(b, 2.84, Math.round(part(.5, .85) * 8), 6); }
      if (p >= .85) b.box(w - 1.3, .2, d - .4, CON, x - .6, 4.9, z - .2);
      const levels = p < .4 ? 1 : p < .65 ? 2 : 3, top = levels * 1.55; // giàn giáo cao theo nhà
      for (const px of [x + .45, x + 1.75]) for (const pz of [f + .12, f + .75]) s.box(.06, top + .2, .06, "#3f7fb5", px, (top + .2) / 2 + .1, pz);
      for (let i = 0; i < levels; i++) { const y = 1.5 * (i + 1) + .05; s.box(1.4, .07, .75, "#c99a5b", x + 1.1, y, f + .43).box(1.35, .05, .05, "#3f7fb5", x + 1.1, y + .45, f + .78); }
      for (const k of [0, 1]) for (let i = 0; i < 6; i++) s.box(.2, .17, .05, i % 2 ? "#ffffff" : "#e5533d", x + .6 + i * .2, .5 + k * .36, 1.75); for (const q of [0, 1]) s.box(.06, .95, .06, "#4b5563", x + .55 + q * 1.1, .5, 1.72);
      s.add(G.cone(.55, .5, 9), "#dcc08a", x + .55, .3, .75); for (let i = 0; i < 8; i++) s.box(.3, .15, .17, BR[i % 3], x - 1.7 + (i % 3) * .32, .2 + Math.floor(i / 3) * .16, 1.9);
      s.box(.3, 11.5, .3, "#e9b23a", x + 1.2, 5.7, -7.2).box(.9, .5, .9, "#a49e93", x + 1.2, .2, -7.2).box(.7, .42, .5, "#4b5563", x - 1.5, .3, .55);
    }
    built = b.mesh(mat); scene.add(built); site = done ? null : s.mesh(mat); if (site) scene.add(site);
    jib.visible = mixer.visible = !done;
  }
  progress(0);
  return { progress, frame(t, work, wet) { const on = work && !done; jib.rotation.y = .5 + Math.sin(t * .09) * .55; man.g.visible = on; man.umb.visible = wet; if (!on) return; mixer.rotation.y = t * 1.6; man.pose(wet ? "idle" : "hammer", t); } };
}

/** Thời tiết: mưa phùn đến mưa to, bọt nước, sương mù, lá bay theo gió, tia nắng, sét. */
export function makeWeather({ T, scene, rng, small }, glow) {
  const H = 14, N = small ? 420 : 800, rp = []; for (let i = 0; i < N; i++) { const x = -20 + rng() * 40, y = rng() * H, z = -4 + rng() * 20; for (const o of [0, H]) rp.push(x, y + o, z, x - .07, y + o + .55, z); }
  const rg = new T.BufferGeometry(); rg.setAttribute("position", new T.Float32BufferAttribute(rp, 3)); const rain = new T.LineSegments(rg, new T.LineBasicMaterial({ color: "#dcecff", transparent: true, opacity: .5 }));
  const pts = (n, size, color, opacity) => { const a = new Float32Array(n * 3), g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(a, 3)); const m = new T.Points(g, new T.PointsMaterial({ map: glow, color, size, transparent: true, opacity, depthWrite: false })); m.frustumCulled = false; scene.add(m); return { m, a, n, seed: Array.from({ length: n }, () => [rng(), rng(), rng(), rng()]) }; };
  const splash = pts(small ? 60 : 110, .26, "#eef6ff", .75), leaf = pts(small ? 16 : 28, .3, "#ffd27a", .95); leaf.m.material.map = null; leaf.m.material.size = .13;
  const fogMat = new T.SpriteMaterial({ map: glow, color: "#ffffff", transparent: true, opacity: .5, depthWrite: false, fog: false }), mist = Array.from({ length: 9 }, (_, i) => { const s = new T.Sprite(fogMat); s.scale.set(15 + rng() * 7, 5 + rng() * 2, 1); s.position.set(-20 + i * 5, 1.2 + rng() * 2.4, -5 + (i % 3) * 5); scene.add(s); return s; });
  const rayMat = new T.MeshBasicMaterial({ map: glow, color: "#fff0c0", transparent: true, opacity: .1, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false }), rays = [-9, -3.5, 3, 9].map((x, i) => { const m = new T.Mesh(new T.PlaneGeometry(4 + i % 2, 24), rayMat); m.position.set(x, 7.5, 2.8 - i * .2); m.rotation.z = -.42; scene.add(m); return m; });
  const bp = []; let bx = 0, by = 24; for (let i = 0; i < 8; i++) { const nx = bx + (rng() - .5) * 2.6, ny = by - 2; bp.push(bx - .12, by, 0, bx + .12, by, 0, nx, ny, 0); bx = nx; by = ny; }
  const bg = new T.BufferGeometry(); bg.setAttribute("position", new T.Float32BufferAttribute(bp, 3)); const bolt = new T.Mesh(bg, new T.MeshBasicMaterial({ color: "#f4f6ff", side: T.DoubleSide, fog: false })); bolt.scale.x = 1.6;
  rain.frustumCulled = false; rain.visible = bolt.visible = false; scene.add(rain, bolt);
  let w = { rain: 0, wind: 0, fog: false, sunny: false };
  return {
    set(e) { // e: kết quả skyLight() + { code, wind }
      const c = +e.code || 0, wet = e.kind === "rain", soft = (c >= 51 && c <= 57) || c === 61 || c === 66 || c === 80, hard = c === 65 || c === 82 || c >= 95;
      w = { rain: wet ? (soft ? .35 : hard ? 1 : .65) : 0, wind: Math.min(1, (e.wind || 6) / 40), fog: c === 45 || c === 48, sunny: e.kind === "clear" && e.isDay && e.e > .12 };
      rain.visible = splash.m.visible = wet; rg.setDrawRange(0, Math.floor(N * w.rain) * 4); rain.material.opacity = .34 + w.rain * .26; rain.rotation.z = -w.wind * .22; splash.m.geometry.setDrawRange(0, Math.floor(splash.n * w.rain));
      leaf.m.visible = !wet && !w.fog; mist.forEach(s => (s.visible = w.fog)); fogMat.color.set(e.hor); fogMat.opacity = e.isDay ? .5 : .3; rays.forEach(r => (r.visible = w.sunny)); return w;
    },
    frame(t, flash) {
      if (rain.visible) { rain.position.y = -((t * (11 + w.rain * 9)) % H); splash.seed.forEach((s, i) => { const u = (t * (1.6 + s[3]) + s[2]) % 1, k = Math.floor(t * (1.6 + s[3]) + s[2]); splash.a[i * 3] = -14 + ((s[0] + k * .37) % 1) * 28; splash.a[i * 3 + 1] = .02 + Math.sin(PI * u) * .22; splash.a[i * 3 + 2] = 2.9 + ((s[1] + k * .61) % 1) * 7.6; }); splash.m.geometry.attributes.position.needsUpdate = true; }
      if (leaf.m.visible) { leaf.seed.forEach((s, i) => { const u = (t * (.05 + w.wind * .1 + s[3] * .03) + s[0]) % 1; leaf.a[i * 3] = -15 + u * 30; leaf.a[i * 3 + 1] = .3 + ((s[1] * 5 + 6 - u * 7 * (.4 + s[2])) % 5) + Math.sin(t * 2 + i) * .25; leaf.a[i * 3 + 2] = 1 + s[2] * 9; }); leaf.m.geometry.attributes.position.needsUpdate = true; }
      if (w.fog) mist.forEach((s, i) => { s.position.x = ((i * 5 + t * (.35 + i % 3 * .12)) % 46) - 23; });
      if (w.sunny) rayMat.opacity = .13 + Math.sin(t * .5) * .04;
      bolt.visible = flash; if (flash) bolt.position.set(Math.sin(Math.floor(t) * 7.3) * 11, 2, -34);
    }
  };
}
