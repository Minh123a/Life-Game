import { state } from "../store.js";
import { DEFAULT_EXPENSE_SHEET_URL } from "../data.js";

const SUBTABS = [
  "Overview",
  "Quests",
  "Projects",
  "Skills",
  "Achievements",
  "Journal",
  "Guides",
  "Gallery",
  "Resources"
];

function renderWealthOverview(mod, data) {
  const sheet = (data && data.monthlySheet) || {
    label: "Bảng chi tiêu tháng 11",
    url: DEFAULT_EXPENSE_SHEET_URL,
    monthTitle: "Tháng 11",
    totalSpent: "5.204.000 đ",
    sharedFund: "5.996.000 đ",
    plannedPct: "54%",
    incomePct: "18%"
  };

  return `
    <div class="panel" style="margin-bottom:14px;">
      <div class="group-title"><span>TỔNG QUAN WEALTH / TÀI CHÍNH (${sheet.monthTitle || "Tháng 11"})</span></div>
      <p class="muted" style="margin-bottom:12px;">${mod.desc || ""}</p>
      <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; padding:12px 14px; border-radius:8px; border:1px solid rgba(245,158,11,0.35); background:rgba(245,158,11,0.08);">
        <div>
          <div class="muted" style="font-size:12px;">Bảng theo dõi chi tiêu hiện hành</div>
          <a href="${sheet.url || DEFAULT_EXPENSE_SHEET_URL}" target="_blank" rel="noopener noreferrer" style="font-weight:700; font-size:15px; color:#fbbf24; text-decoration:underline;">
            ${sheet.label || "Bảng chi tiêu tháng 11"} ↗
          </a>
        </div>
        <a class="btn btn-primary btn-sm" href="${sheet.url || DEFAULT_EXPENSE_SHEET_URL}" target="_blank" rel="noopener noreferrer">Mở bảng chi tiêu</a>
      </div>
      <div class="grid-4" style="margin-top:12px;">
        <div class="kpi-card">
          <div class="kpi-label">Tổng đã chi</div>
          <div class="kpi-value">${sheet.totalSpent || "5.204.000 đ"}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Quỹ chung</div>
          <div class="kpi-value">${sheet.sharedFund || "5.996.000 đ"}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">% dự kiến tiêu</div>
          <div class="kpi-value">${sheet.plannedPct || "54%"}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">% tổng thu nhập</div>
          <div class="kpi-value">${sheet.incomePct || "18%"}</div>
        </div>
      </div>
    </div>

    <div class="grid-2">
      <div class="panel">
        <div class="group-title"><span>QUESTS ĐANG MỞ</span></div>
        ${(data.quests || []).map(q => `
          <div class="quest-item">
            <label style="display:flex; align-items:center; gap:8px; cursor:pointer;">
              <input type="checkbox" data-action="toggle-quest" data-mod="${mod.id}" data-quest="${q.id}" ${q.done ? "checked" : ""} />
              <span class="${q.done ? "quest-done" : ""}">${q.title}</span>
            </label>
            <span class="badge badge-gold">+${q.exp || 10} EXP</span>
          </div>
        `).join("") || `<div class="muted">Chưa có quest nào.</div>`}
      </div>
      <div class="panel">
        <div class="group-title"><span>GHI CHÚ NHANH</span></div>
        ${(data.journal || []).slice(0, 3).map(j => `
          <div style="padding:8px 0; border-bottom:1px solid var(--border);">
            <div class="muted" style="font-size:12px;">${j.date || ""}</div>
            <div>${j.note || ""}</div>
          </div>
        `).join("") || `<div class="muted">Chưa có ghi chú.</div>`}
      </div>
    </div>
  `;
}

