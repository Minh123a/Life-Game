import { state } from "../store.js";
const f = () => state.finance, v = id => (document.getElementById(id)?.value ?? "").trim();
const uid = () => "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const bad = m => { alert(m); return "skip"; };
// Trả về: false = không phải việc của Finance · true = đã xử lý (cần vẽ lại) · "skip" = đã xử lý, không vẽ lại
export function finAction(a, t) {
  const c = f().settings.counter, id = t.dataset.id, i = f().recurring.findIndex(r => r.id === id);
  if (a === "liveToggle") { c.running = !c.running; return true; }
  if (a === "liveReset") { c.seconds = 0; return true; }
  if (a === "liveMode") { c.mode = t.dataset.m; return true; }
  if (a === "finEdit") { f().editId = id; return true; }
  if (a === "finCancel") { f().editId = null; return true; }
  if (a === "finPause" && i >= 0) { const r = f().recurring[i]; r.status = r.status === "active" ? "paused" : "active"; return true; }
  if (a === "finDup" && i >= 0) { f().recurring.push({ ...f().recurring[i], id: uid(), name: f().recurring[i].name + " (bản sao)" }); return true; }
  if (a === "finDel" && i >= 0) { if (!confirm("Xóa mục này? Không thể hoàn tác.")) return "skip"; f().recurring.splice(i, 1); if (f().editId === id) f().editId = null; return true; }
  if (a === "finSave") {
    const amount = parseFloat(v("r-a")), day = parseInt(v("r-d"), 10) || 1;
    if (!v("r-n")) return bad("Vui lòng nhập tên."); if (!(amount > 0)) return bad("Số tiền phải lớn hơn 0.");
    if (day < 1 || day > 31) return bad("Ngày thanh toán phải từ 1 đến 31.");
    if (v("r-s") && v("r-e") && v("r-e") < v("r-s")) return bad("Ngày kết thúc phải sau ngày bắt đầu.");
    const o = { kind: v("r-k"), name: v("r-n"), category: v("r-c"), amount, frequency: v("r-f"), day, startDate: v("r-s"), endDate: v("r-e"), status: v("r-st"), method: v("r-m"), notes: v("r-note") };
    if (f().editId) Object.assign(f().recurring.find(r => r.id === f().editId) || {}, o); else f().recurring.push({ id: uid(), ...o });
    f().editId = null; return true;
  }
  if (a === "finSettings") {
    const h = parseFloat(v("sc-h")), d = parseInt(v("sc-d"), 10), w = parseInt(v("sc-w"), 10);
    if (!(h > 0 && h <= 24)) return bad("Giờ làm mỗi ngày phải trong khoảng 1–24."); if (!(d >= 1 && d <= 7)) return bad("Số ngày làm mỗi tuần phải từ 1 đến 7."); if (!(w >= 1 && w <= 53)) return bad("Số tuần làm mỗi năm phải từ 1 đến 53.");
    Object.assign(f().settings.schedule, { hoursPerDay: h, daysPerWeek: d, weeksPerYear: w, startTime: v("sc-t") || "08:00" }); f().settings.currency = v("sc-cur"); return true;
  }
  return false;
}
