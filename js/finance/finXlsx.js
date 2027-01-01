// FILE EXCEL (.xlsx) TỪ DỮ LIỆU FINANCE: chỉ tính toán, không gọi mạng, không đổi dữ liệu. Google Drive đổi file này thành Google Sheet.
import { accountBalance, assetValue, debtLeft, fundBalance, kindOf, wealth } from "./finCalc.js";

const n = x => Number(x) || 0, L = a => (Array.isArray(a) ? a : []);
const LISTS = ["accounts", "assets", "debts", "budgets", "historyTx", "forecasts", "wishlist", "funds", "fundLogs"];
export const rowCount = f => LISTS.reduce((s, k) => s + L(f[k]).length, 0);
/** Ô của Google Sheet chứa tối đa 50.000 ký tự nên dữ liệu dài được cắt thành nhiều ô. */
const chunks = s => s.match(/[\s\S]{1,40000}/g) || [""];

/** Các tab: [tên, hàng tiêu đề, các dòng]. Tab DATA giữ nguyên từng dòng gốc để sau này khôi phục được. */
export function tables(f, stamp, code) {
  const w = wealth(f), name = id => [...L(f.accounts), ...L(f.assets)].find(x => x.id === id)?.name || "", fund = id => L(f.funds).find(x => x.id === id)?.name || "", st = x => (x.archived ? "Đã ẩn" : x.owner ? "Đang dùng" : "Chưa xác nhận, chưa cộng vào tổng");
  const rest = Object.fromEntries(Object.entries(f).filter(([k]) => !LISTS.includes(k) && !["sync", "ui", "auth", "filters", "tab", "editId"].includes(k)));
  return [
    ["Tổng quan", ["Mục", "Giá trị"], [["Sao lưu lúc", stamp], ["Mã kiểm tra", code], ["Tổng tài sản", w.total], ["Nợ", w.debt], ["Tài sản ròng", w.net], ["Tiền trong các quỹ", w.fundTotal], ["Số dòng dữ liệu", rowCount(f)]]],
    ["Thu chi", ["Ngày", "Người", "Người trả", "Phạm vi", "Loại", "Danh mục", "Nội dung", "Số tiền", "Từ tài khoản", "Sang tài khoản", "Quỹ", "Ghi chú", "Mã"], L(f.historyTx).map(t => [t.date, t.actor, t.payer, t.scope, t.type, t.category, t.content, n(t.amount), name(t.accountId), name(t.toAccountId), fund(t.fundId), t.note, t.id])],
    ["Tài khoản", ["Tên", "Loại", "Của ai", "Số dư", "Trạng thái", "Mã"], L(f.accounts).map(a => [a.name, a.type === "cash" ? "Tiền mặt" : "Ngân hàng", a.owner, accountBalance(f, a), st(a), a.id])],
    ["Tài sản", ["Tên", "Loại", "Của ai", "Giá trị", "Số lượng", "Giá mua", "Lãi suất %/năm", "Ngày mua, gửi", "Ngày đáo hạn", "Trạng thái", "Mã"], L(f.assets).map(a => [a.name, kindOf(a), a.owner, assetValue(f, a), a.qty, a.cost, a.rate, a.buyDate || a.startDate, a.maturityDate, st(a), a.id])],
    ["Nợ", ["Nợ ai", "Của ai", "Còn nợ", "Vay ban đầu", "Hạn trả", "Trạng thái", "Mã"], L(f.debts).map(d => [d.party, d.owner, d.owner ? debtLeft(f, d) : n(d.opening ?? (n(d.principal) - n(d.paid))), d.principal, d.due, st(d), d.id])],
    ["Quỹ", ["Tên", "Đang có", "Cần đạt", "Hạn", "Trạng thái", "Mã"], L(f.funds).map(x => [x.name, fundBalance(f, x), x.target, x.deadline, x.done ? "Đã xong" : x.archived ? "Đã ẩn" : "Đang dùng", x.id])],
    ["Đóng quỹ", ["Ngày", "Người", "Quỹ", "Số tiền", "Ghi chú", "Mã"], L(f.fundLogs).map(l => [l.date || l.month, l.person, fund(l.fundId), n(l.amount), l.note, l.id])],
    ["Ngân sách", ["Người", "Danh mục", "Tháng", "Hạn mức", "Mã"], L(f.budgets).map(b => [b.person, b.category, b.month, b.limit ?? b.amount, b.id])],
    ["Dự kiến", ["Ngày", "Nội dung", "Danh mục", "Loại", "Số tiền", "Trạng thái", "Mã"], L(f.forecasts).map(x => [x.expectedDate || x.month, x.content, x.category, x.kind, n(x.amount), x.status, x.id])],
    ["DATA", ["Danh sách", "Mã", "Dữ liệu gốc (không sửa)"], [...LISTS.flatMap(k => L(f[k]).map(x => [k, x.id, ...chunks(JSON.stringify(x))])), ...Object.entries(rest).filter(e => e[1] !== undefined).map(([k, v]) => ["finance", k, ...chunks(JSON.stringify(v))])]]
  ];
}

