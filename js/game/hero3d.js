// NHÂN VẬT CHIẾN GIÁP 3D ở trang Character. Mẫu người: assets/hero (Microsoft Rocketbox, MIT). Giáp và gậy dựng bằng hình khối.
import * as T from "../vendor/three.module.min.js";
import { GLTFLoader } from "../vendor/three/GLTFLoader.js";

const LOOK = { hieu: { ac: "#3ee58b", back: "#ffb347", main: "#16503a", chest: .165 }, vi: { ac: "#55d8ff", back: "#b58cff", main: "#e8edf5", chest: .15 } };
const V = (x, y, z) => new T.Vector3(x, y, z);
const glow = (color, opacity = 1) => new T.MeshBasicMaterial({ color, transparent: true, opacity, blending: T.AdditiveBlending, side: T.DoubleSide, depthWrite: false });
const metal = (color, roughness = .28) => new T.MeshStandardMaterial({ color, metalness: .85, roughness, side: T.DoubleSide, envMapIntensity: 2.2 });
const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); return m; };
const ring = (r, tube, mat, y = 0) => { const m = mesh(new T.TorusGeometry(r, tube, 8, 40), mat, 0, y); m.rotation.x = Math.PI / 2; return m; };

async function build(who) {
  const look = LOOK[who];
  const gltf = await new GLTFLoader().loadAsync(new URL(`../../assets/hero/${who}.glb`, import.meta.url).href);
  const model = gltf.scene, g = new T.Group();
  model.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });
  model.scale.multiplyScalar(1.72 / new T.Box3().setFromObject(model).getSize(V(0, 0, 0)).y);
  g.add(model); g.updateMatrixWorld(true);
  const bone = n => model.getObjectByName("Bip01_" + n), at = b => b.getWorldPosition(V(0, 0, 0));
  /** Xoay xương b để đoạn b → c chỉ theo hướng dir. */
  const aim = (b, c, dir) => {
    g.updateMatrixWorld(true);
    const rot = new T.Quaternion().setFromUnitVectors(at(c).sub(at(b)).normalize(), dir.normalize());
    const parent = b.parent.getWorldQuaternion(new T.Quaternion()), own = b.getWorldQuaternion(new T.Quaternion());
    b.quaternion.copy(parent.invert().multiply(rot.multiply(own)));
  };
  const side = Math.sign(at(bone("L_UpperArm")).x);
  aim(bone("L_UpperArm"), bone("L_Forearm"), V(side * .2, -1, 0)); aim(bone("L_Forearm"), bone("L_Hand"), V(side * .12, -1, .14));
  aim(bone("R_UpperArm"), bone("R_Forearm"), V(-side * .28, -1, -.02)); aim(bone("R_Forearm"), bone("R_Hand"), V(-side * .22, -.62, .55));
  aim(bone("L_Thigh"), bone("L_Calf"), V(side * .07, -1, 0)); aim(bone("R_Thigh"), bone("R_Calf"), V(-side * .09, -1, .04));
  g.updateMatrixWorld(true);

  const main = metal(look.main), gold = metal("#d6a847"), lit = glow(look.ac, .95);
  const wear = (b, obj) => { obj.traverse(o => { if (o.isMesh && !o.material.transparent) o.castShadow = true; }); g.add(obj); g.updateMatrixWorld(true); b.attach(obj); };
  /** Giáp ống ôm theo một đoạn xương: profile = [[vị trí 0..1, bán kính]], viền vàng hai đầu và một viên đá sáng phía trước. */
  const sleeve = (from, to, t0, t1, profile) => {
    const a = at(from), d = at(to).sub(a), len = d.length() * (t1 - t0), piece = new T.Group();
    piece.position.copy(a).addScaledVector(d, (t0 + t1) / 2);
    piece.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); // trục y của giáp chạy từ trên xuống
    piece.add(mesh(new T.LatheGeometry(profile.map(([t, r]) => new T.Vector2(r, (t - .5) * len)), 32), main));
    for (const [t, r] of [profile[0], profile[profile.length - 1]]) piece.add(ring(r, .006, gold, (t - .5) * len));
    const front = V(0, 0, 1).applyQuaternion(piece.quaternion.clone().invert()).setY(0).normalize();
    const [t, r] = profile[1], gem = mesh(new T.OctahedronGeometry(.017), lit);
    gem.position.copy(front.multiplyScalar(r + .008)).setY((t - .5) * len); gem.scale.y = 1.8; piece.add(gem);
    wear(from, piece);
  };
  for (const S of ["L", "R"]) {
    sleeve(bone(S + "_Forearm"), bone(S + "_Hand"), .28, .94, [[0, .062], [.25, .06], [.7, .046], [1, .042]]);
    sleeve(bone(S + "_Calf"), bone(S + "_Foot"), .06, .86, [[0, .088], [.25, .084], [.65, .066], [1, .066]]);
    const u = at(bone(S + "_UpperArm")), out = Math.sign(u.x), pad = new T.Group();
    for (let i = 0; i < 3; i++) {
      const r = .1 - i * .012, plate = mesh(new T.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI * .46), main, out * i * .026, -i * .038);
      plate.add(ring(r * .93, .005, gold, r * .13)); plate.rotation.z = -out * (.4 + i * .08); pad.add(plate);
    }
    pad.position.set(u.x + out * .018, u.y - .008, u.z); pad.scale.set(1.05, 1, 1.12); wear(bone(S + "_UpperArm"), pad);
  }
  const chest = at(bone("Spine2")), core = new T.Group();
  core.position.set(0, chest.y + .06, chest.z + look.chest);
  core.add(mesh(new T.TorusGeometry(.038, .007, 8, 6), gold), mesh(new T.CircleGeometry(.029, 6), lit));
  wear(bone("Spine2"), core);
  for (const dir of [-1, 1]) for (let i = 0; i < 5; i++) {
    const shape = new T.Shape(), len = .62 - i * .07; shape.moveTo(0, 0); shape.lineTo(len, .05); shape.lineTo(len * .35, -.05);
    const blade = mesh(new T.ShapeGeometry(shape), glow(look.ac, .48 - i * .05), dir * .1, chest.y + .08 - i * .05, -.22);
    blade.rotation.z = dir > 0 ? .75 - i * .32 : Math.PI - (.75 - i * .32); if (dir < 0) blade.scale.y = -1; g.add(blade);
  }
  // Gậy chống đất ở tay phải: thước thủy của kỹ sư, trượng chữ thập của bác sĩ.
  const hand = at(bone("R_Hand")), staff = new T.Group(), rod = metal("#c9a24a", .25), top = 1.62;
  staff.add(mesh(new T.CylinderGeometry(.013, .017, top, 12), rod, 0, top / 2));
  for (let i = 1; i < 12; i++) staff.add(ring(.019, .0035, i % 2 ? lit : rod, i * top / 12));
  const head = new T.Group(); head.position.y = top + .09;
  head.add(mesh(new T.OctahedronGeometry(.052), lit), mesh(new T.TorusGeometry(.093, .007, 8, 40), rod));
  if (who === "vi") for (const a of [0, Math.PI / 2]) { const bar = mesh(new T.BoxGeometry(.15, .034, .01), glow("#fff", .8)); bar.rotation.z = a; head.add(bar); }
  staff.add(head); staff.position.set(hand.x + Math.sign(hand.x) * .015, 0, hand.z + .035); g.add(staff);

  for (const [a, b, o] of [[.56, .575, .9], [.66, .665, .5], [.78, .8, .25]]) { const m = mesh(new T.RingGeometry(a, b, 96), glow(look.ac, o), 0, .004); m.rotation.x = -Math.PI / 2; g.add(m); }
  const dots = []; for (let i = 0; i < 150; i++) { const a = i * 2.4, r = .5 + (i * .618 % 1) * 1.3; dots.push(Math.cos(a) * r, (i * .414 % 1) * 2.1, Math.sin(a) * r - .3); }
  g.add(new T.Points(new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(dots, 3)), new T.PointsMaterial({ color: look.ac, size: .012, transparent: true, opacity: .8, blending: T.AdditiveBlending, depthWrite: false })));
  const lamps = [[look.ac, -2.4], [look.back, 2.4]].map(([c, x]) => { const l = new T.DirectionalLight(c, 3.2); l.position.set(x, 2, -2); return l; });
  return { g, lamps };
}

