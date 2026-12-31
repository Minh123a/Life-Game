// BỘ TÍNH TOÁN FINANCE — hàm thuần, mọi tab gọi chung. Không đọc DOM, không ghi dữ liệu (trừ ensureOpening).
// Quy ước: tiền thật nằm ở accounts[] và assets[]; quỹ chỉ là phần tiền được dành riêng nên KHÔNG cộng vào tài sản.
export const TX_TYPES = ["Chi", "Thu", "Chuyển", "Trả nợ", "Vay"];
export const GROUPS = [
  { id: "fixed", name: "Cố định", cats: ["Sinh hoạt", "Nhà ở", "Di chuyển"] },
  { id: "extra", name: "Phát sinh", cats: ["Mua sắm", "Giải trí", "Gia đình", "Sức khỏe", "Khác"] },
  { id: "goal", name: "Nợ và mục tiêu", cats: ["Mừng cưới"] }
];
const n = x => Number(x) || 0;
/** Tiền mừng cưới nhận được là NỢ phải mừng lại, giữ trong quỹ GIFT_FUND. Nhận ra bằng danh mục nên không cần thêm cột trên Sheet. */
export const GIFT_FUND = "fund_muncuoi", GIFT_CAT = "Mừng cưới";
export const isGift = t => t.category === GIFT_CAT && (t.type === "Thu" || t.type === "Vay");
export const isGiftBack = t => t.category === GIFT_CAT && t.type === "Trả nợ";
/** Loại dùng để tính: tiền mừng nhận được không phải thu nhập. */
export const typeOf = t => (isGift(t) ? "Vay" : t.type);
export const fundIdOf = t => (isGift(t) || isGiftBack(t) ? GIFT_FUND : t.fundId || "");
/** Chuyển tiền giữa hai quỹ: đánh dấu ở đầu ghi chú (FUND_LOGS không có cột riêng) để không tính thành một lần đóng mới. */
export const MOVE_TAG = "[Chuyển quỹ]";
const isMove = l => String(l.note || "").startsWith(MOVE_TAG);
export const isGoal = x => x.id !== GIFT_FUND && (x.kind ? x.kind === "goal" : n(x.target) > 0);
/** Quỹ còn dùng được để đóng hoặc chi. */
export const isOpen = x => !x.archived && !x.done;
const sum = (a, fn) => a.reduce((s, x) => s + n(fn(x)), 0);
const L = x => (Array.isArray(x) ? x : []);
export const ymOf = x => String(x.date || x.month || "").slice(0, 7);
export const amt = t => Math.abs(n(t.amount));
/** Mục đã được Hiếu/Vi xác nhận trong bản mới. Dữ liệu từ bản Finance cũ chưa có owner nên chưa được cộng. */
export const ready = x => !!x.owner && !x.archived;

