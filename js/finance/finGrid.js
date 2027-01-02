// FINANCE › TRANSACTIONS › Nhập dạng bảng (v2.20.0). Lớp phủ riêng gắn vào <body>, bản nháp nằm trong bộ nhớ
// (không render lại cả app khi gõ). Chỉ ghi state.finance.transactions khi bấm "Lưu tất cả", đúng cấu trúc cũ.
import { state } from "../store.js";
import { esc } from "../views.js";
import { accBalance } from "./finData.js";
import { todayStr } from "./engine.js";
import { CAT_IN, CAT_OUT } from "./finAccTx.js";
import { norm, parseDate, parseMoney, typeOf, showDate, fmt } from "./finGridParse.js";

const F = () => state.finance, accs = () => F().accounts;
const uid = () => "t" + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
const COLS = [["date", "Ngày", "dd/mm/yyyy"], ["note", "Nội dung", ""], ["cat", "Danh mục", ""], ["amt", "Số tiền", "50k, 1tr2…"], ["acc", "Tài khoản", ""], ["type", "Loại", "Chi"]];
const LIST = { type: "fg-lt", acc: "fg-la", cat: "fg-lc" };
let G = null, ov = null;

const hasData = r => !!(r.note.trim() || r.cat.trim() || r.amt.trim());
const cats = () => [...new Set([...(F().budgets || []).map(b => b.category), ...F().transactions.map(t => t.category), ...CAT_OUT, ...CAT_IN].filter(Boolean))];
const typeOfRow = (r, m) => r.type.trim() ? typeOf(r.type) : m?.sign === "+" ? "income" : "expense";
function findAcc(t, loose = true) {
  const n = norm(t); if (!n) return null;
  const ex = accs().find(a => norm(a.name) === n); if (ex || !loose) return ex || null;
  const p = accs().filter(a => norm(a.name).includes(n)); return p.length === 1 ? p[0] : null;
}
// Dán từ Google Sheet: đoán cột theo nội dung từng ô (ngày / loại / tài khoản / danh mục / số tiền / còn lại là nội dung).
function classify(cells) {
  const r = { date: "", type: "", acc: "", cat: "", note: "", amt: "" }, notes = [], C = cats();
  for (const raw of cells) {
    const t = raw.trim(); if (!t) continue;
    const d = parseDate(t), ty = typeOf(t), a = findAcc(t, t.length >= 3), c = C.find(x => norm(x) === norm(t));
    if (d && !r.date) r.date = showDate(d); else if (ty && !r.type) r.type = ty === "income" ? "Thu" : "Chi";
    else if (a && !r.acc) r.acc = a.name; else if (c && !r.cat) r.cat = c; else if (parseMoney(t)) r.amt = t; else notes.push(t);
  }
  r.note = notes.join(" "); return r;
}
const isHeader = cells => cells.some(c => /^(ngay|date|noi dung|so tien|amount|danh muc|tai khoan|loai)$/.test(norm(c))) && !cells.some(c => parseMoney(c));

const newRow = p => ({ date: p?.date || "", note: "", cat: "", amt: "", acc: p?.acc || "", type: p?.type || "" });
const startRows = () => { const f = newRow({ date: showDate(todayStr()), acc: accs().length === 1 ? accs()[0].name : "" }); return Array.from({ length: 8 }, () => ({ ...f })); };
const body = () => ov.querySelector("#fg-body");
const rowHtml = (r, i) => `<tr data-i="${i}" class="${G.err[i] ? "bad" : ""}"><th>${i + 1}</th>${COLS.map(([k, , ph]) => `<td><input data-k="${k}" ${LIST[k] ? `list="${LIST[k]}"` : ""} inputmode="${k === "amt" ? "decimal" : "text"}" placeholder="${ph}" value="${esc(r[k])}" autocomplete="off" ${k === "amt" ? 'style="text-align:right"' : ""}/></td>`).join("")}<td class="fg-x"><button type="button" data-g="del" title="Xóa dòng" aria-label="Xóa dòng">×</button><span>${esc(G.err[i] || "")}</span></td></tr>`;
const redraw = (i, k) => { body().innerHTML = G.rows.map(rowHtml).join(""); sumUp(); go(i, k); };
const go = (i, k) => { const el = ov.querySelector(`tr[data-i="${i}"] input[data-k="${k}"]`); if (el) { el.focus(); el.select(); } };
function addRow() { G.rows.push(newRow(G.rows[G.rows.length - 1])); body().insertAdjacentHTML("beforeend", rowHtml(G.rows[G.rows.length - 1], G.rows.length - 1)); }
function sumUp() {
  let i = 0, o = 0, n = 0;
  for (const r of G.rows) { if (!hasData(r)) continue; n++; const m = parseMoney(r.amt); if (m) (typeOfRow(r, m) === "income" ? (i += m.v) : (o += m.v)); }
  ov.querySelector("#fg-sum").innerHTML = `<b>${n}</b> dòng · Thu <b class="pos">${fmt(i)}</b> · Chi <b class="neg">${fmt(o)}</b>`;
}
const msg = t => { ov.querySelector("#fg-msg").textContent = t; };

