import { MODULES, shown } from "./data.js";
import { state, commit, onChange, gain, claimIdle, charLevel, achPoints, streak, exportData, resetAll, health, corruptCopies, PRE_KEY, PRE_VERSION } from "./store.js";
import { exportFull, importFile, download } from "./backup.js";
import { getUi, setUi } from "./ui/prefs.js";
import { riseTheme } from "./ui/arc.js";
import { duoFigures, cheer } from "./ui/duo.js";
import { initSync } from "./finance/finSheets.js";
import { initCloud } from "./finance/finCloud.js";
import { initLife, lifePill, lifeModal, lifeAction } from "./life/lifeCloud.js";
import { initMedia } from "./life/mediaCloud.js";
import { initGold } from "./finance/finPrice.js";
import { initBackup } from "./finance/finBackup.js";
import { relAction, readAvatar } from "./relationships/relActions.js";
import { renderRelationships } from "./relationships/relView.js";
import { importFinance } from "./finance/finPlanActions.js";
import { currentMonth } from "./finance/finData.js";
import { finAction } from "./finance/finActions.js";
import { renderFinance } from "./finance/finView.js";
import { goalsAction } from "./goals/goalsActions.js";
import { expAction } from "./experience/expActions.js";
import { renderExperience } from "./experience/expView.js";
import { renderCharacter, renderModule, renderAchievement, esc } from "./views.js";
import { healthAction } from "./health/healthActions.js";
import { renderHome } from "./ui/home.js";
import { rpgHero } from "./ui/rpgHero.js";
import { VERSION, RELEASE_DATE } from "./version.js";
import { devAction, devChange } from "./dev/devActions.js";
import { renderDev } from "./dev/devView.js";
import { renderCareer, careerAction } from "./career/careerView.js";
import { ui as devUi, sortedVersions } from "./dev/devData.js";
import { planAction } from "./career/planView.js";
import { renderSettings, settingsAction, settingsChange, initSettings, applyScale } from "./settings/settingsView.js";
import { renderKnowledge } from "./knowledge/knView.js";
import { pickHero, mountHero } from "./game/heroLobby.js";
import { renderCity, mountCity } from "./city/cityView.js";
import { mountSky } from "./weather/skyHero.js";
import { initAmbient, uiAfterRender } from "./ui/ambient.js";

const $ = id => document.getElementById(id);
const v = id => ($(id)?.value || "").trim();
const today = () => new Date().toISOString().slice(0, 10);

const navItem = m => `<div class="nav ${state.nav === m.id ? "on" : ""}" data-a="nav" data-n="${m.id}" tabindex="0" role="button" title="${m.name} — ${m.vn}"><span><i class="ic">${m.icon}</i><em class="nm">${m.name}</em></span><small>${m.vn}</small></div>`;
const pageTitle = n => n === "dashboard" ? ["🏠", "Dashboard", "Tổng quan"] : n === "development" ? ["🛠", "Development", "Phát triển"] : n === "city" ? ["🏙️", "Our City", "Thành phố của mình"] : n === "settings" ? ["⚙️", "Settings", "Cài đặt"] : (m => m ? [m.icon, m.name, m.vn] : ["", n, ""])(MODULES.find(x => x.id === n));
const HERO = ["character", "achievement"];
let logOpen = false;

