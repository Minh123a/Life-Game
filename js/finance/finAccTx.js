// FINANCE › Accounts (Tài khoản) + Transactions (Giao dịch) — v2.8.0
// Đọc/ghi state.finance.accounts và state.finance.transactions (không đổi cấu trúc dữ liệu cũ).
// Giao dịch sinh ra từ Kế hoạch chi / Công nợ (planId, debtId, borrow, debt_pay) bị KHÓA ở đây:
// phải sửa/xóa ở mục gốc để số liệu không lệch nhau.
import { state } from "../store.js";
import { esc } from "../views.js";
import { money, toMinor, todayStr } from "./engine.js";
import { accBalance, monthFlow } from "./finData.js";

const F = () => state.finance;
const v = id => (document.getElementById(id)?.value ?? "").trim();
const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
const bad = m => { alert(m); return "skip"; };

const ACC_TYPES = { cash: "Tiền mặt", bank: "Ngân hàng", ewallet: "Ví điện tử" };
const ACC_ICON = { cash: "💵", bank: "🏦", ewallet: "📱" };
const TX_TYPES = { income: "Thu nhập", expense: "Chi tiêu", transfer: "Chuyển tiền", borrow: "Vay tiền", debt_pay: "Trả nợ" };
const EDITABLE = ["income", "expense", "transfer"];
export const CAT_IN = ["Lương", "Thưởng", "Làm thêm", "Được cho/tặng", "Hoàn tiền", "Khác"];
export const CAT_OUT = ["Sinh hoạt", "Di chuyển", "Mua sắm", "Giải trí", "Sức khỏe", "Phát sinh", "Quỹ chung", "Nhà ở", "Cưới hỏi", "Khác"];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const isLinked = t => !!(t.planId || t.debtId) || !EDITABLE.includes(t.type);
const accName = id => esc(F().accounts.find(a => a.id === id)?.name || "—");
const sumMinor = (arr, g) => arr.reduce((n, x) => n + toMinor(g(x)), 0) / 100;
const fp = (t, b, x = "") => `<div class="fp ${x}"><div class="fp-t">${t}</div>${b}</div>`;
const opt = (o, sel) => Object.entries(o).map(([k, l]) => `<option value="${k}" ${k === sel ? "selected" : ""}>${l}</option>`).join("");
const txCount = id => F().transactions.filter(t => t.accountId === id || t.toAccountId === id).length;

// ───────────────────────── ACCOUNTS ─────────────────────────
export function accountsView() {
  const list = F().accounts;
  const total = sumMinor(list, accBalance);
  const head = `<div class="tx-bar"><button class="btn pri" data-a="accAdd">＋ Thêm tài khoản</button></div>`;
  if (!list.length) return head + fp("Chưa có tài khoản", `<p class="mute" style="margin:6px 0">Hãy thêm tiền mặt, tài khoản ngân hàng hoặc ví điện tử để bắt đầu ghi giao dịch. Số dư đầu kỳ là số tiền đang có <b>trước khi</b> ghi giao dịch trong app.</p>`);
  const cards = list.map(a => {
    const b = accBalance(a), n = txCount(a.id);
    return `<div class="fp ax-card"><div class="ax-h"><span class="ax-ic">${ACC_ICON[a.type] || "💳"}</span><div><b>${esc(a.name)}</b><div class="mute">${ACC_TYPES[a.type] || "Khác"}</div></div></div>
      <div class="fp-n ${b < 0 ? "neg" : ""}" style="margin:10px 0 2px">${money(b)}</div>
      <div class="mute" style="font-size:12px">Số dư đầu kỳ ${money(a.balance)} · ${n} giao dịch</div>
      <div class="f-act" style="margin-top:10px"><span data-a="accTx" data-id="${a.id}">Xem giao dịch</span><span data-a="accEdit" data-id="${a.id}">Sửa</span><span class="x" data-a="accDel" data-id="${a.id}">Xóa</span></div></div>`;
  }).join("");
  return head + `<div class="f-grid f-two">${fp("Tổng tiền các tài khoản", `<div class="fp-big ${total < 0 ? "neg" : ""}">${money(total)}</div>`)}${fp("Số tài khoản", `<div class="fp-big">${list.length}</div>`)}</div><div class="ax-grid">${cards}</div>`;
}

// ───────────────────────── TRANSACTIONS ─────────────────────────
function filtered() {
  const q = F().ui.filters || {}, s = (q.tq || "").toLowerCase();
  return F().transactions.map((t, i) => ({ t, i })).filter(({ t }) =>
    (!q.tt || t.type === q.tt) && (!q.ta || t.accountId === q.ta || t.toAccountId === q.ta) && (!q.tm || String(t.date).slice(0, 7) === q.tm) &&
    (!s || `${t.category || ""} ${t.note || ""} ${accNameRaw(t.accountId)} ${accNameRaw(t.toAccountId)}`.toLowerCase().includes(s))
  ).sort((x, y) => (String(y.t.date).localeCompare(String(x.t.date))) || (y.i - x.i)).map(x => x.t);
}
const accNameRaw = id => F().accounts.find(a => a.id === id)?.name || "";

