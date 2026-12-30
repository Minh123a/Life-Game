// FINANCE MANAGEMENT SYSTEM – HIẾU & VI
// Single Source of Truth schema & shared calculation helpers (7 modules).
import { state } from "../store.js";

export const FIN_MODULES = [
  { id: "overview", icon: "layout-dashboard", name: "OVERVIEW", vn: "Tổng quan", desc: "Toàn bộ tình hình tài chính & so sánh Hiếu – Vi." },
  { id: "plan", icon: "compass", name: "PLAN", vn: "Quy tắc & Roadmap", desc: "Nguyên tắc tài chính, Roadmap 5 Level & Checklist." },
  { id: "present", icon: "calendar-range", name: "PRESENT", vn: "Hiện tại", desc: "Tổng hợp thu chi thực tế so với dự kiến theo tháng." },
  { id: "history", icon: "receipt", name: "HISTORY", vn: "Lịch sử giao dịch", desc: "Sổ giao dịch thực tế – nguồn dữ liệu trung tâm." },
  { id: "forecast", icon: "trending-up", name: "FORECAST", vn: "Dự kiến 3 tháng", desc: "Dòng tiền dự kiến và cảnh báo dòng tiền âm." },
  { id: "funds", icon: "piggy-bank", name: "FUNDS", vn: "Quỹ tài chính", desc: "Phân bổ 5 quỹ tài chính theo tỷ lệ Hiếu & Vi." },
  { id: "wishlist", icon: "shopping-bag", name: "WISHLIST", vn: "Danh sách mua sắm", desc: "Mục tiêu mua sắm & kế hoạch theo mức ưu tiên." }
];

const TAB_MAP = {
  overview: "overview",
  plan: "plan",
  present: "present",
  history: "history",
  forecast: "forecast",
  funds: "funds",
  wishlist: "wishlist",
  transactions: "history",
  plans: "wishlist",
  budgets: "present",
  debts: "funds",
  accounts: "funds",
  vaults: "funds",
  settings: "settings"
};
export const normalizeFinTab = t => (t === "settings" ? "settings" : TAB_MAP[t] || "overview");

export const PRESENT_CATEGORIES = [
  "Lương", "Thưởng", "Nhà ở", "Quỹ chung", "Sức khỏe",
  "Sinh hoạt", "Mua sắm", "Giải trí", "Di chuyển", "Khác", "Mừng cưới"
];
export const INCOME_CATEGORIES = ["Lương", "Thưởng", "Khác"];
export const USERS = ["Hiếu", "Vi"];
export const SCOPES = ["Cá nhân", "Chung"];
export const FORECAST_KINDS = ["Thu nhập dự kiến", "Chi cố định", "Chi phát sinh"];
export const FORECAST_STATUSES = ["Chưa thanh toán", "Đã thanh toán", "Hoãn", "Hủy"];
export const WISHLIST_GROUPS = ["Cần thiết", "Cải thiện cuộc sống", "Mong muốn", "Mục tiêu dài hạn"];
export const WISHLIST_PRIORITIES = ["Cao", "Trung bình", "Thấp"];
export const WISHLIST_STATUSES = ["Chưa mua", "Đang chuẩn bị", "Đã mua", "Hoãn", "Hủy"];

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
    id: "fund_chung", name: "Quỹ 1 – Chi tiêu chung", ratio: 20, ratioHieu: 20, ratioVi: 20, target: 0, saved: 0,
    details: ["Tiền nhà", "Điện nước", "Đi chợ", "Mạng, rác"]
  },
  {
    id: "fund_tietkiem", name: "Quỹ 2 – Tiết kiệm", ratio: 40, ratioHieu: 50, ratioVi: 30, target: 1420000000, saved: 0,
    details: ["Đám cưới", "Dự phòng ốm đau: 20tr", "Sinh con: 100tr", "Mua đồ gia đình: 100tr", "Mua xe: 200tr", "Mua nhà: 1 tỷ"]
  },
  {
    id: "fund_rieng", name: "Quỹ 3 – Tài khoản riêng", ratio: 15, ratioHieu: 15, ratioVi: 10, target: 0, saved: 0,
    details: ["Hiếu", "Vi", "Không xin phép / Không báo cáo"]
  },
  {
    id: "fund_dautu", name: "Quỹ 4 – Đầu tư và phát triển", ratio: 10, ratioHieu: 15, ratioVi: 10, target: 0, saved: 0,
    details: ["Đầu tư", "Học tập", "Công cụ làm việc", "Phát triển kỹ năng"]
  },
  {
    id: "fund_trano", name: "Quỹ 5 – Trả nợ riêng", ratio: 15, ratioHieu: 0, ratioVi: 30, target: 200000000, saved: 0,
    details: ["Nợ Vi: 200 triệu"]
  }
]);

