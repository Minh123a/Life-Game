// Trang "Kế hoạch chi" + "Công nợ" + hộp thoại. Chỉ đọc state.finance; số liệu luôn tính lại từ dữ liệu.
import { state } from "../store.js";
import { esc } from "../views.js";
import { money, toMinor, major, todayStr } from "./engine.js";
import { accBalance, short } from "./finData.js";
import { donut, PALETTE } from "./finCharts.js";

export const GRP = {
  b1: { t: "Tháng 12/2026", y: 2026, m: [12], end: "2026-12-31" }, b2: { t: "Tháng 1/2027", y: 2027, m: [1], end: "2027-01-31" },
  b4: { t: "Kế hoạch tháng 4–6/2027", y: 2027, m: [4, 5, 6], end: "2027-06-30" }, b5: { t: "Kế hoạch tháng 7–12/2027", y: 2027, m: [7, 8, 9, 10, 11, 12], end: "2027-12-31" },
  b0: { t: "Khác", y: 0, m: [], end: "" }
};
export const CATS = ["Cưới hỏi", "Nhà cửa", "Sinh hoạt", "Công nợ", "Khác"];
const ST = { unpaid: "Chưa thanh toán", paid: "Đã thanh toán", deposit: "Đã đặt cọc", postponed: "Hoãn" };
const F = () => state.finance, sumP = l => major(l.reduce((n, p) => n + toMinor(p.amount), 0));
export const left = d => Math.max(0, major(toMinor(d.principal) - toMinor(d.paid)));
const fp = (t, b, x = "") => `<div class="fp ${x}"><div class="fp-t">${t}</div>${b}</div>`;
const row = (l, v, c = "") => `<div class="f-row"><span>${l}</span><b class="${c}">${v}</b></div>`;
const opt = (o, sel) => Object.entries(o).map(([k, l]) => `<option value="${k}" ${k === sel ? "selected" : ""}>${l}</option>`).join("");
const accName = id => esc(F().accounts.find(a => a.id === id)?.name || "—");
const dueOf = p => p.date || GRP[p.grp]?.end || "";

function level(p) {
  if (p.status === "paid") return ["ok", "Đã thanh toán"];
  const d = dueOf(p), t = todayStr(), days = d ? Math.round((new Date(d) - new Date(t)) / 864e5) : 999;
  if (p.status === "postponed") return ["gray", "Hoãn"];
  if (d && days < 0) return ["bad", ST[p.status] + " · Quá hạn"];
  if (d && days <= 14) return ["warn", ST[p.status] + " · Sắp đến hạn"];
  return ["gray", ST[p.status]];
}
export function stats() {
  const f = F(), P = f.plans, paid = P.filter(p => p.status === "paid"), un = P.filter(p => p.status !== "paid"), yr = y => un.filter(p => GRP[p.grp]?.y === y);
  const acc = fn => f.accounts.filter(a => fn(a.type)).reduce((n, a) => n + toMinor(accBalance(a)), 0) / 100;
  const manual = major(f.transactions.filter(t => t.type === "expense" && !t.planId).reduce((n, t) => n + toMinor(t.amount), 0));
  const debts = major(f.debts.filter(d => d.kind === "borrow").reduce((n, d) => n + toMinor(left(d)), 0));
  return { bank: acc(t => t !== "cash"), cash: acc(t => t === "cash"), spent: (f.historicalSpent || 0) + sumP(paid) + manual, paid: sumP(paid), un: sumP(un), d26: sumP(yr(2026)), p27: sumP(yr(2027)), debts, e27: sumP(yr(2027)) + debts };
}
const topN = a => { const s = a.filter(x => x.v > 0).sort((p, q) => q.v - p.v), r = s.slice(6).reduce((n, x) => n + x.v, 0); return r ? [...s.slice(0, 6), { k: "Khác", v: r }] : s.slice(0, 6); };
const donutCard = (t, arr) => { const it = topN(arr); return fp(t, it.length ? `<div class="f-al">${donut(it)}<div style="flex:1">${it.map((s, i) => `<div class="f-row"><span><i class="dot" style="background:${PALETTE[i % 8]}"></i>${esc(s.k)}</span><b>${short(s.v)}</b></div>`).join("")}</div></div>` : `<p class="mute">Chưa có dữ liệu.</p>`); };
const prog = (l, a, b) => `<div class="f-row"><span>${l}</span><b>${b ? Math.round(a / b * 100) : 0}%</b></div><div class="bar"><i style="width:${b ? Math.min(100, a / b * 100) : 0}%"></i></div><small class="mute">${money(a)} / ${money(b)}</small>`;

