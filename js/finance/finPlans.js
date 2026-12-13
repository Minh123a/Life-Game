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
  const f = F(), U = f.ui, S = stats(), P = f.plans, c = (l, v, s = "") => `<div class="fp"><div class="fp-t">${l}</div><div class="fp-n">${v}</div>${s ? `<small class="mute">${s}</small>` : ""}</div>`;
  const cat = k => P.filter(p => p.cat === k), pd = l => sumP(l.filter(p => p.status === "paid")), sn = l => sumP(l), snap = f.legacySnapshot;
  const net = S.bank + S.cash - S.debts, F_ = U.filters;
  const diff = (a, b) => { const d = a - b; return `<b class="${d === 0 ? "" : "neg"}">${d === 0 ? "khớp" : (d > 0 ? "+" : "-") + money(Math.abs(d))}</b>`; };
  const groups = Object.keys(GRP).map(g => {
    const all = P.filter(p => p.grp === g), list = all.filter(visible); if (!all.length) return "";
    const col = U.collapsed[g];
    return `<div class="fp pl-g"><div class="pl-h" data-a="plToggle" data-g="${g}"><span>${col ? "▸" : "▾"} <b>${GRP[g].t}</b> <small class="mute">${list.length}/${all.length} khoản</small></span><span class="mute">Tổng <b>${money(sumP(all))}</b> · Đã trả <b class="pos">${money(pd(all))}</b> · Còn <b class="neg">${money(sumP(all) - pd(all))}</b></span></div>
      ${col ? "" : list.map(p => { const [lv, lb] = level(p); return `<div class="pl-row"><span class="pl-d">${esc(p.dateText || "—")}</span><span class="pl-n">${esc(p.name)}<small class="mute">${esc(p.cat)}${p.note ? " · " + esc(p.note) : ""}${p.paidDate ? " · trả " + esc(p.paidDate) : ""}</small></span><b>${money(p.amount)}</b><span class="chip ${lv}">${lb}</span>
        <span class="f-act">${p.status === "paid" ? `<span data-a="plUnpay" data-id="${p.id}">Hoàn tác</span>` : `<span data-a="plPay" data-id="${p.id}">✓ Thanh toán</span>`}<span data-a="plEdit" data-id="${p.id}">Sửa</span><span class="x" data-a="plDel" data-id="${p.id}">Xóa</span></span></div>`; }).join("") || `<p class="mute" style="padding:8px">Không có khoản nào khớp bộ lọc.</p>`}</div>`;
  }).join("");
  const dl = f.debts.filter(d => d.kind === "borrow");
  const per = ["b1", "b2", "b4", "b5"].map(g => ({ g, tot: sumP(P.filter(p => p.grp === g)), pd: pd(P.filter(p => p.grp === g)) })), mx = Math.max(1, ...per.map(x => x.tot));
  return `<div class="f-five">${c("Tiền trong tài khoản", money(S.bank), "ngân hàng + ví")}${c("Tiền mặt", money(S.cash))}${c("Đã tiêu", money(S.spent), "lịch sử + đã thanh toán + chi thủ công")}${c("Phải chi 2026", money(S.d26), "chưa thanh toán")}${c("Dự kiến chi 2027", money(S.e27), `kế hoạch ${short(S.p27)} + nợ ${short(S.debts)}`)}</div>
  <details class="fp" style="margin-bottom:14px"><summary style="cursor:pointer">Đối chiếu với tổng hợp bảng cũ</summary>${snap ? `<div style="margin-top:8px">${[["Tiền trong tài khoản", snap.bank, S.bank], ["Tiền mặt", snap.cash, S.cash], ["Đã tiêu", snap.spent, S.spent], ["Phải chi 2026", snap.due2026, S.d26], ["Dự kiến chi 2027", snap.est2027, S.e27]].map(([l, a, b]) => `<div class="f-row"><span>${l}</span><span class="mute">bảng cũ ${money(a)} · hệ thống ${money(b)}</span>${diff(b, a)}</div>`).join("")}<p class="mute" style="font-size:12px">Hệ thống luôn tính từ từng khoản chi tiết. Chênh lệch nghĩa là con số tổng hợp của bảng cũ không khớp tổng các khoản chi tiết — cần bạn xác nhận khoản nào còn thiếu hoặc thừa.</p></div>` : `<p class="mute">Không có dữ liệu bảng cũ.</p>`}</details>
  <div class="f-grid f-two">${fp("Tổng hợp", row("Tiền mặt + ngân hàng", money(S.bank + S.cash)) + row("Tổng nợ phải trả", "-" + money(S.debts), "neg") + row("Tài sản ròng (tiền − nợ)", money(net), net >= 0 ? "pos" : "neg") + row("Tổng chi đã thanh toán", money(S.paid), "pos") + row("Tổng chi chưa thanh toán", money(S.un), "neg") + row("Kế hoạch tương lai (2027)", money(S.p27)))}
    ${fp("Tiến độ", prog("Kế hoạch cưới", pd(cat("Cưới hỏi")), sn(cat("Cưới hỏi"))) + `<div style="height:10px"></div>` + prog("Sửa nhà", pd(cat("Nhà cửa")), sn(cat("Nhà cửa"))))}</div>
  <div class="f-grid f-two">${donutCard("Cơ cấu chi cưới hỏi", cat("Cưới hỏi").map(p => ({ k: p.name, v: +p.amount })))}${donutCard("Cơ cấu chi nhà cửa", cat("Nhà cửa").map(p => ({ k: p.name, v: +p.amount })))}
    ${donutCard("Công nợ còn lại", dl.map(d => ({ k: d.party, v: left(d) })))}
    ${fp("Kế hoạch theo giai đoạn", `<div class="f-chart">${per.map(x => `<div class="f-col" title="${GRP[x.g].t}: ${money(x.tot)}"><div class="f-bars"><i class="pl" style="height:${x.tot / mx * 100}%"></i><i class="up" style="height:${x.pd / mx * 100}%"></i></div><small>${GRP[x.g].t.replace("Kế hoạch tháng ", "").replace("Tháng ", "T")}</small></div>`).join("")}</div><div class="f-leg"><span><i class="pl"></i> Kế hoạch</span><span><i class="up"></i> Đã trả</span></div>`)}</div>
  <div class="pl-bar"><button class="btn pri" data-a="plAdd">＋ Thêm khoản chi</button><input class="in" data-f="q" placeholder="Tìm khoản chi..." value="${esc(F_.q || "")}"/>
    <select class="in" data-f="cat"><option value="">Mọi nhóm</option>${CATS.map(x => `<option ${F_.cat === x ? "selected" : ""}>${x}</option>`).join("")}</select>
    <select class="in" data-f="status"><option value="">Mọi trạng thái</option>${opt(ST, F_.status)}</select>
    <select class="in" data-f="year"><option value="">Mọi năm</option><option ${F_.year === "2026" ? "selected" : ""}>2026</option><option ${F_.year === "2027" ? "selected" : ""}>2027</option></select>
    <select class="in" data-f="month"><option value="">Mọi tháng</option>${[...Array(12)].map((_, i) => `<option value="${i + 1}" ${F_.month === String(i + 1) ? "selected" : ""}>Tháng ${i + 1}</option>`).join("")}</select>
    <button class="btn" data-a="plClear">Xóa lọc</button></div>
  ${groups}
  <div class="fp pl-g"><div class="pl-h" data-a="finTab" data-t="debts"><span>▸ <b>Sổ nợ tháng 1-2-3/2027</b> <small class="mute">${dl.length} khoản · quản lý ở mục Debts</small></span><span class="mute">Còn nợ <b class="neg">${money(S.debts)}</b></span></div></div>`;
}