function save() {
  const f = F(), out = []; G.err = {}; let pd = "", pa = null;
  G.rows.forEach((r, i) => {
    const d0 = parseDate(r.date), a0 = r.acc.trim() ? findAcc(r.acc) : pa; if (d0) pd = d0; if (a0) pa = a0;
    if (!hasData(r)) return;
    const m = parseMoney(r.amt), type = typeOfRow(r, m), date = d0 || (r.date.trim() ? "" : pd || todayStr());
    const e = !date ? "Ngày không hợp lệ" : !a0 ? (r.acc.trim() ? `Chưa có tài khoản “${r.acc.trim()}”` : "Chọn tài khoản") : !m ? "Số tiền không hợp lệ" : !type ? "Loại: Thu hoặc Chi" : "";
    if (e) G.err[i] = e; else out.push({ id: uid(), date, type, amount: m.v, accountId: a0.id, toAccountId: "", category: r.cat.trim(), note: r.note.trim() });
  });
  const ne = Object.keys(G.err).length;
  if (ne) { redraw(+Object.keys(G.err)[0], "note"); return msg(`Có ${ne} dòng cần sửa (tô đỏ). Chưa lưu dòng nào.`); }
  if (!out.length) return msg("Chưa có dòng nào để lưu.");
  const key = t => `${t.date}|${t.type}|${t.amount}|${t.accountId}|${norm(t.note)}`, have = new Set(f.transactions.map(key)), dup = out.filter(t => have.has(key(t))).length;
  if (dup && !confirm(`${dup} dòng trùng hoàn toàn với giao dịch đã có (cùng ngày, số tiền, tài khoản, nội dung). Vẫn lưu?`)) return;
  const delta = {}; out.forEach(t => { delta[t.accountId] = (delta[t.accountId] || 0) + (t.type === "income" ? t.amount : -t.amount); });
  const neg = accs().filter(a => delta[a.id] < 0 && accBalance(a) + delta[a.id] < 0).map(a => a.name);
  if (neg.length && !confirm(`Số dư sẽ âm ở: ${neg.join(", ")}. Vẫn lưu ${out.length} giao dịch?`)) return;
  f.transactions.push(...out); close(true); document.dispatchEvent(new Event("fin-changed"));
}
function close(force) { if (!ov || (!force && G?.dirty && !confirm("Bỏ các dòng đang nhập dở?"))) return; ov.remove(); ov = G = null; }

