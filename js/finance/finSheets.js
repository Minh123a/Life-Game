// ĐỒNG BỘ GOOGLE SHEETS — nguyên tắc: mọi thay đổi vào hàng chờ TRƯỚC, gửi xong mới xóa khỏi hàng chờ;
// kéo dữ liệu về thì GỘP theo id, không bao giờ thay cả danh sách.
// Không ghi mật khẩu dạng văn bản hoặc API secret vào frontend.
import { state, save, refresh } from "../store.js";
import { TX_TYPES, ensureOpening, fundBalance } from "./finCalc.js";

const SYNC_CFG_KEY = "FIN_HV_SYNC_CFG";
export const SNAPSHOT_KEY = "LIFE_GAME_FIN_BEFORE_SYNC"; // bản Finance ngay trước lần đồng bộ gần nhất
export const SPREADSHEET_ID = "1H1A9-3QONGHHmOcB7ajDYkO43fCqqLVyz37mb68FTdI";
export const SPREADSHEET_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit`;
const REMOVED_MAX = 300;
const n = x => Number(x) || 0;
/** Trường mới mà Sheet cũ chưa có cột: lấy từ Sheet nếu có, không thì giữ bản đang có trên máy. */
const keep = (x, o, ks) => Object.fromEntries(ks.map(k => [k, x[k] || (o || {})[k]]).filter(e => e[1] !== undefined && e[1] !== ""));

/* ---------- cấu hình & mật khẩu của Sheet ---------- */
export async function sha256Hex(str) {
  const buf = new TextEncoder().encode(String(str || ""));
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, "0")).join("");
}
export function getSyncCfg() {
  const def = { scriptUrl: "", spreadsheetId: SPREADSHEET_ID, lastSyncAt: "" };
  try { return { ...def, ...JSON.parse(localStorage.getItem(SYNC_CFG_KEY) || "{}") }; } catch { return def; }
}
export function saveSyncCfg(patch) {
  const next = { ...getSyncCfg(), ...patch };
  try { localStorage.setItem(SYNC_CFG_KEY, JSON.stringify(next)); } catch { /* bỏ qua */ }
  return next;
}
/** Đổi URL: danh sách "đã có trên Sheet" thuộc về nơi cũ nên phải quên đi, nếu không các dòng sẽ bị coi là đã xóa. */
export function setScriptUrl(url) {
  if (url !== getSyncCfg().scriptUrl) { S().known = {}; state.finance.fundLogs.forEach(l => { l.synced = false; }); }
  saveSyncCfg({ scriptUrl: url });
  needPass = false;
}

// App không có đăng nhập. Mật khẩu này chỉ để Apps Script cho phép đọc/ghi Sheet (nếu script đã đặt ACCESS_HASH_*).
let session = { user: "", passHash: "" }, needPass = false;
const sheetAuth = () => (session.passHash ? session : { user: getSyncCfg().passUser || "Hiếu", passHash: getSyncCfg().passHash || "" });
export const hasSheetPass = () => !!sheetAuth().passHash;
export const sheetPassUser = () => sheetAuth().user;
export async function setSheetPass(user, pass, remember) {
  session = { user, passHash: pass ? await sha256Hex(pass) : "" };
  saveSyncCfg(remember && pass ? { passUser: user, passHash: session.passHash } : { passUser: "", passHash: "" });
  needPass = false;
}

/* ---------- trạng thái đồng bộ ---------- */
function S() {
  const f = state.finance;
  if (!f.sync || typeof f.sync !== "object") f.sync = { status: "idle", message: "", lastSyncAt: "" };
  const s = f.sync;
  if (!Array.isArray(s.pending)) s.pending = [];
  if (!Array.isArray(s.removed)) s.removed = [];
  if (!s.known || typeof s.known !== "object") s.known = {};
  return s;
}
const say = (status, message) => { const s = S(); s.status = status; s.message = message; save(); refresh(); };

// Sheet chưa có cột quỹ cho HISTORY: gắn mã quỹ vào cuối ghi chú khi gửi, tách ra khi nhận, để hai máy tính cùng một số dư quỹ.
const FUND_TAG = /\s*\[Quỹ: ([^\]]+)\]\s*$/;
const untag = v => { const note = String(v ?? ""), m = note.match(FUND_TAG); return { note: note.replace(FUND_TAG, ""), fundId: m ? m[1] : "" }; };

/* ---------- ánh xạ sheet ↔ danh sách trong state.finance ---------- */
const TABLES = {
  HISTORY: { list: "historyTx", from: (x, o) => ({ ...keep(x, o, ["accountId", "toAccountId", "debtId", "createdAt"]),
    id: String(x.id), date: String(x.date || ""), actor: x.actor || "Hiếu", payer: x.payer || x.actor || "Hiếu", scope: x.scope || "Cá nhân",
    category: x.category || "Khác", content: String(x.content ?? ""), amount: n(x.amount), type: TX_TYPES.includes(x.type) ? x.type : "Chi", ...untag(x.note), updatedAt: x.updatedAt || "" }) },
  FORECAST: { list: "forecasts", from: x => ({
    id: String(x.id), expectedDate: String(x.expectedDate || ""), month: String(x.month || "").slice(0, 7), content: String(x.content ?? ""), category: x.category || "Khác",
    kind: x.kind || "Chi cố định", amount: n(x.amount), status: x.status || "Chưa thanh toán", historyId: x.historyId || "", note: String(x.note ?? "") }) },
  WISHLIST: { list: "wishlist", from: x => ({
    id: String(x.id), name: String(x.name ?? ""), group: x.group || "Cần thiết", estimatedPrice: n(x.estimatedPrice), priority: x.priority || "Trung bình",
    deadline: String(x.deadline || ""), status: x.status || "Chưa mua", historyId: x.historyId || "", note: String(x.note ?? "") }) },
  FUND_LOGS: { list: "fundLogs", from: (x, o) => ({ ...keep(x, o, ["accountId", "toAccountId", "createdAt"]),
    id: String(x.id), date: String(x.date || ""), month: String(x.date || x.month || "").slice(0, 7), person: x.person, fundId: x.fundId, amount: n(x.amount), note: String(x.note ?? ""), synced: true }) },
  FUNDS: { list: "funds", from: (x, o = {}) => ({
    ...o,
    opening: S().openingOk ? o.opening : undefined, // lần kéo đầu tiên: tính lại từ "saved" trên Sheet, sau đó giữ nguyên
    ratioHieu: x.ratioHieu === undefined || x.ratioHieu === "" ? o.ratioHieu : Number(x.ratioHieu),
    ratioVi: x.ratioVi === undefined || x.ratioVi === "" ? o.ratioVi : Number(x.ratioVi),
    id: String(x.id), name: x.name || "", ratio: n(x.ratio), target: n(x.target), saved: n(x.saved), hieuAlloc: n(x.hieuAlloc), viAlloc: n(x.viAlloc),
    details: x.details ? String(x.details).split(" | ") : o.details || [] }) }
};
const CONFIG = { income_hieu: "incomeHieu", income_vi: "incomeVi", debt_hieu_initial: "debtHieu", debt_vi_initial: "debtVi", opening_assets: "openingAssets" };
const CONFIG_NOTE = { income_hieu: "Thu nhập tham chiếu - Hiếu", income_vi: "Thu nhập tham chiếu - Vi", debt_hieu_initial: "Nợ riêng - Hiếu", debt_vi_initial: "Nợ riêng - Vi", opening_assets: "Tài sản đầu kỳ" };
const listOf = sheet => state.finance[TABLES[sheet].list];
const findRow = (sheet, id) => listOf(sheet).find(x => String(x.id) === id);

/** Dòng gửi lên Sheet luôn dựng từ dữ liệu HIỆN TẠI, nên một mục chờ lâu không bao giờ ghi đè bằng số cũ. */
function rowFor(sheet, id) {
  const f = state.finance;
  if (sheet === "CONFIG") return CONFIG[id] ? { key: id, value: f.config[CONFIG[id]], note: CONFIG_NOTE[id] } : null;
  if (sheet === "PLAN") {
    const c = f.plan.checklist.find(x => x.id === id);
    return c ? { section: "checklist", id, level: c.level, title: c.title, targetOrRule: c.stage, done: c.done ? "TRUE" : "FALSE", completedDate: c.completedDate } : null;
  }
  const x = TABLES[sheet] && findRow(sheet, id);
  if (!x) return null;
  if (sheet === "FUNDS") {
    const rh = x.ratioHieu ?? x.ratio, rv = x.ratioVi ?? x.ratio;
    return { id, name: x.name, ratio: x.ratio, ratioHieu: rh, ratioVi: rv, target: x.target, saved: x.saved,
      hieuAlloc: Math.round(n(f.config.incomeHieu) * n(rh) / 100), viAlloc: Math.round(n(f.config.incomeVi) * n(rv) / 100), details: [].concat(x.details || []).join(" | ") };
  }
  const { synced, ...row } = x;
  if (sheet === "HISTORY" && x.fundId) row.note = `${x.note || ""} [Quỹ: ${x.fundId}]`.trim();
  return row;
}

/* ---------- gọi Apps Script ---------- */
const fail = (message, extra) => Object.assign(new Error(message), extra);
async function callScript(payload) {
  const { scriptUrl } = getSyncCfg();
  if (!scriptUrl) throw fail("Chưa cấu hình URL Google Apps Script Web App.", { stop: true });
  let json;
  try {
    const res = await fetch(scriptUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" }, // tránh CORS preflight cho Apps Script
      body: JSON.stringify({ ...payload, ...sheetAuth() }),
      signal: AbortSignal.timeout(60000)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    json = await res.json();
  } catch (err) { throw fail(`Không kết nối được Google Sheets (${err.message}).`, { stop: true }); }
  if (json.ok) return json;
  const msg = json.error || "Google Sheets từ chối yêu cầu.";
  if (/mật khẩu/i.test(msg)) { needPass = true; throw fail("Google Sheet này có mật khẩu: nhập ở mục Cài đặt.", { stop: true }); }
  throw fail(msg, { missing: /Không tìm thấy dòng/i.test(msg) });
}
export async function testConnection() {
  const cfg = getSyncCfg();
  if (!cfg.scriptUrl) throw new Error("Chưa nhập URL Apps Script.");
  const res = await fetch(`${cfg.scriptUrl}${cfg.scriptUrl.includes("?") ? "&" : "?"}action=ping`);
  if (!res.ok) throw new Error(`Không phản hồi (HTTP ${res.status})`);
  return res.json();
}

/* ---------- hàng chờ ---------- */
const keyOf = q => `${q.op}|${q.sheet}|${q.id}|${q.at}`;
function enqueue(op, sheet, id) {
  const s = S(); id = String(id);
  s.pending = s.pending.filter(q => !(q.sheet === sheet && q.id === id)); // chỉ giữ thao tác mới nhất cho mỗi dòng
  s.pending.push({ op, sheet, id, at: `${new Date().toISOString()}#${Math.random().toString(36).slice(2, 6)}` });
}
let chain = Promise.resolve(), running = 0;
/** Gửi và kéo chạy lần lượt, không bao giờ chồng nhau. */
function serial(fn) {
  running++;
  const p = chain.then(fn).finally(() => { running--; });
  chain = p.catch(() => {});
  return p;
}
async function sendPending() {
  const tried = new Set(); let lastErr = null;
  for (;;) {
    const q = S().pending.find(x => !tried.has(keyOf(x)));
    if (!q) break;
    const k = keyOf(q); tried.add(k);
    const row = q.op === "delete" ? null : rowFor(q.sheet, q.id);
    if (q.op === "delete" || row) {
      try {
        await callScript(q.op === "delete" ? { action: "delete_row", sheet: q.sheet, id: q.id } : { action: "upsert_row", sheet: q.sheet, row, preventDuplicate: true });
      } catch (err) {
        if (err.stop) throw err;
        if (!(q.op === "delete" && err.missing)) { lastErr = err; continue; } // dòng đã không còn trên Sheet: coi như xóa xong
      }
    }
    const s = S(), known = (s.known[q.sheet] = s.known[q.sheet] || {});
    s.pending = s.pending.filter(x => keyOf(x) !== k); // nếu vừa sửa tiếp trong lúc gửi thì mục mới vẫn còn trong hàng chờ
    if (q.op === "delete") delete known[q.id];
    else if (row) {
      known[q.id] = 1;
      if (q.sheet === "FUND_LOGS" && !s.pending.some(x => x.sheet === q.sheet && x.id === q.id)) { const l = findRow(q.sheet, q.id); if (l) l.synced = true; }
    }
    save();
  }
  if (lastErr) throw lastErr;
}
export function flushPending() {
  if (!S().pending.length) return Promise.resolve();
  if (!getSyncCfg().scriptUrl) { say("offline", "Đã lưu trên máy này. Chưa kết nối Google Sheets."); return Promise.resolve(); }
  return serial(async () => {
    if (!S().pending.length) return;
    try {
      say("loading", "Đang gửi lên Google Sheets...");
      await sendPending();
      S().lastSyncAt = new Date().toISOString();
      say("ok", "Đã lưu & đồng bộ Google Sheets.");
    } catch (err) { say("error", `${err.message} Dữ liệu vẫn an toàn trên máy này và sẽ được gửi lại.`); }
  });
}
export function pushUpsert(sheet, id) { enqueue("upsert", sheet, id); setTimeout(flushPending, 0); }
export function pushDelete(sheet, id) { enqueue("delete", sheet, id); setTimeout(flushPending, 0); }

