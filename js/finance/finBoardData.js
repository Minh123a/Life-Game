// SỐ LIỆU CHO TRANG TỔNG QUÁT — hàm thuần: gom số từ finCalc.js thành đúng các cột cần xem, và đọc bảng dán từ Google Sheets.
import { FUND_ORDER, GIFT_FUND, SPEND_FUNDS, amt, addMonths, debtLeft, deposits, fundBalance, fundIdOf, gifts, isFundSpend, paidIn, ready, wealth, ymOf } from "./finCalc.js";

const n = x => Number(x) || 0, sum = (a, fn) => a.reduce((s, x) => s + n(fn(x)), 0), DEBT_FUND = "fund_trano";
/** Quỹ chi tiêu trong tháng: hai người đóng, đã chi, còn lại của riêng tháng đó. */
export function monthRow(f, x, ym) {
  const h = paidIn(f, x.id, ym, "Hiếu"), v = paidIn(f, x.id, ym, "Vi"), spent = sum((f.historyTx || []).filter(t => isFundSpend(t) && fundIdOf(t) === x.id && ymOf(t) === ym), amt);
  return { x, h, v, paid: h + v, spent, left: h + v - spent };
}
/** Quỹ để dành: tiền đóng trong tháng và lãi dự kiến của mọi khoản đang gửi. Lãi đơn, lãi 1 tháng = lãi 6 tháng chia 6. */
export function saveRow(f, x, ym) {
  const d = deposits(f, x.id).filter(o => !o.c && n(o.p) > 0), year = sum(d, o => n(o.p) * n(o.r) / 100), rates = [...new Set(d.map(o => n(o.r)).filter(Boolean))];
  return { x, h: paidIn(f, x.id, ym, "Hiếu"), v: paidIn(f, x.id, ym, "Vi"), p: sum(d, o => o.p), rates, six: Math.round(year / 2), one: Math.round(year / 12), date: d.map(o => o.date || "").sort().at(-1) || "", count: d.length };
}
/** Nợ: tiền trong quỹ Trả nợ được tính lần lượt cho từng khoản theo thứ tự danh sách. Tiền mừng cưới tính phần đang gửi tiết kiệm của quỹ Mừng cưới. */
export function debtBoard(f) {
  const q = (f.funds || []).find(x => x.id === DEBT_FUND && !x.archived); let pot = q ? Math.max(0, fundBalance(f, q)) : 0;
  const rows = (f.debts || []).filter(d => ready(d) && debtLeft(f, d) > 0).map(d => { const left = debtLeft(f, d), saved = Math.min(pot, left); pot -= saved; return { id: d.id, name: d.party, left, saved, due: d.due || "" }; });
  const gift = sum(gifts(f), g => g.left);
  if (gift > 0) rows.push({ id: "", gift: true, name: "Mừng cưới", left: gift, saved: Math.min(gift, sum(deposits(f, GIFT_FUND).filter(o => !o.c), o => o.p)), due: (f.funds || []).find(x => x.id === GIFT_FUND)?.deadline || "" });
  const total = sum(rows, r => r.left), saved = sum(rows, r => r.saved);
  return { rows, total, saved, pct: total ? Math.min(100, Math.floor(saved / total * 100)) : 0 };
}

/* ---------- đọc bảng dán ---------- */
const plain = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/\s+/g, " ").trim();
const money = s => { const t = String(s || ""); return t.includes("%") || /\d\/\d/.test(t) ? 0 : n(t.replace(/\D/g, "")); };
const dateOf = s => { const m = String(s || "").match(/^\s*(\d{1,2})\/(\d{1,2})\/(\d{4})\s*$/); return m && +m[1] >= 1 && +m[1] <= 31 && +m[2] >= 1 && +m[2] <= 12 ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : ""; };
export const isBoard = text => { const t = plain(text); return t.includes("hieu dong") && /quy \d/.test(t); };
const fundNo = (f, k) => (f.funds || []).find(x => !x.archived && new RegExp(`^quy ${k}(\\D|$)`).test(plain(x.name))) || (f.funds || []).find(x => !x.archived && x.id === FUND_ORDER[k - 1]);
const core = s => plain(s).replace(/^no /, "").replace(/[^a-z0-9]+/g, " ").trim();