function wire() {
  ov.addEventListener("click", e => {
    const b = e.target.closest("[data-g]"); if (!b) return void (e.target === ov && close());
    const g = b.dataset.g, i = +(b.closest("tr")?.dataset.i);
    if (g === "close") close(); else if (g === "save") save();
    else if (g === "add") { addRow(); go(G.rows.length - 1, "note"); }
    else if (g === "clear") { if (!G.dirty || confirm("Xóa hết các dòng đang nhập?")) { G.rows = startRows(); G.err = {}; G.dirty = false; redraw(0, "note"); msg(""); } }
    else if (g === "del") { G.rows.splice(i, 1); if (!G.rows.length) G.rows.push(newRow()); G.err = {}; G.dirty = true; redraw(Math.min(i, G.rows.length - 1), "note"); }
  });
  ov.addEventListener("input", e => {
    const el = e.target, k = el.dataset?.k; if (!k) return; const tr = el.closest("tr"), i = +tr.dataset.i;
    G.rows[i][k] = el.value; G.dirty = true;
    if (G.err[i]) { delete G.err[i]; tr.classList.remove("bad"); tr.querySelector(".fg-x span").textContent = ""; }
    sumUp();
  });
  ov.addEventListener("change", e => { // chuẩn hóa hiển thị ô vừa nhập xong
    const el = e.target, k = el.dataset?.k; if (!k) return; const r = G.rows[+el.closest("tr").dataset.i], v = el.value; let nv = v;
    if (k === "date") { const d = parseDate(v); if (d) nv = showDate(d); }
    else if (k === "type") { const t = typeOf(v); if (t) nv = t === "income" ? "Thu" : "Chi"; }
    else if (k === "acc") { const a = findAcc(v); if (a) nv = a.name; }
    else if (k === "amt") { const m = parseMoney(v); if (m) nv = (m.sign === "+" ? "+" : "") + fmt(m.v); }
    if (nv !== v) { el.value = nv; r[k] = nv; } sumUp();
  });
  ov.addEventListener("keydown", e => {
    if (e.key === "Escape") { e.preventDefault(); return close(); }
    const el = e.target, k = el.dataset?.k; if (!k) return; const i = +el.closest("tr").dataset.i, last = G.rows.length - 1;
    if (e.key === "Enter") { e.preventDefault(); el.dispatchEvent(new Event("change", { bubbles: true })); if (i === last) addRow(); go(i + 1, k === "amt" ? "note" : k); }
    else if (e.key === "Tab" && !e.shiftKey && i === last && k === "type") { e.preventDefault(); addRow(); go(i + 1, "note"); }
    else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && ["date", "note", "amt"].includes(k)) { e.preventDefault(); go(i + (e.key === "ArrowDown" ? 1 : -1), k); }
  });
  ov.addEventListener("paste", e => {
    const el = e.target, k = el.dataset?.k; if (!k) return;
    const txt = (e.clipboardData || window.clipboardData).getData("text").replace(/\r/g, "").replace(/\n+$/, "");
    if (!/[\t\n]/.test(txt)) return; // dán một ô → để trình duyệt xử lý như thường
    e.preventDefault();
    const rows = txt.split("\n").map(l => l.split("\t")).filter(c => c.some(x => x.trim()) && !isHeader(c)).map(classify);
    if (!rows.length) return msg("Không nhận ra dòng nào trong nội dung vừa dán.");
    const i = +el.closest("tr").dataset.i, at = hasData(G.rows[i]) ? i + 1 : i; let pa = G.rows[at - 1]?.acc || "", miss = 0;
    rows.forEach(r => { if (r.acc) pa = r.acc; else { r.acc = pa; miss++; } }); // tài khoản không nhận ra: điền theo dòng trên, hiện rõ để người dùng kiểm tra
    G.rows.splice(at, at === i ? 1 : 0, ...rows);
    G.dirty = true; G.err = {}; redraw(Math.min(at, G.rows.length - 1), "note");
    msg(`Đã dán ${rows.length} dòng.${miss ? ` ${miss} dòng không thấy tên tài khoản nên lấy theo dòng trên, hãy kiểm tra cột Tài khoản.` : ""} Kiểm tra rồi bấm “Lưu tất cả”.`);
  });
}

function open() {
  if (ov) return; if (!accs().length) return void alert("Bạn cần tạo ít nhất một tài khoản (tab PLAN) trước khi nhập giao dịch. Gợi ý: Ví Hiếu, Ví Vi, Quỹ chung.");
  ensureCss(); G = { rows: startRows(), err: {}, dirty: false };
  const dl = (id, a) => `<datalist id="${id}">${a.map(x => `<option value="${esc(x)}"></option>`).join("")}</datalist>`;
  ov = document.createElement("div"); ov.id = "fg-ov"; ov.className = "fg-ov"; ov.dataset.theme = document.documentElement.dataset.theme;
  ov.innerHTML = `<div class="fg-box" role="dialog" aria-label="Nhập thu chi dạng bảng"><div class="fg-h"><div><h3>Nhập thu chi dạng bảng</h3><p>Dán nhiều dòng từ Google Sheet bằng Ctrl+V vào bất kỳ ô nào: app tự nhận ngày, số tiền, tài khoản, danh mục. Gõ tay: Enter xuống dòng, Tab sang ô; ngày và tài khoản trống sẽ lấy theo dòng trên.</p></div><button type="button" data-g="close" aria-label="Đóng">✕</button></div>
    <div class="fg-wrap"><table class="fg-t"><thead><tr><th></th>${COLS.map(([, l]) => `<th>${l}</th>`).join("")}<th></th></tr></thead><tbody id="fg-body">${G.rows.map(rowHtml).join("")}</tbody></table></div>
    <div class="fg-f"><div><span id="fg-sum"></span><span id="fg-msg" role="status"></span></div><div class="fg-b"><button type="button" data-g="add">＋ Thêm dòng</button><button type="button" data-g="clear">Xóa hết</button><button type="button" class="pri" data-g="save">Lưu tất cả</button></div></div>
    ${dl("fg-lt", ["Chi", "Thu"])}${dl("fg-la", accs().map(a => a.name))}${dl("fg-lc", cats())}</div>`;
  document.body.appendChild(ov); wire(); sumUp(); go(0, "note");
}