export function debtsView() {
  const f = F(), D = f.debts, tot = D.reduce((n, d) => n + toMinor(d.principal), 0) / 100, pd = D.reduce((n, d) => n + toMinor(d.paid), 0) / 100, t = todayStr();
  return `<div class="f-three" style="display:grid;gap:14px;margin-bottom:14px"><div class="fp"><div class="fp-t">Tổng nợ gốc</div><div class="fp-n">${money(tot)}</div></div><div class="fp"><div class="fp-t">Đã trả</div><div class="fp-n pos">${money(pd)}</div></div><div class="fp"><div class="fp-t">Còn nợ</div><div class="fp-n neg">${money(tot - pd)}</div></div></div>
  <div class="pl-bar"><button class="btn pri" data-a="dbAdd">＋ Thêm khoản nợ</button></div>
  <div class="fp">${D.map(d => { const l = left(d), p = d.principal ? (d.principal - l) / d.principal * 100 : 0, st = l === 0 ? ["ok", "Đã trả hết"] : d.due && d.due < t ? ["bad", "Quá hạn"] : ["gray", "Còn nợ"];
    return `<div class="pl-row db"><span class="pl-n"><b>${esc(d.party)}</b><small class="mute">${d.due ? "Hạn " + esc(d.due) : esc(d.dueNote || "")}${d.note ? " · " + esc(d.note) : ""}</small><div class="bar"><i style="width:${p}%"></i></div></span><span><b>${money(l)}</b><small class="mute"> / ${money(d.principal)}</small></span><span class="chip ${st[0]}">${st[1]}</span>
      <span class="f-act">${l > 0 ? `<span data-a="dbRepay" data-id="${d.id}">Trả nợ</span>` : ""}<span data-a="dbHist" data-id="${d.id}">Lịch sử (${d.history.length})</span><span data-a="dbEdit" data-id="${d.id}">Sửa</span><span class="x" data-a="dbDel" data-id="${d.id}">Xóa</span></span>
      ${f.ui.hist[d.id] ? `<div class="db-h">${d.history.map(h => `<div class="f-row"><span>${esc(h.date)} <small class="mute">${accName(h.accountId)}</small></span><span><b>${money(h.amount)}</b> <small class="x" data-a="dbRepDel" data-id="${d.id}" data-h="${h.id}">xóa</small></span></div>`).join("") || `<small class="mute">Chưa có lần trả nào.</small>`}</div>` : ""}</div>`; }).join("") || `<p class="mute">Chưa có khoản nợ.</p>`}</div>`;
}

