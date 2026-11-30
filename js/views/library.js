import { TABS } from "../data.js";
import { state } from "../store.js";

function renderTabBody(mod, data) {
  const t = state.selectedTab;
  if (t === "Overview") {
    return `
      <div class="panel">
        <h3>Overview — Tổng quan lĩnh vực</h3>
        <p class="muted" style="margin-top:8px; line-height:1.5;">${mod.desc}</p>
        <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:14px;">
          <span class="badge">Quests: ${(data.quests || []).length}</span>
          <span class="badge badge-gold">Projects: ${(data.projects || []).length}</span>
          <span class="badge badge-green">Skills: ${(data.skills || []).length}</span>
          <span class="badge">Journal: ${(data.journal || []).length}</span>
        </div>
      </div>
    `;
  }

  if (t === "Quests") {
    return `
      <div class="panel">
        <h3>Quests — Nhiệm vụ cần thực hiện</h3>
        ${(data.quests || []).map(q => `
          <div class="list-row">
            <label style="display:flex; align-items:center; gap:8px; cursor:pointer;">
              <input type="checkbox" ${q.done ? "checked" : ""} data-action="toggle-quest" data-mod="${mod.id}" data-quest="${q.id}" />
              <span style="${q.done ? "text-decoration:line-through; color:var(--text-muted);" : ""}">${q.title}</span>
            </label>
            <span class="badge badge-gold">+${q.exp} EXP</span>
          </div>
        `).join("") || `<p class="muted" style="margin-top:8px;">Chưa có nhiệm vụ nào.</p>`}
        <div class="row-form">
          <input id="new-quest-title" class="input" placeholder="Thêm nhiệm vụ mới..." />
          <input id="new-quest-exp" class="input" type="number" value="10" min="1" max="200" />
          <button class="btn btn-primary" data-action="add-quest" data-mod="${mod.id}">Thêm Quest</button>
        </div>
      </div>
    `;
  }

  if (t === "Projects") {
    return `
      <div class="panel">
        <h3>Projects — Dự án đang triển khai</h3>
        <table style="margin-top:10px;">
          <thead><tr><th>Tên dự án</th><th>Năm</th><th>Ngân sách / Chi phí</th><th>Trạng thái</th></tr></thead>
          <tbody>
            ${(data.projects || []).map(p => `
              <tr><td><b>${p.name}</b></td><td>${p.year}</td><td>${p.budget}</td><td><span class="badge">${p.status}</span></td></tr>
            `).join("")}
          </tbody>
        </table>
        <div class="row-form">
          <input id="new-proj-name" class="input" placeholder="Tên dự án mới..." />
          <input id="new-proj-year" class="input" placeholder="Năm (vd: 2027)" />
          <input id="new-proj-budget" class="input" placeholder="Ngân sách / Ghi chú chi phí" />
          <button class="btn btn-primary" data-action="add-project" data-mod="${mod.id}">Thêm Project</button>
        </div>
      </div>
    `;
  }

  if (t === "Journal") {
    return `
      <div class="panel">
        <h3>Journal — Nhật ký trải nghiệm</h3>
        ${(data.journal || []).map(j => `
          <div class="list-row"><span>${j.note}</span><span class="muted">${j.date}</span></div>
        `).join("")}
        <div class="row-form">
          <input id="new-journal-note" class="input" style="grid-column: span 2;" placeholder="Ghi nhanh trải nghiệm, bài học hoặc kết quả hôm nay..." />
          <button class="btn btn-primary" data-action="add-journal" data-mod="${mod.id}">Lưu nhật ký</button>
        </div>
      </div>
    `;
  }

  if (t === "Skills") {
    return `<div class="panel"><h3>Skills — Cây kỹ năng</h3>${(data.skills || []).map(s => `<div class="list-row"><span><b>${s.name}</b> — ${s.note}</span><span class="badge">${s.level}</span></div>`).join("") || `<p class="muted" style="margin-top:8px;">Chưa có kỹ năng nào.</p>`}</div>`;
  }
  if (t === "Achievements") {
    return `<div class="panel"><h3>Achievements — Thành tựu</h3>${(data.achievements || []).map(a => `<div class="list-row"><span>${a.unlocked ? "✅" : "🔒"} <b>${a.title}</b></span><span class="badge badge-gold">${a.rarity}</span></div>`).join("") || `<p class="muted" style="margin-top:8px;">Chưa có thành tựu nào.</p>`}</div>`;
  }
  if (t === "Statistics") {
    return `<div class="panel"><h3>Statistics — Thống kê quá trình phát triển</h3><p class="muted" style="margin-top:8px;">Số Quest: ${(data.quests||[]).length} · Số Project: ${(data.projects||[]).length} · Số bài Journal: ${(data.journal||[]).length} · Level hiện tại: ${state.character.level} (${state.character.exp}/${state.character.expMax} EXP).</p></div>`;
  }
  if (t === "Activity") {
    return `<div class="panel"><h3>Activity — Lịch sử hoạt động</h3>${(data.journal || []).map(j => `<div class="list-row"><span>Cập nhật nhật ký: ${j.note}</span><span class="muted">${j.date}</span></div>`).join("") || `<p class="muted" style="margin-top:8px;">Chưa có hoạt động.</p>`}</div>`;
  }
  if (t === "Guides") {
    return `<div class="panel"><h3>Guides — Kiến thức và bài học</h3>${(data.guides || []).map(g => `<div class="list-row"><span>${g}</span></div>`).join("") || `<p class="muted" style="margin-top:8px;">Chưa có hướng dẫn nào.</p>`}</div>`;
  }
  if (t === "Gallery") {
    return `<div class="panel"><h3>Gallery — Hình ảnh, video</h3>${(data.gallery || []).map(g => `<div class="list-row"><span>${g}</span></div>`).join("") || `<p class="muted" style="margin-top:8px;">Chưa có hình ảnh/video.</p>`}</div>`;
  }
  if (t === "Resources") {
    const linkedDocs = (state.documents || []).filter(d => d.category === mod.id);
    return `
      <div class="panel">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <h3>Resources — Tài liệu, công cụ</h3>
          <button class="btn btn-sm" data-action="nav" data-nav="documents">+ Quản lý tại Kho Tài Liệu</button>
        </div>
        ${linkedDocs.map(d => `
          <div class="list-row">
            <div><b>${d.title}</b> <span class="muted">— ${d.note}</span></div>
            <a class="btn btn-primary btn-sm" href="${d.url}" target="_blank" rel="noopener noreferrer">Mở link ↗</a>
          </div>
        `).join("")}
        ${(data.resources || []).map(r => `<div class="list-row"><span>${r}</span></div>`).join("")}
      </div>
    `;
  }
  return "";
}

