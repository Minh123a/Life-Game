import { state } from "../store.js";

const DEFAULT_SHEET_URL = "https://docs.google.com/spreadsheets/d/14UwOJLcgrvR4w1RYYKR2Z8sWdCGAnwR3WPwEUze-Wgw/edit?usp=sharing";

function toEmbedUrl(rawUrl) {
  const clean = (rawUrl || "").trim() || DEFAULT_SHEET_URL;
  const match = clean.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match) {
    const gidMatch = clean.match(/[#&?]gid=([0-9]+)/);
    const gidParam = gidMatch ? `&gid=${gidMatch[1]}` : "";
    return `https://docs.google.com/spreadsheets/d/${match[1]}/htmlembed?widget=true&chrome=false${gidParam}`;
  }
  return clean.includes("?") ? `${clean}&rm=minimal` : `${clean}?rm=minimal`;
}

export function renderSheetEmbed() {
  const sheetUrl = state.sheetEmbedUrl || DEFAULT_SHEET_URL;
  const embedSrc = toEmbedUrl(sheetUrl);

  return `
    <div class="section-header">
      <div>
        <div class="page-title">SHEET CHI TIÊU — Nhúng & Sửa Trực Tiếp</div>
        <div class="muted">Xem và chỉnh sửa trực tiếp bảng chi tiêu Google Sheets ngay trong LIFE GAME</div>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <a class="btn btn-primary" href="${sheetUrl}" target="_blank" rel="noopener noreferrer">Mở Sheet gốc ↗</a>
      </div>
    </div>

    <div class="panel" style="margin-bottom:14px;">
      <div class="row-form" style="margin-top:0; grid-template-columns: 1fr auto;">
        <input id="sheet-embed-input" class="input" placeholder="Dán link Google Sheets (hoặc link tab có gid=...)..." value="${sheetUrl}" />
        <button class="btn btn-primary" data-action="save-sheet-url">Cập nhật link Sheet</button>
      </div>
      <p class="muted" style="margin-top:8px; font-size:12px;">
        Mẹo: Nếu khung bên dưới báo quyền truy cập hoặc chưa hiện chế độ sửa trực tiếp, hãy mở link gốc và bật <b>Chia sẻ → Bất kỳ ai có đường liên kết đều có thể chỉnh sửa</b> (chỉ dùng nếu link web là riêng tư), hoặc đổi <code>/edit</code> thành <code>/edit?rm=minimal</code>.
      </p>
    </div>

    <div class="panel" style="padding:0; overflow:hidden; border-radius:8px;">
      <iframe
        src="${embedSrc}"
        style="width:100%; height:76vh; border:none; display:block; background:#fff;"
        loading="lazy"
        allowfullscreen>
      </iframe>
    </div>
  `;
}
