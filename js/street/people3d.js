// NHÂN VẬT 3D của khu phố, dựng bằng khối tròn mịn (không tải tệp ngoài). Chỉ là hình ảnh.
import * as T from "../vendor/three.module.min.js";

const PI = Math.PI, SKIN = "#f2c29c";
/** Mẫu để chọn cho Hiếu (kỹ sư xây dựng) và Vi (bác sĩ). */
export const LOOKS = {
  hieu: [
    { name: "Công trường", top: "#3d6fb4", vest: "#2fae4a", pants: "#33415c", shoe: "#7a5230", hair: "#241c1f", hat: "#ffffff", prop: "plan" },
    { name: "Giám sát", top: "#8ec5ee", vest: "#d6ee3c", pants: "#a58e63", shoe: "#4a3428", hair: "#241c1f", hat: "#ffc928", glasses: true, prop: "board" },
    { name: "Thiết kế", top: "#f6f4ee", jacket: "#2d3a5a", pants: "#222b42", shoe: "#3a2a22", hair: "#33251f", glasses: true, prop: "plan" }
  ],
  vi: [
    { name: "Áo blouse", top: "#8fd3cf", coat: "#ffffff", pants: "#47587a", shoe: "#f4f4f4", hair: "#3a2420", style: "tail", steth: true },
    { name: "Đồ phẫu thuật", top: "#2f9c95", pants: "#278079", shoe: "#ffffff", hair: "#241a1c", style: "bun", steth: true, cap: "#57bdb5" },
    { name: "Phòng khám", top: "#f29bb0", coat: "#ffffff", pants: "#3c4660", shoe: "#c9566f", hair: "#5a3426", style: "long", steth: true, glasses: true, prop: "board" }
  ]
};

/** Gộp khối nhưng giữ pháp tuyến gốc nên mặt cong vẫn mịn. */
function merge(list, mat) {
  const p = [], n = [], c = [];
  for (const [geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx] of list) {
    const g = geo.index ? geo.toNonIndexed() : geo, col = new T.Color(color);
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz)));
    p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array);
    for (let i = 0; i < g.attributes.position.count; i++) c.push(col.r, col.g, col.b);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(n, 3)); g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
  const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}
const ball = r => new T.SphereGeometry(r, 18, 12), cap = (r, l) => new T.CapsuleGeometry(r, l, 4, 12), cyl = (a, b, h, s = 16) => new T.CylinderGeometry(a, b, h, s), box = (w, h, d) => new T.BoxGeometry(w, h, d);
const ring = (r, t, a = PI * 2) => new T.TorusGeometry(r, t, 8, 24, a), dome = (r, part = .5) => new T.SphereGeometry(r, 20, 10, 0, PI * 2, 0, PI * part);
const matte = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });

/** g: nhóm để đặt chỗ, xoay, ẩn hiện. pose(tên, thời gian) chỉ phụ thuộc thời gian. Cao khoảng 2,2 đơn vị. */
export function actor(o, k = 1) {
  const g = new T.Group(), body = new T.Group(); g.add(body); g.scale.setScalar(k); body.scale.setScalar(1);
  const joint = (parent, x, y, z = 0) => { const j = new T.Group(); j.position.set(x, y, z); parent.add(j); return j; };
  const add = (parent, list) => parent.add(merge(list, matte));
  const hips = joint(body, 0, .92), chest = joint(hips, 0, 0), head = joint(chest, 0, .8);
  const fem = !!o.style, w = fem ? .9 : 1, upper = o.coat || o.jacket || o.top;
  // thân
  const torso = [[cap(.23, .28), upper, 0, .34, 0, 0, 0, 0, w * 1.08, 1, .78], [cap(.2, .08), o.pants, 0, .04, 0, 0, 0, 0, w * 1.06, 1, .82], [cyl(.075, .09, .14), SKIN, 0, .72]];
  if (o.coat) torso.push([cyl(.23, .32, .5), o.coat, 0, -.02, 0, 0, 0, 0, w * 1.08, 1, .82], [box(.15, .42, .04), o.top, 0, .44, .175], [box(.06, .34, .03), o.coat, -.11, .48, .19, 0, 0, .3], [box(.06, .34, .03), o.coat, .11, .48, .19, 0, 0, -.3], [box(.13, .02, .02), "#b9c2cf", .14, .16, .205]);
  if (o.jacket) torso.push([box(.16, .46, .04), o.top, 0, .4, .175], [box(.05, .3, .02), "#c0392b", 0, .42, .2]);
  if (o.vest) torso.push([cyl(.258, .27, .42), o.vest, 0, .34, 0, 0, 0, 0, w * 1.02, 1, .8], [cyl(.266, .274, .05), "#f4f6f8", 0, .25, 0, 0, 0, 0, w * 1.02, 1, .8], [cyl(.264, .266, .05), "#f4f6f8", 0, .4, 0, 0, 0, 0, w * 1.02, 1, .8], [box(.03, .42, .02), "#5b6270", 0, .34, .218]);
  if (o.steth) torso.push([ring(.13, .016, PI), "#2f3542", 0, .6, .19, -.25, 0, PI], [cyl(.014, .014, .2, 8), "#2f3542", .13, .5, .2], [cyl(.045, .045, .03), "#aab3c0", .13, .39, .215, PI / 2]);
  add(chest, torso);
  // đầu và mặt
  const face = [[ball(.25), SKIN, 0, .2, 0, 0, 0, 0, 1, 1.06, .98], [ball(.045), SKIN, -.25, .19], [ball(.045), SKIN, .25, .19], [ball(.03), "#e7a988", 0, .17, .248]];
  for (const s of [-1, 1]) face.push([ball(.033), "#231c28", s * .09, .23, .228, 0, 0, 0, 1, 1.25, .6], [ball(.01), "#ffffff", s * .09 + .012, .248, .25], [cap(.011, .07), o.hair, s * .092, .303, .23, 0, 0, PI / 2 - s * .08], [ball(.04), "#f0988c", s * .15, .13, .19, 0, 0, 0, 1, .6, .35]);
  face.push([ring(.05, .011, PI), fem ? "#c9566f" : "#a4564a", 0, .115, .232, 0, 0, PI]);
  // tóc: chỏm phía sau đầu, không che trán
  face.push([dome(.272, .5), o.hair, 0, .225, -.012, -.42]);
  if (o.style === "tail") face.push([cap(.085, .34), o.hair, .31, .02, -.1, 0, 0, .28], [ring(.075, .025), "#e2798f", .26, .21, -.1, PI / 2, .3], [ball(.1), o.hair, .22, .27, -.12]);
  if (o.style === "bun") face.push([ball(.13), o.hair, 0, .36, -.25]);
  if (o.style === "long") face.push([cap(.17, .3), o.hair, 0, .06, -.14, 0, 0, 0, 1.25, 1, .6], [cap(.06, .24), o.hair, -.24, .11, .02], [cap(.06, .24), o.hair, .24, .11, .02]);
  if (o.cap) face.push([dome(.285, .46), o.cap, 0, .255, -.015, -.22]);
  if (o.hat) face.push([dome(.29, .5), o.hat, 0, .34, 0, -.08], [cyl(.33, .33, .03, 24), o.hat, 0, .345, .02, -.08], [box(.07, .04, .5), "#d9dee6", 0, .615, -.01]);
  if (o.glasses) for (const s of [-1, 1]) face.push([ring(.055, .009), "#2a2f3a", s * .093, .23, .258], [box(.04, .01, .01), "#2a2f3a", 0, .235, .262]);
  add(head, face);
  // tay hai đốt, chân hai đốt
  const arm = s => { const a = joint(chest, s * .31 * w, .56), f = joint(a, s * .015, -.3);
    add(a, [[cap(.08, .22), upper, s * .008, -.15, 0, 0, 0, s * .05]]);
    add(f, [[cap(.066, .22), o.coat || o.jacket || SKIN, 0, -.13], [ball(.075), SKIN, 0, -.31]]); a.rotation.z = s * .06; return { a, f }; };
  const leg = s => { const a = joint(hips, s * .12, 0), f = joint(a, 0, -.43);
    add(a, [[cap(.105, .27), o.pants, 0, -.2]]);
    add(f, [[cap(.085, .28), o.pants, 0, -.2], [cap(.085, .12), o.shoe, 0, -.43, .055, PI / 2]]); return { a, f }; };
  const L = arm(1), R = arm(-1), legL = leg(1), legR = leg(-1);
  if (o.prop === "plan") add(R.f, [[cyl(.05, .05, .62), "#dbe9fb", -.03, -.3, .08, PI / 2.3], [cyl(.056, .056, .06), "#3d6fb4", -.03, -.46, .3, PI / 2.3]]);
  if (o.prop === "board") add(R.f, [[box(.28, .36, .025), "#a56f45", 0, -.34, .09, -.4], [box(.23, .28, .012), "#ffffff", 0, -.34, .106, -.4]]);

  function pose(name, t) {
    for (const p of [L.a, L.f, R.a, R.f, legL.a, legL.f, legR.a, legR.f, chest, head]) p.rotation.set(0, 0, 0);
    L.a.rotation.z = .06; R.a.rotation.z = -.06; hips.position.y = .92;
    if (name === "walk") {
      const a = t * 6, s = Math.sin(a);
      legL.a.rotation.x = s * .55; legR.a.rotation.x = -s * .55; legL.f.rotation.x = Math.max(0, -Math.cos(a)) * .8; legR.f.rotation.x = Math.max(0, Math.cos(a)) * .8;
      L.a.rotation.x = -s * .45; R.a.rotation.x = s * .45; L.f.rotation.x = R.f.rotation.x = -.3; hips.position.y = .92 + Math.abs(Math.cos(a)) * .035;
    } else if (name === "sit") {
      hips.position.y = .6; legL.a.rotation.x = legR.a.rotation.x = -1.45; legL.f.rotation.x = legR.f.rotation.x = 1.4; L.a.rotation.x = R.a.rotation.x = -.45; L.f.rotation.x = R.f.rotation.x = -.6; head.rotation.x = .04 + Math.sin(t) * .03;
    } else if (name === "type") {
      L.a.rotation.x = R.a.rotation.x = -.55; L.f.rotation.x = -1 + Math.sin(t * 11) * .1; R.f.rotation.x = -1 + Math.cos(t * 12) * .1; head.rotation.set(.12, Math.sin(t * .6) * .16, 0);
    } else if (name === "hammer") {
      const k = t * 1.2 % 1, s = k < .6 ? k / .6 : 1 - (k - .6) / .4; R.a.rotation.x = -.5 - s * 1.1; R.f.rotation.x = -1.1 + s * .6; L.a.rotation.x = -.5; L.f.rotation.x = -.9; chest.rotation.x = .1 - s * .06; head.rotation.x = .14;
    } else if (name === "show") { // kỹ sư xem bản vẽ, thỉnh thoảng chỉ tay về công trình
      R.a.rotation.x = -.45; R.f.rotation.x = -.95; const s = Math.max(0, Math.sin(t * .8)); L.a.rotation.set(-s * 1.3, 0, .1 + s * .25); L.f.rotation.x = -.35 * (1 - s); head.rotation.y = .25 * s; chest.rotation.y = .1 * s;
    } else { head.rotation.y = Math.sin(t * .7) * .12; chest.position.y = Math.sin(t * 2) * .006; }
  }
  pose("idle", 0);
  return { g, head, pose, hand: R.f };
}
