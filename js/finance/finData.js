// FINANCE MANAGEMENT SYSTEM – HIẾU & VI
// Single Source of Truth schema & shared calculation helpers (7 modules).
import { state } from "../store.js";
import { dayOf, ensureOpening, wealth, ymOf, accountBalance, typeOf, GIFT_FUND, MOVE_TAG, GROUP_FUNDS, FUND_ORDER, fundBalance } from "./finCalc.js";

export const FIN_MODULES = [
  { id: "present", icon: "calendar-range", name: "PRESENT", vn: "Hiện tại", desc: "Tiền đang có và việc cần làm trong tháng" },
  { id: "history", icon: "receipt", name: "HISTORY", vn: "Thu chi", desc: "Ghi và tra cứu từng khoản thu, chi" },
  { id: "overview", icon: "layout-dashboard", name: "OVERVIEW", vn: "Phân tích", desc: "Nhiều tháng gộp lại, so sánh Hiếu và Vi" },
  { id: "forecast", icon: "trending-up", name: "FORECAST", vn: "Dự kiến", desc: "Mỗi tháng tới cần chuẩn bị bao nhiêu" },
  { id: "money", icon: "wallet", name: "TÀI SẢN & QUỸ", vn: "Tài sản, quỹ, nợ", desc: "Đang có gì, nợ gì, để dành cho việc gì" }
];

const TAB_MAP = {
  money: "money",
  overview: "overview",
  plan: "overview",
  assets: "money",
  present: "present",
  history: "history",
  forecast: "forecast",
  funds: "money",
  wishlist: "money",
  transactions: "history",
  plans: "money",
  budgets: "present",
  debts: "money",
  accounts: "money",
  vaults: "money",
  settings: "settings"
};
export const normalizeFinTab = t => (t === "settings" ? "settings" : TAB_MAP[t] || "overview");

export const PRESENT_CATEGORIES = [
  "Lương", "Thưởng", "Nhà ở", "Quỹ chung", "Sức khỏe",
  "Sinh hoạt", "Mua sắm", "Giải trí", "Du lịch", "Di chuyển", "Gia đình", "Khác", "Mừng cưới", "Lãi"
];
// "Quỹ chung" chỉ còn để đọc giao dịch cũ: đóng quỹ ghi ở FUNDS, ghi thêm ở đây sẽ bị tính hai lần.
export const ENTRY_CATEGORIES = PRESENT_CATEGORIES.filter(c => c !== "Quỹ chung");
export const INCOME_CATEGORIES = ["Lương", "Thưởng", "Khác"];
export const USERS = ["Hiếu", "Vi"];
export const SCOPES = ["Cá nhân", "Chung"];
export const FORECAST_KINDS = ["Thu nhập dự kiến", "Chi cố định", "Chi phát sinh"];
export const FORECAST_STATUSES = ["Chưa thanh toán", "Đã thanh toán", "Hoãn", "Hủy"];
export const PRIORITIES = ["Cao", "Trung bình", "Thấp"];

