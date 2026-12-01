import { state } from "../store.js";
import { ROADMAP } from "../data.js";

export function renderYearbook() {
  const entries = Array.isArray(state.yearbook) ? state.yearbook : [];
  return `
    <div class="section-header">
      <div>
        <div class="page-title">📖 Yearbook</div>
        <div class="muted">Tổng kết cột mốc theo từng năm và chặng hành trình.</div>
      </div>
    </div>

    <div class="panel" style="margin-bottom:14px;">
      <div class="group-title"><span>THÊM CỘT MỐC YEARBOOK</span></div>
      <div class="row-form">
        <input id="yb-year" class="input" placeholder="Năm (vd: 2026)" />
        <input id="yb-level" class="input" placeholder="Level (vd: Level 14)" />
        <input id="yb-chapter" class="input" placeholder="Tên Chapter" />
        <input id="yb-cost" class="input" placeholder="Chi phí / Ngân sách" />
        <input id="yb-highlights" class="input" style="grid-column: span 2;" placeholder="Điểm nổi bật trong năm..." />
        <button class="btn btn-primary" data-action="add-yearbook">+ Lưu cột mốc</button>
      </div>
    </div>

    <div class="panel">
      <div class="group-title"><span>DANH SÁCH CỘT MỐC</span></div>
      <table>
        <thead>
          <tr>
            <th>Năm</th>
            <th>Level</th>
            <th>Chapter</th>
            <th>Điểm nổi bật</th>
            <th>Chi phí</th>
          </tr>
        </thead>
        <tbody>
          ${entries.map(item => `
            <tr>
              <td style="font-weight:700; color:#fff;">${item.year || ""}</td>
              <td><span class="badge badge-gold">${item.level || ""}</span></td>
              <td>${item.chapter || ""}</td>
              <td>${item.highlights || ""}</td>
              <td>${item.cost || ""}</td>
            </tr>
          `).join("") || `<tr><td colspan="5" class="muted">Chưa có cột mốc Yearbook nào.</td></tr>`}
        </tbody>
      </table>
    </div>
  `;
}

export function renderChangelog() {
  const logs = Array.isArray(state.changelog) ? state.changelog : [];
  return `
    <div class="section-header">
      <div>
        <div class="page-title">🕒 Lịch sử Update</div>
        <div class="muted">Ghi nhận các thay đổi, cập nhật hệ thống và thao tác quan trọng.</div>
      </div>
    </div>

    <div class="panel" style="margin-bottom:14px;">
      <div class="group-title"><span>GHI NHẬN CẬP NHẬT THỦ CÔNG</span></div>
      <div class="row-form">
        <input id="log-ver" class="input" placeholder="Phiên bản (vd: v1.5)" />
        <input id="log-title" class="input" placeholder="Tiêu đề cập nhật..." />
        <input id="log-details" class="input" style="grid-column: span 2;" placeholder="Chi tiết thay đổi..." />
        <button class="btn btn-primary" data-action="add-changelog">+ Thêm log</button>
      </div>
    </div>

    <div class="panel">
      <div class="group-title"><span>NHẬT KÝ CẬP NHẬT (${logs.length})</span></div>
      ${logs.map(log => `
        <div style="padding:12px 0; border-bottom:1px solid var(--border); display:flex; justify-content:space-between; gap:12px; align-items:flex-start;">
          <div>
            <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-bottom:4px;">
              <span class="badge badge-green">${log.version || "Update"}</span>
              <span class="muted" style="font-size:12px;">${log.date || ""}</span>
              <strong style="color:#fff;">${log.title || ""}</strong>
            </div>
            <div class="muted">${log.details || ""}</div>
          </div>
          <button class="btn btn-sm" data-action="del-changelog" data-id="${log.id}">Xóa</button>
        </div>
      `).join("") || `<div class="muted">Chưa có lịch sử cập nhật nào.</div>`}
    </div>
  `;
}

export function renderRoadmap() {
  const list = Array.isArray(state.roadmap) && state.roadmap.length ? state.roadmap : ROADMAP;
  return `
    <div class="section-header">
      <div>
        <div class="page-title">🗺️ Roadmap</div>
        <div class="muted">Lộ trình phát triển và các giai đoạn tiếp theo của LIFE GAME.</div>
      </div>
    </div>

    <div class="panel">
      <div class="group-title"><span>LỘ TRÌNH Giai đoạn</span></div>
      ${list.map(r => `
        <div style="padding:12px 0; border-bottom:1px solid var(--border);">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:4px;">
            <strong style="color:#fff;">${r.phase || ""}</strong>
            <span class="badge ${r.status === "Đang làm" ? "badge-gold" : "badge-green"}">${r.status || "Kế hoạch"}</span>
          </div>
          <div class="muted">${r.items || ""}</div>
        </div>
      `).join("") || `<div class="muted">Chưa có lộ trình nào.</div>`}
    </div>
  `;
}
