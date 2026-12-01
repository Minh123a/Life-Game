import {
  state,
  onStateChange,
  saveAndRender,
  setMainNav,
  selectModule,
  setSubTab,
  toggleFav,
  addExp,
  toggleQuest,
  addQuest,
  addProject,
  addJournal,
  addYearbookEntry,
  addDocument,
  startEditDocument,
  cancelEditDocument,
  updateDocument,
  deleteDocument,
  setDocFilter,
  setDocSearch,
  addChangelog,
  deleteChangelog,
  createModule,
  exportData,
  importData,
  resetDemoData
} from "./store.js";
import { renderHome } from "./views/home.js";
import { renderLibrary } from "./views/library.js";
import { renderDocuments } from "./views/docs.js";
import { renderYearbook, renderChangelog, renderRoadmap } from "./views/logs.js";

function renderTopbar() {
  const topbar = document.getElementById("topbar");
  if (!topbar) return;
  const c = state.character || {
    name: "Minh",
    level: 14,
    className: "Architect & Builder",
    chapter: "Chapter 2026",
    exp: 0,
    expMax: 100
  };
  const expMax = Math.max(1, Number(c.expMax) || 100);
  const exp = Math.max(0, Number(c.exp) || 0);
  const pct = Math.min(100, Math.round((exp / expMax) * 100));

  const navItems = [
    { id: "home", label: "Home" },
    { id: "library", label: "Library" },
    { id: "documents", label: "Tài liệu" },
    { id: "yearbook", label: "Yearbook" },
    { id: "changelog", label: "Lịch sử Update" },
    { id: "roadmap", label: "Roadmap" }
  ];

  topbar.innerHTML = `
    <div class="brand-group">
      <div class="brand">🎮 LIFE GAME <span class="badge">OS v1.5</span></div>
      <nav class="nav-tabs">
        ${navItems.map(n => `
          <button class="nav-btn ${state.nav === n.id ? "active" : ""}" data-action="nav" data-nav="${n.id}">${n.label}</button>
        `).join("")}
      </nav>
    </div>
    <div class="hero-mini">
      <div>
        <div class="hero-name">${c.name} · Level ${c.level} (${c.className || ""})</div>
        <div class="hero-sub">Chapter: ${c.chapter || ""}</div>
      </div>
      <div class="exp-box">
        <div class="exp-label"><span>EXP</span><span>${exp}/${expMax} (${pct}%)</span></div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
      </div>
    </div>
  `;
}

function renderSidebar() {
  const sidebar = document.getElementById("sidebar");
  if (!sidebar) return;
  const q = (state.search || "").trim().toLowerCase();
  const modules = Array.isArray(state.modules) ? state.modules : [];
  const filtered = modules.filter(m =>
    (m.name || "").toLowerCase().includes(q) || (m.desc || "").toLowerCase().includes(q)
  );

  const renderList = (arr) => arr.map(m => `
    <div class="side-item ${state.nav === "library" && state.selectedModuleId === m.id ? "active" : ""}" data-action="select-module" data-id="${m.id}">
      <span class="side-left"><span>${m.icon || "📦"}</span><span>${m.name || ""}</span></span>
      <span class="star" data-action="toggle-fav" data-id="${m.id}">${m.fav ? "★" : "☆"}</span>
    </div>
  `).join("") || `<div class="muted">Không có mục phù hợp.</div>`;

  sidebar.innerHTML = `
    <input id="search-box" class="search-input" placeholder="Tìm lĩnh vực, quest, dự án..." value="${(state.search || "").replace(/"/g, "&quot;")}" />
    <div>
      <div class="group-title"><span>STATS (Chỉ số)</span></div>
      <div>${renderList(filtered.filter(m => m.group === "stat"))}</div>
    </div>
    <div>
      <div class="group-title">
        <span>LIFE MODULES</span>
        <button class="btn btn-sm" data-action="open-modal">+ Thêm</button>
      </div>
      <div>${renderList(filtered.filter(m => m.group === "module"))}</div>
    </div>
    <div style="margin-top:auto; display:flex; gap:6px; flex-wrap:wrap;">
      <button class="btn btn-sm" data-action="export-json">Xuất JSON</button>
      <button class="btn btn-sm" data-action="trigger-import">Nhập JSON</button>
      <button class="btn btn-sm" data-action="reset-demo">Reset mẫu</button>
      <input type="file" id="import-file" accept=".json" style="display:none" />
    </div>
  `;
}

function safeRender(fn, fallbackTitle) {
  try {
    return fn();
  } catch (err) {
    console.error(`[LIFE GAME] Render error in ${fallbackTitle}:`, err);
    return `
      <div class="panel">
        <div class="group-title"><span>CẢNH BÁO HIỂN THỊ (${fallbackTitle})</span></div>
        <p class="muted">Có dữ liệu cũ chưa khớp cấu trúc mới (${err.message || err}). Bạn có thể bấm <b>Reset mẫu</b> ở góc trái dưới hoặc mở Console (F12) để xem chi tiết.</p>
      </div>
    `;
  }
}