/** Đọc bảng tổng quát (các ô cách nhau bằng tab). Mỗi dòng trả về kèm "has": đã có trên máy, "warn": có thể trùng. Không ghi gì. */
export function parseBoard(f, text, year) {
  const lines = String(text || "").split(/\r?\n/).map(l => l.split("\t").map(c => c.trim())), out = { pays: [], deps: [], debts: [], gift: null, skipped: [] };
  let col = {}, mon = 0;
  const at = (r, k) => (col[k] === undefined ? "" : r[col[k]] || ""), allDates = lines.flat().map(dateOf).filter(Boolean);
  for (const r of lines) {
    const head = plain(r[0]), p = r.map(plain), q = head.match(/^quy (\d+)/), d = head.match(/^no \d+ ?[-–:.] ?(.+)$/);
    if (/^\d+\./.test(head)) { col = {}; continue; } // tên phần
    if (p.includes("hieu dong") || p.some(c => /^tien no$/.test(c))) {
      col = {}; p.forEach((c, i) => { const k = { "hieu dong": "h", "vi dong": "v", lai: "r", "6 thang": "six", "ngay dong": "date", "tien no": "debt", "ngay tra": "due" }[c]; if (k && col[k] === undefined) col[k] = i; });
      const m = head.match(/^thang (\d{1,2})/); if (m) mon = +m[1]; continue;
    }
    if (q && (col.h !== undefined || col.v !== undefined)) {
      const x = fundNo(f, +q[1]), who = [["Hiếu", money(at(r, "h"))], ["Vi", money(at(r, "v"))]].filter(w => w[1] > 0); if (!who.length) continue;
      if (!x) { out.skipped.push(r[0]); continue; }
      const rate = parseFloat(String(at(r, "r")).replace(",", ".")) || 0, date = dateOf(at(r, "date")), mm = String(mon).padStart(2, "0");
      const day = date || `${allDates.find(z => z.slice(5, 7) === mm)?.slice(0, 4) || year}-${mm}-01`; if (!date && !(mon >= 1 && mon <= 12)) { out.skipped.push(r[0]); continue; }
      who.forEach(([person, v]) => {
        const paid = paidIn(f, x.id, day.slice(0, 7), person), o = { x, person, v, date: day, paid };
        if (rate > 0 && date) {
          const same = z => Math.round(n(z.p)) === v && z.date === day, a = deposits(f);
          out.deps.push({ ...o, rate, end: col.six !== undefined ? addMonths(day, 6) : "", has: a.some(z => z.fundId === x.id && z.person === person && same(z)), warn: paid > 0 || a.some(z => same(z)) });
        } else out.pays.push({ ...o, has: paid > 0 });
      });
      continue;
    }
    if (d && col.debt !== undefined) {
      const name = r[0].replace(/^[^-–:.]*[-–:.]\s*/, "").trim(), v = money(at(r, "debt")), due = dateOf(at(r, "due"));
      if (/mung cuo?i/.test(plain(name))) { out.gift = { v, due, now: wealth(f).giftDebt, cur: (f.funds || []).find(x => x.id === GIFT_FUND)?.deadline || "" }; continue; }
      if (!(v > 0)) { out.skipped.push(r[0]); continue; }
      const open = (f.debts || []).filter(ready), k = core(name), old = open.find(z => core(z.party) === k), near = open.find(z => ` ${core(z.party)} `.includes(` ${k} `) || ` ${k} `.includes(` ${core(z.party)} `) || Math.round(debtLeft(f, z)) === v);
      out.debts.push({ name, v, due, has: !!old, warn: !old && !!near, near: (old || near)?.party || "", now: old ? debtLeft(f, old) : 0 });
    }
  }
  return out;
}
export const spendFunds = f => SPEND_FUNDS.map(id => (f.funds || []).find(x => x.id === id && !x.archived)).filter(Boolean);
