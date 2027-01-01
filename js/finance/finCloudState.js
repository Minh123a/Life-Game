// SỔ GHI NHỚ CỦA MÁY VỀ KHO CHUNG: mỗi dòng đã khớp với kho ở bản nào (rev) và nội dung lúc đó. Tách riêng để finSheets.js biết kho chung có đang là nguồn chính không.
import { FIREBASE_CONFIG, FAMILY } from "../cloud/fireConfig.js";
const KEY = "LIFE_GAME_FIN_CLOUD", home = () => `${FIREBASE_CONFIG?.projectId}/${FAMILY}`;
export const configured = () => !!FIREBASE_CONFIG;
export function readMeta() {
  try { const m = JSON.parse(localStorage.getItem(KEY) || "null"); if (m?.home === home() && m.base) return m; } catch { /* sổ hỏng: coi như chưa nối, lần đối chiếu tới sẽ dựng lại */ }
  return { home: home(), linked: false, base: {} };
}
export function writeMeta(m) { try { localStorage.setItem(KEY, JSON.stringify(m)); return true; } catch { return false; } }
/** Kho chung đang là nguồn chính của Finance trên máy này. Khi đó Google Sheet chỉ nhận bản sao, không ghi ngược vào app. */
export const cloudLinked = () => configured() && readMeta().linked;