export function renderLibrary() {
  const mod = state.modules.find(m => m.id === state.selectedModuleId) || state.modules[0];
  if (!mod) return `<div class="muted">Chưa có module nào.</div>`;
  if (!state.itemsData[mod.id]) {
    state.itemsData[mod.id] = { quests: [], projects: [], skills: [], achievements: [], journal: [], guides: [], gallery: [], resources: [] };
  }
  const data = state.itemsData[mod.id];

  return `
    <div class="detail-banner" style="border-left: 5px solid ${mod.color};">
      <div>
        <span class="badge">${mod.group === "stat" ? "STATS" : "LIFE MODULE"}</span>
        <h1 class="page-title" style="margin-top:6px;">${mod.icon} ${mod.name}</h1>
        <p class="muted" style="margin-top:4px;">${mod.desc}</p>
      </div>
      <button class="btn" data-action="open-modal">+ Thêm lĩnh vực</button>
    </div>

    <div class="subtabs">
      ${TABS.map(tab => `
        <button class="subtab-btn ${state.selectedTab === tab.id ? "active" : ""}" data-action="set-tab" data-tab="${tab.id}" title="${tab.desc}">
          ${tab.label}
        </button>
      `).join("")}
    </div>

    ${renderTabBody(mod, data)}
  `;
}
