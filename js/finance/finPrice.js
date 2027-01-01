// GIÁ VÀNG, BẠC. Vàng lấy giá mua vào từ vang.today (giá theo lượng, không cần khóa). Bạc chưa có nguồn mở nên nhập tay.
// Không lấy được giá thì giữ nguyên số đã lưu, không bao giờ tự điền số thay thế.
import { state, commit } from "../store.js";
import { toast } from "../ui/ambient.js";
import { todayStr } from "./engine.js";
import { applyQuote, linked, readQuote } from "./finGold.js";
import { pushData } from "./finSheets.js";

const API = "https://www.vang.today/api/prices", EVERY = 6 * 36e5, TRY_KEY = "LIFE_GAME_GOLD_TRY";
export async function goldQuote() {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 10000);
  try { const r = await fetch(API, { signal: c.signal, cache: "no-store" }); return r.ok ? readQuote(await r.json()) : null; } catch { return null; } finally { clearTimeout(t); }
}
let busy = false;
export async function refreshGold(quiet) {
  const f = state.finance; if (busy || !linked(f).length) return; busy = true;
  try {
    localStorage.setItem(TRY_KEY, String(Date.now()));
    const q = await goldQuote();
    if (quiet && typing()) { localStorage.removeItem(TRY_KEY); return; } // đang nhập dở: để lần sau
    if (!q) { if (!quiet) toast("Chưa lấy được giá vàng. Giữ nguyên giá đã lưu, bạn có thể bấm vào món để nhập tay.", "err", 6000); return; }
    const r = applyQuote(state.finance, q, todayStr()); r.done.forEach(a => pushData("assets", a.id));
    if (r.done.length) commit();
    if (!quiet || r.odd.length) toast(r.odd.length ? `${r.odd.map(a => a.name).join(", ")}: giá mới lệch nhiều hoặc không có nên giữ giá cũ.` : "Đã cập nhật giá vàng", r.odd.length ? "err" : "ok", 6000);
  } finally { busy = false; }
}
const typing = () => { const el = document.activeElement; return !!document.querySelector(".fd-modal") || /INPUT|TEXTAREA|SELECT/.test(el?.tagName || ""); };
/** Tự cập nhật khi mở trang, cách nhau ít nhất 6 giờ và không làm mất chữ đang gõ. */
export function autoGold() {
  if (document.visibilityState !== "visible" || navigator.onLine === false || typing()) return;
  if (Date.now() - Number(localStorage.getItem(TRY_KEY) || 0) > EVERY) refreshGold(true);
}
export function initGold() { setTimeout(autoGold, 2500); setInterval(autoGold, 600000); document.addEventListener("visibilitychange", autoGold); }
/** "09:00 01/01/2027" */
export const whenText = at => { const d = new Date(at), p = x => String(x).padStart(2, "0"); return at && !isNaN(d) ? `${p(d.getHours())}:${p(d.getMinutes())} ${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}` : ""; };
