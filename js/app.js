import { MODULES } from "./data.js";
import { state, commit, onChange, gain, charLevel, achPoints, streak, exportData, importData, resetAll } from "./store.js";
import { relAction, readAvatar } from "./relationships/relActions.js";
import { renderRelationships } from "./relationships/relView.js";
import { importFinance } from "./finance/finPlanActions.js";
import { finAction } from "./finance/finActions.js";
import { renderFinance } from "./finance/finView.js";
import { goalsAction } from "./goals/goalsActions.js";
import { expAction } from "./experience/expActions.js";
import { renderExperience } from "./experience/expView.js";
import { renderCharacter, renderModule, renderAchievement, esc } from "./views.js";
import { renderHome } from "./ui/home.js";
import { VERSION, RELEASE_DATE } from "./version.js";
import { devAction, devChange } from "./dev/devActions.js";
import { renderDev } from "./dev/devView.js";
import { ui as devUi, sortedVersions } from "./dev/devData.js";
import { mountSky } from "./weather/skyHero.js";
import { initAmbient, uiAfterRender } from "./ui/ambient.js";

const $ = id => document.getElementById(id);
const v = id => ($(id)?.value || "").trim();
const today = () => new Date().toISOString().slice(0, 10);

const navItem = m => `<div class="nav ${state.nav === m.id ? "on" : ""}" data-a="nav" data-n="${m.id}" tabindex="0" role="button" title="${m.name} — ${m.vn}"><span><i class="ic">${m.icon}</i><em class="nm">${m.name}</em></span><small>${m.vn}</small></div>`;
const pageTitle = n => n === "dashboard" ? ["🏠", "Dashboard", "Tổng quan"] : n === "development" ? ["🛠", "Development", "Phát triển"] : (m => m ? [m.icon, m.name, m.vn] : ["", n, ""])(MODULES.find(x => x.id === n));
const HERO = ["character", "achievement"];
let logOpen = false;

function changelogHtml() {
  const grp = (t, a) => a.length ? `<div class="lg-g"><b>${t}</b><ul>${a.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : "";
  const item = (e, i) => `<div class="lg-ver ${i === 0 ? "lg-new" : ""}"><div class="lg-vh"><b>v${esc(e.v)}</b>${i === 0 ? `<span class="badge">Mới nhất</span>` : ""}<span class="mute">${esc(e.date || "—")}</span></div><div class="lg-t">${esc(e.title)}</div>${e.summary ? `<div class="mute">${esc(e.summary)}</div>` : ""}${grp("＋ Mới", e.added)}${grp("↑ Cải tiến", e.improved)}${grp("✓ Lỗi đã sửa", e.fixed)}</div>`;
  return `<div class="lg-modal" data-a="closeLog"><div class="lg-box" data-a="noop"><div class="lg-top"><h3>Lịch sử cập nhật</h3><span><button class="btn" data-a="nav" data-n="development">🛠 Development Center</button> <button class="btn" data-a="closeLog">Đóng</button></span></div>${sortedVersions(state.dev).map(item).join("")}</div></div>`;
}

function render() {
  $("side").innerHTML = `<div class="brand"><i class="ic">🎮</i><em class="nm">LIFE GAME</em></div><div class="tag">Life is a game. Build your character.</div>
    <button class="ver" data-a="openLog" title="Xem lịch sử cập nhật">LIFE GAME v${VERSION} · ${RELEASE_DATE}</button>
    <div class="sp">COMMAND</div><div class="nav ${state.nav === "dashboard" ? "on" : ""}" data-a="nav" data-n="dashboard" tabindex="0" role="button" title="Dashboard"><span><i class="ic">🏠</i><em class="nm">Dashboard</em></span></div>
    <div class="sp">HERO</div>${MODULES.filter(m => HERO.includes(m.id)).map(navItem).join("")}
    <div class="sp">LIFE OS</div>${MODULES.filter(m => !HERO.includes(m.id)).map(navItem).join("")}
    <div class="sp">SYSTEM</div><div class="nav ${state.nav === "development" ? "on" : ""}" data-a="nav" data-n="development" tabindex="0" role="button" title="Development — Phát triển"><span><i class="ic">🛠</i><em class="nm">Development</em></span><small>Phát triển</small></div>
    <div class="side-foot" style="margin-top:auto;display:flex;gap:6px;flex-wrap:wrap;padding-top:12px">
      <button class="btn" data-a="export">Xuất JSON</button><button class="btn" data-a="import">Nhập JSON</button><button class="btn" data-a="reset">Reset</button>
      <input type="file" id="imp" accept=".json" style="display:none"/></div>`;
  const n = state.nav, [ti, tn, tv] = pageTitle(n);
  $("main").innerHTML = `<div class="top"><button type="button" class="ds-burger" data-ds="menu" aria-label="Mở/đóng menu" title="Menu">☰</button><div class="ds-title"><span>${ti}</span><b>${esc(tn)}</b><small>${esc(tv)}</small></div><span class="ds-grow"></span><span class="pill">LVL ${charLevel()}</span><span class="pill">🏆 ${achPoints()} Points</span><span class="pill">🔥 ${streak()} ngày</span></div>` +
    (n === "character" ? renderCharacter() : n === "achievement" ? renderAchievement() : n === "dashboard" ? renderHome() : n === "finance" ? renderFinance() : n === "family" ? renderRelationships() : n === "experience" ? renderExperience() : n === "development" ? renderDev() : renderModule(n)) + (logOpen ? changelogHtml() : "");
  mountSky();
  uiAfterRender(n, n === "finance" ? state.finance.tab : "");
}

document.addEventListener("click", e => {
  const t = e.target.closest("[data-a]"); if (!t) return;
  const a = t.dataset.a, m = t.dataset.m, c = state.character, d = state.modules[m];
  const dv = devAction(a, t); if (dv) { if (dv === true) commit(); return; }
  const rr = relAction(a, t); if (rr) { if (rr === true) commit(); return; }
  const fr = finAction(a, t); if (fr) { if (fr === true) commit(); return; }
  const gr = goalsAction(a, t); if (gr) { if (gr === true) commit(); return; }
  const xr = expAction(a, t); if (xr) { if (xr === true) commit(); return; }
  if (a === "openLog") logOpen = true;
  else if (a === "closeLog") logOpen = false;
  else if (a === "nav") { logOpen = false; devUi.modal = null; state.nav = t.dataset.n; state.tab = "Quests"; state.relationships.ui.modal = null; if (state.experience?.ui) { state.experience.ui.modal = null; state.experience.ui.light = null; } }
  else if (a === "finTab") { state.finance.tab = t.dataset.t; state.finance.ui.modal = null; state.finance.editId = null; try { location.hash = `finance/${t.dataset.t}`; } catch {} }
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
  else if (devChange(el)) commit();
  else if (el.dataset.hf) { state.finance.filters[el.dataset.hf] = el.value; commit(); }
  else if (el.dataset.f) { state.finance.ui.filters[el.dataset.f] = el.value; commit(); }
});
document.addEventListener("fin-changed", () => commit());

document.addEventListener("keydown", e => { if (e.key !== "Escape") return; if (logOpen) { logOpen = false; render(); } else if (devUi.modal) { devUi.modal = null; render(); } });

initAmbient();
onChange(render);
render();
