// ĐIỀU HƯỚNG (v2.12.0): thu gọn sidebar (desktop), ngăn kéo + thanh điều hướng dưới (mobile).
// Node bền vững ngoài #side/#main (#ds-scrim, #ds-bnav). Dùng thuộc tính data-ds (KHÔNG phải data-a) nên bộ xử lý của app bỏ qua.
import { MODULES } from "../data.js";
import { getUi, setUi } from "./prefs.js";
const BOTTOM = ["dashboard", "character", "finance", "family"]; // 4 mục chính + nút Menu
const ITEMS = { dashboard: ["🏠", "Dashboard"] };
let app = null, bnav = null, inited = false;
const mobile = () => !!(window.matchMedia && matchMedia("(max-width: 760px)").matches);
const lbl = id => ITEMS[id] || (m => m ? [m.icon, m.name] : ["•", id])(MODULES.find(x => x.id === id));

function setDrawer(open) {
  if (!app) return;
  app.classList.toggle("ds-drawer", !!open);
  document.body.classList.toggle("ds-lock", !!open && mobile());
}
function toggleCollapse() {
  const c = app.classList.toggle("ds-collapsed");
  setUi({ nav: c ? "collapsed" : "open" });
}

export function initNav() {
  if (inited) return; app = document.querySelector(".app"); if (!app) return; inited = true;
  if (getUi().nav === "collapsed") app.classList.add("ds-collapsed");
  const scrim = document.createElement("div"); scrim.id = "ds-scrim"; scrim.setAttribute("aria-hidden", "true");
  bnav = document.createElement("nav"); bnav.id = "ds-bnav"; bnav.setAttribute("aria-label", "Điều hướng nhanh");
  bnav.innerHTML = BOTTOM.map(id => { const [ic, nm] = lbl(id); return `<button type="button" data-a="nav" data-n="${id}" aria-label="${nm}"><i class="ic">${ic}</i><span>${nm}</span></button>`; }).join("")
    + `<button type="button" data-ds="drawer-open" aria-label="Mở menu"><i class="ic">☰</i><span>Menu</span></button>`;
  document.body.append(scrim, bnav);
  document.addEventListener("click", e => {
    if (e.target.closest("[data-ds=menu]")) { mobile() ? setDrawer(!app.classList.contains("ds-drawer")) : toggleCollapse(); return; }
    if (e.target.closest("[data-ds=drawer-open]")) { setDrawer(true); return; }
    if (e.target.closest("#ds-scrim")) { setDrawer(false); return; }
    if (app.classList.contains("ds-drawer") && e.target.closest("#side .nav, #ds-bnav [data-a=nav]")) setDrawer(false);
  }, true); // pha capture: chạy TRƯỚC bộ xử lý của app (app vẽ lại #side ngay khi click nên e.target sẽ bị tách khỏi DOM)
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") { setDrawer(false); return; }
    if (e.key === "Enter" || e.key === " ") {
      const nav = e.target.closest("#side .nav");
      if (nav) { e.preventDefault(); nav.click(); }
    }
  });
  if (window.matchMedia) { const mq = matchMedia("(max-width: 760px)"), f = () => setDrawer(false); mq.addEventListener ? mq.addEventListener("change", f) : mq.addListener && mq.addListener(f); }
}

/** Gọi cuối mỗi render(): đánh dấu mục đang mở trên thanh dưới. */
export function navAfterRender(nav) {
  if (!bnav) return;
  bnav.querySelectorAll("[data-a=nav]").forEach(b => { const on = b.dataset.n === nav; b.classList.toggle("on", on); on ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"); });
}
