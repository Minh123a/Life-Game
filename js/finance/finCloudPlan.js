// CHUYỂN FINANCE LÊN CLOUD: so sánh và gộp dữ liệu. Chỉ tính toán, không gọi mạng, không đọc ghi state.
// Nguyên tắc: không tự ghi đè, không tự bỏ dòng nào. Chỗ nào không chắc thì trả về để người dùng chọn.
import { FUND_ORDER, accountBalance, assetValue, debtLeft, fundBalance, kindOf, wealth } from "./finCalc.js";

export const LISTS = ["accounts", "assets", "debts", "budgets", "historyTx", "forecasts", "wishlist", "funds", "fundLogs"];
const OWNED = ["accounts", "assets", "debts"]; // thiếu chủ nghĩa là chưa xác nhận
const SHARED = { config: f => f.config, plan: f => f.plan, flags: f => ({ debtNone: !!f.debtNone, catFund: f.catFund || {} }) };
const SKIP = ["synced", "updatedAt", "saved"]; // trạng thái riêng của máy hoặc số tính lại được, không coi là khác nhau
// Mỗi trường mã trỏ tới danh sách nào. Khi hai dòng trùng được gộp, mã cũ phải đổi theo.
const REFS = { accountId: ["accounts", "assets"], toAccountId: ["accounts", "assets"], debtId: ["debts"], fundId: ["funds"], afterId: ["funds"], parent: ["funds"], historyId: ["historyTx"], giftId: ["historyTx"], fundLogId: ["fundLogs"] };

const clone = x => JSON.parse(JSON.stringify(x ?? null)); // cũng bỏ các ô undefined mà Firestore không nhận
const flat = s => String(s ?? "").normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const stable = x => (Array.isArray(x) ? x.map(stable) : x && typeof x === "object" ? Object.fromEntries(Object.keys(x).sort().filter(k => x[k] !== "" && x[k] !== null).map(k => [k, stable(x[k])])) : x);
const face = row => JSON.stringify(stable(Object.fromEntries(Object.entries(clone(row)).filter(([k]) => !SKIP.includes(k)))));
export const sameRow = (a, b) => face(a) === face(b);

/** Dấu nhận ra hai dòng khác mã nhưng có thể là một. Rỗng: không đủ thông tin để nghi. */
const SIGN = {
  historyTx: x => [x.date, x.actor, x.type, Math.abs(Number(x.amount) || 0), flat(x.content)],
  fundLogs: x => [x.date, x.person, x.fundId, Number(x.amount) || 0],
  accounts: x => [x.type, x.owner, flat(x.name)], debts: x => [x.owner, flat(x.party)],
  assets: x => [kindOf(x), x.owner, flat(x.name), x.startDate || x.buyDate],
  budgets: x => [x.kind, x.person, x.category, x.month], forecasts: x => [x.expectedDate || x.month, x.kind, Number(x.amount) || 0, flat(x.content)],
  wishlist: x => [flat(x.name)], funds: x => [flat(x.name)]
};
const sign = (col, x) => JSON.stringify(SIGN[col](x).map(v => v || ""));

/** Chia dữ liệu một máy thành từng dòng để lưu. held: mục chưa có chủ (như 16 mục cũ), không tự đưa lên. */
export function split(f) {
  const rows = [], held = [];
  LISTS.forEach(col => (f[col] || []).forEach(x => (OWNED.includes(col) && !x.owner ? held : rows).push({ col, id: String(x.id ?? ""), row: clone(x) })));
  Object.entries(SHARED).forEach(([id, get]) => rows.push({ col: "settings", id, row: clone(get(f)) || {} }));
  const seen = new Set(), bad = rows.filter(r => { const k = `${r.col}/${r.id}`, hit = !r.id || seen.has(k); seen.add(k); return hit; });
  // Danh sách của bản cũ không thuộc phần chuyển: báo ra chứ không im lặng bỏ qua.
  const left = Object.keys(f).filter(k => Array.isArray(f[k]) && f[k].length && !["seeded", "netLog"].includes(k) && !LISTS.includes(k)).map(k => ({ list: k, count: f[k].length }));
  return { rows, held, bad, left };
}

/** So dữ liệu trên máy với cloud. cloud: [{ col, id, row, deleted }].
 *  add: chỉ máy có · same: giống nhau · cloudOnly: chỉ cloud có · conflict, twin, gone: phải hỏi. */
export function compare(f, cloud) {
  const { rows, held, bad, left } = split(f), there = new Map(cloud.map(c => [`${c.col}/${c.id}`, c])), mine = new Set(rows.concat(held).map(r => `${r.col}/${r.id}`));
  const out = { add: [], same: [], conflict: [], twin: [], gone: [], held, bad, left };
  const free = new Map();
  cloud.filter(c => c.col !== "settings" && !c.deleted && !mine.has(`${c.col}/${c.id}`)).forEach(c => { const k = `${c.col}|${sign(c.col, c.row)}`; free.set(k, [...(free.get(k) || []), c]); });
  rows.forEach(r => {
    const c = there.get(`${r.col}/${r.id}`);
    if (c?.deleted) { out.gone.push({ ...r, cloud: c }); return; }
    if (c) { (sameRow(r.row, c.row) ? out.same : out.conflict).push({ ...r, cloud: c }); return; }
    const t = r.col !== "settings" && free.get(`${r.col}|${sign(r.col, r.row)}`)?.shift();
    if (t) out.twin.push({ ...r, cloud: t }); else out.add.push(r);
  });
  out.cloudOnly = cloud.filter(c => !c.deleted && !mine.has(`${c.col}/${c.id}`) && !(c.col === "settings") && !out.twin.some(t => t.cloud === c));
  return out;
}

