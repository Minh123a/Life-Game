import { state } from "../store.js";
import { HELP_CATS } from "./relData.js";
const R = () => state.relationships, U = () => R().ui, v = id => (document.getElementById(id)?.value ?? "").trim();
const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
const bad = m => { alert(m); return "skip"; };
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

// Đọc ảnh đại diện, thu nhỏ 160×160 (cắt giữa) để lưu gọn trong localStorage
export function readAvatar(file) {
  if (!file) return; const fr = new FileReader();
  fr.onload = () => { const im = new Image(); im.onload = () => {
    const c = document.createElement("canvas"); c.width = c.height = 160; const s = Math.min(im.width, im.height), x = c.getContext("2d");
    x.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 160, 160); U().draft = c.toDataURL("image/jpeg", 0.8);
    const p = document.getElementById("rp-prev"); if (p) p.innerHTML = `<div class="r-av"><img src="${U().draft}" alt=""/></div>`;
  }; im.src = fr.result; }; fr.readAsDataURL(file);
}

export function relAction(a, t) {
  const id = t.dataset.id; if (!a.startsWith("rl")) return undefined;
  const S = U(), P = () => R().people.find(p => p.id === id);
  switch (a) {
    case "rlNoop": return "skip";
    case "rlClose": S.modal = null; S.draft = ""; return true;
    case "rlView": S.view = t.dataset.v; S.modal = null; return true;
    case "rlGroup": S.group = S.group === t.dataset.g ? null : t.dataset.g; return true;
    case "rlOpen": S.personId = id; S.view = "person"; return true;
    case "rlBack": S.view = "overview"; S.personId = null; return true;
    case "rlAddPerson": S.draft = ""; S.modal = { t: "person", g: t.dataset.g }; return true;
    case "rlEditPerson": S.draft = ""; S.modal = { t: "person", id }; return true;
    case "rlAddEvent": S.modal = { t: "event", pid: id }; return true;
    case "rlEditEvent": S.modal = { t: "event", id }; return true;
    case "rlAddHelp": S.modal = { t: "help", pid: id }; return true;
    case "rlEditHelp": S.modal = { t: "help", id }; return true;
    case "rlSavePerson": {
      if (!v("rp-n")) return bad("Vui lòng nhập họ tên."); const b = v("rp-b"); if (b && b > todayISO()) return bad("Ngày sinh không thể ở tương lai.");
      const o = { name: v("rp-n"), birth: b, group: v("rp-g"), role: v("rp-r"), emoji: v("rp-e"), notes: v("rp-note") }, p = id && P();
      if (p) { Object.assign(p, o); if (S.draft) p.img = S.draft; } else { const np = { id: "rp" + uid(), img: S.draft || "", ...o }; R().people.push(np); S.group = np.group; }
      S.modal = null; S.draft = ""; return true;
    }
    case "rlDelPerson": {
      const p = P(); if (!p || !confirm(`Xóa "${p.name}" cùng toàn bộ lịch sử gặp mặt và giúp đỡ? Không thể hoàn tác.`)) return "skip";
      R().people = R().people.filter(x => x.id !== id); R().events = R().events.filter(e => e.personId !== id); R().helps = R().helps.filter(h => h.personId !== id); R().scores = R().scores.filter(s => s.fromId !== id && s.toId !== id);
      S.view = "overview"; S.personId = null; return true;
    }
    case "rlSaveEvent": {
      if (!v("re-d")) return bad("Vui lòng chọn ngày."); const o = { type: v("re-t") === "meal" ? "meal" : "meet", date: v("re-d"), note: v("re-n") }, e = id && R().events.find(x => x.id === id);
      if (e) Object.assign(e, o); else R().events.push({ id: "re" + uid(), personId: t.dataset.p, ...o }); S.modal = null; return true;
    }
    case "rlDelEvent": if (!confirm("Xóa sự kiện này?")) return "skip"; R().events = R().events.filter(x => x.id !== id); return true;
    case "rlSaveHelp": {
      if (!v("rh-d")) return bad("Vui lòng chọn ngày."); const amt = v("rh-a") === "" ? 0 : parseFloat(v("rh-a")); if (isNaN(amt) || amt < 0) return bad("Giá trị tiền không hợp lệ.");
      const o = { direction: v("rh-dir") === "received" ? "received" : "given", category: HELP_CATS[v("rh-c")] ? v("rh-c") : "other", date: v("rh-d"), amount: amt, note: v("rh-n") }, h = id && R().helps.find(x => x.id === id);
      if (h) Object.assign(h, o); else R().helps.push({ id: "rh" + uid(), personId: t.dataset.p, ...o }); S.modal = null; return true;
    }
    case "rlDelHelp": if (!confirm("Xóa mục giúp đỡ này?")) return "skip"; R().helps = R().helps.filter(x => x.id !== id); return true;
  }
  return undefined;
}