function visible(p) {
  const q = F().ui.filters, g = GRP[p.grp] || GRP.b0;
  return (!q.q || p.name.toLowerCase().includes(q.q.toLowerCase())) && (!q.cat || p.cat === q.cat) && (!q.status || p.status === q.status) && (!q.year || String(g.y) === q.year) && (!q.month || g.m.includes(+q.month));
}
export function plansView() {
  const f = F(), U = f.ui, F_ = U.filters;
  const active = f.plans.filter(p => p.status !== "paid");
  const list = active.filter(visible);
  const PRI = { Cao: "bad", "Trung bình": "warn", Thấp: "gray" };
  const rows = list.map(p => {
    const [lv, lb] = level(p), pri = p.priority || "Trung bình";
    return `<tr>
      <td><b>${esc(p.name)}</b><div class="mute" style="font-size:12px">${esc(p.cat)}${p.note ? " · " + esc(p.note) : ""}</div></td>
      <td><b>${money(p.amount)}</b></td>
      <td>${esc(p.date || p.dateText || GRP[p.grp]?.t || "—")}</td>
      <td><span class="chip ${PRI[pri] || "gray"}">${esc(pri)}</span></td>
      <td><span class="chip ${lv}">${lb}</span></td>
      <td style="white-space:nowrap"><span class="f-act"><span data-a="plPay" data-id="${p.id}">✓ Hoàn thành</span><span data-a="plEdit" data-id="${p.id}">Sửa</span><span class="x" data-a="plDel" data-id="${p.id}">Xóa</span></span></td>
    </tr>`;
  }).join("");

  return `<div class="f-g2" style="margin-bottom:12px">
    <div class="fp"><div class="fp-t">Tổng tiền dự kiến chi</div><div class="fp-n">${money(sumP(active))}</div></div>
    <div class="fp"><div class="fp-t">Số kế hoạch đang chờ</div><div class="fp-n">${active.length}</div></div>
  </div>
  <div class="pl-bar"><button class="btn pri" data-a="plAdd">＋ Thêm kế hoạch / đồ cần mua</button><input class="in" data-f="q" placeholder="Tìm kế hoạch..." value="${esc(F_.q || "")}"/>
    <select class="in" data-f="cat"><option value="">Mọi nhóm</option>${CATS.map(x => `<option ${F_.cat === x ? "selected" : ""}>${x}</option>`).join("")}</select>
    <select class="in" data-f="status"><option value="">Mọi trạng thái</option>${opt({ unpaid: ST.unpaid, deposit: ST.deposit, postponed: ST.postponed }, F_.status)}</select>
    <button class="btn" data-a="plClear">Xóa lọc</button></div>
  <div class="fp">${list.length ? `<table class="f-tbl"><thead><tr><th>Tên món đồ / kế hoạch</th><th>Số tiền dự kiến</th><th>Thời gian dự kiến</th><th>Ưu tiên</th><th>Trạng thái</th><th></th></tr></thead><tbody>${rows}</tbody></table>`
    : `<p class="mute" style="padding:10px 0">${active.length ? "Không có kế hoạch khớp bộ lọc." : "Chưa có kế hoạch chi nào. Các kế hoạch đã hoàn thành được lưu ở tab HISTORY."}</p>`}</div>`;
}

export function debtsView() {
  const f = F(), D = f.debts, active = D.filter(d => left(d) > 0), tot = D.reduce((n, d) => n + toMinor(d.principal), 0) / 100, pd = D.reduce((n, d) => n + toMinor(d.paid), 0) / 100, t = todayStr();
  const rows = active.map(d => {
    const l = left(d), st = d.due && d.due < t ? ["bad", "Quá hạn"] : ["gray", "Đang nợ"];
    const histRow = f.ui.hist[d.id] ? `<tr><td colspan="7" style="background:rgba(255,255,255,.02);padding:8px 12px">${d.history.map(h => `<div class="f-row"><span>${esc(h.date)} <small class="mute">${accName(h.accountId)}</small></span><span><b>${money(h.amount)}</b> <small class="x" data-a="dbRepDel" data-id="${d.id}" data-h="${h.id}">xóa</small></span></div>`).join("") || `<small class="mute">Chưa có lần trả nào.</small>`}</td></tr>` : "";
    return `<tr>
      <td><b>${esc(d.party)}</b>${d.note ? `<div class="mute" style="font-size:12px">${esc(d.note)}</div>` : ""}</td>
      <td>${money(d.principal)}</td>
      <td class="pos">${money(d.paid)}</td>
      <td class="neg"><b>${money(l)}</b></td>
      <td>${esc(d.due || d.dueNote || "—")}</td>
      <td><span class="chip ${st[0]}">${st[1]}</span></td>
      <td style="white-space:nowrap"><span class="f-act"><span data-a="dbRepay" data-id="${d.id}">Trả nợ</span><span data-a="dbHist" data-id="${d.id}">Lịch sử (${d.history.length})</span><span data-a="dbEdit" data-id="${d.id}">Sửa</span><span class="x" data-a="dbDel" data-id="${d.id}">Xóa</span></span></td>
    </tr>${histRow}`;
  }).join("");

  return `<div class="f-three" style="display:grid;gap:14px;margin-bottom:12px"><div class="fp"><div class="fp-t">Tổng nợ gốc</div><div class="fp-n">${money(tot)}</div></div><div class="fp"><div class="fp-t">Đã thanh toán</div><div class="fp-n pos">${money(pd)}</div></div><div class="fp"><div class="fp-t">Còn nợ</div><div class="fp-n neg">${money(tot - pd)}</div></div></div>
  <div class="pl-bar"><button class="btn pri" data-a="dbAdd">＋ Thêm khoản nợ</button></div>
  <div class="fp">${active.length ? `<table class="f-tbl"><thead><tr><th>Tên khoản nợ</th><th>Tổng số tiền</th><th>Đã thanh toán</th><th>Còn nợ</th><th>Hạn thanh toán</th><th>Trạng thái</th><th></th></tr></thead><tbody>${rows}</tbody></table>`
    : `<p class="mute" style="padding:10px 0">Không có khoản đang nợ. Các khoản đã thanh toán hết được lưu ở tab HISTORY.</p>`}</div>`;
}