/* ---------- kéo về và gộp ---------- */
/** Quy tắc: mục đang chờ gửi → giữ bản trên máy; có trên Sheet → lấy từ Sheet; chưa từng lên Sheet → giữ và gửi lên;
 *  từng có trên Sheet mà nay mất → máy kia đã xóa: gỡ khỏi danh sách nhưng cất vào "Đã gỡ" để khôi phục được. */
function mergeTable(sheet, rows) {
  const s = S(), t = TABLES[sheet], local = listOf(sheet), res = { removed: 0, kept: 0 };
  if (!Array.isArray(rows) || (sheet === "FUNDS" && !rows.length)) return res;
  const remote = new Map(rows.map(x => [String(x.id ?? "").trim(), x]).filter(([id]) => id));
  const pend = new Map(s.pending.filter(q => q.sheet === sheet).map(q => [q.id, q.op]));
  const known = s.known[sheet] || {};
  const wasThere = l => known[l.id] || (sheet === "FUND_LOGS" && l.synced === true);
  const gone = local.filter(l => !remote.has(String(l.id)) && !pend.has(String(l.id)) && wasThere(l));
  const suspicious = gone.length > 5 && gone.length * 2 > local.length; // Sheet mất quá nửa: có thể bị xóa nhầm → không gỡ gì
  const next = {}, out = [], ids = new Set();
  remote.forEach((_, id) => { next[id] = 1; });
  local.forEach(l => {
    const id = String(l.id); ids.add(id);
    if (remote.has(id)) out.push(pend.get(id) === "upsert" ? l : t.from(remote.get(id), l));
    else if (pend.has(id)) out.push(l);
    else if (wasThere(l)) {
      if (suspicious) { out.push(l); next[id] = 1; res.kept++; }
      else { s.removed.unshift({ sheet, row: l, at: new Date().toISOString() }); res.removed++; }
    } else if (sheet !== "FUNDS" || n(l.saved) > 0 || state.finance.fundLogs.some(x => x.fundId === id)) { out.push(l); enqueue("upsert", sheet, id); } // quỹ mặc định chưa dùng thì theo Sheet
  });
  remote.forEach((x, id) => { if (!ids.has(id) && pend.get(id) !== "delete") out.push(t.from(x)); });
  state.finance[t.list] = out;
  s.known[sheet] = next;
  s.removed.length = Math.min(s.removed.length, REMOVED_MAX);
  return res;
}
function snapshot() {
  try { localStorage.setItem(SNAPSHOT_KEY, JSON.stringify({ at: new Date().toISOString(), finance: state.finance })); } catch { /* đầy bộ nhớ: phép gộp vẫn không xóa dữ liệu */ }
}
export function pullAllFromSheets() {
  return serial(async () => {
    try {
      say("loading", "Đang đồng bộ với Google Sheets...");
      let sendErr = null;
      try { await sendPending(); } catch (err) { if (err.stop) throw err; sendErr = err; }
      const r = await callScript({ action: "pull" }), d = r.data || {};
      snapshot();
      const tot = { removed: 0, kept: 0 };
      ["FUND_LOGS", "FUNDS", "HISTORY", "FORECAST", "WISHLIST"].forEach(sheet => {
        const x = mergeTable(sheet, { HISTORY: d.history, FORECAST: d.forecast, WISHLIST: d.wishlist, FUNDS: d.funds, FUND_LOGS: d.fundLogs }[sheet]);
        tot.removed += x.removed; tot.kept += x.kept;
      });
      ensureOpening(state.finance); S().openingOk = true;
      state.finance.funds.forEach(x => { const b = Math.round(fundBalance(state.finance, x)); if (b !== n(x.saved)) { x.saved = b; enqueue("upsert", "FUNDS", x.id); } });
      const f = state.finance, waiting = (sheet, id) => S().pending.some(q => q.sheet === sheet && q.id === id);
      (Array.isArray(d.config) ? d.config : []).forEach(c => { if (CONFIG[c.key] && !waiting("CONFIG", c.key)) f.config[CONFIG[c.key]] = n(c.value); });
      (Array.isArray(d.plan) ? d.plan : []).filter(p => p.section === "checklist").forEach(p => {
        const item = f.plan.checklist.find(x => x.id === String(p.id));
        if (item && !waiting("PLAN", item.id)) { item.done = String(p.done).toUpperCase() === "TRUE"; item.completedDate = p.completedDate || ""; }
      });
      save();
      try { await sendPending(); } catch (err) { sendErr = err; }
      if (sendErr) throw sendErr;
      S().lastSyncAt = r.syncedAt || new Date().toISOString();
      saveSyncCfg({ lastSyncAt: S().lastSyncAt });
      say("ok", "Đã đồng bộ với Google Sheets." + (tot.removed ? ` ${tot.removed} mục đã bị xóa ở máy khác, xem "Đã gỡ khi đồng bộ" trong Cài đặt.` : "")
        + (tot.kept ? ` Cảnh báo: Google Sheet thiếu ${tot.kept} mục đang có trên máy này. Các mục đó được giữ nguyên, hãy kiểm tra lại Sheet.` : ""));
    } catch (err) { say("error", `${err.message} Không có dữ liệu nào trên máy bị xóa.`); }
  });
}
/** Khôi phục một mục trong "Đã gỡ khi đồng bộ". */
export function restoreRemoved(i) {
  const s = S(), x = s.removed[i]; if (!x) return;
  s.removed.splice(i, 1);
  const id = String(x.row.id);
  if (!findRow(x.sheet, id)) listOf(x.sheet).unshift(x.row);
  if (s.known[x.sheet]) delete s.known[x.sheet][id];
  pushUpsert(x.sheet, id);
}