export const DEFAULT_PLAN = () => ({
  principles: [
    "Không mua ô tô chỉ vì đã đủ 200 triệu.",
    "Chỉ mua khi quỹ khẩn cấp đã đủ.",
    "Không phải bán tháo khoản đầu tư để mua xe.",
    "Sau khi mua xe vẫn duy trì tích lũy.",
    "Có nhu cầu sử dụng thực tế.",
    "Đã tính ngân sách vận hành xe."
  ],
  roadmap: [
    { id: "rm_1", level: 1, title: "Level 1: 100 triệu – Quỹ an toàn", target: 100000000 },
    { id: "rm_2", level: 2, title: "Level 2: 300 triệu – Nhà, sức khỏe, nền móng", target: 300000000 },
    { id: "rm_3", level: 3, title: "Level 3: 500 triệu – Nền móng và cưới", target: 500000000 },
    { id: "rm_4", level: 4, title: "Level 4: 585 triệu – Phương tiện và công cụ", target: 585000000 },
    { id: "rm_5", level: 5, title: "Level 5: 785 triệu – Hoàn thiện wishlist", target: 785000000 }
  ],
  checklist: [
    { id: "cl_1", level: 1, stage: "Level 1 → Level 2", title: "Hoàn thành quỹ khẩn cấp 20–100 triệu", done: false, completedDate: "" },
    { id: "cl_2", level: 2, stage: "Level 2 → Level 3", title: "Ổn định nhà ở, sức khỏe, chi tiêu chung", done: false, completedDate: "" },
    { id: "cl_3", level: 3, stage: "Level 3 → Level 4", title: "Đạt mốc 500 triệu & hoàn tất kế hoạch cưới", done: false, completedDate: "" },
    { id: "cl_4", level: 4, stage: "Level 4 → Level 5", title: "Đạt mốc 585 triệu & chuẩn bị phương tiện/công cụ", done: false, completedDate: "" },
    { id: "cl_5", level: 5, stage: "Level 5 → Level 6", title: "Đạt mốc 785 triệu & hoàn thiện wishlist ưu tiên", done: false, completedDate: "" },
    { id: "cl_6", level: 6, stage: "Level 6 (Dài hạn 5–10 năm)", title: "Duy trì tích lũy dài hạn hướng tới mục tiêu mua nhà 1 tỷ", done: false, completedDate: "" }
  ]
});

export const DEFAULT_FUNDS = () => ([
  {
    id: "fund_chung", name: "Quỹ 1 – Sinh hoạt", ratio: 20, ratioHieu: 20, ratioVi: 20, target: 0, saved: 0,
    details: ["Tiền nhà", "Điện nước", "Đi chợ", "Mạng, rác"]
  },
  {
    id: "fund_tietkiem", name: "Quỹ 5 – Tiết kiệm", kind: "monthly", afterId: "fund_trano", v: 1, ratio: 40, ratioHieu: 50, ratioVi: 30, target: 420000000, saved: 0,
    details: ["Đám cưới", "Dự phòng ốm đau: 20tr", "Sinh con: 100tr", "Mua đồ gia đình: 100tr", "Mua xe: 200tr"]
  },
  {
    id: "fund_rieng", name: "Quỹ 2 – Cá nhân", v: 1, ratio: 15, ratioHieu: 15, ratioVi: 10, target: 0, saved: 0,
    details: ["Hiếu", "Vi", "Không xin phép / Không báo cáo"]
  },
  {
    id: "fund_dautu", name: "Quỹ 4 – Đầu tư và phát triển", ratio: 10, ratioHieu: 15, ratioVi: 10, target: 0, saved: 0,
    details: ["Đầu tư", "Học tập", "Công cụ làm việc", "Phát triển kỹ năng"]
  },
  {
    id: "fund_trano", name: "Quỹ 3 – Trả nợ (Gửi tiết kiệm)", kind: "monthly", v: 1, ratio: 15, ratioHieu: 0, ratioVi: 30, target: 200000000, saved: 0,
    details: ["Nợ Vi: 200 triệu"]
  },
  ...[["fund_sinhcon", "Quỹ 6 – Sinh con", ["Quỹ sinh con", "Khám tiền hôn nhân"]], ["fund_nhacua", "Quỹ 7 – Nhà cửa", ["Sửa thấm", "Sửa cổng"]],
    ["fund_giadinh", "Quỹ 8 – Mua sắm gia đình", ["Thiết bị gia dụng"]], ["fund_nangcap", "Quỹ 9 – Mua sắm nâng cấp", ["Máy tính PC", "Laptop", "Bằng lái xe ô tô", "Xe ô tô", "Điện thoại"]]]
    .map(([id, name, details]) => ({ id, name, kind: "goal", ratio: 0, ratioHieu: 0, ratioVi: 0, target: 0, saved: 0, details, priority: "Trung bình" })),
  { id: GIFT_FUND, name: "Quỹ 10 – Mừng cưới", v: 1, kind: "gift", ratio: 0, ratioHieu: 0, ratioVi: 0, target: 0, saved: 0, details: [] }
]);
const OLD_NAMES = { fund_rieng: "Quỹ 3 – Tài khoản riêng", fund_trano: "Quỹ 5 – Trả nợ riêng", fund_tietkiem: "Quỹ 2 – Tiết kiệm", [GIFT_FUND]: "Mừng cưới" };
/** Tên mặc định cũ của hai quỹ chi tiêu, đổi ở 3.6.0. Tên đã tự sửa thì giữ nguyên. */
const SPEND_NAMES = { fund_chung: "Quỹ 1 – Chi tiêu chung", fund_rieng: "Quỹ 2 – Chi tiêu riêng" };
const flat = s => String(s || "").normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
/** Đánh số lại quỹ và thêm Quỹ 6 đến 9. Mã quỹ giữ nguyên nên số dư, lần đóng, khoản chi không đổi. Mỗi quỹ làm một lần (v = 1);
 *  tên đã tự sửa thì không đụng vào. Trả về mã các quỹ vừa đổi để gửi lên Sheet. */
