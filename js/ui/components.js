// Component dùng chung (trả về chuỗi HTML, cùng kiểu với views.js). Giai đoạn 1: chuẩn bị sẵn, các view sẽ dùng dần ở giai đoạn 3-4.
// Không import views.js để tránh vòng phụ thuộc.
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clamp = n => Math.max(0, Math.min(100, Number(n) || 0));

/** GlassCard — body là HTML đã tin cậy (tự esc phần dữ liệu người dùng trước khi truyền vào). */
export const glassCard = (body, { hover = true, solid = false, active = false, cls = "" } = {}) =>
  `<div class="ds-glass ${hover ? "ds-hover" : ""} ${solid ? "ds-solid" : ""} ${active ? "ds-active" : ""} ${esc(cls)}">${body}</div>`;

/** AnimatedNumber — đếm lên khi giá trị đổi (xem animateNumbers trong ambient.js). key phải ổn định để vẽ lại không chạy lại hiệu ứng. */
export const animatedNumber = (value, { key = "", decimals = 0, prefix = "", suffix = "" } = {}) =>
  `<span data-ds-count="${Number(value) || 0}" data-ds-key="${esc(key)}" data-ds-dec="${decimals | 0}" data-ds-pre="${esc(prefix)}" data-ds-suf="${esc(suffix)}">${esc(prefix)}${(Number(value) || 0).toLocaleString("vi-VN", { maximumFractionDigits: decimals | 0, minimumFractionDigits: decimals | 0 })}${esc(suffix)}</span>`;

/** StatCard — value là HTML (có thể là animatedNumber(...)). delta: số (dương xanh, âm đỏ) hoặc null. */
export const statCard = (label, valueHtml, { sub = "", delta = null, cls = "" } = {}) =>
  glassCard(`<div class="ds-stat"><span class="ds-stat-l">${esc(label)}</span><span class="ds-stat-v">${valueHtml}</span>${delta != null ? `<span class="ds-stat-s ${delta >= 0 ? "ds-up" : "ds-down"}">${delta >= 0 ? "▲" : "▼"} ${esc(Math.abs(delta))}%</span>` : ""}${sub ? `<span class="ds-stat-s">${esc(sub)}</span>` : ""}</div>`, { cls });

export const sectionHeader = (title, sub = "", actionHtml = "") =>
  `<div class="ds-sh"><div><h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ""}</div>${actionHtml}</div>`;

export const progressBar = (pct, { ok = false } = {}) =>
  `<div class="ds-progress ${ok ? "ok" : ""}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${clamp(pct)}"><i style="--w:${clamp(pct)}%"></i></div>`;

export const chartContainer = (title, innerHtml) =>
  `<div class="ds-chart">${title ? `<div class="mute" style="margin-bottom:8px">${esc(title)}</div>` : ""}${innerHtml}</div>`;

export const skeleton = (w = "100%", h = 14) => `<span class="ds-skel" style="width:${esc(w)};height:${h | 0}px"></span>`;

export const tooltip = (inner, tip) => `<span data-tip="${esc(tip)}" tabindex="0">${inner}</span>`;
export const modal = (inner, closeAction = "closeLog") => `<div class="ds-modal" data-a="${esc(closeAction)}"><div class="ds-modal-box" data-a="noop">${inner}</div></div>`;
export const dropdown = (label, itemsHtml) => `<details class="ds-dd"><summary class="ds-btn">${esc(label)}</summary><div class="ds-menu">${itemsHtml}</div></details>`;
