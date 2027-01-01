// NGƯỜI QUA LẠI, NHÀ ĐANG XÂY VÀ THỜI TIẾT của khu phố — chỉ là hình ảnh, không đọc và không ghi số liệu Finance.
// kit: các công cụ dựng khối của street3d.js { T, G, Batch, scene, mat, S, signTex, rng, small }.
const PI = Math.PI;
const SKIN = "#f3c19b";

/** Người đi bộ gọn nhẹ: thân một khối, hai chân, túi và ô là khối riêng để ẩn hiện. */
function walker({ T, G, Batch, scene, mat }, o) {
  const g = new T.Group(), part = (draw, x = 0, y = 0, z = 0, m = mat) => { const b = new Batch(); draw(b); const q = b.mesh(m); q.position.set(x, y, z); g.add(q); return q; };
  const body = part(b => {
    b.add(G.cyl(.22, .31, .72, 10), o.top, 0, .98).add(G.cyl(.3, .28, .16, 10), o.pants, 0, .6).add(G.cyl(.09, .09, .1, 8), SKIN, 0, 1.37).add(G.ball(.36, 2), SKIN, 0, 1.68);
    for (const s of [-1, 1]) b.add(G.ball(.05, 1), "#2b2230", s * .14, 1.68, .33).add(G.cyl(.075, .07, .5, 7), o.sleeve || o.top, s * .32, 1.04, .04, -.18, 0, s * .2).add(G.ball(.085, 1), SKIN, s * .38, .76, .09);
    b.add(G.ball(.385, 2), o.hair, 0, 1.76, -.06, 0, 0, 0, 1, .9, .94);
    if (o.long) b.add(G.ball(.34, 1), o.hair, 0, 1.48, -.17, 0, 0, 0, 1.05, 1.3, .6);
    if (o.apron) b.box(.4, .5, .05, o.apron, 0, .84, .27, -.1);
    if (o.hat === "non") b.add(G.cone(.62, .36, 16), "#ecd9a4", 0, 2.12).add(G.ring(.36, .018), "#d9574a", 0, 1.66, .02, .3);
    if (o.hat === "cap") b.add(G.ball(.4, 2), o.hatC, 0, 1.84, -.02, 0, 0, 0, 1, .72, 1).box(.44, .05, .3, o.hatC, 0, 1.86, .42);
    if (o.hat === "helm") b.add(G.ball(.42, 2), "#ffc93c", 0, 1.84, -.02, 0, 0, 0, 1, .8, 1).add(G.cyl(.47, .48, .04, 14), "#f2b21f", 0, 1.82, .02);
  });
  const leg = s => part(b => b.add(G.cyl(.1, .09, .44, 7), o.pants, 0, -.22).box(.17, .11, .28, o.shoe || "#4b3a33", 0, -.47, .05), s * .14, .55);
  const legs = [leg(1), leg(-1)], bag = o.bag ? part(b => b.box(.34, .38, .2, o.bag, 0, 0).box(.2, .12, .04, "#ffffff", 0, .24)
    .box(.35, .07, .21, "#ffffff", 0, .02), .5, .62, .1) : null;
  const umb = part(b => { b.add(G.cyl(.02, .02, .9, 5), "#4b5563", 0, 0).add(G.cone(.85, .36, 9), o.umb || "#5b8def", 0, .55); }, .3, 1.9, .1);
  g.scale.setScalar(o.k || 1); g.visible = umb.visible = false; scene.add(g);
  return { g, body, legs, bag, umb, step(t, on) { const a = on ? Math.sin(t * 7) * .55 : 0; legs[0].rotation.x = a; legs[1].rotation.x = -a; body.position.y = on ? Math.abs(Math.sin(t * 7)) * .035 : 0; } };
}

