// BỘ TÍNH TOÁN FINANCE — hàm thuần, mọi tab gọi chung. Không đọc DOM, không ghi dữ liệu (trừ ensureOpening).
// Quy ước: tiền thật nằm ở accounts[] và assets[]; quỹ chỉ là phần tiền được dành riêng nên KHÔNG cộng vào tài sản.
export const TX_TYPES = ["Chi", "Thu", "Chuyển", "Trả nợ", "Vay"];
export const GROUPS = [
  { id: "fixed", name: "Cố định", cats: ["Sinh hoạt", "Nhà ở", "Di chuyển"] },
  { id: "extra", name: "Phát sinh", cats: ["Mua sắm", "Giải trí", "Du lịch", "Gia đình", "Sức khỏe", "Khác"] },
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
/* ---------- cách xếp quỹ (v2.23.0) ---------- */
export const FUND_ORDER = ["fund_chung", "fund_rieng", "fund_trano", "fund_dautu", "fund_tietkiem", "fund_sinhcon", "fund_nhacua", "fund_giadinh", "fund_nangcap", GIFT_FUND];
/** Quỹ gom nhiều món: mỗi món là một mục tiêu nằm bên trong, tiền góp chung vào quỹ. */
export const GROUP_FUNDS = ["fund_sinhcon", "fund_nhacua", "fund_giadinh", "fund_nangcap"];
/** Quỹ mang đi gửi tiết kiệm, luôn hiện danh sách khoản gửi. */
export const SAVING_FUNDS = ["fund_trano", "fund_dautu", "fund_tietkiem", GIFT_FUND];
/** Hai quỹ chi tiêu thường xuyên. Các quỹ còn lại là tiền để dành, không tự trừ. */
export const SPEND_FUNDS = ["fund_chung", "fund_rieng"];
/** Khoản chi mới tự chọn quỹ theo danh mục. f.catFund là phần tự chỉnh, "" là để người ghi tự chọn. Khoản đã lưu giữ quỹ của nó. */
const CAT_FUND = { "Sinh hoạt": "fund_chung", "Nhà ở": "fund_chung", "Gia đình": "fund_chung", "Di chuyển": "fund_chung", "Sức khỏe": "fund_chung", "Mua sắm": "fund_rieng", "Giải trí": "fund_rieng", "Du lịch": "fund_rieng" };
export const fundFor = (f, cat) => { const id = f.catFund?.[cat] ?? CAT_FUND[cat]; return id && L(f.funds).some(x => x.id === id && isOpen(x)) ? id : ""; };
/** Quỹ điền sẵn khi ghi hoặc sửa. Đang sửa: đổi danh mục thì quỹ đổi theo, trừ khi khoản đó đã được chọn quỹ khác bằng tay. */
export function autoFund(f, type, cat, old) {
  const auto = (ty, c) => (ty === "Chi" ? fundFor(f, c) : "");
  return old && ((old.type === type && old.category === cat) || (old.fundId || "") !== auto(old.type, old.category)) ? old.fundId || "" : auto(type, cat);
}
/** Món thuộc quỹ nào: theo lựa chọn đã lưu, chưa chọn thì đoán theo tên. "none" là đứng riêng. */
const GUESS = [["fund_tietkiem", ["ốm đau"]], ["fund_sinhcon", ["sinh con", "hôn nhân", "em bé"]], ["fund_nhacua", ["sửa", "thấm", "cổng", "nhà cửa"]],
  ["fund_nangcap", ["máy tính", "pc", "laptop", "bằng lái", "ô tô", "oto", "xe", "điện thoại"]],
  ["fund_giadinh", ["máy giặt", "rửa bát", "tủ", "bàn", "ghế", "đèn", "điều hòa", "điều hoà", "giàn phơi", "tranh", "robot", "vách", "tv", "tivi", "bếp", "giường", "nệm", "quạt", "gia dụng", "đồ gia đình"]]];
export function parentOf(x) {
  if (!isGoal(x) || GROUP_FUNDS.includes(x.id)) return "";
  if (x.parent) return x.parent === "none" ? "" : x.parent;
  const s = ` ${String(x.name || "").normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ")} `;
  return (GUESS.find(([, words]) => words.some(w => s.includes(` ${w} `))) || [""])[0];
}
/** Quỹ có thể chứa món bên trong. */
export const PARENT_FUNDS = ["fund_tietkiem", ...GROUP_FUNDS];
/** Các món đang mở trong một quỹ gom. */
export const itemsOf = (f, id) => L(f.funds).filter(x => isOpen(x) && parentOf(x) === id);
/** Mục tiêu của quỹ: số đã đặt, chưa đặt thì cộng giá các món bên trong. */
export const targetOf = (f, x) => n(x.target) || (PARENT_FUNDS.includes(x.id) ? sum(itemsOf(f, x.id), i => i.target) : 0);
/** Quỹ này còn phải đợi quỹ khác xong (Quỹ 5 đợi Quỹ 3). Trả về quỹ đang đợi. */
export function waitingFor(f, x) {
  const p = x.afterId && L(f.funds).find(y => y.id === x.afterId);
  return p && isOpen(p) && !(n(p.target) > 0 && fundTotals(f, p).missing === 0) ? p : null;
}
/** Quỹ còn dùng được để đóng hoặc chi. */
export const isOpen = x => !x.archived && !x.done;
const sum = (a, fn) => a.reduce((s, x) => s + n(fn(x)), 0);
const L = x => (Array.isArray(x) ? x : []);

/* ---------- khoản gửi tiết kiệm của quỹ ---------- */
// Là một dòng FUND_LOGS có thông tin gửi ở đầu ghi chú, nên hai máy cùng thấy mà không phải sửa Code.gs.
// p: tiền gốc, r: lãi %/năm, m: cách tính, e: đáo hạn, c: ngày rút, ct: giờ ghi rút, to: tài khoản nhận lại.
// amount > 0: tiền mới đóng rồi gửi luôn. amount = 0: gửi tiền đã có sẵn trong quỹ, số dư quỹ không đổi.
const DEP = /^\[Gửi TK (\{[^\]]*\})\]\s*/;
export function depositOf(l) {
  const m = String(l.note || "").match(DEP); if (!m) return null;
  try { return { ...JSON.parse(m[1]), note: l.note.slice(m[0].length) }; } catch { return null; }
}
export const depositNote = ({ note, ...d }) => `[Gửi TK ${JSON.stringify(Object.fromEntries(Object.entries(d).filter(e => e[1])))}]${note ? " " + note : ""}`;
/** Mọi khoản gửi của một quỹ (hoặc của tất cả): ghi ở FUNDS và sổ tiết kiệm khai báo trong Tài sản. */
export function deposits(f, fundId) {
  const books = L(f.assets).filter(a => ready(a) && isSaving(a)).map(a => ({ id: a.id, k: "asset", name: a.name, fundId: a.fundId || "", date: a.startDate, p: assetValue(f, a), r: a.rate, m: a.method, e: a.maturityDate }));
  const logs = L(f.fundLogs).map(l => ({ l, d: depositOf(l) })).filter(o => o.d).map(({ l, d }) => ({ ...d, id: l.id, k: "dep", fundId: l.fundId, date: l.date, person: l.person }));
  return [...logs, ...books].filter(o => fundId === undefined || o.fundId === fundId).sort((a, b) => String(a.date || "").localeCompare(String(b.date || "")));
}
/** Ngày nhận từ Google Sheet. Apps Script có lúc trả ô ngày dạng "2026-12-31T17:00:00.000Z", tức 0 giờ ngày 01/01 ở Việt Nam: đổi về ngày Việt Nam, chữ khác giữ nguyên. */
export const dayOf = v => { const s = String(v ?? ""); return /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(s) ? new Date(Date.parse(s) + 7 * 36e5).toISOString().slice(0, 10) : s; };
export const ymOf = x => String(x.date || x.month || "").slice(0, 7);
export const amt = t => Math.abs(n(t.amount));
/** Mục đã được Hiếu/Vi xác nhận trong bản mới. Dữ liệu từ bản Finance cũ chưa có owner nên chưa được cộng. */
export const ready = x => !!x.owner && !x.archived;
/* Mục của bản Finance cũ chưa có chủ nên chưa cộng vào tổng. Xóa chỉ là đánh dấu (archived), nên khôi phục được và hai máy không mất dữ liệu. */
const KINDS = [["account", "accounts"], ["asset", "assets"], ["debt", "debts"]];
const allItems = f => KINDS.flatMap(([k, list]) => L(f[list]).map(x => ({ k, list, x, v: k === "account" ? n(x.balance) : k === "debt" ? n(x.opening ?? n(x.principal) - n(x.paid)) : n(x.value ?? x.openingPrincipal) })));
export const oldItems = f => allItems(f).filter(o => !o.x.owner && !o.x.archived);
/** Mục đã xóa hoặc ẩn, mới nhất ở trên. Món đã bán, sổ đã rút có chỗ riêng nên không nằm ở đây. */
export const binItems = f => allItems(f).filter(o => o.x.archived && !o.x.soldDate).sort((a, b) => String(b.x.deletedAt || "").localeCompare(String(a.x.deletedAt || "")));