export function renderLibrary() {
  const modules = Array.isArray(state.modules) && state.modules.length ? state.modules : [];
  const mod = modules.find(m => m.id === state.selectedModuleId) || modules[0];
  if (!mod) {
    return `<div class="panel"><div class="muted">Chưa có dữ liệu lĩnh vực.</div></div>`;
  }

  const tab = SUBTABS.includes(state.selectedTab) ? state.selectedTab : "Overview";
  const data = (state.itemsData && state.itemsData[mod.id]) || {
    quests: [], projects: [], skills: [], achievements: [],
    journal: [], guides: [], gallery: [], resources: []
  };

  let bodyHtml = "";
  if (tab === "Overview") {
    if (mod.id === "wealth") {
      bodyHtml = renderWealthOverview(mod, data);
    } else {
      bodyHtml = `
        <div class="panel" style="margin-bottom:14px;">
          <div class="group-title"><span>OVERVIEW — ${(mod.name || "").toUpperCase()}</span></div>
          <p class="muted" style="margin-bottom:10px;">${mod.desc || ""}</p>
          <div class="grid-3">
            <div class="kpi-card"><div class="kpi-label">Quests</div><div class="kpi-value">${(data.quests || []).length}</div></div>
            <div class="kpi-card"><div class="kpi-label">Projects</div><div class="kpi-value">${(data.projects || []).length}</div></div>
            <div class="kpi-card"><div class="kpi-label">Journal</div><div class="kpi-value">${(data.journal || []).length}</div></div>
          </div>
        </div>
        <div class="panel">
          <div class="group-title"><span>QUESTS NHANH</span></div>
          ${(data.quests || []).map(q => `
            <div class="quest-item">
              <label style="display:flex; align-items:center; gap:8px; cursor:pointer;">
                <input type="checkbox" data-action="toggle-quest" data-mod="${mod.id}" data-quest="${q.id}" ${q.done ? "checked" : ""} />
                <span class="${q.done ? "quest-done" : ""}">${q.title}</span>
              </label>
              <span class="badge badge-gold">+${q.exp || 10} EXP</span>
            </div>
          `).join("") || `<div class="muted">Chưa có quest trong mục này.</div>`}
        </div>
      `;
    }
  } else if (tab === "Quests") {
    bodyHtml = `
      <div class="panel">
        <div class="group-title"><span>DANH SÁCH QUESTS</span></div>
        <div class="row-form" style="margin-bottom:12px;">
          <input id="new-quest-title" class="input" style="grid-column: span 2;" placeholder="Tên quest mới..." />
          <input id="new-quest-exp" class="input" type="number" min="1" value="15" placeholder="EXP" />
          <button class="btn btn-primary" data-action="add-quest" data-mod="${mod.id}">+ Thêm Quest</button>
        </div>
        ${(data.quests || []).map(q => `
          <div class="quest-item">
            <label style="display:flex; align-items:center; gap:8px; cursor:pointer;">
              <input type="checkbox" data-action="toggle-quest" data-mod="${mod.id}" data-quest="${q.id}" ${q.done ? "checked" : ""} />
              <span class="${q.done ? "quest-done" : ""}">${q.title}</span>
            </label>
            <span class="badge badge-gold">+${q.exp || 10} EXP</span>
          </div>
        `).join("") || `<div class="muted">Chưa có quest nào.</div>`}
      </div>
    `;
  } else if (tab === "Projects") {
    bodyHtml = `
      <div class="panel">
        <div class="group-title"><span>DỰ ÁN / HẠNG MỤC</span></div>
        <div class="row-form" style="margin-bottom:12px;">
          <input id="new-proj-name" class="input" placeholder="Tên dự án..." />
          <input id="new-proj-year" class="input" placeholder="Năm (vd: 2026)" />
          <input id="new-proj-budget" class="input" placeholder="Ngân sách / Ghi chú" />
          <button class="btn btn-primary" data-action="add-project" data-mod="${mod.id}">+ Thêm Dự án</button>
        </div>
        <table>
          <thead><tr><th>Tên dự án</th><th>Năm</th><th>Ngân sách</th><th>Trạng thái</th></tr></thead>
          <tbody>
            ${(data.projects || []).map(p => `
              <tr>
                <td style="font-weight:700; color:#fff;">${p.name}</td>
                <td>${p.year || ""}</td>
                <td>${p.budget || ""}</td>
                <td><span class="badge badge-green">${p.status || "Đang chạy"}</span></td>
              </tr>
            `).join("") || `<tr><td colspan="4" class="muted">Chưa có dự án nào.</td></tr>`}
          </tbody>
        </table>
      </div>
    `;
  } else if (tab === "Journal") {
    bodyHtml = `
      <div class="panel">
        <div class="group-title"><span>NHẬT KÝ LĨNH VỰC</span></div>
        <div class="row-form" style="margin-bottom:12px; grid-template-columns: 1fr auto;">
          <input id="new-journal-note" class="input" placeholder="Ghi lại cập nhật hoặc nhận định mới..." />
          <button class="btn btn-primary" data-action="add-journal" data-mod="${mod.id}">+ Lưu nhật ký</button>
        </div>
        ${(data.journal || []).map(j => `
          <div style="padding:10px 0; border-bottom:1px solid var(--border);">
            <div class="muted" style="font-size:12px;">${j.date || ""}</div>
            <div>${j.note || ""}</div>
          </div>
        `).join("") || `<div class="muted">Chưa có ghi chép nhật ký.</div>`}
      </div>
    `;
  } else {
    const listMap = {
      Skills: data.skills || [],
      Achievements: data.achievements || [],
      Guides: data.guides || [],
      Gallery: data.gallery || [],
      Resources: data.resources || []
    };
    const arr = listMap[tab] || [];
    bodyHtml = `
      <div class="panel">
        <div class="group-title"><span>${tab.toUpperCase()}</span></div>
        ${arr.length
          ? arr.map(item => `<div style="padding:8px 0; border-bottom:1px solid var(--border);">• ${typeof item === "string" ? item : (item && (item.title || item.name)) || JSON.stringify(item)}</div>`).join("")
          : `<div class="muted">Chưa có mục nào trong ${tab}.</div>`}
      </div>
    `;
  }

  return `
    <div class="section-header">
      <div>
        <div class="page-title">${mod.icon || "📦"} ${mod.name || ""}</div>
        <div class="muted">${mod.desc || ""}</div>
      </div>
      <button class="btn btn-sm" data-action="toggle-fav" data-id="${mod.id}">${mod.fav ? "★ Đã ghim" : "☆ Ghim yêu thích"}</button>
    </div>

    <div class="subtabs" style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:14px;">
      ${SUBTABS.map(t => `
        <button class="subtab-btn ${tab === t ? "active" : ""}" data-action="set-tab" data-tab="${t}">${t}</button>
      `).join("")}
    </div>

    ${bodyHtml}
  `;
}
