// BỐN KHU CỦA PHỐ: đã xong (2026) · hiện tại · sức khỏe và em bé · tương lai. Chỉ vẽ.
export const ZONES = [{ x: -25, name: "Đã xong" }, { x: 0, name: "Hiện tại" }, { x: 26, name: "Sức khỏe" }, { x: 52, name: "Tương lai" }];
const PI = Math.PI;

export function makeZones(kit) {
  const { T, G, Batch, scene, mat, S, signTex, signs, win } = kit, [A, , C, D] = ZONES.map(z => z.x);
  const board = (text, bg, fg, x, y, z, w = 3) => { const m = new T.MeshBasicMaterial({ map: signTex(text, bg, fg) }), q = new T.Mesh(new T.PlaneGeometry(w, w / 4), m); q.position.set(x, y, z); scene.add(q); signs.push(m); S.box(w + .14, w / 4 + .14, .08, fg, x, y, z - .06); };

  /* Khu 1: nhà đã sửa xong và cổng cưới */
  { const x = A + 4.3; // nhà
    S.box(5, 3.6, 4, "#f6e2b8", x, 1.9, -2.8).box(5.3, .2, 4.3, "#fffaf0", x, 3.75, -2.8);
    for (const s of [-1, 1]) S.box(3.1, .18, 4.4, "#c9533f", x + s * 1.35, 4.5, -2.8, 0, 0, -s * .5);
    S.box(1.1, 1.9, .08, "#7a4f36", x, 1.05, -.76); for (const s of [-1, 1]) { win(1.1, 1, x + s * 1.65, 1.6, -.76, true); S.box(1.25, .1, .16, "#fffaf0", x + s * 1.65, 1.05, -.72).add(G.ball(.3, 1), "#4f9a56", x + s * 2.2, .4, .2); }
    board("NHÀ MỚI SỬA", "#7a4f36", "#ffe9b0", x, 3, -.72, 2.8); }
  { const x = A - 4.2; // cổng hoa
    for (const s of [-1, 1]) S.add(G.cyl(.11, .11, 2.7), "#ffffff", x + s * 1.7, 1.45, 0);
    for (let i = 0; i <= 18; i++) { const a = i / 18 * PI; S.add(G.ball(.24, 1), ["#f08aa0", "#ffffff", "#e5533d", "#ffb3c4"][i % 4], x + Math.cos(a) * 1.7, 2.8 + Math.sin(a) * 1.1, 0).add(G.ball(.14, 1), "#5fae63", x + Math.cos(a) * 1.92, 2.8 + Math.sin(a) * 1.28, -.1); }
    board("囍", "#c0271f", "#ffd874", x, 2.95, .1, 1.5);
    S.box(3, .04, 3.4, "#c0392b", x, .13, .6).box(3.6, 2.6, 2.6, "#fbe9e4", x, 1.4, -3.4).box(3.9, .2, 2.9, "#e2798f", x, 2.8, -3.4);
    S.add(G.cyl(.55, .55, .5), "#ffffff", x + 2.5, .4, .8).add(G.cyl(.38, .38, .4), "#ffe3ea", x + 2.5, .85, .8).add(G.cyl(.22, .22, .3), "#ffffff", x + 2.5, 1.2, .8).add(G.ball(.1, 1), "#e5533d", x + 2.5, 1.45, .8); }

  /* Khu 3: phòng khám và nhà cho em bé */
  { const x = C - 4;
    S.box(5, 3.4, 4, "#eef5f6", x, 1.8, -2.8).box(5.2, .24, 4.2, "#2f9c95", x, 3.6, -2.8).box(1.4, 1.9, .08, "#bfe3e8", x, 1.05, -.76);
    for (const s of [-1, 1]) win(1.1, 1.1, x + s * 1.65, 1.55, -.76, true);
    S.box(1.1, 1.1, .14, "#ffffff", x, 4.4, -1).box(.8, .26, .06, "#e5533d", x, 4.4, -.9).box(.26, .8, .06, "#e5533d", x, 4.4, -.9);
    board("SỨC KHỎE", "#1d6f69", "#dffaf6", x, 2.75, -.72, 2.8); }
  const cradle = x => { S.box(1.3, .5, .8, "#d9a066", x, .65, .9).box(1.1, .16, .64, "#ffffff", x, .95, .9).add(G.ball(.24, 2), "#f2c29c", x - .3, 1.15, .9).add(G.cap ? G.cap(.2, .4) : G.ball(.3, 2), "#9fd0f0", x + .2, 1.1, .9); for (const s of [-1, 1]) S.add(G.ring(.4, .05, PI), "#a56f45", x + s * .5, .6, .9, 0, PI / 2, PI); };
  cradle(C + 1.6);

  /* Khu 3 và 4: công trình để dành, cao dần theo tiền trong quỹ; chưa đủ thì còn khung mờ */
  const ghost = new T.MeshBasicMaterial({ color: "#dbeafe", transparent: true, opacity: .22, depthWrite: false }), edge = new T.LineBasicMaterial({ color: "#8fb3e8" });
  function tower(x, w, h, color, text, sbg, sfg) {
    const geo = new T.BoxGeometry(w, h, 3), shell = new T.Mesh(geo, ghost), lines = new T.LineSegments(new T.EdgesGeometry(geo), edge);
    shell.position.set(x, h / 2 + .3, -3); lines.position.copy(shell.position); scene.add(shell, lines);
    for (let y = 1.4; y < h; y += 1.4) { const l = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(w, .02, 3)), edge); l.position.set(x, y + .3, -3); scene.add(l); }
    S.box(w + .6, .3, 3.6, "#a49e93", x, .2, -3).box(.24, h + 1.6, .24, "#e9b23a", x + w / 2 + .45, (h + 1.6) / 2, -3.6).box(w, .18, .18, "#e9b23a", x + .6, h + 1.6, -3.6);
    for (let i = 0; i < 7; i++) S.box(.3, .6, .08, i % 2 ? "#ffffff" : "#e5533d", x - w / 2 + .2 + i * (w - .4) / 6, .5, .6);
    board(text, sbg, sfg, x, 1.9, .5, Math.min(3.4, w + .4));
    let built = null, at = -1;
    return p => { const k = Math.round(Math.max(0, Math.min(1, p || 0)) * 100) / 100; if (k === at) return; at = k;
      if (built) { scene.remove(built); built.geometry.dispose(); built = null; }
      if (!k) return; const b = new Batch(), hh = h * k; b.box(w - .08, hh, 2.92, color, x, hh / 2 + .3, -3);
      for (let y = 1; y + .3 < hh; y += 1.4) for (let q = -w / 2 + .6; q < w / 2 - .3; q += .9) b.box(.5, .7, .04, "#eaf6ff", x + q, y + .3, -1.52);
      built = b.mesh(mat); scene.add(built); };
  }
  const baby = tower(C + 5, 3.4, 4.4, "#ffd3dd", "SINH CON", "#8a2f52", "#ffe3ec");
  const family = tower(D - 3.6, 3.6, 5.6, "#f3d9a4", "GIA ĐÌNH", "#7a4a12", "#ffe6b0");
  const upgrade = tower(D + 3.6, 3.6, 6.8, "#b7cdea", "NÂNG CẤP", "#1f3a5f", "#cfe4ff");

  return {
    spots: [{ id: "wedding", x: A - 4.2, y: 4.7, w: 5 }, { id: "home", x: A + 4.3, y: 5.5, w: 5.4 }, { id: "health", x: C - 4, y: 5.4, w: 5.4 }, { id: "baby", x: C + 5, y: 5.3, w: 4 }, { id: "family", x: D - 3.6, y: 6.5, w: 4.4 }, { id: "upgrade", x: D + 3.6, y: 7.6, w: 4.4 }],
    set(d) { baby(d.baby?.progress); family(d.family?.progress); upgrade(d.upgrade?.progress); }
  };
}