/** Phản chiếu cho giáp kim loại: vài tấm sáng quanh một phòng tối. */
function environment(renderer) {
  const room = new T.Scene(); room.background = new T.Color("#1a1f30");
  for (const [x, y, z, c, w] of [[0, 4, 1, 6, 3], [-4, 1, 1, 2.5, 2], [4, 1.5, 0, 2.5, 2], [0, 1, 5, 1.2, 4]]) {
    const p = mesh(new T.PlaneGeometry(w, w), new T.MeshBasicMaterial({ color: new T.Color(c, c, c), side: T.DoubleSide }), x, y, z); p.lookAt(0, 1, 0); room.add(p);
  }
  const pm = new T.PMREMGenerator(renderer), tex = pm.fromScene(room, .04).texture; pm.dispose(); return tex;
}

/** Sân khấu dùng một canvas suốt phiên: app vẽ lại trang thì chỉ gắn canvas vào chỗ mới. */
export function createStage({ calm }) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const canvas = renderer.domElement; canvas.className = "lobby-canvas";
  const scene = new T.Scene(); scene.environment = environment(renderer); scene.environmentIntensity = .45;
  const camera = new T.PerspectiveCamera(28, 1, .1, 60);
  const key = new T.DirectionalLight("#fff1e0", 2.3); key.position.set(1.6, 3, 2.4); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0004; scene.add(key);
  const floor = mesh(new T.CircleGeometry(2.2, 64), new T.ShadowMaterial({ opacity: .5 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const cast = new Map(); let current = null, wanted = "", turn = 0, dragX = null, frame = 0;

  const draw = t => {
    if (current) current.g.rotation.y = turn + (calm || dragX !== null ? 0 : Math.sin(t / 2600) * .22);
    renderer.render(scene, camera);
  };
  const loop = t => { frame = 0; if (!canvas.isConnected) return; draw(t); if (!calm) frame = requestAnimationFrame(loop); };
  const run = () => { if (!frame) frame = requestAnimationFrame(loop); };
  const size = () => {
    const w = canvas.parentElement?.clientWidth, h = canvas.parentElement?.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    const d = Math.max(4.7, 1.5 / (.5 * camera.aspect));
    camera.position.set(0, 1.02, d); camera.lookAt(0, .86, 0); run();
  };
  new ResizeObserver(size).observe(canvas);
  canvas.addEventListener("pointerdown", e => { dragX = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", e => { if (dragX === null) return; turn += (e.clientX - dragX) * .01; dragX = e.clientX; run(); });
  ["pointerup", "pointercancel"].forEach(k => canvas.addEventListener(k, () => { dragX = null; }));

  return {
    canvas,
    size,
    async show(who) {
      wanted = who;
      if (!cast.has(who)) cast.set(who, build(who));
      const next = await cast.get(who).catch(e => { cast.delete(who); throw e; });
      if (wanted !== who) return;
      if (current !== next) { if (current) scene.remove(current.g, ...current.lamps); scene.add(next.g, ...next.lamps); current = next; turn = 0; }
      run();
    },
  };
}