function txRow(t) {
  const plus = t.type === "income" || t.type === "borrow", minus = t.type === "expense" || t.type === "debt_pay";
  const where = t.type === "transfer" ? `${accName(t.accountId)} → ${accName(t.toAccountId)}` : accName(t.accountId);
  const act = isLinked(t)
    ? `<span class="f-tag">${t.planId ? "Kế hoạch" : t.debtId ? "Công nợ" : "Hệ thống"}</span>`
    : `<span data-a="txEdit" data-id="${t.id}">Sửa</span><span class="x" data-a="txRemove" data-id="${t.id}">Xóa</span>`;
  return `<tr>
    <td style="white-space:nowrap">${esc(t.date)}</td>
    <td><span class="chip ${plus ? "ok" : minus ? "bad" : "gray"}">${TX_TYPES[t.type] || esc(t.type)}</span></td>
    <td><b>${esc(t.note || t.category || TX_TYPES[t.type] || "—")}</b><div class="mute" style="font-size:11px">${where}</div></td>
    <td>${esc(t.category || "—")}</td>
    <td class="${plus ? "pos" : minus ? "neg" : ""}" style="white-space:nowrap"><b>${plus ? "+" : minus ? "−" : ""}${money(t.amount)}</b></td>
    <td style="white-space:nowrap"><div class="f-act">${act}</div></td>
  </tr>`;
}

export function transactionsView() {
  const f = F(), q = f.ui.filters || {}, ym = todayStr().slice(0, 7), mf = monthFlow(ym);
  const all = filtered(), lim = f.ui.txLimit || 100, shown = all.slice(0, lim);
  const inc = sumMinor(all.filter(t => t.type === "income"), t => t.amount), out = sumMinor(all.filter(t => t.type === "expense"), t => t.amount);
  const hasF = ["tq", "tt", "ta", "tm"].some(k => q[k]);
  const bar = `<div class="tx-bar"><button class="btn pri" data-a="txAdd">＋ Thêm giao dịch</button><button class="btn" data-a="gridOpen">▦ Nhập dạng bảng</button>
    <input class="in" data-f="tq" placeholder="Tìm nội dung, danh mục..." value="${esc(q.tq || "")}"/>
    <select class="in" data-f="tt"><option value="">Mọi loại</option>${opt(TX_TYPES, q.tt)}</select>
    <select class="in" data-f="ta"><option value="">Mọi tài khoản</option>${f.accounts.map(a => `<option value="${a.id}" ${q.ta === a.id ? "selected" : ""}>${esc(a.name)}</option>`).join("")}</select>
    <input class="in" type="month" data-f="tm" value="${esc(q.tm || "")}"/>${hasF ? `<button class="btn" data-a="txClearF">Xóa lọc</button>` : ""}</div>`;
  const kp = `<div class="f-grid f-three">${fp("Thu tháng này", `<div class="fp-n pos">${money(mf.income)}</div>`)}${fp("Chi tháng này", `<div class="fp-n neg">${money(mf.expense)}</div>`)}${fp("Chênh lệch tháng này", `<div class="fp-n ${mf.income - mf.expense < 0 ? "neg" : "pos"}">${money(mf.income - mf.expense)}</div>`)}</div>`;
  if (!f.transactions.length) return bar + kp + fp("Chưa có giao dịch", `<p class="mute" style="margin:6px 0">${f.accounts.length ? "Bấm “＋ Thêm giao dịch” để ghi khoản thu, chi hoặc chuyển tiền đầu tiên." : "Bạn cần tạo ít nhất một tài khoản (tab PLAN) trước khi ghi giao dịch."}</p>`);
  const sub = `<div class="mute" style="margin:2px 0 8px">${all.length} giao dịch${hasF ? " (theo bộ lọc)" : ""} · Thu <b class="pos">${money(inc)}</b> · Chi <b class="neg">${money(out)}</b> · Chênh lệch <b>${money(inc - out)}</b></div>`;
  const table = shown.length ? `<table class="f-tbl"><thead><tr><th>Ngày</th><th>Loại</th><th>Nội dung</th><th>Danh mục</th><th>Số tiền</th><th></th></tr></thead><tbody>${shown.map(txRow).join("")}</tbody></table>` : `<p class="mute">Không có giao dịch nào khớp bộ lọc.</p>`;
  const more = all.length > lim ? `<div style="text-align:center;margin-top:10px"><button class="btn" data-a="txMore">Xem thêm (${all.length - lim})</button></div>` : "";
  return bar + kp + fp("Danh sách giao dịch", sub + table + more);
}