export function setupFunds(f) {
  const out = [], def = DEFAULT_FUNDS();
  Object.entries(OLD_NAMES).forEach(([id, old]) => {
    const x = f.funds.find(y => y.id === id), d = def.find(y => y.id === id); if (!x || x.v) return;
    if (flat(x.name) === flat(old)) x.name = d.name;
    if (d.kind) x.kind = d.kind;
    if (d.afterId) x.afterId = d.afterId;
    x.v = 1; out.push(id);
  });
  Object.entries(SPEND_NAMES).forEach(([id, old]) => { const x = f.funds.find(y => y.id === id); if (x && flat(x.name) === flat(old)) { x.name = def.find(y => y.id === id).name; out.push(id); } });
  // Mười quỹ gốc luôn có mặt: bị gỡ thì lấy lại đúng bản đã gỡ (mức đóng, số dư ban đầu), không có thì dùng bản mặc định, rồi xếp hàng gửi lên Sheet.
  FUND_ORDER.forEach(id => {
    if (f.funds.some(x => x.id === id)) return;
    const gone = f.sync?.removed || [], i = gone.findIndex(r => r.sheet === "FUNDS" && r.row?.id === id), x = i >= 0 ? gone.splice(i, 1)[0].row : def.find(y => y.id === id);
    f.funds.push(x); out.push(id);
    if (i >= 0 && Array.isArray(f.sync.pending)) f.sync.pending.push({ op: "upsert", sheet: "FUNDS", id, at: `${new Date().toISOString()}#${id}` });
  });
  // "Mua nhà" trong quỹ Tiết kiệm được ẩn đi, bấm "Hiện lại" ở FUNDS để lấy lại (keep). Đang có tiền thì không ẩn.
  const tk = f.funds.find(x => x.id === "fund_tietkiem"), raw = [].concat(tk?.details || []).find(d => /^mua nhà:/i.test(d));
  if (raw) {
    tk.details = tk.details.filter(d => d !== raw); tk.target = Math.max(0, n(tk.target) - 1e9); out.push(tk.id);
    if (!f.funds.some(x => x.id === "GOAL_fund_tietkiem_5")) { f.funds.push({ id: "GOAL_fund_tietkiem_5", name: "Mua nhà", kind: "goal", ratio: 0, ratioHieu: 0, ratioVi: 0, target: 1e9, saved: 0, opening: 0, details: [], priority: "Trung bình", archived: true }); out.push("GOAL_fund_tietkiem_5"); }
  }
  f.funds.filter(x => x.id.startsWith("GOAL_fund_tietkiem") && flat(x.name) === "mua nhà" && !x.archived && !x.done && !x.keep && !n(x.saved) && !fundBalance(f, x) && !(f.fundLogs || []).some(l => l.fundId === x.id))
    .forEach(x => { x.archived = true; out.push(x.id); });
  return out;
}
/** WISHLIST cũ → mục tiêu trong funds[]. Mỗi món chuyển đúng một lần, wishlist[] được giữ nguyên.
 *  Nhận ra món đã chuyển bằng TÊN GỐC (src), vì mã WL trên Sheet có thể bị xếp lại và trỏ sang món khác. */
