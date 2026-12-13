// js/views/home.js
import { state } from "../store.js";
import { getDashboardData } from "../utils/dashboard.js";

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function moduleName(modules, id) {
  return modules.find((module) => module.id === id)?.name || id;
}

function renderModuleCard(module) {
  return `
    <button class="overview-module-card" type="button"
      data-action="select-module" data-id="${escapeHTML(module.id)}" data-tab="Overview"
      style="--module-color:${escapeHTML(module.color || "#60a5fa")}">
      <span class="overview-module-icon">${escapeHTML(module.icon || "◆")}</span>
      <span class="overview-module-copy">
        <strong>${escapeHTML(module.name)}</strong>
        <small>${escapeHTML(module.desc || "Mở lĩnh vực")}</small>
      </span>
      <span class="overview-arrow">↗</span>
    </button>
  `;
}

function renderEmpty(message) {
  return `<div class="overview-empty">${escapeHTML(message)}</div>`;
}

export function renderHome() {
  const data = getDashboardData(state);
  const c = data.character;
  const expMax = Math.max(1, Number(c.expMax) || 100);
  const exp = Math.max(0, Number(c.exp) || 0);
  const expPct = Math.min(100, Math.round((exp / expMax) * 100));
  const donePct = data.quests.length
    ? Math.round((data.completedQuests.length / data.quests.length) * 100)
    : 0;

  const topQuests = [...data.pendingQuests, ...data.completedQuests].slice(0, 8);
  const topProjects = data.activeProjects.slice(0, 4);
  const today = new Date().toLocaleDateString("vi-VN", {
    weekday: "long", day: "2-digit", month: "long", year: "numeric"
  });

  return `
    <div class="overview-page">
      <section class="overview-hero">
        <div class="overview-hero-main">
          <div class="overview-eyebrow">PERSONAL LIFE OPERATING SYSTEM</div>
          <h1>Chào ${escapeHTML(c.name || "Player")} 👋</h1>
          <p>${escapeHTML(today)} · ${escapeHTML(c.chapter || "Your current chapter")}</p>
          <div class="overview-level-row">
            <span class="overview-level">LEVEL ${escapeHTML(c.level ?? 1)}</span>
            <span class="overview-class">${escapeHTML(c.className || "Adventurer")}</span>
          </div>
          <div class="overview-exp-label"><span>EXPERIENCE</span><b>${exp} / ${expMax} EXP</b></div>
          <div class="overview-progress"><span style="width:${expPct}%"></span></div>
        </div>
        <div class="overview-hero-mark" aria-hidden="true">✦</div>
      </section>

      <section class="overview-section">
        <div class="overview-section-heading">
          <div><span class="overview-kicker">YOUR LIFE</span><h2>Tổng quan cuộc sống</h2></div>
          <span class="overview-muted">${data.stats.length} Stats · ${data.lifeModules.length} Modules</span>
        </div>
        <div class="overview-metrics">
          <article class="overview-metric">
            <span class="overview-metric-icon">◈</span>
            <div><small>Lĩnh vực đang quản lý</small><strong>${data.lifeModules.length}</strong></div>
          </article>
          <article class="overview-metric">
            <span class="overview-metric-icon">✓</span>
            <div><small>Quest hoàn thành</small><strong>${data.completedQuests.length}<small> / ${data.quests.length}</small></strong></div>
          </article>
          <article class="overview-metric">
            <span class="overview-metric-icon">⌁</span>
            <div><small>Dự án đang chạy</small><strong>${data.activeProjects.length}</strong></div>
          </article>
          <article class="overview-metric">
            <span class="overview-metric-icon">☆</span>
            <div><small>Tiến độ Quest</small><strong>${donePct}%</strong></div>
          </article>
        </div>
      </section>

      <section class="overview-section">
        <div class="overview-section-heading">
          <div><span class="overview-kicker">CHARACTER</span><h2>Stats & Life Modules</h2></div>
          <span class="overview-muted">Dữ liệu lấy trực tiếp từ Library</span>
        </div>
        ${data.stats.length ? `
          <div class="overview-stat-grid">
            ${data.stats.map((module) => `
              <button class="overview-stat-card" type="button" data-action="select-module"
                data-id="${escapeHTML(module.id)}" data-tab="Overview">
                <span>${escapeHTML(module.icon || "◆")} ${escapeHTML(module.name)}</span>
                <small>Mở để cập nhật chỉ số</small>
              </button>
            `).join("")}
          </div>` : renderEmpty("Chưa có Stats. Hãy thêm chỉ số trong Library.")}
        <div class="overview-module-grid">
          ${data.favorites.length
            ? data.favorites.map(renderModuleCard).join("")
            : renderEmpty("Chưa ghim lĩnh vực yêu thích.")}
        </div>
      </section>

      <div class="overview-two-columns">
        <section class="overview-section overview-panel">
          <div class="overview-section-heading">
            <div><span class="overview-kicker">QUEST LOG</span><h2>Nhiệm vụ</h2></div>
            <span class="overview-muted">${data.pendingQuests.length} đang chờ</span>
          </div>
          ${topQuests.length ? topQuests.map((quest) => `
            <label class="overview-quest-row ${quest.done ? "is-done" : ""}">
              <input type="checkbox" ${quest.done ? "checked" : ""}
                data-action="toggle-quest" data-mod="${escapeHTML(quest.moduleId)}"
                data-quest="${escapeHTML(quest.id)}">
              <span class="overview-quest-copy">
                <strong>${escapeHTML(quest.title || "Quest chưa đặt tên")}</strong>
                <small>${escapeHTML(moduleName(state.modules, quest.moduleId))}</small>
              </span>
              <span class="overview-exp-tag">+${Number(quest.exp) || 0} EXP</span>
            </label>
          `).join("") : renderEmpty("Chưa có nhiệm vụ. Hãy tạo Quest trong Library.")}
          <div class="overview-footnote">Đánh dấu hoàn thành sẽ sử dụng cơ chế EXP hiện tại của app.</div>
        </section>

        <section class="overview-section overview-panel">
          <div class="overview-section-heading">
            <div><span class="overview-kicker">PROJECT TRACKER</span><h2>Dự án đang chạy</h2></div>
            <span class="overview-muted">${data.activeProjects.length} active</span>
          </div>
          ${topProjects.length ? topProjects.map((project) => `
            <button class="overview-project-row" type="button" data-action="select-module"
              data-id="${escapeHTML(project.moduleId)}" data-tab="Projects">
              <span class="overview-project-dot"></span>
              <span><strong>${escapeHTML(project.name || "Dự án")}</strong>
                <small>${escapeHTML(moduleName(state.modules, project.moduleId))} · ${escapeHTML(project.year || "Chưa rõ năm")}</small>
              </span>
              <span class="overview-arrow">↗</span>
            </button>
          `).join("") : renderEmpty("Chưa có dự án đang chạy.")}
        </section>
      </div>

      <section class="overview-section overview-panel">
        <div class="overview-section-heading">
          <div><span class="overview-kicker">RECENT NOTES</span><h2>Ghi chép gần đây</h2></div>
        </div>
        ${data.recentJournal.length ? data.recentJournal.slice(0, 3).map((entry) => `
          <div class="overview-journal-row">
            <time>${escapeHTML(entry.date || "")}</time>
            <span><strong>${escapeHTML(moduleName(state.modules, entry.moduleId))}</strong>
              <small>${escapeHTML(entry.note || "")}</small>
            </span>
          </div>
        `).join("") : renderEmpty("Chưa có ghi chép. Nhật ký mới sẽ xuất hiện tại đây.")}
      </section>
    </div>
  `;
}