/** Dòng bị gỡ khi đồng bộ vì không còn trên Google Sheet, kể từ lần xem gần nhất. Dữ liệu vẫn nằm trong sync.removed. */
export const goneItems = f => L(f.sync?.removed).filter(r => String(r.at || "") > String(f.sync.seenGone || ""));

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
    const b = { date: t.date, createdAt: t.createdAt || t.updatedAt, amount: amt(t), ref: t };
    if (t.type === "Thu" || t.type === "Vay") out.push({ ...b, to: t.accountId });
    else if (t.type === "Chuyển") out.push({ ...b, from: t.accountId, to: t.toAccountId });
    else out.push({ ...b, from: t.accountId });
  });
  L(f.fundLogs).forEach(l => {
    const d = depositOf(l);
    if (d) { // tiền rời tài khoản khi gửi, quay về khi rút
      if (l.accountId) out.push({ date: l.date, createdAt: l.createdAt, amount: n(d.p), from: l.accountId, log: l });
      if (d.c && d.to) out.push({ date: d.c, createdAt: d.ct, amount: n(d.p), to: d.to, log: l });
      return;
    }
    if (n(l.amount) > 0 && l.accountId && l.toAccountId && l.accountId !== l.toAccountId) out.push({ date: l.date, createdAt: l.createdAt, amount: n(l.amount), from: l.accountId, to: l.toAccountId, log: l });
  });
  return out;
}
const net = (f, a, mv = moves(f)) => mv.filter(m => (m.from === a.id || m.to === a.id) && after(m, a)).reduce((s, m) => s + (m.to === a.id ? m.amount : 0) - (m.from === a.id ? m.amount : 0), 0);
export const accountBalance = (f, a, mv) => n(a.balance) + net(f, a, mv);
export const isSaving = a => a.type === "Tiết kiệm";
/** Vàng hay bạc. Nút "+ Tài sản" từng chọn sẵn loại Vàng nên món tên "Bạc…" có thể đã lưu nhầm loại: tên chỉ nhắc một thứ thì theo tên. */
export function kindOf(a) {
  if (a.type !== "Vàng" && a.type !== "Bạc") return a.type;
  const s = String(a.name || "").normalize("NFC").toLowerCase(), g = s.includes("vàng"), b = s.includes("bạc");
  return g === b ? a.type : g ? "Vàng" : "Bạc";
}
/** Số chỉ của món vàng, bạc. Món cũ chỉ có chữ như "1 lượng 2 chỉ" thì đọc từ chữ (1 lượng hoặc 1 cây = 10 chỉ). */
export function chiOf(a) {
  if (n(a.chi) > 0) return n(a.chi);
  let t = 0; for (const m of String(a.qty || "").normalize("NFC").toLowerCase().matchAll(/(\d+(?:[.,]\d+)?)\s*(chỉ|lượng|cây|phân)/g)) t += parseFloat(m[1].replace(",", ".")) * (m[2] === "chỉ" ? 1 : m[2] === "phân" ? 0.1 : 10);
  return Math.round(t * 1e4) / 1e4;
}
export const isMetal = a => ["Vàng", "Bạc"].includes(kindOf(a));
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
/** Đầu tháng đóng tiền: quỹ hằng tháng không ghi hạn riêng thì hạn là ngày này. */
export const DUE_DAY = 5;
/** full: đủ · part: đang đóng · none: chưa đóng nhưng còn hạn · late: thiếu và đã quá hạn · off: không đặt định mức */
export function fundMonth(f, x, ym, today) {
  const wait = !!waitingFor(f, x), qh = wait ? 0 : quotaOf(f, x, "Hiếu"), qv = wait ? 0 : quotaOf(f, x, "Vi"), h = paidIn(f, x.id, ym, "Hiếu"), v = paidIn(f, x.id, ym, "Vi");
  const quota = qh + qv, paid = h + v, due = n(x.dueDay) || (isGoal(x) ? 0 : DUE_DAY), late = ym < today.slice(0, 7) || (ym === today.slice(0, 7) && due > 0 && +today.slice(8, 10) > due);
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
/** Khoản chi đã ghi nhưng chưa trừ quỹ nào, kèm quỹ nên trừ. Chỉ để xem trước, không tự áp dụng. */
export function unassigned(f) {
  const linked = new Set(L(f.funds).flatMap(x => String(x.historyId || "").split(","))), seen = new Set();
  return L(f.historyTx).filter(t => t.type === "Chi" && !t.fundId && !isOutside(t) && !linked.has(t.id) && fundFor(f, t.category)).sort((a, b) => String(a.date).localeCompare(String(b.date)))
    .map(t => { const k = [ymOf(t), t.category, amt(t)].join("|"), dup = seen.has(k); seen.add(k); return { t, fundId: fundFor(f, t.category), dup }; });
}
/** Mục tiêu có thời hạn: mỗi tháng cần gom bao nhiêu để kịp. Tháng này cũng được tính. */
export function goalPlan(f, x, today) {
  const items = GROUP_FUNDS.includes(x.id) ? itemsOf(f, x.id) : [];
  const have = Math.max(0, fundBalance(f, x)) + sum(items, i => Math.max(0, fundBalance(f, i))), target = n(x.target) || sum(items, i => i.target), missing = Math.max(0, target - have);
  const months = x.deadline ? (+x.deadline.slice(0, 4) - +today.slice(0, 4)) * 12 + +x.deadline.slice(5, 7) - +today.slice(5, 7) + 1 : 0;
  return { items, have, target, missing, pct: target ? Math.min(100, Math.floor(have / target * 100)) : 0, late: !!x.deadline && missing > 0 && x.deadline < today, perMonth: months > 0 ? Math.ceil(missing / months) : 0 };
}
export function wealth(f) {
  const mv = moves(f), acc = L(f.accounts).filter(ready), as = L(f.assets).filter(ready), db = L(f.debts).filter(ready);
  const isCash = a => a.type === "cash";
  const cash = sum(acc.filter(isCash), a => accountBalance(f, a, mv)), bank = sum(acc.filter(a => !isCash(a)), a => accountBalance(f, a, mv));
  const own = L(f.fundLogs).map(l => ({ l, d: depositOf(l) })).filter(o => o.d && !o.d.c), saved = id => sum(own.filter(o => !id || o.l.fundId === id), o => o.d.p);
  const saving = saved() + sum(as.filter(isSaving), a => assetValue(f, a, mv)), invest = sum(as.filter(a => !isSaving(a)), a => assetValue(f, a, mv));
  const funds = L(f.funds).filter(x => !x.archived);
  const fundTotal = sum(funds, x => fundBalance(f, x));
  // Phần quỹ đang gửi tiết kiệm đã nằm ở "saving", chỉ phần còn lại mới chiếm tiền trong tài khoản.
  const fundInAcc = sum(funds, x => { const b = Math.max(0, fundBalance(f, x)), s = saved(x.id) + sum(as.filter(a => isSaving(a) && a.fundId === x.id), a => assetValue(f, a, mv)); return Math.max(0, b - s); });
  const giftDebt = sum(gifts(f), g => g.left), debt = sum(db, d => debtLeft(f, d)) + giftDebt, owes = p => sum(db.filter(d => d.owner === p), d => debtLeft(f, d));
  const known = acc.length + as.length > 0;
  const debtKnown = db.length > 0 || f.debtNone === true || (!n(f.config?.debtHieu) && !n(f.config?.debtVi));
  const total = cash + bank + saving + invest;
  return { cash, bank, saving, invest, total, fundTotal, fundInAcc, free: cash + bank - fundInAcc, debt, giftDebt, debtHieu: owes("Hiếu"), debtVi: owes("Vi"), net: total - debt, known, hasAccounts: acc.length > 0, debtKnown };
}

/** Ghi lại tổng tài sản và nợ của hôm nay. Mỗi ngày một dòng, chỉ trên máy này. Trả về true nếu có thay đổi. */
export function recordNet(f, today) {
  const w = wealth(f); if (!w.known || !w.debtKnown) return false;
  const log = (f.netLog = Array.isArray(f.netLog) ? f.netLog : []), last = log.at(-1), t = Math.round(w.total), debt = Math.round(w.debt);
  if (last?.d === today) { if (last.t === t && last.n === debt) return false; last.t = t; last.n = debt; return true; }
  log.push({ d: today, t, n: debt }); if (log.length > 730) log.splice(0, log.length - 730);
  return true;
}

/* ---------- lời lỗ chưa bán ---------- */
/** Vàng, bạc, đầu tư có ghi giá mua. Chưa bán thì chỉ là tạm tính: không ghi vào chi, tổng tài sản đã theo giá hiện tại.
 *  Lỗ chia theo shareHieu (% Hiếu chịu) của từng món. */
export const LOSS_SHARE = 70;
export function unrealised(f) {
  const items = L(f.assets).filter(a => ready(a) && !isSaving(a) && n(a.cost) > 0).map(a => { const value = assetValue(f, a); return { a, cost: n(a.cost), value, diff: value - n(a.cost) }; });
  const loss = sum(items, i => Math.max(0, -i.diff)), hieu = Math.round(sum(items, i => Math.max(0, -i.diff) * n(i.a.shareHieu ?? LOSS_SHARE) / 100));
  return { items, cost: sum(items, i => i.cost), value: sum(items, i => i.value), gain: sum(items, i => Math.max(0, i.diff)), loss, hieu, vi: loss - hieu };
}
/** Cộng tháng, giữ trong tháng đích: 31/08 + 6 tháng = 28/02. */
export function addMonths(date, k) {
  const [y, m, d] = date.split("-").map(Number), last = new Date(Date.UTC(y, m - 1 + k + 1, 0));
  return `${last.getUTCFullYear()}-${String(last.getUTCMonth() + 1).padStart(2, "0")}-${String(Math.min(d, last.getUTCDate())).padStart(2, "0")}`;
}
const readMoney = s => { const m = String(s || "").match(/^([\d.,]+)\s*(tr|đ)?$/i); return !m ? 0 : /tr/i.test(m[2] || "") ? Math.round(parseFloat(m[1].replace(",", ".")) * 1e6) : +m[1].replace(/[.,]/g, ""); };
/** Lần đóng quỹ cũ, chỉ để xem lịch sử: là FUND_LOGS không gắn quỹ nên không cộng vào số dư quỹ nào. */
export const isOldPay = l => !l.fundId;
/** Đọc bảng dán vào. Dòng tài sản: ngày, tên, giá mua, lời hoặc lỗ, người mua. Dòng đóng quỹ cũ: tháng, Hiếu, Vi.
 *  "term" là kỳ hạn tiết kiệm (tháng), lãi tính lại từ lãi suất nên cột lãi trong bảng được bỏ qua. */
export function parseAssets(text, term = 0) {
  const rows = [], skipped = [], months = [];
  String(text || "").normalize("NFC").split(/\r?\n/).map(s => s.trim()).filter(Boolean).forEach(line => {
    const mo = line.match(/^(0?[1-9]|1[0-2])\/(\d{4})\s+(\S+)\s+(\S+)/);
    if (mo) { const h = readMoney(mo[3]), v = readMoney(mo[4]); if (h || v) months.push({ month: `${mo[2]}-${mo[1].padStart(2, "0")}`, h, v }); return; }
    const d = line.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/), money = [...line.matchAll(/([-−]?)\s*(\d{1,3}(?:\.\d{3})+|\d+)\s*đ/g)];
    const cost = money[0] ? +money[0][2].replace(/\./g, "") : 0;
    if (!d || +d[2] < 1 || +d[2] > 12 || +d[1] < 1 || +d[1] > 31 || !cost) { skipped.push(line); return; }
    const name = line.slice(d[0].length, money[0].index).replace(/[^\p{L}\p{N}\s.,%+()/-]/gu, "").replace(/\s+/g, " ").trim();
    const type = /tiết kiệm/i.test(name) ? "Tiết kiệm" : /vàng/i.test(name) ? "Vàng" : /bạc/i.test(name) ? "Bạc" : "Đầu tư", saving = type === "Tiết kiệm";
    const diff = money[1] ? +money[1][2].replace(/\./g, "") * (money[1][1] ? -1 : 1) : 0, owner = (line.match(/(Hiếu|Vi|Chung)$/) || [])[1] || "Chung";
    rows.push({ date: `${d[3]}-${d[2].padStart(2, "0")}-${d[1].padStart(2, "0")}`, name: name || type, type, cost, owner,
      ...(saving ? { rate: parseFloat((name.match(/([\d.,]+)\s*%/) || [0, "0"])[1].replace(",", ".")) || 0, end: term > 0 ? addMonths(`${d[3]}-${d[2].padStart(2, "0")}-${d[1].padStart(2, "0")}`, term) : "" } : { value: Math.max(0, cost + diff), qty: (name.match(/\d+(?:[.,]\d+)?\s*(?:chỉ|lượng|cây)/i) || [""])[0] }) });
  });
  return { rows, skipped, months };
}
/** Tài sản này đã có trên máy chưa, để dán lại không bị trùng. */
export const hasAsset = (f, r) => L(f.assets).some(a => kindOf(a) === r.type && a.owner === r.owner && (a.buyDate || a.startDate) === r.date && n(a.cost) === r.cost);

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
      L(f.funds).filter(x => isOpen(x) && (isGoal(x) || n(x.target) > 0)).forEach(x => { const m = fundMonth(f, x, ym, today); if (m.quota || m.paid) items.push({ name: "Đóng " + x.name, plan: m.quota, actual: m.paid, transfer: true }); });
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

