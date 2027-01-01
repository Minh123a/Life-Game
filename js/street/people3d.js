// NHÂN VẬT 3D DỰNG SẴN (Kenney Mini Characters, CC0, xem assets/characters-3d/LICENSE.txt). Chỉ là hình ảnh.
import * as T from "../vendor/three.module.min.js";
import { GLTFLoader } from "../vendor/three/GLTFLoader.js";

// vai trong khu phố → tệp mô hình; mỗi vai một mô hình nên không phải nhân bản khung xương
const CAST = { hieu: "male_e", vi: "female_f", f1: "female_b", f2: "male_a", worker: "male_b", c0: "male_d", c1: "female_d", c2: "male_f", c3: "female_e" };
export const SCALE = 3; // mô hình cao khoảng 0,7 đơn vị, người trong khu phố cao khoảng 2

export async function loadCast() {
  const loader = new GLTFLoader();
  const list = await Promise.all(Object.entries(CAST).map(async ([role, file]) => [role, await loader.loadAsync(new URL(`../../assets/characters-3d/mini_${file}.glb`, import.meta.url).href)]));
  return Object.fromEntries(list);
}

/** g: nhóm để đặt chỗ, xoay, ẩn hiện. pose(tên, thời gian) chỉ phụ thuộc thời gian nên "giảm chuyển động" vẫn đứng yên được. */
export function actor(gltf, k = 1) {
  const g = new T.Group(), model = gltf.scene, bones = {}; model.scale.setScalar(SCALE * k); g.add(model);
  model.traverse(o => {
    if (o.isBone) bones[o.name] = o;
    if (o.isMesh) { o.material = new T.MeshLambertMaterial({ map: o.material.map }); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; }
  });
  g.updateMatrixWorld(true);
  const mixer = new T.AnimationMixer(model); let now = "";
  return {
    g, model, bones,
    /** Gắn mũ, đồ nghề vào xương. Toạ độ tính theo mô hình gốc; gọi khi mô hình còn ở dáng ban đầu. */
    wear(bone, mesh) { mesh.position.multiplyScalar(SCALE * k); mesh.scale.multiplyScalar(SCALE * k); g.add(mesh); g.updateMatrixWorld(true); bones[bone].attach(mesh); return mesh; },
    pose(name, t) { if (name !== now) { mixer.stopAllAction(); mixer.clipAction(gltf.animations.find(a => a.name === name)).reset().play(); now = name; } mixer.setTime(t); }
  };
}
