// DÁN BẢNG DỰ KIẾN: mỗi tháng một khối cột (tên, loại, số tiền), các tháng nằm cạnh nhau. Hàm thuần, chỉ applyPlan mới đổi dữ liệu truyền vào.
import { GROUPS, FUND_ORDER, OUT_TAG, PLAN_FUND, amt, catOf, fcMonth, isFundPlan, isIncomePlan, isOutside, planFundId, planFundTag, planned, shiftMonth } from "./finCalc.js";

const n = x => Number(x) || 0;
const plain = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/\s+/g, " ").trim();
const monthCell = c => plain(c).match(/^thang (\d{1,2})(?:\s*\/\s*(\d{4}))?$/);
const isMoney = c => /^[-+−]?\s*\d[\d.,\s]*\s*(đ|d|vnd|₫)?$/i.test(c) && (/[đd₫]\s*$/i.test(c) || c.replace(/\D/g, "").length > 3);
const grid = text => String(text || "").split(/\r?\n/).map(l => l.split("\t").map(c => c.trim()));
const CATS = GROUPS.flatMap(g => g.cats);
export const isPlanTable = text => { const g = grid(text); return !plain(text).includes("hieu dong") && g.some(r => r.some(monthCell)) && g.some(r => r.length > 1 && r.some(isMoney)); };
/** "Tháng 1" không ghi năm thì lấy năm gần tháng hiện tại nhất. */
const ymFor = (m, y, cur) => { const mm = String(m).padStart(2, "0"); if (y) return `${y}-${mm}`; for (let i = -5; i <= 6; i++) { const ym = shiftMonth(cur, i); if (ym.slice(5) === mm) return ym; } return ""; };
const lastDay = ym => `${ym}-${String(new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5), 0)).getUTCDate()).padStart(2, "0")}`;
const findFund = (f, name) => { const k = plain(name).match(/^quy (\d+)/)?.[1], a = (f.funds || []).filter(x => !x.archived); return k ? a.find(x => new RegExp(`^quy ${k}(\\D|$)`).test(plain(x.name))) || a.find(x => x.id === FUND_ORDER[k - 1]) : a.find(x => plain(x.name) === plain(name)); };

/** Đọc bảng. Mỗi dòng kèm khoản đang có trên máy (old) và "has" khi đã khớp hoàn toàn. Mỗi tháng kèm các khoản khác đang có (rest). */
export function parsePlan(f, text, today) {
  const months = new Map(), skipped = [], used = new Set(); let cols = [];
  for (const r of grid(text)) {
    const heads = r.map((c, i) => ({ i, m: monthCell(c) })).filter(h => h.m && +h.m[1] >= 1 && +h.m[1] <= 12);
    if (heads.length) { cols = heads.map((h, k) => ({ from: k ? h.i : 0, to: heads[k + 1]?.i ?? Infinity, ym: ymFor(+h.m[1], h.m[2], today.slice(0, 7)) })); cols.forEach(c => months.has(c.ym) || months.set(c.ym, [])); continue; }
    for (const c of cols) {
      const cells = r.slice(c.from, c.to).filter(Boolean), at = cells.findIndex(isMoney); if (!cells.length || at === 0) continue; // dòng cộng cuối bảng chỉ có số tiền
      const name = cells[0], type = at > 1 ? cells[1] : "", v = at > 0 ? n(cells[at].replace(/\D/g, "")) : 0, t = plain(type); if (!(v > 0)) { if (at > 0 || type) skipped.push(name); continue; }
      const fund = /^quy /.test(plain(name)) || t === "quy" ? findFund(f, name) : null;
      if (!fund && (/^quy \d/.test(plain(name)) || t === "quy")) { skipped.push(name); continue; }
      const inc = !fund && ["thu", "luong", "thuong", "lai"].includes(t), pn = ` ${plain(name)} `;
      const category = fund ? "Quỹ" : inc ? (/ luong /.test(pn) || t === "luong" ? "Lương" : / thuong /.test(pn) || t === "thuong" ? "Thưởng" : t === "lai" ? "Lãi" : "Khác") : CATS.find(x => plain(x) === t) || "Khác";
      const o = { ym: c.ym, content: fund ? fund.name : name, category, kind: fund ? PLAN_FUND : inc ? "Thu nhập dự kiến" : "Chi phát sinh", amount: v, note: fund ? planFundTag(fund.id) : inc ? "" : OUT_TAG, guess: !fund && !inc && category === "Khác" && t !== "khac" };
      const match = (f.forecasts || []).filter(x => fcMonth(x) === c.ym && !used.has(x.id) && (fund ? planFundId(x) === fund.id : isIncomePlan(x) === inc && !isFundPlan(x) && plain(x.content) === plain(name)));
      const old = match.find(planned) || match[0]; if (old) used.add(old.id);
      const paid = old?.status === "Đã thanh toán"; if (paid) o.amount = amt(old);
      months.get(c.ym).push({ ...o, old, paid, now: old ? amt(old) : 0, off: !!old && !planned(old), has: !!old && planned(old) && amt(old) === o.amount && (fund || inc || (isOutside(old) && catOf(old) === category)) });
    }
  }
  return { skipped, months: [...months].filter(m => m[1].length).sort((a, b) => a[0].localeCompare(b[0])).map(([ym, rows]) => ({ ym, rows, rest: (f.forecasts || []).filter(x => fcMonth(x) === ym && planned(x) && x.status !== "Đã thanh toán" && !used.has(x.id)) })) };
}
/** Ghi bảng vào f.forecasts. mode[ym]: "keep" giữ khoản khác đang có, "replace" chuyển chúng sang Hủy (không xóa), "skip" bỏ qua tháng. Trả về mã các dòng đã đổi. */
export function applyPlan(f, plan, mode, uid) {
  const ids = [];
  plan.months.forEach(({ ym, rows, rest }) => {
    const how = mode[ym] || "keep"; if (how === "skip") return;
    if (how === "replace") rest.forEach(r => { const x = f.forecasts.find(z => z.id === r.id); if (x) { x.status = "Hủy"; ids.push(x.id); } });
    rows.filter(r => !r.has).forEach(r => {
      const x = r.old && f.forecasts.find(z => z.id === r.old.id), o = { category: r.category, amount: r.amount, note: r.note || x?.note || "" };
      if (x) Object.assign(x, o, r.paid ? {} : { status: "Chưa thanh toán" });
      else f.forecasts.push({ id: uid("FC"), expectedDate: lastDay(ym), month: ym, content: r.content, kind: r.kind, ...o, status: "Chưa thanh toán", historyId: "" });
      ids.push(x ? x.id : f.forecasts.at(-1).id);
    });
  });
  return ids;
}