/* ---------- nối các mục với nhau (v3.0.0) ---------- */
/** Các lần tiền vào ra của một tài khoản hoặc tài sản kể từ lúc khai báo, mới nhất trước. Cộng với số khai báo thì ra số dư. */
export const movesOf = (f, a) => moves(f).filter(m => (m.from === a.id) !== (m.to === a.id) && after(m, a)).map(m => ({ ...m, diff: m.to === a.id ? m.amount : -m.amount })).sort((x, y) => String(y.date).localeCompare(String(x.date)));
export const debtRows = (f, d) => L(f.historyTx).filter(t => t.debtId === d.id && (t.type === "Vay" || t.type === "Trả nợ") && after({ ...t, createdAt: t.createdAt || t.updatedAt }, d));
/** Tài khoản điền sẵn cho khoản mới: nơi người này dùng gần nhất, chưa dùng thì tài khoản duy nhất của người đó. */
export function defaultPlace(f, person) {
  const acc = L(f.accounts).filter(ready), last = L(f.historyTx).filter(t => t.actor === person && (t.type === "Chi" || t.type === "Thu") && acc.some(a => a.id === t.accountId))
    .sort((a, b) => String(b.createdAt || b.updatedAt || b.date).localeCompare(String(a.createdAt || a.updatedAt || a.date)))[0];
  const own = acc.filter(a => a.owner === person); return last ? last.accountId : own.length === 1 ? own[0].id : "";
}
/** Khoản chi của cả hai hay của riêng ai. Không phụ thuộc quỹ nào trả, nên đổi cấu hình quỹ không làm đổi phần này. */
export const scopeFor = cat => (["Sinh hoạt", "Nhà ở", "Gia đình"].includes(cat) ? "Chung" : "Cá nhân");
/** Thu chi ghi sau khi khai báo tài khoản mà chưa chọn tài khoản: số dư chưa thay đổi theo. */
export function noAccount(f) {
  const start = L(f.accounts).filter(ready).map(a => a.openingDate || "").filter(Boolean).sort()[0]; if (!start) return [];
  return L(f.historyTx).filter(t => (t.type === "Chi" || t.type === "Thu") && !isGift(t) && !t.accountId && t.date > start);
}
/** Lưu khoản t thì những số nào đổi: tài khoản, quỹ, ngân sách, khoản nợ. Dùng cho dòng xem trước và thông báo sau khi lưu. */
export function effects(f, t) {
  const g = { ...f, historyTx: [t, ...L(f.historyTx).filter(x => x.id !== t.id)] }, out = [], all = [...L(f.accounts), ...L(f.assets)];
  [t.accountId, t.toAccountId].filter(Boolean).forEach(id => { const a = all.find(x => x.id === id); if (a) out.push({ name: a.name, value: L(f.accounts).includes(a) ? accountBalance(g, a) : assetValue(g, a), skip: !after({ ...t, createdAt: t.createdAt || t.updatedAt }, a) }); });
  const x = L(f.funds).find(y => y.id === fundIdOf(t)); if (x) out.push({ name: x.name, value: fundBalance(g, x) });
  if (t.type === "Chi") { const l = budgetLine(g, personOf(t), catOf(t), ymOf(t)); if (l.base) out.push({ name: `Ngân sách ${l.cat} (${l.person})`, value: l.left }); }
  const d = L(f.debts).find(y => y.id === t.debtId); if (d) out.push({ name: `Nợ ${d.party}`, value: debtLeft(g, d) });
  return out;
}
/** Tài sản và nợ của Hiếu, Vi, Chung. Khoản gửi tiết kiệm của quỹ tính cho người đã gửi. */
export function byOwner(f) {
  const mv = moves(f), acc = L(f.accounts).filter(ready), as = L(f.assets).filter(ready), dep = deposits(f).filter(o => o.k === "dep" && !o.c), own = p => a => (OWN.includes(a.owner) ? a.owner : "Chung") === p;
  return OWN.map(p => { const money = sum(acc.filter(own(p)), a => accountBalance(f, a, mv)), saving = sum(as.filter(a => own(p)(a) && isSaving(a)), a => assetValue(f, a, mv)) + sum(dep.filter(o => (o.person === "Vi" ? "Vi" : "Hiếu") === p), o => o.p), other = sum(as.filter(a => own(p)(a) && !isSaving(a)), a => assetValue(f, a, mv));
    return { p, money, saving, other, total: money + saving + other, debt: sum(L(f.debts).filter(ready).filter(own(p)), d => debtLeft(f, d)) }; });
}
const OWN = ["Hiếu", "Vi", "Chung"];
/** Hai máy khai báo cùng một thứ trước khi bật đồng bộ: cùng loại, cùng chủ, cùng tên, cùng ngày mua hoặc gửi. */
export function twins(f) {
  const seen = new Map(), key = (k, a) => [k, a.type, a.owner, String(a.name || a.party || "").normalize("NFC").trim().toLowerCase(), a.buyDate || a.startDate || ""].join("|"), out = [];
  [["account", f.accounts], ["asset", f.assets], ["debt", f.debts]].forEach(([k, list]) => L(list).filter(ready).forEach(a => { const q = key(k, a); if (seen.has(q)) out.push({ k, a, first: seen.get(q) }); else seen.set(q, a); }));
  return out;
}
/** Vàng, bạc, đầu tư đã bán: lời lỗ thật và phần mỗi người chịu. */
export const sales = f => L(f.assets).filter(a => a.soldDate && !isSaving(a)).map(a => { const diff = n(a.cost) ? n(a.soldPrice) - n(a.cost) : 0, loss = Math.max(0, -diff), hieu = Math.round(loss * n(a.shareHieu ?? LOSS_SHARE) / 100); return { a, diff, hieu, vi: loss - hieu }; });

