// DEVELOPMENT CENTER — hành động (thêm/sửa/xóa/cập nhật). Trả về: falsy = không phải việc của file này · true = vẽ lại · "skip" = đã xử lý, không vẽ lại.
import { state } from "../store.js";
import { ui, today, isDate, isVer, ST, PRI, TS, HORIZON, GROUPS, VSTATUS } from "./devData.js";

const D = () => state.dev;
const v = id => (document.getElementById(id)?.value ?? "").trim();
const uid = p => p + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
const bad = m => { alert(m); return "skip"; };
const lines = s => String(s).split("\n").map(x => x.trim()).filter(Boolean);
const touch = it => { const t = today(); if (it) it.updatedAt = t; D().meta.updatedAt = t; }; // tự ghi ngày chỉnh sửa (giờ VN)
const get = (k, id) => D()[k].find(x => x.id === id);
const CONFIRM_DONE = "Đánh dấu HOÀN THÀNH?\nChỉ xác nhận khi tính năng đã thực sự được triển khai và hoạt động.";

export function devAction(a, t) {
  if (!a.startsWith("dv")) return false;
  const d = D(), id = t.dataset.id;
  switch (a) {
    case "dvToggle": ui.open[t.dataset.s] = ui.open[t.dataset.s] === false; return true;
    case "dvVer": ui.ver[id] = !ui.ver[id]; return true;
    case "dvClose": ui.modal = null; return true;
    case "dvClearF": ui.fStatus = ""; ui.fGroup = ""; return true;

    // ── Phiên bản ──
    case "dvAddVer": ui.modal = { t: "ver" }; return true;
    case "dvEditVer": if (!get("versions", id)) return "skip"; ui.modal = { t: "ver", id }; return true;
    case "dvSaveVer": {
      const ver = v("dv-v"), title = v("dv-t"), date = v("dv-d") || (id ? "" : today());
      if (!isVer(ver)) return bad("Số phiên bản phải có dạng MAJOR.MINOR.PATCH, ví dụ 2.11.0.");
      if (d.versions.some(x => x.v === ver && x.id !== id)) return bad(`Phiên bản ${ver} đã tồn tại.`);
      if (!title) return bad("Vui lòng nhập tên bản cập nhật.");
      if (date && !isDate(date)) return bad("Ngày không hợp lệ.");
      const o = { v: ver, date, title, summary: v("dv-s"), added: lines(v("dv-a")), improved: lines(v("dv-i")), fixed: lines(v("dv-f")), milestone: v("dv-m") };
      const x = id && get("versions", id);
      if (x) { Object.assign(x, o); touch(x); } else { const n = { id: uid("v"), ...o, updatedAt: "" }; d.versions.push(n); touch(n); }
      ui.modal = null; return true;
    }
    case "dvDelVer": { const x = get("versions", id); if (!x) return "skip"; if (!confirm(`Xóa phiên bản ${x.v} khỏi lịch sử? Không thể hoàn tác.`)) return "skip"; d.versions = d.versions.filter(r => r.id !== id); touch(); return true; }

    // ── Roadmap ──
    case "dvAddRm": ui.modal = { t: "rm" }; return true;
    case "dvEditRm": if (!get("roadmap", id)) return "skip"; ui.modal = { t: "rm", id }; return true;
    case "dvSaveRm": {
      const x = id && get("roadmap", id), title = v("dv-t"), status = v("dv-st"), pri = v("dv-p"), group = v("dv-g"), start = v("dv-s1"), due = v("dv-s2");
      let prog = Math.round(parseFloat(v("dv-pg") || "0"));
      if (!title) return bad("Vui lòng nhập tên hạng mục.");
      if (!ST[status] || !PRI[pri] || !GROUPS.includes(group)) return bad("Trạng thái, mức ưu tiên hoặc nhóm không hợp lệ.");
      if (!Number.isFinite(prog) || prog < 0 || prog > 100) return bad("Tiến độ phải từ 0 đến 100.");
      if ((start && !isDate(start)) || (due && !isDate(due))) return bad("Ngày không hợp lệ.");
      if (start && due && start > due) return bad("Ngày bắt đầu phải trước hoặc bằng ngày hoàn thành.");
      if (status === "completed") prog = 100;
      else if (prog === 100) return bad("Tiến độ 100% nghĩa là hoàn thành. Nếu đã thực sự triển khai xong, hãy chọn trạng thái Completed; nếu chưa, hãy giảm tiến độ.");
      if ((status === "planned" || status === "backlog") && prog > 0) return bad("Hạng mục chưa bắt đầu (Planned/Backlog) phải có tiến độ 0%. Nếu đã bắt đầu, hãy chọn In Progress.");
      let dueV = due; if (status === "completed" && (!x || x.status !== "completed")) { if (!confirm(CONFIRM_DONE)) return "skip"; if (!dueV) dueV = today(); }
      const o = { title, desc: v("dv-ds"), group, status, priority: pri, start, due: dueV, progress: prog };
      if (x) { Object.assign(x, o); touch(x); } else { const n = { id: uid("r"), ...o, updatedAt: "" }; d.roadmap.push(n); touch(n); }
      ui.modal = null; return true;
    }
    case "dvDoneRm": { const x = get("roadmap", id); if (!x) return "skip"; if (!confirm(CONFIRM_DONE)) return "skip"; Object.assign(x, { status: "completed", progress: 100, due: today() }); touch(x); return true; }
    case "dvDelRm": { const x = get("roadmap", id); if (!x) return "skip"; if (!confirm(`Xóa hạng mục "${x.title}"? Không thể hoàn tác.`)) return "skip"; d.roadmap = d.roadmap.filter(r => r.id !== id); touch(); return true; }

    // ── Nhiệm vụ tiếp theo ──
    case "dvAddTask": ui.modal = { t: "task", h: t.dataset.h || "next" }; return true;
    case "dvEditTask": if (!get("tasks", id)) return "skip"; ui.modal = { t: "task", id }; return true;
    case "dvSaveTask": {
      const x = id && get("tasks", id), title = v("dv-t"), pri = v("dv-p"), group = v("dv-g"), hz = v("dv-h"), st = v("dv-st"), order = Math.round(parseFloat(v("dv-o") || "0"));
      if (!title) return bad("Vui lòng nhập tên công việc.");
      if (!PRI[pri] || !GROUPS.includes(group) || !HORIZON[hz] || !TS[st]) return bad("Mức ưu tiên, nhóm, giai đoạn hoặc trạng thái không hợp lệ.");
      if (!Number.isFinite(order) || order < 1) return bad("Thứ tự triển khai phải là số nguyên từ 1.");
      const o = { title, desc: v("dv-ds"), outcome: v("dv-oc"), group, priority: pri, horizon: hz, status: st, order };
      if (x) { Object.assign(x, o); touch(x); } else { const n = { id: uid("k"), ...o, updatedAt: "" }; d.tasks.push(n); touch(n); }
      ui.modal = null; return true;
    }
    case "dvDelTask": { const x = get("tasks", id); if (!x) return "skip"; if (!confirm(`Xóa công việc "${x.title}"? Không thể hoàn tác.`)) return "skip"; d.tasks = d.tasks.filter(r => r.id !== id); touch(); return true; }
  }
  return false;
}

// Sự kiện "change" của ô chọn (lọc, đổi trạng thái nhanh). Trả về true nếu đã xử lý.
export function devChange(el) {
  const k = el.dataset.dv; if (!k) return false;
  if (k === "fStatus") ui.fStatus = el.value;
  else if (k === "fGroup") ui.fGroup = el.value;
  else if (k === "tstatus") { const x = get("tasks", el.dataset.id); if (!x || !TS[el.value]) return true; x.status = el.value; touch(x); }
  else if (k === "vstatus") { if (VSTATUS[el.value]) { D().meta.status = el.value; touch(); } }
  else return false;
  return true;
}
