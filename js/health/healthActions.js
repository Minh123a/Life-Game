import { state, commit } from "../store.js";
import { today, zoneById } from "./healthData.js";

export const ui = { who: "all", zone: "", side: "" }; // chỉ là trạng thái màn hình, không lưu
const list = () => (state.modules.health.pains ||= []);
const radio = name => document.querySelector(`input[name="${name}"]:checked`)?.value;
const fail = text => { const e = document.getElementById("hl-err"); if (e) e.textContent = text; return "skip"; };

/** Trả true: lưu và vẽ lại; "skip": không làm gì thêm; false: không phải việc của Health. */
export function healthAction(a, t) {
  if (a === "hlNoop") return "skip";
  if (a === "hlWho") ui.who = t.dataset.w;
  else if (a === "hlZone") { ui.zone = t.dataset.z; ui.side = t.dataset.s || ""; }
  else if (a === "hlClose") ui.zone = "";
  else if (a === "hlAdd") {
    const who = radio("hl-who"), z = zoneById(ui.zone);
    if (!who) return fail("Chọn Hiếu hoặc Vi.");
    if (!z) return "skip";
    const date = document.getElementById("hl-date").value || today();
    list().unshift({ id: `p${Date.now()}${Math.random().toString(36).slice(2, 6)}`, who, zone: z.id, side: z.pair ? radio("hl-side") || "" : "", level: +radio("hl-level") || 2, date, note: document.getElementById("hl-note").value.trim(), end: "" });
    if (ui.who !== "all") ui.who = who;
    ui.zone = "";
  } else if (a === "hlEnd") {
    const p = list().find(x => x.id === t.dataset.id); if (!p) return "skip";
    p.end = p.end ? "" : today();
  } else if (a === "hlDel") {
    if (!confirm("Xóa mục này?")) return "skip";
    state.modules.health.pains = list().filter(x => x.id !== t.dataset.id);
  } else return false;
  return true;
}

document.addEventListener("keydown", e => {
  if (e.key === "Escape" && ui.zone) { ui.zone = ""; commit(); return; }
  const z = e.target.closest?.(".hl-zone");
  if (z && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); ui.zone = z.dataset.z; ui.side = ""; commit(); }
});
