// Cài đặt cho cả trang: sáng/tối, cỡ chữ, hình nền, cài app, sao lưu. Tuỳ chọn chỉ lưu trên máy này.
import { state } from "../store.js";
import { getUi, setUi } from "../ui/prefs.js";
import { download } from "../backup.js";
import { toast } from "../ui/ambient.js";

const PRESETS = [["", "Mặc định"], ["ocean", "Biển"], ["sunset", "Hoàng hôn"], ["violet", "Đêm tím"], ["sakura", "Anh đào"]];
const GRAD = {
  ocean: "linear-gradient(160deg,#0b3b5c,#0f766e 55%,#082f49)", sunset: "linear-gradient(160deg,#7c2d12,#9d174d 55%,#312e81)",
  violet: "linear-gradient(160deg,#1e1b4b,#5b21b6 55%,#0f172a)", sakura: "linear-gradient(160deg,#831843,#be6b8b 55%,#3b0764)",
};
const wall = () => ({ preset: "", image: false, dim: 30, blur: 0, ...getUi().wall });
const setWall = p => setUi({ wall: { ...wall(), ...p } });
const scale = () => Math.min(140, Math.max(80, +getUi().fontScale || 100));

/* Ảnh nền lớn nên cất trong IndexedDB, không cất cùng dữ liệu. */
const idb = (mode, run) => new Promise((ok, bad) => {
  const open = indexedDB.open("LIFE_GAME_WALL", 1);
  open.onupgradeneeded = () => open.result.createObjectStore("f");
  open.onerror = () => bad(open.error);
  open.onsuccess = () => { const db = open.result, tx = db.transaction("f", mode), r = run(tx.objectStore("f")); tx.oncomplete = () => { db.close(); ok(r.result); }; tx.onerror = () => bad(tx.error); };
});
let url = "";
async function loadImage() {
  if (url) URL.revokeObjectURL(url); url = "";
  try { const blob = await idb("readonly", s => s.get("bg")); if (blob) url = URL.createObjectURL(blob); } catch { /* trình duyệt chặn bộ nhớ */ }
  applyWall();
}
function applyWall() {
  const w = wall(), image = w.image && url ? `url("${url}")` : GRAD[w.preset] || "";
  let el = document.getElementById("lg-bg");
  if (!image) { el?.remove(); return; }
  if (!el) { el = document.createElement("div"); el.id = "lg-bg"; document.body.prepend(el); }
  el.style.backgroundImage = image; el.style.filter = `blur(${w.blur}px)`; el.style.setProperty("--dim", w.dim / 100);
}
/** Phóng to cả chữ và khung. Our City giữ 100% để bấm đúng công trình 3D. */
export function applyScale() {
  const z = scale() === 100 ? "" : scale() / 100;
  document.getElementById("main").style.zoom = state.nav === "city" ? "" : z;
  document.getElementById("side").style.zoom = z;
}
let installEvent = null;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvent = e; });
export function initSettings() { loadImage(); }

const installed = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone;
export function renderSettings() {
  const w = wall(), light = getUi().theme === "light", ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const chip = (on, a, extra, label) => `<button type="button" class="${on ? "on" : ""}" data-a="${a}" ${extra}>${label}</button>`;
  return `<div class="crr set"><div class="crr-cols"><div>
    <section class="crr-card"><h2>Giao diện</h2><div class="pl-days">${chip(light, "stTheme", `data-v="light"`, "Sáng")}${chip(!light, "stTheme", `data-v="dark"`, "Tối")}</div>
      <label class="set-range">Cỡ chữ: <b id="st-fs">${scale()}%</b><input type="range" min="80" max="140" step="5" value="${scale()}" data-st="fontScale"/></label></section>
    <section class="crr-card"><h2>Cài app lên máy</h2>${installed() ? `<p class="pl-empty">App đã được cài trên máy này.</p>` : installEvent ? `<div class="pl-days">${chip(false, "stInstall", "", "Cài ứng dụng")}</div>` : `<p class="pl-empty">${ios ? "Trên iPhone, iPad: mở bằng Safari, bấm Chia sẻ rồi chọn “Thêm vào MH chính”." : "Mở menu của trình duyệt rồi chọn “Cài đặt ứng dụng” hoặc “Thêm vào màn hình chính”."}</p>`}</section>
    </div><div>
    <section class="crr-card"><h2>Hình nền</h2><div class="pl-days">${PRESETS.map(([k, n]) => chip(!w.image && w.preset === k, "stPreset", `data-v="${k}"`, n)).join("")}</div>
      <div class="pl-days">${chip(w.image, "stUpload", "", "Tải ảnh hoặc GIF lên")}${w.image ? chip(false, "stRemove", "", "Xóa ảnh") : ""}</div><input type="file" id="st-file" accept="image/png,image/jpeg,image/webp,image/gif" hidden/>
      <label class="set-range">Lớp phủ cho dễ đọc: <b>${w.dim}%</b><input type="range" min="0" max="70" step="5" value="${w.dim}" data-st="dim"/></label>
      <label class="set-range">Làm mờ: <b>${w.blur}px</b><input type="range" min="0" max="24" value="${w.blur}" data-st="blur"/></label></section>
    <section class="crr-card"><h2>Sao lưu</h2><div class="pl-days">${chip(false, "stShare", "", "Chia sẻ bản sao lưu")}${chip(false, "export", "", "Xuất JSON")}${chip(false, "import", "", "Nhập JSON")}${chip(false, "exportFull", "", "Sao lưu đầy đủ")}</div></section>
    </div></div></div>`;
}
async function share() {
  const name = `life-game-${new Date().toLocaleDateString("sv-SE")}.json`, text = JSON.stringify(state);
  const file = new File([text], name, { type: "application/json" });
  if (!navigator.canShare?.({ files: [file] })) { download(name, text); toast("Máy này không chia sẻ được file, đã tải về"); return; }
  try { await navigator.share({ files: [file], title: name }); } catch (e) { if (e?.name !== "AbortError") download(name, text); }
}
export function settingsAction(a, el) {
  if (!a.startsWith("st")) return false;
  const v = el.dataset.v;
  if (a === "stTheme") setUi({ theme: v });
  else if (a === "stPreset") { setWall({ preset: v, image: false }); applyWall(); }
  else if (a === "stUpload") { document.getElementById("st-file").click(); return "noop"; }
  else if (a === "stRemove") { setWall({ image: false }); idb("readwrite", s => s.delete("bg")).catch(() => {}).then(loadImage); }
  else if (a === "stShare") { share(); return "noop"; }
  else if (a === "stInstall") { installEvent?.prompt(); installEvent = null; }
  else return false;
  return true;
}
/** Trả về true nếu cần vẽ lại. */
export function settingsChange(el) {
  if (el.id === "st-file") {
    const f = el.files[0]; if (!f) return false;
    if (f.size > 8e6) { toast("Ảnh tối đa 8 MB"); return false; }
    idb("readwrite", s => s.put(f, "bg")).then(() => { setWall({ image: true }); return loadImage(); }).then(() => document.dispatchEvent(new Event("fin-changed"))).catch(() => toast("Không lưu được ảnh trên máy này"));
    return false;
  }
  const k = el.dataset.st; if (!k) return false;
  if (k === "fontScale") setUi({ fontScale: +el.value }); else { setWall({ [k]: +el.value }); applyWall(); }
  return true;
}
