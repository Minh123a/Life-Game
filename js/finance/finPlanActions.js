import { state } from "../store.js";
import { toMinor } from "./engine.js";
import { accBalance } from "./finData.js";
import { left, GRP, CATS } from "./finPlans.js";
const f = () => state.finance, v = id => (document.getElementById(id)?.value ?? "").trim();
const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
const bad = m => { alert(m); return "skip"; };
const money0 = x => Math.round(Number(x) || 0);
function save(name, text, type) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); }
const csv = rows => "\ufeff" + rows.map(r => r.map(c => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
const sync = d => { d.paid = d.history.reduce((n, h) => n + toMinor(h.amount), 0) / 100; };
const dropTx = id => { if (id) f().transactions = f().transactions.filter(t => t.id !== id); };
const negOk = (accId, amt) => { const a = f().accounts.find(x => x.id === accId); return !a || accBalance(a) - amt >= 0 || confirm("Số dư tài khoản sẽ âm. Vẫn tiếp tục?"); };

export function importFinance(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const o = JSON.parse(r.result), src = o.finance || o; if (!src || typeof src !== "object" || !Array.isArray(src.plans || [])) throw 0;
      let add = 0, dup = 0;
      ["accounts", "transactions", "plans", "debts", "vaults", "goals", "recurring", "budgets", "assets"].forEach(k => {
        const have = new Set([...f()[k]].flatMap(x => [x.id, x.seedKey].filter(Boolean)));
        (src[k] || []).forEach(x => { if (!x || typeof x !== "object") return; if (have.has(x.id) || (x.seedKey && have.has(x.seedKey))) { dup++; return; } f()[k].push({ ...x, id: x.id || uid() }); add++; });
      });
      f().seeded = [...new Set([...(f().seeded || []), ...(src.seeded || [])])];
      if (f().historicalSpent == null && src.historicalSpent != null) f().historicalSpent = src.historicalSpent;
      f().ui.modal = null; alert(`Đã nhập ${add} mục mới, bỏ qua ${dup} mục đã có.`); document.dispatchEvent(new Event("fin-changed"));
    } catch { alert("File JSON không hợp lệ (cần file xuất từ Finance)."); }
  };
  r.readAsText(file);
}