/** Khoản x có xảy ra sau lúc chốt số dư của a không. Cùng ngày thì so giờ ghi. */
export function after(x, a) {
  if (!a.openingDate) return true;
  const d = String(x.date || "").slice(0, 10);
  if (d !== a.openingDate) return d > a.openingDate;
  const c = x.createdAt || x.updatedAt || "";
  return !a.openingTs || !c || c > a.openingTs;
}
/** Mọi lần tiền thật đổi chỗ. Đóng quỹ chỉ đổi chỗ khi có cả nơi đi và nơi đến. */
export function moves(f) {
  const out = [];
  L(f.historyTx).forEach(t => {
    const b = { date: t.date, createdAt: t.createdAt || t.updatedAt, amount: amt(t) };
    if (t.type === "Thu" || t.type === "Vay") out.push({ ...b, to: t.accountId });
    else if (t.type === "Chuyển") out.push({ ...b, from: t.accountId, to: t.toAccountId });
    else out.push({ ...b, from: t.accountId });
  });
  L(f.fundLogs).forEach(l => {
    if (n(l.amount) > 0 && l.accountId && l.toAccountId && l.accountId !== l.toAccountId) out.push({ date: l.date, createdAt: l.createdAt, amount: n(l.amount), from: l.accountId, to: l.toAccountId });
  });
  return out;
}
const net = (f, a, mv = moves(f)) => mv.filter(m => (m.from === a.id || m.to === a.id) && after(m, a)).reduce((s, m) => s + (m.to === a.id ? m.amount : 0) - (m.from === a.id ? m.amount : 0), 0);
export const accountBalance = (f, a, mv) => n(a.balance) + net(f, a, mv);
export const isSaving = a => a.type === "Tiết kiệm";
/** Tiết kiệm: tiền gốc. Tài sản khác: giá trị lần cập nhật gần nhất + tiền góp thêm − rút ra sau đó. */
export const assetValue = (f, a, mv) => n(isSaving(a) ? a.openingPrincipal : a.value) + net(f, a, mv);
export const debtLeft = (f, d) => n(d.opening) + L(f.historyTx).filter(t => t.debtId === d.id && after({ ...t, createdAt: t.createdAt || t.updatedAt }, d))
  .reduce((s, t) => s + (t.type === "Vay" ? amt(t) : t.type === "Trả nợ" ? -amt(t) : 0), 0);

/* ---------- quỹ ---------- */
const fundLogs = (f, id) => L(f.fundLogs).filter(l => l.fundId === id);
export const isFundSpend = t => (t.type === "Chi" || t.type === "Trả nợ") && !!fundIdOf(t);
const fundSpends = (f, id) => L(f.historyTx).filter(t => isFundSpend(t) && fundIdOf(t) === id);
const giftIn = (f, id) => (id === GIFT_FUND ? sum(L(f.historyTx).filter(isGift), amt) : 0);
const ledger = (f, id) => sum(fundLogs(f, id), l => l.amount) + giftIn(f, id) - sum(fundSpends(f, id), amt);
/** Số dư có trước khi có sổ quỹ, chốt một lần từ ô "Đã tích lũy" cũ để số dư quỹ không đổi khi nâng cấp. */
export function ensureOpening(f) {
  L(f.funds).forEach(x => { if (typeof x.opening !== "number") x.opening = n(x.saved) - ledger(f, x.id); });
}
export const fundBalance = (f, x) => n(x.opening) + ledger(f, x.id);
export function fundTotals(f, x) {
  const logs = fundLogs(f, x.id);
  const paid = sum(logs.filter(l => n(l.amount) > 0), l => l.amount), released = -sum(logs.filter(l => n(l.amount) < 0), l => l.amount);
  const contributed = n(x.opening) + paid + giftIn(f, x.id), used = released + sum(fundSpends(f, x.id), amt);
  return { contributed, used, balance: contributed - used, missing: n(x.target) > 0 ? Math.max(0, n(x.target) - contributed) : 0 };
}
export const quotaOf = (f, x, person) => {
  const fix = person === "Vi" ? x.fixVi : x.fixHieu, r = person === "Vi" ? x.ratioVi : x.ratioHieu;
  if (fix !== undefined && fix !== null && fix !== "") return n(fix);
  return Math.round(n(person === "Vi" ? f.config.incomeVi : f.config.incomeHieu) * n(r ?? x.ratio) / 100);
};
export const paidIn = (f, id, ym, person) => sum(fundLogs(f, id).filter(l => n(l.amount) > 0 && !isMove(l) && ymOf(l) === ym && (!person || l.person === person)), l => l.amount);
/** full: đủ · part: đang đóng · none: chưa đóng nhưng còn hạn · late: thiếu và đã quá hạn · off: không đặt định mức */
export function fundMonth(f, x, ym, today) {
  const qh = quotaOf(f, x, "Hiếu"), qv = quotaOf(f, x, "Vi"), h = paidIn(f, x.id, ym, "Hiếu"), v = paidIn(f, x.id, ym, "Vi");
  const quota = qh + qv, paid = h + v, late = ym < today.slice(0, 7) || (ym === today.slice(0, 7) && n(x.dueDay) > 0 && +today.slice(8, 10) > n(x.dueDay));
  return { qh, qv, h, v, quota, paid, status: !quota ? "off" : paid >= quota ? "full" : late ? "late" : paid > 0 ? "part" : "none" };
}