export function modalHtml() {
  const f = F(), m = f.ui.modal; if (!m) return "";
  const A = o => `<option value="">— Không dùng tài khoản —</option>` + f.accounts.map(a => `<option value="${a.id}" ${a.id === o ? "selected" : ""}>${esc(a.name)} (${money(accBalance(a))})</option>`).join("");
  const inp = (id, ph, v = "", ty = "text", x = "") => `<input id="${id}" class="in" type="${ty}" placeholder="${ph}" value="${esc(v)}" ${x}/>`, box = (t, body, ok, label) => `<div class="f-modal" data-a="mClose"><div class="f-mbox" data-a="noop"><h3>${t}</h3><div class="f-form">${body}</div><div class="form"><button class="btn pri" data-a="${ok}" data-id="${m.id || ""}">${label}</button><button class="btn" data-a="mClose">Hủy</button></div></div></div>`;
  if (m.t === "plan") { const p = f.plans.find(x => x.id === m.id) || { cat: "Nhà cửa", grp: "b2", status: "unpaid", priority: "Trung bình" };
    return box(m.id ? "Sửa kế hoạch" : "Thêm kế hoạch / đồ cần mua", `${inp("pf-n", "Tên món đồ / kế hoạch", p.name)}${inp("pf-a", "Số tiền dự kiến", p.amount ?? "", "number", 'min="0" step="1"')}<label class="mute">Thời gian dự kiến${inp("pf-d", "", p.date || "", "date")}</label>${inp("pf-dx", "Hoặc ghi chú thời gian (vd Tháng 4/2027)", p.dateText || "")}
      <select id="pf-c" class="in">${CATS.map(x => `<option ${x === p.cat ? "selected" : ""}>${x}</option>`).join("")}</select><select id="pf-pri" class="in">${["Cao", "Trung bình", "Thấp"].map(x => `<option ${x === (p.priority || "Trung bình") ? "selected" : ""}>Ưu tiên: ${x}</option>`).join("")}</select><select id="pf-g" class="in">${Object.entries(GRP).map(([k, g]) => `<option value="${k}" ${k === p.grp ? "selected" : ""}>${g.t}</option>`).join("")}</select><select id="pf-s" class="in">${opt(ST, p.status === "paid" ? "unpaid" : p.status)}</select>${inp("pf-note", "Ghi chú", p.note || "")}`, "plSave", "Lưu"); }
  if (m.t === "pay") { const p = f.plans.find(x => x.id === m.id); if (!p) return ""; return box(`Hoàn thành: ${esc(p.name)} (dự kiến ${money(p.amount)})`, `<label class="mute">Số tiền thực tế${inp("py-amt", "Số tiền thực tế", p.amount ?? "", "number", 'min="0" step="1"')}</label><label class="mute">Ngày hoàn thành${inp("py-d", "", todayStr(), "date")}</label><label class="mute">Trừ từ tài khoản (tuỳ chọn)<select id="py-a" class="in">${A("")}</select></label>`, "plPayOk", "Xác nhận hoàn thành"); }
  if (m.t === "debt") { const d = f.debts.find(x => x.id === m.id) || {}; return box(m.id ? "Sửa khoản nợ" : "Thêm khoản nợ", `${inp("db-p", "Chủ nợ / nội dung", d.party || "")}${inp("db-a", "Số tiền nợ", d.principal ?? "", "number", 'min="0"')}<label class="mute">Hạn trả (tuỳ chọn)${inp("db-d", "", d.due || "", "date")}</label>${inp("db-dn", "Ghi chú hạn (vd Tháng 1–3/2027)", d.dueNote || "")}${inp("db-n", "Ghi chú", d.note || "")}${m.id ? "" : `<label class="mute">Tiền vay nhận vào tài khoản (tuỳ chọn)<select id="db-r" class="in">${A("")}</select></label>`}`, "dbSave", "Lưu"); }
  if (m.t === "repay") { const d = f.debts.find(x => x.id === m.id); if (!d) return ""; return box(`Trả nợ: ${esc(d.party)} (còn ${money(left(d))})`, `${inp("rp-a", "Số tiền trả", "", "number", 'min="0"')}<label class="mute">Ngày trả${inp("rp-d", "", todayStr(), "date")}</label><label class="mute">Trả từ tài khoản (tuỳ chọn)<select id="rp-c" class="in">${A("")}</select></label>`, "dbRepayOk", "Ghi nhận trả nợ"); }
  return "";
}
