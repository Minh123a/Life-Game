// FINANCE ENGINE — nguồn tính toán duy nhất cho thu nhập, chi phí cố định, tốc độ kiếm tiền.
// Số tiền cộng bằng số nguyên "minor" (×100) để tránh sai số dấu phẩy động.
import { state } from "../store.js";
const S = () => state.finance.settings;
export const CUR = { VND: { loc: "vi-VN", d: 0 }, USD: { loc: "en-US", d: 2 }, EUR: { loc: "de-DE", d: 2 } };
export function money(x, digits) {
  const c = S().currency || "VND", k = CUR[c] || CUR.VND, d = digits ?? k.d;
  return new Intl.NumberFormat(k.loc, { style: "currency", currency: c, minimumFractionDigits: d, maximumFractionDigits: d }).format(x || 0);
}
export const toMinor = x => Math.round((Number(x) || 0) * 100);
export const major = m => m / 100;
export const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const FREQ = { daily: 365 / 12, weekly: 52 / 12, monthly: 1, quarterly: 1 / 3, yearly: 1 / 12 };
export const activeOn = (r, d = new Date()) => r.status === "active" && (!r.startDate || r.startDate <= ymd(d)) && (!r.endDate || r.endDate >= ymd(d));
export const monthlyEq = r => Math.round(toMinor(r.amount) * (FREQ[r.frequency] ?? 1));

export function totals() {
  const act = state.finance.recurring.filter(r => activeOn(r));
  const sum = k => act.filter(r => r.kind === k).reduce((n, r) => n + monthlyEq(r), 0);
  const incomeM = sum("income"), fixedM = sum("expense");
  return { incomeM, fixedM, remM: incomeM - fixedM, ratio: incomeM ? fixedM / incomeM : 0 };
}
export function earnings() { // tất cả theo minor unit
  const sc = S().schedule, { incomeM } = totals(), annual = incomeM * 12;
  const days = sc.daysPerWeek * sc.weeksPerYear, hours = days * sc.hoursPerDay;
  const perDay = days ? annual / days : 0, perHour = hours ? annual / hours : 0;
  return { monthly: incomeM, annual, perDay, perHour, perMin: perHour / 60, perSec: perHour / 3600, days, hours };
}
export function rate() { // minor/giây theo chế độ đếm
  if (S().counter.mode === "continuous") { const n = new Date(); return totals().incomeM / (new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate() * 86400); }
  return earnings().perSec;
}
export function eligible(now = new Date()) {
  if (S().counter.mode === "continuous") return true;
  const sc = S().schedule, wd = (now.getDay() + 6) % 7;
  if (wd >= sc.daysPerWeek) return false;
  const [h, m] = String(sc.startTime || "08:00").split(":").map(Number), st = h * 3600 + m * 60, cur = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  return cur >= st && cur < st + sc.hoursPerDay * 3600;
}
const clamp = (y, m, d) => new Date(y, m, Math.min(d, new Date(y, m + 1, 0).getDate())); // ngày 29/30/31 → ngày cuối tháng
export function nextDue(r, from = new Date()) {
  const t = new Date(from.getFullYear(), from.getMonth(), from.getDate()), day = Math.max(1, +r.day || 1);
  let out = null;
  if (r.frequency === "daily") out = t;
  else if (r.frequency === "weekly") out = new Date(t.getFullYear(), t.getMonth(), t.getDate() + ((day - ((t.getDay() + 6) % 7 + 1) + 7) % 7));
  else {
    const step = { monthly: 1, quarterly: 3, yearly: 12 }[r.frequency] || 1, st = r.startDate ? new Date(r.startDate + "T00:00:00") : t;
    for (let k = 0; k < 400 && !out; k++) {
      const b = new Date(t.getFullYear(), t.getMonth() + k, 1), diff = (b.getFullYear() - st.getFullYear()) * 12 + b.getMonth() - st.getMonth();
      if (((diff % step) + step) % step) continue;
      const d = clamp(b.getFullYear(), b.getMonth(), day);
      if (d >= t && (!r.startDate || d >= st)) out = d;
    }
  }
  return out && (!r.endDate || ymd(out) <= r.endDate) ? out : null;
}
export const todayStr = () => ymd(new Date());
export function occurrences(r, from, to) { // các ngày đến hạn trong [from, to]; chỉ mục đang chạy
  const out = []; if (r.status !== "active") return out;
  let c = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  for (let i = 0; i < 400; i++) { const d = nextDue(r, c); if (!d || d > to) break; out.push(d); c = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); }
  return out;
}
export const fmtDate = d => (d ? ymd(d) : "—");

// Bộ đếm Live Earnings: chạy mỗi 100ms, chỉ cộng khi đang bật + trong giờ làm (chế độ working). Tối đa 2s/lần để tránh nhảy số khi tab bị ngủ.
let last = Date.now(), tick = 0;
setInterval(() => {
  const now = Date.now(), dt = Math.min(2, (now - last) / 1000); last = now;
  if (!state.finance) return;
  const c = S().counter, ok = c.running && eligible();
  if (ok) c.seconds += dt;
  const el = document.getElementById("live");
  if (el) {
    el.textContent = money(major(rate() * c.seconds), S().currency === "VND" ? 2 : 6);
    const st = document.getElementById("live-st");
    if (st) st.textContent = !c.running ? "Đã tạm dừng" : ok ? "Đang đếm" : "Ngoài giờ làm — tự tạm dừng";
  }
  if (ok && ++tick % 50 === 0) localStorage.setItem("LIFE_GAME_V2", JSON.stringify(state));
}, 100);