/* ---------- ghi file .xlsx: các file XML trong một gói zip không nén ---------- */
const xml = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const col = i => (i >= 26 ? String.fromCharCode(64 + Math.floor(i / 26)) : "") + String.fromCharCode(65 + i % 26);
/** Chữ luôn ghi dạng chữ (inlineStr) nên nội dung bắt đầu bằng "=" không thành công thức. */
const cell = (v, r, c, s) => (v === undefined || v === null || v === "" ? "" : typeof v === "number" && Number.isFinite(v) ? `<c r="${col(c)}${r}" s="2"><v>${v}</v></c>` : `<c r="${col(c)}${r}" t="inlineStr"${s ? ` s="${s}"` : ""}><is><t xml:space="preserve">${xml(v)}</t></is></c>`);
const sheetXml = ([, head, rows]) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="${head.length}" width="20" customWidth="1"/></cols><sheetData>${[head, ...rows].map((r, i) => `<row r="${i + 1}">${r.map((v, c) => cell(v, i + 1, c, i ? 0 : 1)).join("")}</row>`).join("")}</sheetData></worksheet>`;
const TABLE = Array.from({ length: 256 }, (_, i) => { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = b => { let c = 0xffffffff; for (const x of b) c = TABLE[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function zip(files) {
  const enc = new TextEncoder(), parts = [], dir = []; let at = 0, size = 0;
  const num = (...a) => { const b = new Uint8Array(a.reduce((s, x) => s + x[1], 0)), v = new DataView(b.buffer); let p = 0; a.forEach(([x, k]) => { k === 2 ? v.setUint16(p, x, true) : v.setUint32(p, x, true); p += k; }); return b; };
  files.forEach(([name, text]) => {
    const nm = enc.encode(name), d = enc.encode(text), c = crc(d), info = [[20, 2], [0x0800, 2], [0, 2], [0, 2], [0x21, 2], [c, 4], [d.length, 4], [d.length, 4], [nm.length, 2], [0, 2]];
    const h = num([0x04034b50, 4], ...info); parts.push(h, nm, d);
    const e = num([0x02014b50, 4], [20, 2], ...info, [0, 2], [0, 2], [0, 2], [0, 4], [at, 4]); dir.push(e, nm); size += e.length + nm.length; at += h.length + nm.length + d.length;
  });
  const all = [...parts, ...dir, num([0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2], [size, 4], [at, 4], [0, 2])], out = new Uint8Array(all.reduce((s, b) => s + b.length, 0)); let p = 0;
  all.forEach(b => { out.set(b, p); p += b.length; }); return out;
}
export function xlsx(tabs) {
  const X = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`, M = "http://schemas.openxmlformats.org/spreadsheetml/2006/main", R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", P = "http://schemas.openxmlformats.org/package/2006", CT = "application/vnd.openxmlformats-officedocument.spreadsheetml";
  return zip([
    ["[Content_Types].xml", `${X}<Types xmlns="${P}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${CT}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${CT}.styles+xml"/>${tabs.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${CT}.worksheet+xml"/>`).join("")}</Types>`],
    ["_rels/.rels", `${X}<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ["xl/workbook.xml", `${X}<workbook xmlns="${M}" xmlns:r="${R}"><sheets>${tabs.map((t, i) => `<sheet name="${xml(t[0])}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`],
    ["xl/_rels/workbook.xml.rels", `${X}<Relationships xmlns="${P}/relationships">${tabs.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${tabs.length + 1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ["xl/styles.xml", `${X}<styleSheet xmlns="${M}"><fonts count="2"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf xfId="0"/><xf fontId="1" applyFont="1" xfId="0"/><xf numFmtId="3" applyNumberFormat="1" xfId="0"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
    ...tabs.map((t, i) => [`xl/worksheets/sheet${i + 1}.xml`, sheetXml(t)])
  ]);
}