// ───────────────────────── HỘP THOẠI ─────────────────────────
export function accTxModal() {
  const f = F(), m = f.ui.modal; if (!m || (m.t !== "acc" && m.t !== "tx")) return "";
  const inp = (id, ph, val = "", ty = "text", x = "") => `<input id="${id}" class="in" type="${ty}" placeholder="${ph}" value="${esc(val)}" ${x}/>`;
  const box = (t, body, ok, label) => `<div class="f-modal" data-a="mClose"><div class="f-mbox" data-a="noop"><h3>${t}</h3>${body}<div class="form" style="margin-top:12px"><button class="btn pri" data-a="${ok}" data-id="${m.id || ""}">${label}</button><button class="btn" data-a="mClose">Hủy</button></div></div></div>`;
  if (m.t === "acc") {
    const a = f.accounts.find(x => x.id === m.id) || { type: "bank" };
    return box(m.id ? "Sửa tài khoản" : "Thêm tài khoản", `<div class="f-form">${inp("ac-n", "Tên tài khoản (vd Vietcombank)", a.name || "")}<select id="ac-t" class="in">${opt(ACC_TYPES, a.type)}</select>
      <label class="mute" style="grid-column:1/-1">Số dư đầu kỳ — số tiền có sẵn trước khi ghi giao dịch trong app${inp("ac-b", "0", a.balance ?? "", "number", 'step="any"')}</label></div>`, "accSave", "Lưu");
  }
  if (!f.accounts.length) return `<div class="f-modal" data-a="mClose"><div class="f-mbox" data-a="noop"><h3>Thêm giao dịch</h3><p class="mute">Bạn chưa có tài khoản nào. Hãy tạo tài khoản trước.</p><div class="form" style="margin-top:12px"><button class="btn pri" data-a="accAdd">Tạo tài khoản</button><button class="btn" data-a="mClose">Đóng</button></div></div></div>`;
  const d = m.d || {}, type = d.type || "expense";
  const accs = sel => f.accounts.map(a => `<option value="${a.id}" ${a.id === sel ? "selected" : ""}>${esc(a.name)} (${money(accBalance(a))})</option>`).join("");
  const cats = (type === "income" ? CAT_IN : CAT_OUT).map(c => `<option value="${c}"></option>`).join("");
  const seg = `<div class="f-seg2" style="margin-bottom:10px">${EDITABLE.map(k => `<b class="${k === type ? "on" : ""}" data-a="txType" data-t="${k}">${TX_TYPES[k]}</b>`).join("")}</div>`;
  return box(m.id ? "Sửa giao dịch" : "Thêm giao dịch", `${seg}<div class="f-form">${inp("tx-a", "Số tiền", d.amount ?? "", "number", 'min="0" step="any"')}<label class="mute">Ngày${inp("tx-d", "", d.date || todayStr(), "date")}</label>
    <label class="mute">${type === "transfer" ? "Từ tài khoản" : "Tài khoản"}<select id="tx-ac" class="in">${accs(d.acc)}</select></label>
    ${type === "transfer" ? `<label class="mute">Đến tài khoản<select id="tx-to" class="in">${accs(d.to)}</select></label>` : `<label class="mute">Danh mục<input id="tx-c" class="in" list="tx-cats" placeholder="Chọn hoặc tự nhập" value="${esc(d.cat || "")}"/><datalist id="tx-cats">${cats}</datalist></label>`}
    <label class="mute" style="grid-column:1/-1">Ghi chú${inp("tx-n", "Ghi chú (tuỳ chọn)", d.note || "")}</label></div>`, "txSave", "Lưu");
}

