// FINANCE › Nhập dạng bảng — hàm phân tích thuần (không đụng state/DOM) để dễ kiểm thử.
const pad = n => String(n).padStart(2, "0");
export const fmt = n => Math.round(n).toLocaleString("vi-VN");
// Bỏ dấu + hạ chữ thường để so khớp tên tài khoản / danh mục / loại.
export const norm = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/\s+/g, " ").trim();

const ok = (y, m, d) => { const t = new Date(y, m - 1, d); return t.getFullYear() === y && t.getMonth() === m - 1 && t.getDate() === d ? `${y}-${pad(m)}-${pad(d)}` : ""; };
// Nhận: yyyy-mm-dd · dd/mm/yyyy · dd-mm-yyyy · dd/mm/yy · dd/mm (năm hiện tại). Trả "YYYY-MM-DD" hoặc "".
export function parseDate(s, year = new Date().getFullYear()) {
  s = String(s || "").trim(); let m;
  if ((m = s.match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})$/))) return ok(+m[1], +m[2], +m[3]);
  if ((m = s.match(/^(\d{1,2})[-\/](\d{1,2})(?:[-\/](\d{2}|\d{4}))?$/))) { let y = m[3] ? +m[3] : year; if (y < 100) y += 2000; return ok(y, +m[2], +m[1]); }
  return "";
}
export const showDate = iso => { const [y, m, d] = iso.split("-"); return `${d}/${m}/${y}`; };

// Nhận: 50k · 1tr · 1tr2 (=1.200.000) · 1.5tr · 1.200.000 · 1,200,000 · 50.000đ · +500k (thu). Trả {v, sign} hoặc null.
export function parseMoney(s) {
  let x = norm(s).replace(/vnd|₫|\s/g, "").replace(/d$/, ""); if (!x) return null;
  const sign = /^[+]/.test(x) ? "+" : /^[-−]/.test(x) ? "-" : ""; x = x.replace(/^[-−+]/, "");
  let m, v;
  if ((m = x.match(/^(\d+(?:[.,]\d+)?)(?:tr|trieu|m)(\d{1,3})?$/))) v = parseFloat(m[1].replace(",", ".")) * 1e6 + (m[2] ? parseFloat("0." + m[2]) * 1e6 : 0);
  else if ((m = x.match(/^(\d+(?:[.,]\d+)?)(?:k|nghin|ngan)$/))) v = parseFloat(m[1].replace(",", ".")) * 1e3;
  else if (/^\d{1,3}([.,]\d{3})+$/.test(x)) v = +x.replace(/[.,]/g, "");
  else if (/^\d+([.,]\d+)?$/.test(x)) v = parseFloat(x.replace(",", "."));
  else return null;
  return v > 0 ? { v: Math.round(v), sign } : null;
}
export function typeOf(s) {
  const n = norm(s);
  return ["thu", "thu nhap", "income"].includes(n) ? "income" : ["chi", "chi tieu", "expense"].includes(n) ? "expense" : "";
}