/** Khách mua hàng: đi trên vỉa hè, vào một cửa hàng đang mở, vài giây sau xách túi ra và đi tiếp. Vị trí chỉ phụ thuộc thời gian. */
export function makeCustomers(kit, shopX) {
  const looks = [{ top: "#5b8def", pants: "#3b4560", hair: "#2a2026", bag: "#f4a93d", umb: "#f4c95d" }, { top: "#f08aa0", pants: "#f3ead9", hair: "#4a2c28", long: true, bag: "#e2798f", umb: "#7ea6e0" },
    { top: "#58a787", pants: "#5a4a3f", hair: "#8d8f98", bag: "#5f7fa8", umb: "#58a787" }, { top: "#f4c95d", pants: "#41617f", hair: "#2a2026", long: true, bag: "#58a787", umb: "#d9574a" }];
  const list = looks.slice(0, kit.small ? 3 : 4).map((o, i) => ({ ...walker(kit, { ...o, k: i === 2 ? .98 : .92 + i * .03 }), off: 9 + i * 10.5, v: 1.75 + i * .12, lane: 2.28 + (i % 2) * .24 }));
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
  const { T, scene, signTex } = kit, list = [{ id: "f1", n: "1", top: "#2f9e7d", pants: "#33504a", hair: "#3a2a26", long: true, apron: "#f6f1df", hat: "non", bag: "#a56f45", umb: "#2f9e7d" }, { id: "f2", n: "2", top: "#7c6ae0", pants: "#3b3a5c", hair: "#2a2026", apron: "#f6f1df", hat: "cap", hatC: "#5a48c8", bag: "#a56f45", umb: "#7c6ae0" }].map(o => {
    const w = walker(kit, { ...o, k: 1.06 }), s = new T.Mesh(new T.PlaneGeometry(.34, .34), new T.MeshBasicMaterial({ map: signTex(o.n, "#f6f1df", o.top, 128, 110) })); s.position.set(0, .88, .32); s.rotation.x = -.1; w.g.add(s); return { ...w, id: o.id }; });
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

/** Nhà cho thuê đang xây: khung bê tông, tường gạch dở, giàn giáo, cần cẩu và một người thợ. */
export function makeRent(kit, x) {
  const { T, G, Batch, scene, mat, S, signTex, signs } = kit, w = 4.5, d = 4.4, z = -2.7, f = z + d / 2, CON = "#b9b4aa", BR = ["#c65f43", "#d5735a", "#b9553c"];
  S.box(w, .3, d, "#a49e93", x, .2, z).box(w, .22, d, CON, x, 2.62, z).box(w - 1.3, .2, d - .4, CON, x - .6, 4.75, z - .2).box(w - .3, 2.2, .14, "#6f675f", x, 1.45, z - d / 2 + .1);
  for (const sx of [-1, 0, 1]) for (const sz of [-1, 1]) { const px = x + sx * (w / 2 - .16), pz = z + sz * (d / 2 - .16); S.box(.26, 2.5, .26, CON, px, 1.35, pz); const h = sx === 1 ? 1.1 : 2.1; S.box(.24, h, .24, CON, px, 2.7 + h / 2, pz); for (let i = 0; i < 3; i++) S.box(.03, .5, .03, "#8a5a3c", px - .07 + i * .07, 2.7 + h + (sx === 1 ? .22 : .32), pz); }
  // tường gạch xây dở: hàng trên ngắn dần
  for (let r = 0; r < 9; r++) for (let i = 0; i < 8 - Math.floor(r / 2); i++) S.box(.255, .15, .16, BR[(r * 3 + i) % 3], x - w / 2 + .42 + i * .27 + (r % 2) * .1, .44 + r * .165, f - .12);
  for (let r = 0; r < 6; r++) for (let i = 0; i < 6 - r; i++) S.box(.255, .15, .16, BR[(r + i) % 3], x - w / 2 + .42 + i * .27 + (r % 2) * .1, 2.84 + r * .165, f - .12);
  // giàn giáo bên phải
  for (const px of [x + .55, x + 2.15]) for (const pz of [f + .12, f + .75]) S.box(.06, 4.7, .06, "#3f7fb5", px, 2.45, pz);
  for (const y of [1.55, 3.05, 4.5]) S.box(1.75, .07, .75, "#c99a5b", x + 1.35, y, f + .43).box(1.7, .05, .05, "#3f7fb5", x + 1.35, y + .6, f + .78);
  S.box(.05, 2.1, .05, "#3f7fb5", x + 1.35, .95, f + .78, 0, 0, .85);
  // bảng tên, rào chắn sọc, đống cát và gạch
  const sm = new T.MeshBasicMaterial({ map: signTex("CHO THUÊ", "#234a3f", "#c9f2dc") }), sg = new T.Mesh(new T.PlaneGeometry(2.5, .66), sm); sg.position.set(x - .85, 2.72, f + .2); scene.add(sg); signs.push(sm); S.box(2.62, .78, .08, "#2f6a58", x - .85, 2.72, f + .13);
  for (const k of [0, 1]) for (let i = 0; i < 6; i++) S.box(.2, .17, .05, i % 2 ? "#ffffff" : "#e5533d", x + .95 + i * .2, .5 + k * .36, 1.75); for (const s of [0, 1]) S.box(.06, .95, .06, "#4b5563", x + .9 + s * 1.1, .5, 1.72);
  S.add(G.cone(.55, .5, 9), "#dcc08a", x + .55, .3, .75); for (let i = 0; i < 8; i++) S.box(.3, .15, .17, BR[i % 3], x - 2 + (i % 3) * .32, .2 + Math.floor(i / 3) * .16, 1.9);
  // cần cẩu phía sau, tay cẩu quay chậm
  S.box(.3, 11.5, .3, "#e9b23a", x + 1.2, 5.7, -7.2).box(.9, .5, .9, "#a49e93", x + 1.2, .2, -7.2);
  const jb = new Batch().box(7, .2, .2, "#e9b23a", 1.9, 0, 0).box(.9, .5, .5, "#6b7280", -1.4, -.1, 0).box(.5, .6, .5, "#f4d27a", 0, -.35, .2).box(.04, 2.2, .04, "#39414d", 4.6, -1.15, 0).box(.5, .3, .4, "#c65f43", 4.6, -2.35, 0), jib = jb.mesh(mat, 1); jib.position.set(x + 1.2, 11.5, -7.2); scene.add(jib);
  const man = walker(kit, { top: "#ff8a3c", sleeve: "#ffb37a", pants: "#41506b", hair: "#2a2026", hat: "helm", umb: "#e9b23a", k: .95 }); man.g.position.set(x - .9, .12, 1.3);
  const arm = new Batch().add(G.cyl(.075, .07, .42, 7), "#ffb37a", 0, -.2).add(G.cyl(.03, .03, .5, 6), "#a56f45", 0, -.42, .2, PI / 2).box(.14, .17, .3, "#5b6675", 0, -.42, .46).mesh(mat); arm.position.set(-.33, 1.22, .05); man.g.add(arm);
  const mix = new Batch().add(G.cyl(.3, .42, .5, 8), "#e98b3a", 0, .2).add(G.cyl(.42, .22, .35, 8), "#d5772a", 0, -.2).box(.06, .9, .88, "#c96a22", 0, .1, 0).mesh(mat); mix.position.set(x - 1.75, .85, .55); mix.rotation.set(.35, 0, -.55); scene.add(mix); S.box(.7, .42, .5, "#4b5563", x - 1.75, .3, .55);
  return (t, work, wet) => { jib.rotation.y = .5 + Math.sin(t * .09) * .55; man.g.visible = work; man.umb.visible = wet; if (!work) return; mix.rotation.y = t * 1.6; man.g.rotation.y = -.55; const k = t * 1.2 % 1, s = k < .6 ? k / .6 : 1 - (k - .6) / .4; arm.rotation.x = wet ? -.3 : -.7 - s * 1.3; };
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