export function renderAll() {
  renderTopbar();
  renderSidebar();
  const main = document.getElementById("main-content");
  if (!main) return;

  if (state.nav === "home") main.innerHTML = safeRender(renderHome, "Home");
  else if (state.nav === "library") main.innerHTML = safeRender(renderLibrary, "Library");
  else if (state.nav === "documents") main.innerHTML = safeRender(renderDocuments, "Documents");
  else if (state.nav === "yearbook") main.innerHTML = safeRender(renderYearbook, "Yearbook");
  else if (state.nav === "changelog") main.innerHTML = safeRender(renderChangelog, "Changelog");
  else if (state.nav === "roadmap") main.innerHTML = safeRender(renderRoadmap, "Roadmap");
  else main.innerHTML = safeRender(renderHome, "Home");
}

function openAddModal() {
  document.getElementById("add-modal")?.classList.add("open");
}
function closeAddModal() {
  document.getElementById("add-modal")?.classList.remove("open");
}

document.addEventListener("click", (e) => {
  const target = e.target.closest("[data-action]");
  if (!target) return;
  const action = target.dataset.action;

  if (action === "toggle-fav") {
    e.stopPropagation();
    toggleFav(target.dataset.id);
    return;
  }
  if (action === "nav") setMainNav(target.dataset.nav);
  else if (action === "select-module") selectModule(target.dataset.id, target.dataset.tab || null);
  else if (action === "set-tab") setSubTab(target.dataset.tab);
  else if (action === "add-exp") addExp(parseInt(target.dataset.amount, 10) || 5);
  else if (action === "open-modal") openAddModal();
  else if (action === "export-json") exportData();
  else if (action === "trigger-import") document.getElementById("import-file")?.click();
  else if (action === "reset-demo") resetDemoData();
  else if (action === "add-quest") {
    const titleEl = document.getElementById("new-quest-title");
    const expEl = document.getElementById("new-quest-exp");
    if (titleEl && expEl) addQuest(target.dataset.mod, titleEl.value, expEl.value);
  } else if (action === "add-project") {
    addProject(
      target.dataset.mod,
      document.getElementById("new-proj-name")?.value || "",
      document.getElementById("new-proj-year")?.value || "",
      document.getElementById("new-proj-budget")?.value || ""
    );
  } else if (action === "add-journal") {
    addJournal(target.dataset.mod, document.getElementById("new-journal-note")?.value || "");
  } else if (action === "add-yearbook") {
    addYearbookEntry(
      document.getElementById("yb-year")?.value || "",
      document.getElementById("yb-level")?.value || "",
      document.getElementById("yb-chapter")?.value || "",
      document.getElementById("yb-highlights")?.value || "",
      document.getElementById("yb-cost")?.value || ""
    );
  } else if (action === "add-doc") {
    addDocument(
      document.getElementById("doc-title")?.value || "",
      document.getElementById("doc-url")?.value || "",
      document.getElementById("doc-cat")?.value || "wealth",
      document.getElementById("doc-type")?.value || "",
      document.getElementById("doc-note")?.value || ""
    );
  } else if (action === "edit-doc") {
    startEditDocument(target.dataset.id);
  } else if (action === "cancel-edit-doc") {
    cancelEditDocument();
  } else if (action === "save-edit-doc") {
    const id = target.dataset.id;
    updateDocument(
      id,
      document.getElementById("edit-doc-title-" + id)?.value || "",
      document.getElementById("edit-doc-url-" + id)?.value || "",
      document.getElementById("edit-doc-cat-" + id)?.value || "wealth",
      document.getElementById("edit-doc-type-" + id)?.value || "",
      document.getElementById("edit-doc-note-" + id)?.value || ""
    );
  } else if (action === "del-doc") {
    if (confirm("Xóa link tài liệu này?")) deleteDocument(target.dataset.id);
  } else if (action === "filter-doc") {
    setDocFilter(target.dataset.cat);
  } else if (action === "add-changelog") {
    addChangelog(
      document.getElementById("log-ver")?.value || "",
      document.getElementById("log-title")?.value || "",
      document.getElementById("log-details")?.value || ""
    );
  } else if (action === "del-changelog") {
    if (confirm("Xóa mục lịch sử cập nhật này?")) deleteChangelog(target.dataset.id);
  }
});

document.addEventListener("change", (e) => {
  const target = e.target;
  if (target.dataset?.action === "toggle-quest") {
    toggleQuest(target.dataset.mod, target.dataset.quest);
  } else if (target.id === "import-file" && target.files?.[0]) {
    importData(target.files[0]);
  }
});

document.addEventListener("input", (e) => {
  if (e.target.id === "search-box") {
    const val = e.target.value;
    state.search = val;
    renderSidebar();
    const box = document.getElementById("search-box");
    if (box) {
      box.focus();
      box.setSelectionRange(val.length, val.length);
    }
  } else if (e.target.id === "doc-search-input") {
    const val = e.target.value;
    setDocSearch(val);
    const inp = document.getElementById("doc-search-input");
    if (inp) {
      inp.focus();
      inp.setSelectionRange(val.length, val.length);
    }
  }
});

document.getElementById("btn-close-modal")?.addEventListener("click", closeAddModal);
document.getElementById("btn-create-modal")?.addEventListener("click", () => {
  const nameEl = document.getElementById("new-mod-name");
  const groupEl = document.getElementById("new-mod-group");
  const descEl = document.getElementById("new-mod-desc");
  const colorEl = document.getElementById("new-mod-color");
  if (!nameEl || !groupEl || !descEl || !colorEl) return;
  const created = createModule(nameEl.value, groupEl.value, descEl.value, colorEl.value);
  if (created) {
    nameEl.value = "";
    descEl.value = "";
    closeAddModal();
  }
});

onStateChange(renderAll);
renderAll();