export function migrateWishlist(f) {
  const added = [], names = new Set(f.wishlist.map(w => flat(w.name)));
  const goals = f.funds.filter(x => x.id.startsWith("GOAL_") && !x.id.startsWith("GOAL_fund"));
  goals.forEach(x => {
    if (x.src) return;
    x.src = names.has(flat(x.name)) ? x.name : f.wishlist.find(w => `GOAL_${w.id}` === x.id)?.name || x.name; added.push(x.id);
  });
  const free = new Set(goals), used = new Set(f.funds.map(x => x.id));
  f.wishlist.forEach(w => {
    if (!w.id) return;
    const mine = [...free].filter(x => flat(x.src) === flat(w.name || "Chưa đặt tên")), hit = mine.find(x => x.id === `GOAL_${w.id}`) || mine[0];
    if (hit) { free.delete(hit); return; }
    let id = `GOAL_${w.id}`; if (used.has(id)) id += "_" + flat(w.name).replace(/ /g, "-"); // mã cũ đã thuộc món khác
    if (used.has(id)) return; used.add(id);
    const done = w.status === "Đã mua";
    f.funds.push({
      id, name: w.name || "Chưa đặt tên", src: w.name || "Chưa đặt tên", kind: "goal", ratio: 0, ratioHieu: 0, ratioVi: 0, target: Math.round(n(w.estimatedPrice)), saved: 0, opening: 0, details: [],
      deadline: w.deadline || "", priority: w.priority || "Trung bình", hold: w.status === "Hoãn", done: done ? "x" : "", historyId: w.historyId || "", note: w.note || "", archived: w.status === "Hủy"
    });
    added.push(id);
  });
  return added;
}

export const defaultFinance = () => ({
  tab: "present",
  editId: null,
  range: 6,
  sidebarCollapsed: false,
  quick: { type: "expense" },
  auth: { activeUser: "Hiếu" },
  config: {
    incomeHieu: 0,
    incomeVi: 0,
    debtHieu: 0,
    debtVi: 0,
    openingAssets: 0
  },
  sync: { status: "idle", message: "Chưa kết nối Google Apps Script (đang dùng bộ nhớ cục bộ).", lastSyncAt: "", pending: [] },
  filters: {
    month: currentMonth(),
    year: String(new Date().getFullYear()),
    periodMode: "month", // month | year | all
    person: "all",       // all | Hiếu | Vi | Chung
    category: "",
    search: "",
    dateFrom: "",
    dateTo: "",
    sortBy: "date_desc"
  },
  ui: { modal: null, filters: {}, collapsed: {}, hist: {} },
  settings: {
    theme: "light",
    currency: "VND",
    schedule: { hoursPerDay: 8, daysPerWeek: 5, weeksPerYear: 52, startTime: "08:00" },
    counter: { mode: "working", running: false, seconds: 0 }
  },
  // Clean Single Source of Truth arrays (no fake/demo data)
  historyTx: [],   // {id, date:YYYY-MM-DD, actor, payer, scope, category, content, amount(+thu/-chi), type:Thu|Chi, note, updatedAt}
  forecasts: [],   // {id, expectedDate, month:YYYY-MM, content, category, kind, amount, status, historyId, note}
  funds: DEFAULT_FUNDS(),
  wishlist: [],    // chỉ giữ dữ liệu cũ, đã chuyển sang funds[] (migrateWishlist): {id, name, group, estimatedPrice, priority, deadline, status, historyId, note}
  plan: DEFAULT_PLAN(),
  // Legacy keys kept empty for Life-Game backward compatibility
  seeded: ["clean-hv-v2"],
  plans: [], accounts: [], transactions: [], vaults: [], debts: [], recurring: [], budgets: [], assets: [], goals: []
});