function changelogHtml() {
  const grp = (t, a) => a.length ? `<div class="lg-g"><b>${t}</b><ul>${a.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : "";
  const item = (e, i) => `<div class="lg-ver ${i === 0 ? "lg-new" : ""}"><div class="lg-vh"><b>v${esc(e.v)}</b>${i === 0 ? `<span class="badge">Mới nhất</span>` : ""}<span class="mute">${esc(e.date || "—")}</span></div><div class="lg-t">${esc(e.title)}</div>${e.summary ? `<div class="mute">${esc(e.summary)}</div>` : ""}${grp("＋ Mới", e.added)}${grp("↑ Cải tiến", e.improved)}${grp("✓ Lỗi đã sửa", e.fixed)}</div>`;
  return `<div class="lg-modal" data-a="closeLog"><div class="lg-box" data-a="noop"><div class="lg-top"><h3>Lịch sử cập nhật</h3><span><button class="btn" data-a="nav" data-n="development">🛠 Development Center</button> <button class="btn" data-a="closeLog">Đóng</button></span></div>${sortedVersions(state.dev).map(item).join("")}</div></div>`;
}

/** Cảnh báo an toàn dữ liệu: không lưu được, hoặc có dữ liệu hỏng đã được cất riêng. */
function safetyHtml() {
  const box = (t, b) => `<div class="lg-safe" role="alert"><span>${t}</span>${b}</div>`;
  if (health.blocked && health.upgrade) return box("Trình duyệt không đủ chỗ để giữ bản sao dữ liệu trước khi nâng cấp. App <b>đang dừng lưu</b> để an toàn. Hãy tải dữ liệu về rồi bấm tiếp tục, dữ liệu vẫn được giữ nguyên.",
    `<button data-a="sfRaw">Tải dữ liệu</button><button data-a="sfUpgrade">Đã tải, tiếp tục dùng</button>`);
  if (health.blocked) return box("Không đọc được dữ liệu đã lưu và trình duyệt không đủ chỗ để cất bản sao. App <b>đang dừng lưu</b> để không ghi đè. Hãy tải dữ liệu cũ về trước.",
    `<button data-a="sfRaw">Tải dữ liệu cũ</button><button data-a="sfUnblock">Đã tải, dùng app từ đầu</button>`);
  if (health.saveError) return box("<b>Thay đổi mới nhất chưa được lưu</b> vì trình duyệt hết chỗ hoặc chặn bộ nhớ. Đừng đóng trang, hãy sao lưu ngay.", `<button data-a="exportFull">Sao lưu đầy đủ</button>`);
  const copies = corruptCopies(); if (!copies.length) return "";
  const hidden = getUi().hiddenCorrupt || [], k = copies.filter(x => !hidden.includes(x)).pop();
  return k ? box("Dữ liệu lưu trước đó không đọc được nên app mở ra trống. <b>Bản cũ đã được cất riêng, chưa mất.</b> Hãy tải về để khôi phục.", `<button data-a="sfCopy" data-k="${esc(k)}">Tải bản cũ</button><button data-a="sfHide" data-k="${esc(k)}">Ẩn</button>`) : "";
}

function render() {
  document.documentElement.dataset.theme = getUi().theme === "light" ? "light" : "dark";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", getUi().theme === "light" ? "#f3f3f5" : "#080b12");
  $("side").innerHTML = `<div class="brand"><i class="ic">🎮</i><em class="nm">LIFE GAME</em></div><div class="tag">Life is a game. Build your character.</div>${duoFigures("duo-side")}
    <button class="ver" data-a="openLog" title="Xem lịch sử cập nhật">LIFE GAME v${VERSION} · ${RELEASE_DATE}</button>
    <div class="sp">COMMAND</div><div class="nav ${state.nav === "dashboard" ? "on" : ""}" data-a="nav" data-n="dashboard" tabindex="0" role="button" title="Dashboard"><span><i class="ic">🏠</i><em class="nm">Dashboard</em></span></div>
    <div class="nav ${state.nav === "city" ? "on" : ""}" data-a="nav" data-n="city" tabindex="0" role="button" title="Our City — Thành phố của mình"><span><i class="ic">🏙️</i><em class="nm">Our City</em></span></div>
    <div class="sp">HERO</div>${MODULES.filter(m => HERO.includes(m.id)).map(navItem).join("")}
    <div class="sp">LIFE OS</div>${MODULES.filter(m => !HERO.includes(m.id) && shown(state, m.id)).map(navItem).join("")}
    <div class="sp">SYSTEM</div><div class="nav ${state.nav === "development" ? "on" : ""}" data-a="nav" data-n="development" tabindex="0" role="button" title="Development — Phát triển"><span><i class="ic">🛠</i><em class="nm">Development</em></span><small>Phát triển</small></div>
    <div class="nav ${state.nav === "settings" ? "on" : ""}" data-a="nav" data-n="settings" tabindex="0" role="button" title="Settings — Cài đặt"><span><i class="ic">⚙️</i><em class="nm">Settings</em></span><small>Cài đặt</small></div>
    <div class="side-foot" style="margin-top:auto;display:flex;gap:6px;flex-wrap:wrap;padding-top:12px">
      <button class="btn" data-a="exportFull" title="Toàn bộ dữ liệu, cài đặt và ảnh/video Experience trong một file">Sao lưu đầy đủ</button><button class="btn" data-a="export">Xuất JSON</button><button class="btn" data-a="import">Nhập JSON</button><button class="btn" data-a="reset">Reset</button><button class="btn" data-a="theme">${getUi().theme === "light" ? "Giao diện tối" : "Giao diện sáng"}</button>
      <input type="file" id="imp" accept=".json" style="display:none"/></div>`;
  const n = state.nav, [ti, tn, tv] = pageTitle(n);
  $("main").innerHTML = `<div class="top"><button type="button" class="ds-burger" data-ds="menu" aria-label="Mở/đóng menu" title="Menu">☰</button><div class="ds-title"><span>${ti}</span><b>${esc(tn)}</b><small>${esc(tv)}</small></div><span class="ds-grow"></span>${lifePill()}<button type="button" class="pill arc-theme" data-a="theme" aria-label="Đổi giao diện sáng/tối" title="Đổi giao diện sáng/tối">${getUi().theme === "light" ? "🌙" : "☀️"}</button><span class="pill">LVL ${charLevel()}</span><span class="pill">🏆 ${achPoints()} Points</span><span class="pill">🔥 ${streak()} ngày</span></div>` + safetyHtml() + rpgHero(n) +
    (n === "character" ? renderCharacter() : n === "achievement" ? renderAchievement() : n === "dashboard" ? renderHome() : n === "city" ? renderCity() : n === "finance" ? renderFinance() : n === "family" ? renderRelationships() : n === "experience" ? renderExperience() : n === "development" ? renderDev() : n === "settings" ? renderSettings() : n === "knowledge" ? renderKnowledge() : n === "career" ? renderCareer(renderModule(n, true)) : renderModule(n)) + (logOpen ? changelogHtml() : "") + lifeModal();
  applyScale();
  mountSky();
  mountCity();
  mountHero();
  cheer();
  uiAfterRender(n, n === "finance" ? state.finance.tab : "");
}

document.addEventListener("click", e => {
  const t = e.target.closest("[data-a]"); if (!t) return;
  const a = t.dataset.a, m = t.dataset.m, c = state.character, d = state.modules[m];
  const lc = lifeAction(a); if (lc) { if (lc === true) render(); return; }
  const dv = devAction(a, t); if (dv) { if (dv === true) commit(); return; }
  const rr = relAction(a, t); if (rr) { if (rr === true) commit(); return; }
  const fr = finAction(a, t); if (fr) { if (fr === true) commit(); return; }
  const gr = goalsAction(a, t); if (gr) { if (gr === true) commit(); return; }
  const cr = careerAction(a, t); if (cr) { if (cr === true) commit(); return; }
  const pr = planAction(a, t); if (pr) { if (pr === true) commit(); return; }
  const sr = settingsAction(a, t); if (sr) { if (sr === true) commit(); return; }
  const xr = expAction(a, t); if (xr) { if (xr === true) commit(); return; }
  const hr = healthAction(a, t); if (hr) { if (hr === true) commit(); return; }
  if (a === "openLog") logOpen = true;
  else if (a === "closeLog") logOpen = false;
  else if (a === "nav") { logOpen = false; devUi.modal = null; state.nav = t.dataset.n; state.tab = "Quests"; state.relationships.ui.modal = null; if (state.experience?.ui) { state.experience.ui.modal = null; state.experience.ui.light = null; } }
  else if (a === "finTab") { state.finance.tab = t.dataset.t; state.finance.ui.modal = null; state.finance.editId = null; try { location.hash = `finance/${t.dataset.t}`; } catch {} window.scrollTo(0, 0); }
  else if (a === "hubTx") { state.nav = "finance"; state.finance.tab = "present"; finAction("hvmOpen", { dataset: { k: "tx" } }); window.scrollTo(0, 0); }
  else if (a === "finTheme") setUi({ theme: getUi().theme === "light" ? "dark" : "light" });
  else if (a === "tab") state.tab = t.dataset.t;
  else if (a === "toggle") { const q = d.quests[+t.dataset.i]; q.done = !q.done; gain(m, q.done ? q.exp : -q.exp, "Hoàn thành: " + q.title); }
  else if (a === "heroWho") pickHero(t.dataset.who);
  else if (a === "seenLevel") setUi({ seenLevel: charLevel() });
  else if (a === "claimIdle") { if (!claimIdle()) return; }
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
  else if (a === "exportFull") { exportFull(); return; }
  else if (a === "sfRaw") return download("life-game-du-lieu-cu.json", health.raw);
  else if (a === "sfUnblock") { if (!confirm("Dữ liệu cũ trong trình duyệt sẽ bị ghi đè. Bạn đã tải file về chưa?")) return; health.blocked = false; }
  else if (a === "sfUpgrade") { if (!confirm("Bạn đã tải file dữ liệu về máy chưa?")) return; localStorage.setItem(PRE_KEY, ""); health.blocked = false; health.upgrade = false; }
  else if (a === "sfPre") return download(`life-game-truoc-${PRE_VERSION}.json`, localStorage.getItem(PRE_KEY) || "");
  else if (a === "sfCopy") return download("life-game-du-lieu-cu.json", localStorage.getItem(t.dataset.k) || "");
  else if (a === "sfHide") setUi({ hiddenCorrupt: [...(getUi().hiddenCorrupt || []), t.dataset.k] });
  else if (a === "theme") return riseTheme(() => { setUi({ theme: getUi().theme === "light" ? "dark" : "light" }); commit(); });
  else if (a === "import") return $("imp").click();
  else if (a === "reset") return resetAll();
  commit();
});
document.addEventListener("change", e => {
  const el = e.target;
  if (el.id === "imp") { importFile(el.files[0]); el.value = ""; }
  else if (el.id === "rp-img") readAvatar(el.files[0]);
  else if (el.id === "fin-imp") { importFinance(el.files[0]); el.value = ""; }
  else if (devChange(el) || settingsChange(el)) commit();
  else if (el.dataset.hf) { state.finance.filters[el.dataset.hf] = el.value; commit(); }
  else if (el.dataset.f) { state.finance.ui.filters[el.dataset.f] = el.value; commit(); }
});
document.addEventListener("fin-changed", () => commit());

document.addEventListener("keydown", e => { if (e.key !== "Escape") return; if (logOpen) { logOpen = false; render(); } else if (devUi.modal) { devUi.modal = null; render(); } });

// Mở link #finance/<tab> vào đúng tab; Finance luôn mở ở tháng hiện tại.
const openHash = () => { const m = location.hash.match(/^#finance\/(\w+)$/); if (!m) return false; state.nav = "finance"; state.finance.tab = m[1]; return true; };
openHash();
Object.assign(state.finance.filters, { month: currentMonth(), periodMode: "month", search: "" });
window.addEventListener("hashchange", () => { const was = state.nav + state.finance.tab; if (openHash() && was !== state.nav + state.finance.tab) commit(); });
initAmbient();
onChange(render);
initSync(); initGold(); initLife(); initMedia(); initCloud();
initBackup();
render();
initSettings();

if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => { /* không cài được thì app vẫn chạy như web thường */ });
