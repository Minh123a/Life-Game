// SAO LƯU FINANCE RA GOOGLE SHEET MỚI: một chiều, app không đọc ngược lại. Sheet nằm trong Google Drive của người bấm và mặc định chỉ người đó mở được.
// Mỗi máy có một Sheet riêng nên máy này không ghi lên bản sao lưu của máy kia.
import { state, refresh } from "../store.js";
import { connect, getCfg, hasToken, saveSheet, setCfg } from "../cloud/driveApi.js";
import { toast } from "../ui/ambient.js";
import { rowCount, tables, xlsx } from "./finXlsx.js";

const MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
export const backupInfo = () => { const c = getCfg(); return { ready: !!c.clientId, ...(c.finBackup || {}) }; };
let busy = false;
function file() {
  const now = new Date(), code = `BK-${now.getTime()}`, rows = rowCount(state.finance);
  return { code, rows, at: now.toISOString(), blob: new Blob([xlsx(tables(state.finance, now.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }), code))], { type: MIME }) };
}
/** Gửi lên Sheet của máy này, chưa có hoặc đã bị xóa thì tạo Sheet mới. Chỉ báo xong khi đọc lại thấy đúng mã kiểm tra. */
async function send(id) {
  const x = file(), r = await saveSheet({ id, name: `Life Game – Sao lưu Finance (từ ${new Date().toLocaleDateString("vi-VN")})`, blob: x.blob, check: x.code });
  setCfg({ finBackup: { id: r.id, link: r.link, at: x.at, rows: x.rows } });
  return r;
}
const shrunk = old => old.rows && rowCount(state.finance) * 2 < old.rows; // dữ liệu mất quá nửa: có thể máy vừa bị xóa bộ nhớ
/** Phải gọi từ nút bấm: lần đầu Google mở cửa sổ xin quyền. */
export async function backupNow() {
  if (busy) return; busy = true;
  try {
    const old = backupInfo();
    if (!hasToken()) await connect();
    const fresh = shrunk(old) && !confirm(`Máy này chỉ còn ${rowCount(state.finance)} dòng, bản sao lưu trước có ${old.rows} dòng.\nBấm OK để ghi đè, Hủy để tạo một Google Sheet mới.`);
    toast("Đang sao lưu ra Google Sheet…");
    const r = await send(fresh ? "" : old.id);
    toast(r.created ? "Đã tạo Google Sheet sao lưu" : "Đã sao lưu ra Google Sheet");
  } catch (e) { alert(`Chưa sao lưu được: ${e?.message || e}\nDữ liệu trên máy không bị ảnh hưởng.`); }
  finally { busy = false; refresh(); }
}
/** Mỗi ngày một lần, khi phiên Google còn hạn. Không tự mở cửa sổ đăng nhập, không tự ghi đè khi dữ liệu bị hụt. */
export function initBackup() {
  const day = d => new Date(d).toLocaleDateString("sv-SE");
  setInterval(async () => {
    const old = backupInfo(); if (busy || !old.id || !hasToken() || day(old.at) === day(Date.now()) || shrunk(old)) return;
    busy = true; try { await send(old.id); refresh(); } catch { /* lần sau thử lại */ } finally { busy = false; }
  }, 60000);
}
export function downloadXlsx() {
  const a = document.createElement("a"), u = URL.createObjectURL(file().blob);
  a.href = u; a.download = `life-game-finance-${new Date().toLocaleDateString("sv-SE")}.xlsx`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000);
}
