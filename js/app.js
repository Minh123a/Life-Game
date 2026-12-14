import { MODULES } from "./data.js";
import { state, commit, onChange, gain, charLevel, achPoints, streak, exportData, importData, resetAll } from "./store.js";
import { relAction, readAvatar } from "./relationships/relActions.js";
import { renderRelationships } from "./relationships/relView.js";
import { importFinance } from "./finance/finPlanActions.js";
import { finAction } from "./finance/finActions.js";
import { renderFinance } from "./finance/finView.js";
import { renderCharacter, renderModule, renderAchievement, renderDashboard, esc } from "./views.js";
import { VERSION, RELEASE_DATE, CHANGELOG } from "./version.js";
import { mountSky } from "./weather/skyHero.js";

const $ = id => document.getElementById(id);
const v = id => ($(id)?.value || "").trim();
const today = () => new Date().toISOString().slice(0, 10);

const navItem = m => `<div class="nav ${state.nav === m.id ? "on" : ""}" data-a="nav" data-n="${m.id}"><span>${m.icon} ${m.name}</span><small>${m.vn}</small></div>`;
const HERO = ["character", "achievement"];
let logOpen = false; // popup Lịch sử cập nhật (không lưu vào dữ liệu)

function changelogHtml() {
  const item = (e, i) => `<div class="lg-ver ${i === 0 ? "lg-new" : ""}"><div class="lg-vh"><b>v${esc(e.v)}</b>${i === 0 ? `<span class="badge">Mới nhất</span>` : ""}<span class="mute">${esc(e.date)}</span></div><div class="lg-t">${esc(e.title)}</div><ul>${e.items.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
  return `<div class="lg-modal" data-a="closeLog"><div class="lg-box" data-a="noop"><div class="lg-top"><h3>Lịch sử cập nhật</h3><button class="btn" data-a="closeLog">Đóng</button></div>${CHANGELOG.map(item).join("")}</div></div>`;
}

function render() {
  $("side").innerHTML = `<div class="brand">🎮 LIFE GAME</div><div class="tag">Life is a game. Build your character.</div>
    <button class="ver" data-a="openLog" title="Xem lịch sử cập nhật">LIFE GAME v${VERSION} · ${RELEASE_DATE}</button>
    <div class="sp">COMMAND</div><div class="nav ${state.nav === "dashboard" ? "on" : ""}" data-a="nav" data-n="dashboard"><span>🏠 Dashboard</span></div>
    <div class="sp">HERO</div>${MODULES.filter(m => HERO.includes(m.id)).map(navItem).join("")}
    <div class="sp">LIFE OS</div>${MODULES.filter(m => !HERO.includes(m.id)).map(navItem).join("")}
    <div style="margin-top:auto;display:flex;gap:6px;flex-wrap:wrap;padding-top:12px">
      <button class="btn" data-a="export">Xuất JSON</button><button class="btn" data-a="import">Nhập JSON</button><button class="btn" data-a="reset">Reset</button>
      <input type="file" id="imp" accept=".json" style="display:none"/></div>`;
  const n = state.nav;
  $("main").innerHTML = `<div class="top"><span class="pill">LVL ${charLevel()}</span><span class="pill">🏆 ${achPoints()} Points</span><span class="pill">🔥 ${streak()} ngày</span></div>` +
    (n === "character" ? renderCharacter() : n === "achievement" ? renderAchievement() : n === "dashboard" ? renderDashboard() : n === "finance" ? renderFinance() : n === "family" ? renderRelationships() : renderModule(n)) + (logOpen ? changelogHtml() : "");
  mountSky(); // gắn lại nền động/đồng hồ/thời tiết nếu đang ở Dashboard
}

document.addEventListener("click", e => {
  const t = e.target.closest("[data-a]"); if (!t) return;
  const a = t.dataset.a, m = t.dataset.m, c = state.character, d = state.modules[m];
  const rr = relAction(a, t); if (rr) { if (rr === true) commit(); return; }
  const fr = finAction(a, t); if (fr) { if (fr === true) commit(); return; }
  if (a === "openLog") logOpen = true;
  else if (a === "closeLog") logOpen = false;
  else if (a === "nav") { state.nav = t.dataset.n; state.tab = "Quests"; state.relationships.ui.modal = null; }
  else if (a === "finTab") { state.finance.tab = t.dataset.t; state.finance.ui.modal = null; }
  else if (a === "finTheme") state.finance.settings.theme = state.finance.settings.theme === "dark" ? "light" : "dark";
  else if (a === "tab") state.tab = t.dataset.t;
  else if (a === "toggle") { const q = d.quests[+t.dataset.i]; q.done = !q.done; gain(m, q.done ? q.exp : -q.exp, "Hoàn thành: " + q.title); }
  else if (a === "addQuest") { if (!v("q-t")) return; d.quests.push({ title: v("q-t"), exp: Math.max(1, parseInt(v("q-e"), 10) || 10), done: false }); }
  else if (a === "addNote") { if (!v("n-t")) return; d.notes.unshift({ date: today(), text: v("n-t") }); }
  else if (a === "addLink") { if (!v("l-t") || !v("l-u")) return; const u = /^https?:\/\//i.test(v("l-u")) ? v("l-u") : "https://" + v("l-u"); d.links.push({ title: v("l-t"), url: u }); }
  else if (a === "addSkill") { if (!v("sk-n")) return; c.skills.push({ name: v("sk-n"), level: v("sk-l") || "Lv.1" }); }
  else if (a === "addGear") { if (!v("eq-n")) return; c.equipment.push({ slot: v("eq-s") || "Khác", name: v("eq-n") }); }
  else if (a === "saveProfile") { c.name = v("p-n") || c.name; c.className = v("p-c") || c.className; c.chapter = v("p-h") || c.chapter; c.avatar = v("p-a") || c.avatar; if ($("p-i")) c.image = v("p-i"); }
  else if (a === "del") { if (!confirm("Xóa mục này?")) return; const k = t.dataset.k, i = +t.dataset.i; (m ? d[k] : c[k]).splice(i, 1); }
  else if (a === "quick") { const txt = v("qc-t"); if (!txt) return; const k = t.dataset.k, mod = k === "journal" ? "journal" : v("qc-m") || "goals", dd = state.modules[mod];
    if (k === "quest") dd.quests.push({ title: txt, exp: 10, done: false }); else dd.notes.unshift({ date: today(), text: txt }); }
  else if (a === "export") return exportData();
  else if (a === "import") return $("imp").click();
  else if (a === "reset") return resetAll();
  commit();
});
document.addEventListener("change", e => {
  const el = e.target;
  if (el.id === "imp") importData(el.files[0]);
  else if (el.id === "rp-img") readAvatar(el.files[0]);
  else if (el.id === "fin-imp") { importFinance(el.files[0]); el.value = ""; }
  else if (el.dataset.f) { state.finance.ui.filters[el.dataset.f] = el.value; commit(); }
});
document.addEventListener("fin-changed", () => commit());

document.addEventListener("keydown", e => { if (e.key === "Escape" && logOpen) { logOpen = false; render(); } });

onChange(render);
render();