export const defaultFinance = () => ({
  tab: "overview",
  editId: null,
  range: 6,
  sidebarCollapsed: false,
  quick: { type: "expense" },
  auth: { activeUser: "Hiếu" },
  config: {
    incomeHieu: 30000000,
    incomeVi: 15000000,
    debtHieu: 50000000,
    debtVi: 100000000,
    openingAssets: 0
  },
  sync: { status: "idle", message: "Chưa kết nối Google Apps Script (đang dùng bộ nhớ cục bộ).", lastSyncAt: "", pending: [] },
  filters: {
    month: new Date().toISOString().slice(0, 7),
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
  wishlist: [],    // {id, name, group, estimatedPrice, priority, deadline, status, historyId, note}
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

export function short(x) {
  const a = Math.abs(n(x)), s = x < 0 ? "-" : "";
  const fmt = v => String(+v.toFixed(2)).replace(".", ",");
  if (a >= 1e9) return `${s}${fmt(a / 1e9)} tỷ`;
  if (a >= 1e6) return `${s}${fmt(a / 1e6)} tr`;
  if (a >= 1e3) return `${s}${Math.round(a / 1e3)}k`;
  return `${s}${a}đ`;
}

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

// Single unified calculation function used by BOTH OVERVIEW and PRESENT (guarantees 100% consistency)
export function calcPeriodSummary(flt = F().filters) {
  const f = F();
  const rows = filterTransactions(f.historyTx, flt);
  let income = 0, expense = 0;
  const byCategory = {};
  PRESENT_CATEGORIES.forEach(c => { byCategory[c] = { actual: 0, planned: 0 }; });

  rows.forEach(t => {
    const amt = n(t.amount);
    if (t.type === "Thu") income += Math.abs(amt);
    else expense += Math.abs(amt); // stored negative in HISTORY, displayed positive magnitude where clear
    const cat = PRESENT_CATEGORIES.includes(t.category) ? t.category : "Khác";
    byCategory[cat].actual += (t.type === "Thu" ? Math.abs(amt) : -Math.abs(amt));
  });

  // Forecast planned for matching month/year
  let plannedIncome = 0, plannedExpense = 0;
  f.forecasts.forEach(fc => {
    if (fc.status === "Hủy") return;
    const ym = fc.month || String(fc.expectedDate || "").slice(0, 7);
    if (flt.periodMode === "month" && flt.month && ym !== flt.month) return;
    if (flt.periodMode === "year" && flt.year && ym.slice(0, 4) !== flt.year) return;
    const amt = Math.abs(n(fc.amount));
    const cat = PRESENT_CATEGORIES.includes(fc.category) ? fc.category : "Khác";
    if (fc.kind === "Thu nhập dự kiến") {
      plannedIncome += amt;
      byCategory[cat].planned += amt;
    } else {
      plannedExpense += amt;
      byCategory[cat].planned -= amt;
    }
  });

  const remaining = income - expense;
  const savingRate = income > 0 ? (remaining / income) * 100 : 0;

  // Assets & Debts
  const fundsSaved = f.funds.reduce((s, fd) => s + n(fd.saved), 0);
  const totalAssets = n(f.config.openingAssets) + fundsSaved;
  const totalDebt = n(f.config.debtHieu) + n(f.config.debtVi);
  const netWorth = totalAssets - totalDebt;

  return {
    rows, income, expense, remaining, savingRate,
    plannedIncome, plannedExpense,
    totalAssets, totalDebt, netWorth,
    fundsSaved,
    byCategory
  };
}

// Financial comparison Hiếu vs Vi (separates personal vs shared payer clearly!)
export function calcComparison(flt = F().filters) {
  const f = F();
  const baseFlt = { ...flt, person: "all" };
  const rows = filterTransactions(f.historyTx, baseFlt);
  const res = {
    hieu: { income: 0, personalExpense: 0, sharedPaid: 0, fundContrib: 0, saving: 0 },
    vi: { income: 0, personalExpense: 0, sharedPaid: 0, fundContrib: 0, saving: 0 },
    sharedTotal: 0,
    byCatHieu: {},
    byCatVi: {}
  };
  rows.forEach(t => {
    const who = t.actor === "Vi" ? "vi" : "hieu";
    const amt = Math.abs(n(t.amount));
    if (t.type === "Thu") {
      res[who].income += amt;
    } else if (t.scope === "Chung") {
      res[who].sharedPaid += amt;
      res.sharedTotal += amt;
    } else {
      res[who].personalExpense += amt;
      const map = who === "vi" ? res.byCatVi : res.byCatHieu;
      map[t.category || "Khác"] = (map[t.category || "Khác"] || 0) + amt;
    }
  });
  // Monthly fund reference allocation
  f.funds.forEach(fd => {
    const r = n(fd.ratio) / 100;
    res.hieu.fundContrib += n(f.config.incomeHieu) * r;
    res.vi.fundContrib += n(f.config.incomeVi) * r;
  });
  res.hieu.saving = res.hieu.income - res.hieu.personalExpense - res.hieu.sharedPaid;
  res.vi.saving = res.vi.income - res.vi.personalExpense - res.vi.sharedPaid;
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
export function accBalance(a) { return n(a.balance); }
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