/* ---------- OVERVIEW ---------- */
export const shiftMonth = (ym, k) => { const d = new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5, 7) - 1 + k, 1)); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`; };
export const monthsBack = (ym, k) => Array.from({ length: k }, (_, i) => shiftMonth(ym, i - k + 1));
const allPaid = (f, ym, p) => sum(L(f.fundLogs).filter(l => n(l.amount) > 0 && !isMove(l) && ymOf(l) === ym && l.person === p), l => l.amount);
/** Số liệu k tháng tính đến tháng ym. Trung bình chỉ chia cho các tháng có ghi thu hoặc chi. */
export function overview(f, ym, k) {
  let run = 0;
  const read = ms => ms.map(m => ({ ym: m, s: monthSummary(f, m) })), live = a => a.filter(o => o.s.inc.length + o.s.exp.length > 0).length;
  const now = read(monthsBack(ym, k)), old = read(monthsBack(shiftMonth(ym, -k), k)), active = live(now), before = live(old);
  const months = now.map(o => ({ ym: o.ym, income: o.s.income, expense: o.s.expense, left: o.s.left, sum: (run += o.s.left) }));
  const income = sum(months, m => m.income), expense = sum(months, m => m.expense), exp = now.flatMap(o => o.s.exp), inc = now.flatMap(o => o.s.inc), prev = old.flatMap(o => o.s.exp), per = Math.max(1, active);
  const people = ["Hiếu", "Vi"].map(p => { const own = sum(exp.filter(t => personOf(t) === p), amt), shared = sum(exp.filter(t => t.scope === "Chung" && (t.payer || t.actor) === p), amt);
    return { p, income: sum(inc.filter(t => (t.actor === "Vi" ? "Vi" : "Hiếu") === p), amt), own, shared, spent: own + shared, avg: Math.round((own + shared) / per), fund: sum(now, o => allPaid(f, o.ym, p)) }; });
  const by = (a, c) => sum(a.filter(t => catOf(t) === c), amt);
  const cats = [...new Set([...exp, ...prev].map(catOf))].map(c => { const v = by(exp, c), avg = v / per, was = before ? by(prev, c) / before : null; return { c, v, pct: expense ? v / expense * 100 : 0, avg: Math.round(avg), diff: was === null ? null : Math.round(avg - was) }; }).filter(x => x.v || x.diff).sort((a, b) => b.v - a.v);
  return { months, active, before, income, expense, left: income - expense, avgIncome: Math.round(income / per), avgExpense: Math.round(expense / per), rate: income ? (income - expense) / income * 100 : null, people, cats };
}

/* ---------- FORECAST ---------- */
export const fcMonth = x => String(x.expectedDate || x.month || "").slice(0, 7);
export const isIncomePlan = x => x.kind === "Thu nhập dự kiến";
/** Khoản đóng quỹ dự kiến của riêng một tháng (không đổi mức góp và số dư quỹ). Mã quỹ nằm ở đầu ghi chú vì FORECAST trên Sheet không có cột riêng. */
export const PLAN_FUND = "Đóng quỹ", OUT_TAG = "[ngoài quỹ]";
export const isFundPlan = x => x.kind === PLAN_FUND;
export const planFundTag = id => `[quỹ:${id}]`;
export const planFundId = x => (isFundPlan(x) ? String(x.note || "").normalize("NFC").match(/^\[quỹ:([^\]]+)\]/)?.[1] || "" : "");
/** Khoản chi trả bằng tiền ngoài quỹ: cộng thêm vào phần đóng quỹ thay vì coi như đã có trong quỹ. */
export const isOutside = x => String(x.note || "").normalize("NFC").startsWith(OUT_TAG);
export const planned = x => x.status !== "Hủy" && x.status !== "Hoãn";
/** Một tháng cần bao nhiêu tiền. Khoản dự kiến nằm trong ngân sách cùng danh mục, lớn hơn ngân sách thì lấy số lớn hơn.
 *  Chi lấy từ quỹ được đóng trong chính tháng đó chỉ tính một lần, ở phần đóng quỹ.
 *  Tháng có bảng kế hoạch riêng (own) thì lấy đúng các khoản trong bảng, không dùng mức góp và ngân sách chung. */
export function forecast(f, ym, today) {
  const items = L(f.forecasts).filter(x => fcMonth(x) === ym && planned(x)), inc = items.filter(isIncomePlan), plans = items.filter(isFundPlan), out = items.filter(x => !isIncomePlan(x) && !isFundPlan(x)), own = plans.length > 0;
  const named = (x, p) => String(x.content || "").normalize("NFC").split(/[^\p{L}]+/u).includes(p), pay = inc.filter(x => x.category === "Lương");
  // Lương dự kiến có tên ai thì thay mức chung của người đó; không ghi tên thì thay cả hai.
  const usual = (p, v) => (pay.some(x => named(x, p) || !["Hiếu", "Vi"].some(q => named(x, q))) ? 0 : n(v)), refs = { "Hiếu": usual("Hiếu", f.config?.incomeHieu), Vi: usual("Vi", f.config?.incomeVi) }, ref = refs["Hiếu"] + refs.Vi, income = ref + sum(inc, amt);
  const cats = GROUPS.flatMap(g => g.cats).map(c => {
    const budget = own ? 0 : sum(OWN, p => budgetLine(f, p, c, ym).limit), a = out.filter(x => catOf(x) === c), extra = sum(a.filter(isOutside), amt), plan = sum(a, amt), inside = Math.max(budget, plan - extra);
    return { c, budget, plan, extra, inside, amount: inside + extra };
  });
  const funds = own ? plans.map(p => ({ x: L(f.funds).find(x => x.id === planFundId(p)) || { id: "", name: p.content }, item: p, quota: amt(p), paid: sum(["Hiếu", "Vi"], q => paidIn(f, planFundId(p) || "?", ym, q)) })) : L(f.funds).filter(isOpen).map(x => ({ x, ...fundMonth(f, x, ym, today) })).filter(m => m.quota > 0);
  const left = new Map(); cats.forEach(c => { const id = fundFor(f, c.c); left.set(id, n(left.get(id)) + c.inside); });
  const spend = sum(cats, c => c.amount), fund = sum(funds, m => m.quota);
  let covered = 0; funds.forEach(m => { const v = Math.min(m.quota, n(m.x.id && left.get(m.x.id))); covered += v; left.set(m.x.id, n(left.get(m.x.id)) - v); });
  const need = spend - covered + fund, inMonth = d => String(d || "").slice(0, 7) === ym;
  const due = [...L(f.debts).filter(d => ready(d) && inMonth(d.due) && debtLeft(f, d) > 0).map(d => ({ k: "debt", id: d.id, date: d.due, text: `Trả nợ ${d.party}`, amount: debtLeft(f, d) })),
    ...deposits(f).filter(o => !o.c && inMonth(o.e)).map(o => ({ k: o.k, id: o.id, date: o.e, text: "Tiết kiệm đáo hạn", amount: interest(o.p, o.r, o.date, o.e, o.m).final }))];
  return { ym, own, items, inc, out, ref, refs, income, cats, funds, spend, fund, covered, need, left: income - need, due };
}