export function modalHtml() {
  const f = F(), m = f.ui.modal; if (!m) return "";
  const A = o => `<option value="">— Không dùng tài khoản —</option>` + f.accounts.map(a => `<option value="${a.id}" ${a.id === o ? "selected" : ""}>${esc(a.name)} (${money(accBalance(a))})</option>`).join("");
  const inp = (id, ph, v = "", ty = "text", x = "") => `<input id="${id}" class="in" type="${ty}" placeholder="${ph}" value="${esc(v)}" ${x}/>`, box = (t, body, ok, label) => `<div class="f-modal" data-a="mClose"><div class="f-mbox" data-a="noop"><h3>${t}</h3><div class="f-form">${body}</div><div class="form"><button class="btn pri" data-a="${ok}" data-id="${m.id || ""}">${label}</button><button class="btn" data-a="mClose">Hủy</button></div></div></div>`;
  if (m.t === "plan") { const p = f.plans.find(x => x.id === m.id) || { cat: "Nhà cửa", grp: "b2", status: "unpaid" };
    return box(m.id ? "Sửa khoản chi" : "Thêm khoản chi", `${inp("pf-n", "Tên khoản chi", p.name)}${inp("pf-a", "Số tiền", p.amount ?? "", "number", 'min="0" step="1"')}<label class="mute">Ngày dự kiến${inp("pf-d", "", p.date || "", "date")}</label><label class="mute">Ngày ghi trong bảng gốc${inp("pf-dx", "vd 30/12", p.dateText || "")}</label>
      <select id="pf-c" class="in">${CATS.map(x => `<option ${x === p.cat ? "selected" : ""}>${x}</option>`).join("")}</select><select id="pf-g" class="in">${Object.entries(GRP).map(([k, g]) => `<option value="${k}" ${k === p.grp ? "selected" : ""}>${g.t}</option>`).join("")}</select><select id="pf-s" class="in">${opt(ST, p.status === "paid" ? "unpaid" : p.status)}</select>${inp("pf-note", "Ghi chú", p.note || "")}`, "plSave", "Lưu"); }
  if (m.t === "pay") { const p = f.plans.find(x => x.id === m.id); if (!p) return ""; return box(`Thanh toán: ${esc(p.name)} — ${money(p.amount)}`, `<label class="mute">Ngày thanh toán${inp("py-d", "", todayStr(), "date")}</label><label class="mute">Trừ từ tài khoản (tuỳ chọn)<select id="py-a" class="in">${A("")}</select></label>`, "plPayOk", "Xác nhận đã thanh toán"); }
  if (m.t === "debt") { const d = f.debts.find(x => x.id === m.id) || {}; return box(m.id ? "Sửa khoản nợ" : "Thêm khoản nợ", `${inp("db-p", "Chủ nợ / nội dung", d.party || "")}${inp("db-a", "Số tiền nợ", d.principal ?? "", "number", 'min="0"')}<label class="mute">Hạn trả (tuỳ chọn)${inp("db-d", "", d.due || "", "date")}</label>${inp("db-dn", "Ghi chú hạn (vd Tháng 1–3/2027)", d.dueNote || "")}${inp("db-n", "Ghi chú", d.note || "")}${m.id ? "" : `<label class="mute">Tiền vay nhận vào tài khoản (tuỳ chọn)<select id="db-r" class="in">${A("")}</select></label>`}`, "dbSave", "Lưu"); }
  if (m.t === "repay") { const d = f.debts.find(x => x.id === m.id); if (!d) return ""; return box(`Trả nợ: ${esc(d.party)} (còn ${money(left(d))})`, `${inp("rp-a", "Số tiền trả", "", "number", 'min="0"')}<label class="mute">Ngày trả${inp("rp-d", "", todayStr(), "date")}</label><label class="mute">Trả từ tài khoản (tuỳ chọn)<select id="rp-c" class="in">${A("")}</select></label>`, "dbRepayOk", "Ghi nhận trả nợ"); }
  return "";
}