/* ---------- khởi động ---------- */
/** Hàng chờ của bản cũ chứa cả nội dung dòng và chưa bao giờ được gửi lại. Chuyển sang dạng mới, đồng thời cứu những dòng
 *  mà lần kéo kiểu ghi đè trước đây đã làm mất khỏi danh sách. Chỉ chạy một lần. */
function migrateQueue() {
  const s = S(); if (s.v === 2) return;
  const last = new Map();
  s.pending.forEach(q => { const id = String(q.id ?? q.row?.id ?? q.row?.key ?? ""); if (id && q.sheet) last.set(`${q.sheet}|${id}`, { ...q, id }); });
  s.pending = [];
  last.forEach(({ op, sheet, id, row }) => {
    const cur = TABLES[sheet] && findRow(sheet, id);
    if (op === "delete") { if (!cur) enqueue("delete", sheet, id); return; } // dòng vẫn đang hiện trên máy: giữ lại
    if (row && TABLES[sheet] && !cur) listOf(sheet).unshift({ ...TABLES[sheet].from(row), ...(sheet === "FUND_LOGS" ? { synced: false } : {}) });
    else if (row && sheet === "HISTORY" && String(row.updatedAt || "") > String(cur.updatedAt || "")) Object.assign(cur, TABLES.HISTORY.from(row));
    enqueue("upsert", sheet, id);
  });
  s.v = 2;
}
export function initSync() {
  migrateQueue();
  const s = S(); if (s.status === "loading") s.status = "idle";
  save();
  const auto = () => { if (S().pending.length && getSyncCfg().scriptUrl && !needPass && !running && navigator.onLine !== false) flushPending(); };
  window.addEventListener("online", auto);
  setTimeout(auto, 1500);
  setInterval(auto, 60000);
}
