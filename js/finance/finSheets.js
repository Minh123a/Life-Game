// Google Sheets Sync Layer — Single Source of Truth
// Không lưu mật khẩu dạng văn bản hoặc API secret trong frontend.
import { state } from "../store.js";

const SYNC_CFG_KEY = "FIN_HV_SYNC_CFG";
export const SPREADSHEET_ID = "1H1A9-3QONGHHmOcB7ajDYkO43fCqqLVyz37mb68FTdI";
export const SPREADSHEET_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit`;

export async function sha256Hex(str) {
  const buf = new TextEncoder().encode(String(str || ""));
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, "0")).join("");
}

export function getSyncCfg() {
  try {
    return { scriptUrl: "", spreadsheetId: SPREADSHEET_ID, lastSyncAt: "", ...JSON.parse(localStorage.getItem(SYNC_CFG_KEY) || "{}") };
  } catch {
    return { scriptUrl: "", spreadsheetId: SPREADSHEET_ID, lastSyncAt: "" };
  }
}

export function saveSyncCfg(patch) {
  const next = { ...getSyncCfg(), ...patch };
  try { localStorage.setItem(SYNC_CFG_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  return next;
}

let sessionAuth = { user: "", passHash: "" };
export function getActiveUser() { return sessionAuth.user || state.finance?.auth?.activeUser || "Hiếu"; }
export function isLoggedIn() { return !!sessionAuth.user; }
export async function loginLocal(user, pass) {
  const passHash = pass ? await sha256Hex(pass) : "";
  sessionAuth = { user, passHash };
  if (state.finance?.auth) state.finance.auth.activeUser = user;
  return sessionAuth;
}
export function logoutLocal() {
  sessionAuth = { user: "", passHash: "" };
}

async function callScript(payload) {
  const cfg = getSyncCfg();
  if (!cfg.scriptUrl) throw new Error("Chưa cấu hình URL Google Apps Script Web App.");
  const res = await fetch(cfg.scriptUrl, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" }, // tránh CORS preflight cho Apps Script
    body: JSON.stringify({ ...payload, user: sessionAuth.user || getActiveUser(), passHash: sessionAuth.passHash || "" })
  });
  if (!res.ok) throw new Error(`Lỗi kết nối Google Sheets (HTTP ${res.status})`);
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || "Google Sheets từ chối yêu cầu.");
  return json;
}

export async function testConnection() {
  const cfg = getSyncCfg();
  if (!cfg.scriptUrl) throw new Error("Chưa nhập URL Apps Script.");
  const res = await fetch(`${cfg.scriptUrl}${cfg.scriptUrl.includes("?") ? "&" : "?"}action=ping`);
  if (!res.ok) throw new Error(`Không phản hồi (HTTP ${res.status})`);
  return res.json();
}

export async function pullAllFromSheets() {
  const f = state.finance;
  f.sync = f.sync || { status: "idle", message: "", pending: [], lastSyncAt: "" };
  f.sync.status = "loading";
  f.sync.message = "Đang đồng bộ từ Google Sheets...";
  try {
    const r = await callScript({ action: "pull" });
    const d = r.data || {};
    if (Array.isArray(d.history)) {
      f.historyTx = d.history.map(x => ({
        id: String(x.id || ""),
        date: String(x.date || ""),
        actor: x.actor || "Hiếu",
        payer: x.payer || x.actor || "Hiếu",
        scope: x.scope || "Cá nhân",
        category: x.category || "Khác",
        content: x.content || "",
        amount: Number(x.amount) || 0,
        type: x.type === "Thu" ? "Thu" : "Chi",
        note: x.note || "",
        updatedAt: x.updatedAt || ""
      })).filter(x => x.id);
    }
    if (Array.isArray(d.forecast)) {
      f.forecasts = d.forecast.map(x => ({
        id: String(x.id || ""),
        expectedDate: String(x.expectedDate || ""),
        month: String(x.month || ""),
        content: x.content || "",
        category: x.category || "Khác",
        kind: x.kind || "Chi cố định",
        amount: Number(x.amount) || 0,
        status: x.status || "Chưa thanh toán",
        historyId: x.historyId || "",
        note: x.note || ""
      })).filter(x => x.id);
    }
    if (Array.isArray(d.funds) && d.funds.length) {
      const prev = new Map(f.funds.map(y => [y.id, y]));
      f.funds = d.funds.map(x => { const o = prev.get(String(x.id)) || {}; return {
        ...o,
        ratioHieu: x.ratioHieu === undefined || x.ratioHieu === "" ? o.ratioHieu : Number(x.ratioHieu),
        ratioVi: x.ratioVi === undefined || x.ratioVi === "" ? o.ratioVi : Number(x.ratioVi),
        id: String(x.id || ""),
        name: x.name || "",
        ratio: Number(x.ratio) || 0,
        target: Number(x.target) || 0,
        saved: (f.sync.pending || []).some(q => q.sheet === "FUNDS" && q.row?.id === x.id) ? o.saved : Number(x.saved) || 0,
        hieuAlloc: Number(x.hieuAlloc) || 0,
        viAlloc: Number(x.viAlloc) || 0,
        details: x.details ? String(x.details).split(" | ") : o.details || []
      }; }).filter(x => x.id);
    }
    if (Array.isArray(d.fundLogs)) { // gộp theo id, không xóa giao dịch trên máy
      const gone = new Set((f.sync.pending || []).filter(q => q.op === "delete" && q.sheet === "FUND_LOGS").map(q => q.id));
      const map = new Map((f.fundLogs || []).map(l => [l.id, l]));
      d.fundLogs.forEach(x => {
        const id = String(x.id || ""), local = map.get(id);
        if (!id || gone.has(id) || local?.synced === false) return;
        map.set(id, { id, date: String(x.date), month: String(x.date).slice(0, 7), person: x.person, fundId: x.fundId, amount: Number(x.amount) || 0, note: x.note || "", synced: true });
      });
      f.fundLogs = [...map.values()];
      for (const l of f.fundLogs) if (!l.synced) await pushFundLog(l);
    }
    if (Array.isArray(d.wishlist)) {
      f.wishlist = d.wishlist.map(x => ({
        id: String(x.id || ""),
        name: x.name || "",
        group: x.group || "Cần thiết",
        estimatedPrice: Number(x.estimatedPrice) || 0,
        priority: x.priority || "Trung bình",
        deadline: String(x.deadline || ""),
        status: x.status || "Chưa mua",
        historyId: x.historyId || "",
        note: x.note || ""
      })).filter(x => x.id);
    }
    if (Array.isArray(d.config)) {
      d.config.forEach(c => {
        if (c.key === "income_hieu") f.config.incomeHieu = Number(c.value) || 0;
        if (c.key === "income_vi") f.config.incomeVi = Number(c.value) || 0;
        if (c.key === "debt_hieu_initial") f.config.debtHieu = Number(c.value) || 0;
        if (c.key === "debt_vi_initial") f.config.debtVi = Number(c.value) || 0;
        if (c.key === "opening_assets") f.config.openingAssets = Number(c.value) || 0;
      });
    }
    if (Array.isArray(d.plan) && d.plan.length) {
      const checkMap = new Map(d.plan.filter(p => p.section === "checklist").map(p => [String(p.id), p]));
      f.plan.checklist.forEach(item => {
        const remote = checkMap.get(item.id);
        if (remote) {
          item.done = String(remote.done).toUpperCase() === "TRUE";
          item.completedDate = remote.completedDate || "";
        }
      });
    }
    f.sync.status = "ok";
    f.sync.lastSyncAt = r.syncedAt || new Date().toISOString();
    f.sync.message = "Đã đồng bộ thành công với Google Sheets.";
    saveSyncCfg({ lastSyncAt: f.sync.lastSyncAt });
    return r;
  } catch (err) {
    f.sync.status = "error";
    f.sync.message = String(err.message || err);
    throw err;
  }
}

export async function pushUpsert(sheet, row) {
  const f = state.finance;
  f.sync = f.sync || { status: "idle", message: "", pending: [], lastSyncAt: "" };
  const cfg = getSyncCfg();
  if (!cfg.scriptUrl) {
    f.sync.pending = f.sync.pending || [];
    f.sync.pending.push({ op: "upsert", sheet, row, at: new Date().toISOString() });
    f.sync.status = "offline";
    f.sync.message = `Đã lưu cục bộ (${f.sync.pending.length} thay đổi chờ kết nối Google Sheets).`;
    return { ok: true, offline: true };
  }
  f.sync.status = "loading";
  try {
    const r = await callScript({ action: "upsert_row", sheet, row, preventDuplicate: true });
    f.sync.status = "ok";
    f.sync.lastSyncAt = r.updatedAt || new Date().toISOString();
    f.sync.message = "Đã lưu & đồng bộ Google Sheets.";
    return r;
  } catch (err) {
    f.sync.pending = f.sync.pending || [];
    f.sync.pending.push({ op: "upsert", sheet, row, at: new Date().toISOString() });
    f.sync.status = "error";
    f.sync.message = `Lỗi đồng bộ: ${err.message}. Đã giữ trong hàng chờ để thử lại.`;
    return { ok: false, error: err.message, queued: true };
  }
}

export async function pushDelete(sheet, id) {
  const f = state.finance;
  f.sync = f.sync || { status: "idle", message: "", pending: [], lastSyncAt: "" };
  const cfg = getSyncCfg();
  if (!cfg.scriptUrl) {
    f.sync.pending = f.sync.pending || [];
    f.sync.pending.push({ op: "delete", sheet, id, at: new Date().toISOString() });
    f.sync.status = "offline";
    return { ok: true, offline: true };
  }
  try {
    const r = await callScript({ action: "delete_row", sheet, id });
    f.sync.status = "ok";
    f.sync.lastSyncAt = new Date().toISOString();
    return r;
  } catch (err) {
    f.sync.pending = f.sync.pending || [];
    f.sync.pending.push({ op: "delete", sheet, id, at: new Date().toISOString() });
    f.sync.status = "error";
    f.sync.message = `Lỗi xóa trên Sheets: ${err.message}`;
    return { ok: false, error: err.message };
  }
}

export function pushFund(fd) {
  const c = state.finance.config, rh = fd.ratioHieu ?? fd.ratio, rv = fd.ratioVi ?? fd.ratio;
  return pushUpsert("FUNDS", { id: fd.id, name: fd.name, ratio: fd.ratio, ratioHieu: rh, ratioVi: rv, target: fd.target, saved: fd.saved,
    hieuAlloc: Math.round(c.incomeHieu * rh / 100), viAlloc: Math.round(c.incomeVi * rv / 100), details: [].concat(fd.details || []).join(" | ") });
}

export async function pushFundLog(log) {
  const { synced, ...row } = log;
  const r = await pushUpsert("FUND_LOGS", row);
  if (r.ok && !r.offline) log.synced = true;
  return r;
}