export function ensureFinanceSchema(f) {
  if (!f) return;
  const d = defaultFinance();
  if (!f.config) f.config = d.config;
  if (!f.sync) f.sync = d.sync;
  if (!f.auth) f.auth = d.auth;
  if (!f.filters) f.filters = d.filters;
  if (!Array.isArray(f.historyTx)) f.historyTx = [];
  if (!Array.isArray(f.forecasts)) f.forecasts = [];
  if (!Array.isArray(f.funds) || !f.funds.length) f.funds = DEFAULT_FUNDS();
  if (!Array.isArray(f.fundLogs)) f.fundLogs = [];
  if (!Array.isArray(f.wishlist)) f.wishlist = [];
  if (!f.plan || !Array.isArray(f.plan.checklist)) f.plan = DEFAULT_PLAN();
  if (!f.settings) f.settings = d.settings;
  if (!f.ui) f.ui = d.ui;
  ["accounts", "assets", "debts", "budgets"].forEach(k => { if (!Array.isArray(f[k])) f[k] = []; });
  // Dòng đã nhận ngày sai dạng từ Sheet (trước 3.10.1): đưa về đúng ngày Việt Nam
  [["historyTx", "date"], ["fundLogs", "date"], ["forecasts", "expectedDate"]].forEach(([list, k]) => f[list].forEach(x => { if (String(x?.[k] || "").includes("T")) { x[k] = dayOf(x[k]); if (list !== "historyTx") x.month = x[k].slice(0, 7); } }));
  setupFunds(f);
  migrateWishlist(f);
  ensureOpening(f);
}

const F = () => { ensureFinanceSchema(state.finance); return state.finance; };
const n = x => Number(x) || 0;

