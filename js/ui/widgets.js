// WIDGET MỞ RỘNG/THU GỌN (v2.13.0). Trạng thái lưu ở LIFE_GAME_UI_V1.dash.closed (không đụng LIFE_GAME_V2).
// Bấm tiêu đề widget chỉ đổi class (không vẽ lại app), nên nội dung đang nhập không bị mất.
import { getUi, setUi } from "./prefs.js";

const closedList = () => { const c = getUi().dash?.closed; return Array.isArray(c) ? c : []; };
export const isClosed = id => closedList().includes(id);

/** Khung widget: head = HTML tuỳ chọn bên phải tiêu đề (không được bấm vào làm gập — link/nút có data-a được bỏ qua). */
export const widget = (id, title, body, { sub = "", head = "", cls = "" } = {}) => `
<section class="ds-glass ds-w ${isClosed(id) ? "ds-closed" : ""} ${cls}" data-w="${id}">
  <div class="ds-wh" data-ds="wtoggle" role="button" tabindex="0" aria-expanded="${!isClosed(id)}" title="Bấm để thu gọn/mở rộng">
    <div class="ds-wt"><h3>${title}</h3>${sub ? `<small>${sub}</small>` : ""}</div><div class="ds-wr">${head}<i class="ds-chev" aria-hidden="true">▾</i></div>
  </div>
  <div class="ds-wb"><div class="ds-wbi">${body}</div></div>
</section>`;

let inited = false;
function toggle(h) {
  const w = h.closest(".ds-w"); if (!w) return;
  const closed = w.classList.toggle("ds-closed"); h.setAttribute("aria-expanded", String(!closed));
  const id = w.dataset.w, set = new Set(closedList()); closed ? set.add(id) : set.delete(id);
  setUi({ dash: { ...(getUi().dash || {}), closed: [...set] } });
}
export function initWidgets() {
  if (inited) return; inited = true;
  document.addEventListener("click", e => { const h = e.target.closest("[data-ds=wtoggle]"); if (!h || e.target.closest("a,[data-a]")) return; toggle(h); });
  document.addEventListener("keydown", e => { if ((e.key !== "Enter" && e.key !== " ") || e.target.closest("input,select,textarea,button")) return; const h = e.target.closest?.("[data-ds=wtoggle]"); if (h) { e.preventDefault(); toggle(h); } });
}