export const keyOf = r => `${r.col}/${r.id}`;
/** Các chỗ bắt buộc người dùng chọn: conflict "local"|"cloud", twin "one"|"both", gone "keep"|"drop". */
export const needChoice = (p, choice = {}) => [
  ...p.conflict.filter(r => !["local", "cloud"].includes(choice[keyOf(r)])), ...p.twin.filter(r => !["one", "both"].includes(choice[keyOf(r)])),
  ...p.gone.filter(r => !["keep", "drop"].includes(choice[keyOf(r)]))];

/** Danh sách dòng sau khi gộp và những dòng phải ghi lên cloud. Còn chỗ chưa chọn hoặc dòng thiếu mã thì dừng. */
export function resolve(p, choice = {}) {
  if (p.bad.length) throw new Error(`Có ${p.bad.length} dòng thiếu mã hoặc trùng mã.`);
  const open = needChoice(p, choice); if (open.length) throw new Error(`Còn ${open.length} chỗ chưa chọn.`);
  const alias = {}, rows = [], write = [], put = (r, send) => { rows.push(r); if (send) write.push(r); };
  p.twin.forEach(r => { if (choice[keyOf(r)] === "one") alias[keyOf(r)] = r.cloud.id; });
  const fix = r => ({ col: r.col, id: r.id, row: relink(r.row, alias) });
  p.same.forEach(r => put(fix(r.cloud), false));
  p.cloudOnly.forEach(r => put(fix(r), false));
  p.add.forEach(r => put(fix(r), true));
  p.conflict.forEach(r => (choice[keyOf(r)] === "local" ? put(fix(r), true) : put(fix(r.cloud), false)));
  p.twin.forEach(r => { put(fix(r.cloud), false); if (choice[keyOf(r)] === "both") put(fix(r), true); });
  p.gone.forEach(r => { if (choice[keyOf(r)] === "keep") put(fix(r), true); });
  return { rows, write, alias };
}
function relink(row, alias) {
  const x = clone(row);
  Object.entries(REFS).forEach(([k, cols]) => { const c = x[k] && cols.find(c => alias[`${c}/${x[k]}`]); if (c) x[k] = alias[`${c}/${x[k]}`]; });
  return x;
}

/** Ghép các dòng thành dữ liệu Finance mới. Mục chưa xác nhận và phần riêng của máy lấy từ bản gốc, bản gốc không bị sửa. */
export function build(f, rows, held = []) {
  const out = clone(f);
  // Giữ thứ tự đang có trên máy; quỹ theo số quỹ; thu chi và đóng quỹ tải về máy mới thì mới nhất nằm trên.
  const last = 1e9, rank = (list, id) => { const i = list.indexOf(id); return i < 0 ? last : i; };
  LISTS.forEach(col => {
    const had = (f[col] || []).map(x => x.id);
    out[col] = [...rows, ...held].filter(r => r.col === col).map(r => clone(r.row)).sort((a, b) => (col === "funds" ? rank(FUND_ORDER, a.id) - rank(FUND_ORDER, b.id) : 0) || rank(had, a.id) - rank(had, b.id) || (["historyTx", "fundLogs"].includes(col) && !had.length ? String(b.date).localeCompare(String(a.date)) : 0));
  });
  const set = id => rows.find(r => r.col === "settings" && r.id === id)?.row;
  if (set("config")) out.config = clone(set("config"));
  if (set("plan")) out.plan = clone(set("plan"));
  if (set("flags")) { out.debtNone = !!set("flags").debtNone; out.catFund = clone(set("flags").catFund || {}); }
  return out;
}

/** Các con số phải khớp trước và sau khi chuyển. */
export function totals(f) {
  const w = wealth(f), by = (list, get) => Object.fromEntries((f[list] || []).map(x => [x.id, Math.round(get(x))]));
  return { count: Object.fromEntries(LISTS.map(c => [c, (f[c] || []).length])), total: Math.round(w.total), debt: Math.round(w.debt), net: Math.round(w.net), fundTotal: Math.round(w.fundTotal),
    accounts: by("accounts", a => accountBalance(f, a)), assets: by("assets", a => assetValue(f, a)), debts: by("debts", d => debtLeft(f, d)), funds: by("funds", x => fundBalance(f, x)) };
}
/** Danh sách chỗ lệch giữa hai bản totals(). Rỗng là khớp hoàn toàn. */
export function diffTotals(a, b, path = "") {
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap(k => (typeof (a[k] ?? b[k]) === "object" ? diffTotals(a[k] || {}, b[k] || {}, `${path}${k}.`) : a[k] === b[k] ? [] : [{ at: path + k, before: a[k], after: b[k] }]));
}