// ───────────────────────── HÀNH ĐỘNG ─────────────────────────
// Trả về: undefined = không phải việc của file này · true = vẽ lại · "skip" = đã xử lý, không vẽ lại
export function accTxAction(a, t) {
  const f = F(), U = f.ui, id = t.dataset.id;
  switch (a) {
    case "accAdd": U.modal = { t: "acc" }; return true;
    case "accEdit": if (!f.accounts.some(x => x.id === id)) return "skip"; U.modal = { t: "acc", id }; return true;
    case "accSave": {
      if (!v("ac-n")) return bad("Vui lòng nhập tên tài khoản.");
      const b = parseFloat(v("ac-b") || "0"); if (isNaN(b)) return bad("Số dư đầu kỳ không hợp lệ.");
      const o = { name: v("ac-n"), type: ACC_TYPES[v("ac-t")] ? v("ac-t") : "bank", balance: b }, ac = id && f.accounts.find(x => x.id === id);
      if (ac) Object.assign(ac, o); else f.accounts.push({ id: "a" + uid(), ...o });
      U.modal = null; return true;
    }
    case "accDel": {
      const ac = f.accounts.find(x => x.id === id); if (!ac) return "skip";
      const used = txCount(id) + f.plans.filter(p => p.accountId === id).length + f.debts.reduce((n, d) => n + (d.history || []).filter(h => h.accountId === id).length, 0);
      if (used) return bad(`Tài khoản "${ac.name}" đang có ${used} giao dịch/khoản liên quan nên chưa thể xóa. Hãy xóa hoặc chuyển các giao dịch đó trước.`);
      if (!confirm(`Xóa tài khoản "${ac.name}"? Không thể hoàn tác.`)) return "skip";
      f.accounts = f.accounts.filter(x => x.id !== id); return true;
    }
    case "accTx": f.ui.filters = { ...(f.ui.filters || {}), ta: id }; f.tab = "transactions"; U.modal = null; return true;
    case "txAdd": U.modal = { t: "tx", d: { type: "expense", date: todayStr(), acc: f.accounts[0]?.id || "", to: f.accounts[1]?.id || "" } }; return true;
    case "txEdit": {
      const x = f.transactions.find(r => r.id === id); if (!x) return "skip";
      if (isLinked(x)) return bad("Giao dịch này sinh ra từ Kế hoạch chi hoặc Công nợ. Hãy sửa ở mục đó.");
      U.modal = { t: "tx", id, d: { type: x.type, amount: x.amount, date: x.date, cat: x.category || "", note: x.note || "", acc: x.accountId, to: x.toAccountId || "" } }; return true;
    }
    case "txType": { // đổi loại: giữ lại những gì đã gõ
      const m = U.modal; if (!m || m.t !== "tx") return "skip";
      m.d = { ...m.d, type: EDITABLE.includes(t.dataset.t) ? t.dataset.t : "expense", amount: v("tx-a"), date: v("tx-d"), cat: v("tx-c"), note: v("tx-n"), acc: v("tx-ac") || m.d?.acc, to: v("tx-to") || m.d?.to };
      return true;
    }
    case "txSave": {
      const m = U.modal; if (!m || m.t !== "tx") return "skip";
      const type = m.d?.type || "expense", amt = parseFloat(v("tx-a")), date = v("tx-d"), from = f.accounts.find(x => x.id === v("tx-ac")), toId = type === "transfer" ? v("tx-to") : "";
      if (!EDITABLE.includes(type)) return bad("Loại giao dịch không hợp lệ.");
      if (!(amt > 0)) return bad("Số tiền phải lớn hơn 0.");
      if (!DATE_RE.test(date)) return bad("Vui lòng chọn ngày hợp lệ.");
      if (!from) return bad("Hãy chọn tài khoản.");
      if (type === "transfer" && (!f.accounts.some(x => x.id === toId) || toId === from.id)) return bad("Chuyển tiền cần hai tài khoản khác nhau.");
      if (type !== "income") { // số dư sau giao dịch (không tính chính giao dịch đang sửa)
        const keep = f.transactions; f.transactions = keep.filter(r => r.id !== id);
        const after = accBalance(from) - amt; f.transactions = keep;
        if (after < 0 && !confirm("Số dư tài khoản sẽ âm. Vẫn lưu giao dịch này?")) return "skip";
      }
      const o = { date, type, amount: amt, accountId: from.id, toAccountId: toId, category: type === "transfer" ? "" : v("tx-c"), note: v("tx-n") };
      const x = id && f.transactions.find(r => r.id === id);
      if (x) { if (isLinked(x)) return bad("Giao dịch này không sửa được ở đây."); Object.assign(x, o); } else f.transactions.push({ id: "t" + uid(), ...o });
      U.modal = null; return true;
    }
    case "txRemove": {
      const x = f.transactions.find(r => r.id === id); if (!x) return "skip";
      if (isLinked(x)) return bad("Giao dịch này sinh ra từ Kế hoạch chi hoặc Công nợ. Hãy hoàn tác/xóa ở mục đó để số liệu không bị lệch.");
      if (!confirm("Xóa giao dịch này? Số dư tài khoản sẽ được tính lại.")) return "skip";
      f.transactions = f.transactions.filter(r => r.id !== id); return true;
    }
    case "txClearF": { const q = { ...(f.ui.filters || {}) }; ["tq", "tt", "ta", "tm"].forEach(k => delete q[k]); f.ui.filters = q; U.txLimit = 100; return true; }
    case "txMore": U.txLimit = (U.txLimit || 100) + 100; return true;
  }
  return undefined;
}