// VND formatting: 30.000.000đ
export function vnd(x) {
  const num = Math.round(n(x));
  const sign = num < 0 ? "-" : "";
  const formatted = Math.abs(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${sign}${formatted}đ`;
}

// Mọi nơi ghi đủ số tiền, không viết tắt tr, k, tỷ.
export const short = vnd;
/** Chữ có số tiền viết tắt ("Mua xe: 200tr", "20–100 triệu") → số đầy đủ khi hiển thị. Dữ liệu gốc giữ nguyên. */
export const fullMoney = text => String(text ?? "").replace(/(?:(\d+(?:[.,]\d+)?)\s*[–-]\s*)?(\d+(?:[.,]\d+)?)\s*(triệu|tr|tỷ)(?![\p{L}\d])/giu, (_, a, b, u) => {
  const v = x => vnd(parseFloat(x.replace(",", ".")) * (/tỷ/i.test(u) ? 1e9 : 1e6)); return (a ? `${v(a)} – ` : "") + v(b);
});

// Date formatting: DD/MM/YYYY
export function fmtDateVN(iso) {
  if (!iso) return "—";
  const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : String(iso);
}

export function uid(prefix = "TX") {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export function currentMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function nextThreeMonths() {
  const now = new Date();
  const out = [];
  for (let i = 0; i < 3; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  return out;
}

export function filterTransactions(txs = F().historyTx, flt = F().filters) {
  return txs.filter(t => {
    if (flt.periodMode === "month" && flt.month && String(t.date).slice(0, 7) !== flt.month) return false;
    if (flt.periodMode === "year" && flt.year && String(t.date).slice(0, 4) !== flt.year) return false;
    if (flt.person && flt.person !== "all") {
      if (flt.person === "Chung") {
        if (t.scope !== "Chung") return false;
      } else {
        if (t.actor !== flt.person) return false;
      }
    }
    if (flt.category && t.category !== flt.category) return false;
    if (flt.dateFrom && t.date < flt.dateFrom) return false;
    if (flt.dateTo && t.date > flt.dateTo) return false;
    if (flt.search) {
      const q = flt.search.toLowerCase();
      const hay = `${t.id} ${t.content} ${t.category} ${t.actor} ${t.note}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

// Dùng chung cho OVERVIEW và ô nhập. Chuyển, Vay, Trả nợ không phải thu hay chi.
export function calcPeriodSummary(flt = F().filters) {
  const f = F();
  const rows = filterTransactions(f.historyTx, flt);
  let income = 0, expense = 0;
  const byCategory = {};
  PRESENT_CATEGORIES.forEach(c => { byCategory[c] = { income: 0, expense: 0 }; });
  rows.forEach(t => {
    const amt = Math.abs(n(t.amount)), cat = byCategory[PRESENT_CATEGORIES.includes(t.category) ? t.category : "Khác"];
    if (typeOf(t) === "Thu") { income += amt; cat.income += amt; }
    else if (t.type === "Chi") { expense += amt; cat.expense += amt; }
  });
  const remaining = income - expense, w = wealth(f);
  return {
    rows, income, expense, remaining, savingRate: income > 0 ? (remaining / income) * 100 : 0,
    assetsKnown: w.known, debtKnown: w.debtKnown, totalAssets: w.total, totalDebt: w.debt, netWorth: w.net, debtHieu: w.debtHieu, debtVi: w.debtVi, fundsSaved: w.fundTotal, byCategory
  };
}

// So sánh Hiếu và Vi: khoản chung tính theo NGƯỜI THANH TOÁN, đóng quỹ là số đã đóng thật trong kỳ.
export function calcComparison(flt = F().filters) {
  const f = F(), rows = filterTransactions(f.historyTx, { ...flt, person: "all" });
  const one = () => ({ income: 0, personalExpense: 0, sharedPaid: 0, fundPaid: 0, saving: 0 });
  const res = { hieu: one(), vi: one(), sharedTotal: 0 }, key = p => (p === "Vi" ? "vi" : "hieu");
  rows.forEach(t => {
    const amt = Math.abs(n(t.amount));
    if (typeOf(t) === "Thu") res[key(t.actor)].income += amt;
    else if (t.type !== "Chi") return;
    else if (t.scope === "Chung") { res[key(t.payer || t.actor)].sharedPaid += amt; res.sharedTotal += amt; }
    else res[key(t.actor)].personalExpense += amt;
  });
  (f.fundLogs || []).filter(l => n(l.amount) > 0 && !String(l.note || "").startsWith(MOVE_TAG) && (flt.periodMode === "month" ? ymOf(l) === flt.month : flt.periodMode === "year" ? ymOf(l).slice(0, 4) === String(flt.year) : true))
    .forEach(l => { res[key(l.person)].fundPaid += n(l.amount); });
  [res.hieu, res.vi].forEach(x => { x.saving = x.income - x.personalExpense - x.sharedPaid; });
  return res;
}

export function detectPossibleDuplicate(tx) {
  return F().historyTx.find(t =>
    t.id !== tx.id &&
    t.date === tx.date &&
    t.actor === tx.actor &&
    Math.abs(n(t.amount)) === Math.abs(n(tx.amount)) &&
    String(t.content).trim().toLowerCase() === String(tx.content).trim().toLowerCase()
  );
}

// Legacy compatibility stubs for Life-Game imports
export function accBalance(a) { return accountBalance(F(), a); }
export function summary() {
  const s = calcPeriodSummary();
  return { cash: s.totalAssets, assets: s.totalAssets, owe: s.totalDebt, owed: 0, vaults: s.fundsSaved, net: s.netWorth };
}
export function monthFlow(ym) {
  const s = calcPeriodSummary({ periodMode: "month", month: ym, person: "all" });
  return { income: s.income, expense: s.expense };
}
export function lastMonths(k = 6) {
  const d = new Date(), out = [];
  for (let i = k - 1; i >= 0; i--) {
    const x = new Date(d.getFullYear(), d.getMonth() - i, 1);
    out.push(`${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}`);
  }
  return out;
}