/* ---------- tài sản, nợ ---------- */
const same = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
/** Sổ mừng cưới: mỗi người mừng còn bao nhiêu phải mừng lại. Dòng gõ tay trên Sheet không có mã liên kết thì khớp theo tên. */
export function gifts(f) {
  const rows = L(f.historyTx).filter(isGift), used = new Set();
  const backs = L(f.historyTx).filter(isGiftBack);
  return rows.map(t => {
    const mine = backs.filter(b => !used.has(b.id) && (b.giftId ? b.giftId === t.id : same(b.content, t.content)));
    mine.forEach(b => used.add(b.id));
    const back = sum(mine, amt);
    return { t, back, mine, left: t.giftClosed ? 0 : Math.max(0, amt(t) - back) };
  });
}
/** Mục tiêu có thời hạn: mỗi tháng cần gom bao nhiêu để kịp. Tháng này cũng được tính. */
export function goalPlan(f, x, today) {
  const have = Math.max(0, fundBalance(f, x)), target = n(x.target), missing = Math.max(0, target - have);
  const months = x.deadline ? (+x.deadline.slice(0, 4) - +today.slice(0, 4)) * 12 + +x.deadline.slice(5, 7) - +today.slice(5, 7) + 1 : 0;
  return { have, target, missing, pct: target ? Math.min(100, Math.floor(have / target * 100)) : 0, late: !!x.deadline && missing > 0 && x.deadline < today, perMonth: months > 0 ? Math.ceil(missing / months) : 0 };
}
export function wealth(f) {
  const mv = moves(f), acc = L(f.accounts).filter(ready), as = L(f.assets).filter(ready), db = L(f.debts).filter(ready);
  const isCash = a => a.type === "cash";
  const cash = sum(acc.filter(isCash), a => accountBalance(f, a, mv)), bank = sum(acc.filter(a => !isCash(a)), a => accountBalance(f, a, mv));
  const saving = sum(as.filter(isSaving), a => assetValue(f, a, mv)), invest = sum(as.filter(a => !isSaving(a)), a => assetValue(f, a, mv));
  const funds = L(f.funds).filter(x => !x.archived);
  const fundTotal = sum(funds, x => fundBalance(f, x));
  // Phần quỹ đang gửi tiết kiệm đã nằm ở "saving", chỉ phần còn lại mới chiếm tiền trong tài khoản.
  const fundInAcc = sum(funds, x => { const b = Math.max(0, fundBalance(f, x)), s = sum(as.filter(a => isSaving(a) && a.fundId === x.id), a => assetValue(f, a, mv)); return Math.max(0, b - s); });
  const giftDebt = sum(gifts(f), g => g.left), debt = sum(db, d => debtLeft(f, d)) + giftDebt, owes = p => sum(db.filter(d => d.owner === p), d => debtLeft(f, d));
  const known = acc.length + as.length > 0;
  const debtKnown = db.length > 0 || f.debtNone === true || (!n(f.config?.debtHieu) && !n(f.config?.debtVi));
  const total = cash + bank + saving + invest;
  return { cash, bank, saving, invest, total, fundTotal, fundInAcc, free: cash + bank - fundInAcc, debt, giftDebt, debtHieu: owes("Hiếu"), debtVi: owes("Vi"), net: total - debt, known, hasAccounts: acc.length > 0, debtKnown };
}

