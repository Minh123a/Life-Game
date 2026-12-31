// SAO LƯU ĐẦY ĐỦ: toàn bộ state + cài đặt phụ + ảnh/video Experience, trong một file JSON. Nhập lại bằng nút "Nhập JSON".
import { state, commit, replaceState } from "./store.js";
import { KEY } from "./data.js";
import { buildBackup, restoreBackup } from "./experience/expMedia.js";
import { toast } from "./ui/ambient.js";

const FORMAT = "lifegame-full-backup";
const SYNC_CFG = "FIN_HV_SYNC_CFG";
export function download(name, text) {
  const a = document.createElement("a"), u = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000);
}
function sideKeys() {
  const out = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k !== KEY && (k.startsWith("LIFE_GAME_") || k === SYNC_CFG)) out[k] = localStorage.getItem(k);
  }
  try { const { passHash, passUser, ...cfg } = JSON.parse(out[SYNC_CFG]); out[SYNC_CFG] = JSON.stringify(cfg); } catch { delete out[SYNC_CFG]; } // không đưa mã mật khẩu của Sheet vào file
  return out;
}
export async function exportFull() {
  toast("Đang tạo bản sao lưu đầy đủ…");
  try {
    const x = state.experience, photos = (state.modules.knowledge.items || []).map(i => i.mediaId).filter(Boolean), exp = JSON.parse(await buildBackup(x, photos));
    const missing = [...x.media.map(m => m.id), ...photos].filter(id => !exp.files[id]?.blob).length;
    download(`life-game-full-${new Date().toLocaleDateString("sv-SE")}.json`, JSON.stringify({ format: FORMAT, version: 1, exportedAt: new Date().toISOString(), state, keys: sideKeys(), experience: exp }));
    if (missing) alert(`Đã tải bản sao lưu, nhưng ${missing} ảnh/video không có bản gốc trên máy này (chỉ có trên Drive hoặc máy khác) nên không nằm trong file.`);
    else toast("Đã tải bản sao lưu đầy đủ");
  } catch (e) { alert("Sao lưu đầy đủ thất bại: " + (e?.message || e) + "\nHãy dùng nút Xuất JSON (không gồm ảnh/video)."); }
}
export async function importFile(file) {
  if (!file) return;
  let j; try { j = JSON.parse(await file.text()); } catch { alert("File JSON không hợp lệ."); return; }
  const full = j?.format === FORMAT, s = full ? j.state : j;
  if (!s || typeof s !== "object" || !s.modules || !s.character) { alert("Đây không phải file sao lưu của toàn bộ LIFE GAME (có thể là file của riêng một module). Dữ liệu hiện tại được giữ nguyên."); return; }
  if (!confirm("Nhập file này sẽ THAY toàn bộ dữ liệu đang có trên máy này. Tiếp tục?")) return;
  replaceState(s);
  if (full) {
    try {
      Object.entries(j.keys || {}).forEach(([k, v]) => { if ((k.startsWith("LIFE_GAME_") || k === SYNC_CFG) && k !== KEY && localStorage.getItem(k) === null) localStorage.setItem(k, v); }); // không ghi đè cài đặt đang có
      if (j.experience) await restoreBackup(JSON.stringify(j.experience), state.experience);
    } catch (e) { alert("Đã nhập dữ liệu nhưng chưa khôi phục hết ảnh/cài đặt: " + (e?.message || e)); }
  }
  commit();
}