export function gridAction(a) { if (a === "gridOpen") { open(); return "skip"; } return undefined; }

function ensureCss() {
  if (document.getElementById("fg-css")) return; const s = document.createElement("style"); s.id = "fg-css";
  s.textContent = `.fg-ov{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(4,6,12,.66);backdrop-filter:blur(6px);--b:#10162a;--bd:rgba(255,255,255,.13);--t:#e8ecf5;--m:#9aa3b8;--a:#8b9cfb;--bad:rgba(239,107,123,.18);--pos:#5ccf8e;--neg:#ef6b7b;--hd:#161d36}
.fg-ov[data-theme=light]{--b:#fff;--bd:rgba(15,23,42,.15);--t:#0f172a;--m:#64748b;--a:#4f46e5;--bad:rgba(220,38,38,.1);--pos:#059669;--neg:#dc2626;--hd:#f1f5f9}
.fg-box{background:var(--b);color:var(--t);border:1px solid var(--bd);border-radius:14px;width:min(1100px,100%);max-height:94vh;display:flex;flex-direction:column;overflow:hidden;font-family:inherit}
.fg-h{display:flex;gap:12px;justify-content:space-between;padding:14px 16px 8px}.fg-h h3{margin:0 0 4px;font-size:17px}.fg-h p{margin:0;font-size:12.5px;line-height:1.5;color:var(--m);max-width:80ch}
.fg-h>button{background:none;border:0;color:var(--m);font-size:18px;cursor:pointer;align-self:flex-start}
.fg-wrap{overflow:auto;padding:0 16px;flex:1;min-height:160px}.fg-t{border-collapse:collapse;width:100%;min-width:860px;font-size:13.5px}
.fg-t thead th{position:sticky;top:0;background:var(--hd);text-align:left;font-weight:600;font-size:12px;color:var(--m);padding:7px 8px;border:1px solid var(--bd);z-index:1}
.fg-t tbody th{width:34px;text-align:center;font-weight:500;font-size:11px;color:var(--m);background:var(--hd);border:1px solid var(--bd)}
.fg-t td{border:1px solid var(--bd);padding:0}.fg-t td:nth-child(2){width:112px}.fg-t td:nth-child(4){width:140px}.fg-t td:nth-child(5){width:124px}.fg-t td:nth-child(6){width:140px}.fg-t td:nth-child(7){width:64px}
.fg-t input{width:100%;box-sizing:border-box;background:transparent;color:var(--t);border:0;padding:8px;font:inherit;outline:0}.fg-t input:focus{box-shadow:inset 0 0 0 2px var(--a);background:rgba(139,156,251,.08)}
.fg-t tr.bad td{background:var(--bad)}.fg-x{width:150px;font-size:11.5px;color:var(--neg);padding:0 6px!important}.fg-x button{background:none;border:0;color:var(--m);cursor:pointer;font-size:16px;margin-right:4px}.fg-x button:hover{color:var(--neg)}
.fg-f{display:flex;gap:12px;flex-wrap:wrap;justify-content:space-between;align-items:center;padding:12px 16px;border-top:1px solid var(--bd);font-size:13px}#fg-sum{margin-right:14px}#fg-msg{color:var(--m)}.fg-f .pos{color:var(--pos)}.fg-f .neg{color:var(--neg)}
.fg-b{display:flex;gap:8px;flex-wrap:wrap}.fg-b button{background:transparent;color:var(--t);border:1px solid var(--bd);border-radius:8px;padding:8px 14px;font:inherit;cursor:pointer}.fg-b button:hover{border-color:var(--a)}.fg-b .pri{background:var(--a);border-color:var(--a);color:#fff;font-weight:600}
@media(max-width:700px){.fg-ov{padding:0}.fg-box{max-height:100vh;height:100vh;border-radius:0}}`;
  document.head.appendChild(s);
}