/* ---------- thu chi, ngân sách ---------- */
export function monthSummary(f, ym) {
  const rows = L(f.historyTx).filter(t => ymOf(t) === ym), inc = rows.filter(t => typeOf(t) === "Thu"), exp = rows.filter(t => t.type === "Chi");
  const by = p => sum(exp.filter(t => (t.payer || t.actor) === p), amt);
  return { rows, inc, exp, income: sum(inc, amt), expense: sum(exp, amt), left: sum(inc, amt) - sum(exp, amt), paidHieu: by("Hiếu"), paidVi: by("Vi") };
}
export const personOf = t => (t.scope === "Chung" ? "Chung" : t.actor === "Vi" ? "Vi" : "Hiếu");
const inGroup = c => GROUPS.some(g => g.cats.includes(c));
export const catOf = t => (inGroup(t.category) ? t.category : "Khác");
const isLimit = b => !!b.person && !b.kind;
/** Hạn mức của người p cho danh mục c trong tháng: số riêng của tháng, không có thì số dùng chung mọi tháng. */
export function baseLimit(f, p, c, ym) {
  const a = L(f.budgets).filter(b => isLimit(b) && b.person === p && b.category === c);
  return n((a.find(b => b.month === ym) || a.find(b => !b.month))?.limit);
}
export function budgetLine(f, p, c, ym) {
  const base = baseLimit(f, p, c, ym), hs = L(f.budgets).filter(b => b.kind && b.person === p && b.category === c);
  const carry = sum(hs.filter(b => b.kind === "carry" && b.toMonth === ym), b => b.amount);
  const limit = Math.max(0, base - carry), actual = sum(monthSummary(f, ym).exp.filter(t => personOf(t) === p && catOf(t) === c), amt);
  const over = base > 0 ? Math.max(0, actual - limit) : 0, handled = hs.filter(b => b.month === ym);
  return { person: p, cat: c, base, carry, limit, actual, over, left: limit - actual, pct: limit ? Math.round(actual / limit * 100) : 0, handled, open: Math.max(0, over - sum(handled, b => b.amount)) };
}
export function budgetLines(f, ym) {
  const out = [];
  ["Hiếu", "Vi", "Chung"].forEach(p => GROUPS.forEach(g => g.cats.forEach(c => { const l = budgetLine(f, p, c, ym); if (l.base || l.actual || l.handled.length) out.push(l); })));
  return out;
}
/** Ba nhóm chi. Nhóm 3 có thêm tiền đóng quỹ mục tiêu và trả nợ, nhưng hai khoản đó không nằm trong tổng chi. */
export function groupSummary(f, ym, today) {
  const lines = budgetLines(f, ym);
  return GROUPS.map(g => {
    const items = g.cats.map(c => { const a = lines.filter(l => l.cat === c); return { name: c, plan: sum(a, l => l.limit), actual: sum(a, l => l.actual) }; });
    if (g.id === "goal") {
      L(f.funds).filter(x => isOpen(x) && isGoal(x)).forEach(x => { const m = fundMonth(f, x, ym, today); if (m.quota || m.paid) items.push({ name: "Đóng " + x.name, plan: m.quota, actual: m.paid, transfer: true }); });
      const pay = sum(monthSummary(f, ym).rows.filter(t => t.type === "Trả nợ" && !fundIdOf(t)), amt);
      if (pay) items.push({ name: "Trả nợ (không lấy từ quỹ)", plan: 0, actual: pay, transfer: true });
    }
    return { ...g, items, plan: sum(items, i => i.plan), actual: sum(items, i => i.actual) };
  });
}

/* ---------- lãi tiết kiệm (chỉ để xem, không cộng vào tài sản) ---------- */
const DAY = 86400000, days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
export function interest(principal, rate, start, end, method = "simple") {
  const p = n(principal), r = n(rate) / 100, year = p * r;
  const d = start && end && end > start ? days(start, end) : 365;
  const total = method === "compound" ? p * (Math.pow(1 + r / 12, d / (365 / 12)) - 1) : year * d / 365;
  return { year: Math.round(year), month: Math.round(year / 12), day: Math.round(year / 365), days: d, total: Math.round(total), final: Math.round(p + total) };
}