export function planAction(a, t) {
  const F = f(), U = F.ui, id = t.dataset.id;
  const plan = () => F.plans.find(p => p.id === id), debt = () => F.debts.find(d => d.id === id);
  switch (a) {
    case "noop": return "skip";
    case "mClose": U.modal = null; return true;
    case "plAdd": U.modal = { t: "plan" }; return true;
    case "plEdit": U.modal = { t: "plan", id }; return true;
    case "plPay": U.modal = { t: "pay", id }; return true;
    case "plToggle": U.collapsed[t.dataset.g] = !U.collapsed[t.dataset.g]; return true;
    case "plClear": U.filters = {}; return true;
    case "plSave": {
      const amount = parseFloat(v("pf-a")); if (!v("pf-n")) return bad("Vui lòng nhập tên khoản chi."); if (!(amount > 0)) return bad("Số tiền phải lớn hơn 0.");
      const pri = v("pf-pri").replace(/^Ưu tiên:\s*/, "") || "Trung bình";
      const o = { name: v("pf-n"), amount, date: v("pf-d"), dateText: v("pf-dx"), cat: CATS.includes(v("pf-c")) ? v("pf-c") : "Khác", priority: pri, grp: GRP[v("pf-g")] ? v("pf-g") : "b0", status: v("pf-s") || "unpaid", note: v("pf-note") };
      const p = id && plan(); if (p) Object.assign(p, o); else F.plans.push({ id: "p" + uid(), paidDate: "", accountId: "", ...o }); U.modal = null; return true;
    }
    case "plPayOk": {
      const p = plan(), acc = v("py-a"), date = v("py-d") || new Date().toISOString().slice(0, 10); if (!p) return "skip";
      const actualAmt = parseFloat(v("py-amt")); if (!(actualAmt > 0)) return bad("Số tiền thực tế phải lớn hơn 0.");
      if (acc && !negOk(acc, actualAmt)) return "skip";
      if (acc) { const tx = { id: "t" + uid(), date, type: "expense", amount: actualAmt, accountId: acc, category: p.cat, note: p.name, planId: p.id }; F.transactions.push(tx); p.txId = tx.id; }
      Object.assign(p, { status: "paid", paidDate: date, actualAmount: actualAmt, accountId: acc }); U.modal = null; return true;
    }
    case "plUnpay": { const p = plan(); if (!p || !confirm("Hoàn tác thanh toán? Giao dịch liên kết (nếu có) sẽ bị xóa.")) return "skip"; dropTx(p.txId); Object.assign(p, { status: "unpaid", paidDate: "", accountId: "", txId: "" }); return true; }
    case "plDel": { const p = plan(); if (!p || !confirm(`Xóa "${p.name}"? Không thể hoàn tác.`)) return "skip"; dropTx(p.txId); F.plans = F.plans.filter(x => x.id !== id); return true; }
    case "dbAdd": U.modal = { t: "debt" }; return true;
    case "dbEdit": U.modal = { t: "debt", id }; return true;
    case "dbRepay": U.modal = { t: "repay", id }; return true;
    case "dbHist": U.hist[id] = !U.hist[id]; return true;
    case "dbSave": {
      const amount = parseFloat(v("db-a")); if (!v("db-p")) return bad("Vui lòng nhập chủ nợ/nội dung."); if (!(amount > 0)) return bad("Số tiền nợ phải lớn hơn 0.");
      const o = { party: v("db-p"), principal: amount, due: v("db-d"), dueNote: v("db-dn"), note: v("db-n") }, d = id && debt();
      if (d) { if (amount < toMinor(d.paid) / 100) return bad("Số nợ không thể nhỏ hơn số đã trả."); Object.assign(d, o); }
      else { const nd = { id: "d" + uid(), kind: "borrow", paid: 0, history: [], ...o }; F.debts.push(nd); if (v("db-r")) F.transactions.push({ id: "t" + uid(), date: new Date().toISOString().slice(0, 10), type: "borrow", amount, accountId: v("db-r"), category: "Vay tiền", note: o.party, debtId: nd.id }); }
      U.modal = null; return true;
    }
    case "dbRepayOk": {
      const d = debt(), amt = parseFloat(v("rp-a")), acc = v("rp-c"); if (!d) return "skip";
      if (!(amt > 0)) return bad("Số tiền trả phải lớn hơn 0."); if (toMinor(amt) > toMinor(left(d))) return bad("Số tiền trả vượt quá số còn nợ.");
      if (acc && !negOk(acc, amt)) return "skip";
      const h = { id: "h" + uid(), date: v("rp-d") || new Date().toISOString().slice(0, 10), amount: amt, accountId: acc };
      if (acc) { const tx = { id: "t" + uid(), date: h.date, type: "debt_pay", amount: amt, accountId: acc, category: "Trả nợ", note: d.party, debtId: d.id }; F.transactions.push(tx); h.txId = tx.id; }
      d.history.push(h); sync(d); U.modal = null; return true;
    }
    case "dbRepDel": { const d = debt(); if (!d || !confirm("Xóa lần trả nợ này?")) return "skip"; const h = d.history.find(x => x.id === t.dataset.h); dropTx(h?.txId); d.history = d.history.filter(x => x.id !== t.dataset.h); sync(d); return true; }
    case "dbDel": { const d = debt(); if (!d || !confirm(`Xóa khoản nợ "${d.party}" và lịch sử trả nợ? Không thể hoàn tác.`)) return "skip"; d.history.forEach(h => dropTx(h.txId)); F.transactions = F.transactions.filter(x => x.debtId !== d.id); F.debts = F.debts.filter(x => x.id !== id); return true; }
    case "fExpJson": { const { ui, ...rest } = F; save(`life-game-finance-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ version: 1, app: "life-game-finance", exportedAt: new Date().toISOString(), finance: rest }, null, 2), "application/json"); return "skip"; }
    case "fExpCsv": {
      save(`khoan-chi-${new Date().toISOString().slice(0, 10)}.csv`, csv([["ID", "Tên", "Số tiền", "Ngày", "Ngày gốc", "Nhóm", "Giai đoạn", "Trạng thái", "Ngày thanh toán", "Ghi chú"], ...F.plans.map(p => [p.id, p.name, p.amount, p.date, p.dateText, p.cat, GRP[p.grp]?.t, p.status, p.paidDate, p.note])]), "text/csv");
      save(`cong-no-${new Date().toISOString().slice(0, 10)}.csv`, csv([["ID", "Nội dung", "Nợ gốc", "Đã trả", "Còn nợ", "Hạn", "Ghi chú"], ...F.debts.map(d => [d.id, d.party, d.principal, d.paid, left(d), d.due || d.dueNote, d.note])]), "text/csv"); return "skip";
    }
    case "fImpJson": document.getElementById("fin-imp")?.click(); return "skip";
  }
  return undefined;
}
