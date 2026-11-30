import { ROADMAP } from "../data.js";
import { state } from "../store.js";

export function renderYearbook() {
  return `
    <div class="section-header">
      <div>
        <div class="page-title">YEARBOOK — Nhật ký cuộc đời theo năm</div>
        <div class="muted">Lưu lại tuổi, Chapter, cột mốc, dự án và chi phí qua từng năm</div>
      </div>
    </div>

    <div class="panel">
      <table>
        <thead>
          <tr>
            <th>Năm</th>
            <th>Level / Tuổi</th>
            <th>Chapter</th>
            <th>Cột mốc & Dự án</th>
            <th>Chi phí / Ghi chú</th>
          </tr>
        </thead>
        <tbody>
          ${(state.yearbook || []).map(y => `
            <tr>
              <td><b>${y.year}</b></td>
              <td><span class="badge badge-gold">${y.level}</span></td>
              <td>${y.chapter}</td>
              <td>${y.highlights}</td>
              <td>${y.cost}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <div class="row-form" style="margin-top:14px;">
        <input id="yb-year" class="input" placeholder="Năm (vd: 2028)" />
        <input id="yb-level" class="input" placeholder="Level (vd: Level 28)" />
        <input id="yb-chapter" class="input" placeholder="Chapter" />
        <input id="yb-highlights" class="input" placeholder="Cột mốc / Dự án nổi bật..." />
        <input id="yb-cost" class="input" placeholder="Chi phí / Tổng kết" />
        <button class="btn btn-primary" data-action="add-yearbook">Thêm năm</button>
      </div>
    </div>
  `;
}

export function renderChangelog() {
  return `
    <div class="section-header">
      <div>
        <div class="page-title">CHANGELOG — Lịch Sử Cập Nhật Trang</div>
        <div class="muted">Ghi lại từng lần nâng cấp giao diện, tính năng và dữ liệu của LIFE GAME</div>
      </div>
      <span class="badge badge-green">Phiên bản hiện tại: ${state.changelog[0]?.version || "v1.3"}</span>
    </div>

    <div class="panel">
      <div class="group-title"><span>+ GHI NHẬN BẢN CẬP NHẬT MỚI</span></div>
      <div class="row-form">
        <input id="log-ver" class="input" placeholder="Phiên bản (vd: v1.4)" />
        <input id="log-title" class="input" style="grid-column: span 2;" placeholder="Tiêu đề thay đổi (vd: Thêm bảng chi phí sửa nhà)..." />
      </div>
      <div class="row-form" style="margin-top:8px;">
        <input id="log-details" class="input" style="grid-column: span 3;" placeholder="Mô tả chi tiết những gì đã chỉnh sửa hoặc thêm mới..." />
        <button class="btn btn-primary" data-action="add-changelog">+ Lưu lịch sử</button>
      </div>
    </div>

    <div class="panel">
      ${(state.changelog || []).map((item, idx) => `
        <div class="list-row" style="align-items:flex-start;">
          <div style="flex:1;">
            <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
              <span class="badge ${idx === 0 ? "badge-green" : "badge-gold"}">${item.version}</span>
              <b style="font-size:14px;">${item.title}</b>
              <span class="muted" style="font-size:12px;">· ${item.date}</span>
            </div>
            <div class="muted" style="line-height:1.5;">${item.details}</div>
          </div>
          <button class="btn btn-danger btn-sm" data-action="del-changelog" data-id="${item.id}">Xóa</button>
        </div>
      `).join("")}
    </div>
  `;
}

export function renderRoadmap() {
  return `
    <div class="section-header">
      <div>
        <div class="page-title">ROADMAP — Lộ trình phát triển LIFE GAME</div>
        <div class="muted">Từ Core Framework đến V1.0 Official Release</div>
      </div>
    </div>

    <div class="panel">
      ${ROADMAP.map(r => {
        const badgeClass = r.status === "Đang triển khai" ? "badge-green" : (r.status === "Mục tiêu" ? "badge-gold" : "badge");
        return `
          <div class="list-row">
            <div>
              <b>${r.ver}</b> — <span>${r.title}</span>
            </div>
            <span class="badge ${badgeClass}">${r.status}</span>
          </div>
        `;
      }).join("")}
    </div>
  `;
}
