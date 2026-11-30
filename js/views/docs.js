import { state } from "../store.js";

export function renderDocuments() {
  const q = (state.docSearch || "").toLowerCase();
  const filteredDocs = (state.documents || []).filter(d => {
    const matchCat = state.docFilterCat === "all" || d.category === state.docFilterCat;
    const matchText = !q || d.title.toLowerCase().includes(q) || (d.note || "").toLowerCase().includes(q) || (d.type || "").toLowerCase().includes(q);
    return matchCat && matchText;
  });

  return `
    <div class="section-header">
      <div>
        <div class="page-title">DOCUMENTS — Kho Link Tài Liệu & Công Cụ</div>
        <div class="muted">Lưu tập trung link Google Drive, Sheets, Docs, Notion, bản vẽ, tài liệu học tập...</div>
      </div>
      <span class="badge badge-gold">Tổng: ${(state.documents || []).length} link</span>
    </div>

    <div class="panel">
      <div class="group-title"><span>+ THÊM LINK TÀI LIỆU MỚI</span></div>
      <div class="row-form">
        <input id="doc-title" class="input" placeholder="Tên tài liệu (vd: Bản vẽ hoàn công / Sheet chi tiêu)..." />
        <input id="doc-url" class="input" placeholder="Dán đường link (https://...)..." />
        <select id="doc-cat" class="select">
          ${state.modules.map(m => `<option value="${m.id}">${m.icon} ${m.name}</option>`).join("")}
        </select>
        <input id="doc-type" class="input" placeholder="Loại (Drive / Sheets / PDF / Web...)" />
      </div>
      <div class="row-form" style="margin-top:8px;">
        <input id="doc-note" class="input" style="grid-column: span 3;" placeholder="Ghi chú ngắn gọn nội dung bên trong tài liệu..." />
        <button class="btn btn-primary" data-action="add-doc">+ Lưu link tài liệu</button>
      </div>
    </div>

    <div class="panel">
      <div class="filter-bar">
        <input id="doc-search-input" class="input" style="max-width:280px;" placeholder="Tìm kiếm tài liệu..." value="${state.docSearch || ""}" />
        <button class="subtab-btn ${state.docFilterCat === "all" ? "active" : ""}" data-action="filter-doc" data-cat="all">Tất cả</button>
        ${state.modules.filter(m => m.group === "module").map(m => `
          <button class="subtab-btn ${state.docFilterCat === m.id ? "active" : ""}" data-action="filter-doc" data-cat="${m.id}">${m.icon} ${m.name.split("/")[0].trim()}</button>
        `).join("")}
      </div>

      <table>
        <thead>
          <tr>
            <th>Tài liệu & Ghi chú</th>
            <th>Lĩnh vực</th>
            <th>Loại</th>
            <th>Ngày lưu</th>
            <th style="text-align:right;">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          ${filteredDocs.map(d => {
            const mod = state.modules.find(m => m.id === d.category);
            return `
              <tr>
                <td>
                  <div style="font-weight:700; color:#fff;">${d.title}</div>
                  <div class="muted" style="font-size:12px;">${d.note || d.url}</div>
                </td>
                <td><span class="badge">${mod ? mod.icon + " " + mod.name.split("/")[0].trim() : d.category}</span></td>
                <td><span class="badge badge-green">${d.type || "Link"}</span></td>
                <td class="muted">${d.date || ""}</td>
                <td style="text-align:right; white-space:nowrap;">
                  <a class="btn btn-primary btn-sm" href="${d.url}" target="_blank" rel="noopener noreferrer">Mở link ↗</a>
                  <button class="btn btn-danger btn-sm" data-action="del-doc" data-id="${d.id}">Xóa</button>
                </td>
              </tr>
            `;
          }).join("") || `<tr><td colspan="5" class="muted" style="text-align:center; padding:18px;">Chưa có tài liệu nào khớp bộ lọc.</td></tr>`}
        </tbody>
      </table>
    </div>
  `;
}
