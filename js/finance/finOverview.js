import { state } from "../store.js";
import { esc } from "../views.js";
import { todayStr, fmtDate } from "./engine.js";
import { vnd, short, summary, monthFlow } from "./finData.js";
import { forecast, upcoming } from "./finInsights.js";
import { donut, PALETTE } from "./finCharts.js";

const n = x => Number(x) || 0;
const card = (t, b, x = "", r = "") => `<div class="fp ${x}"><div class="fp-h"><div class="fp-t">${t}</div>${r}</div>${b}</div>`;
const empty = t => `<p class="mute" style="padding:6px 0;font-size:13px">${t}</p>`;
const row = (l, v, c = "") => `<div class="f-row"><span>${l}</span><b class="${c}">${v}</b></div>`;
const kpi = (l, v, c = "", sub = "") => `<div class="fp"><div class="fp-t">${l}</div><div class="fp-n ${c}">${v}</div>${sub ? `<div class="mute" style="font-size:12px;margin-top:4px">${sub}</div>` : ""}</div>`;
const tag = (txt, kind = "") => `<span class="f-tag" style="${kind === "plan" ? "background:rgba(99,102,241,.14);color:#818cf8" : "background:rgba(16,185,129,.14);color:#10b981"}">${txt}</span>`;

function currentSection(curYM) {
  const f = state.finance, s = summary(), m = monthFlow(curYM), bal = m.income - m.expense;
  const planned = (f.plans || []).filter(p => p.status !== "paid" && p.status !== "postponed").reduce((a, p) => a + n(p.amount), 0);
  return `<section style="margin-bottom:18px">
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><h3 style="margin:0;font-size:14px;letter-spacing:.4px">A. HIỆN TẠI</h3>${tag("Số liệu thực tế")}</div>
    <div class="f-grid f-three" style="margin-bottom:10px">
      ${kpi("Tổng tiền hiện có", vnd(s.cash), s.cash < 0 ? "neg" : "", `${(f.accounts || []).length} tài khoản`)}
      ${kpi(`Tổng thu (${curYM})`, vnd(m.income), "pos")}
      ${kpi(`Tổng chi (${curYM})`, vnd(m.expense), "neg")}
    </div>
    <div class="f-grid f-three">
      ${kpi(`Số dư tháng (${curYM})`, (bal >= 0 ? "+" : "") + vnd(bal), bal >= 0 ? "pos" : "neg")}
      ${kpi("Tổng nợ còn lại", vnd(s.owe), s.owe > 0 ? "neg" : "")}
      ${kpi("Dự kiến phải chi (Kế hoạch)", vnd(planned), "", "Chưa tính vào chi thực tế")}
    </div>
  </section>`;
}

function futureSection() {
  const f = state.finance, s = summary(), fc = forecast(), up = upcoming(30);
  const upExp = up.filter(x => x.sign < 0);
  const dueDebts = (f.debts || []).filter(d => d.kind === "borrow" && n(d.principal) > n(d.paid))
    .map(d => ({ name: d.party, left: n(d.principal) - n(d.paid), due: d.due || d.dueNote || "Chưa đặt hạn" }))
    .sort((a, b) => String(a.due).localeCompare(String(b.due)));
  const activePlans = (f.plans || []).filter(p => p.status !== "paid" && p.status !== "postponed");
  const planTotal = activePlans.reduce((a, p) => a + n(p.amount), 0);
  const expReceive = fc.inc + s.owed;
  const projectedLeft = s.cash + fc.inc - fc.exp - planTotal;

  const upHtml = upExp.length
    ? upExp.slice(0, 6).map(x => row(`${esc(x.name)} <small class="mute">${fmtDate(x.d)}</small>`, `-${vnd(x.amt)}`, "neg")).join("")
    : empty("Không có khoản chi định kỳ sắp tới trong 30 ngày.");

  const debtHtml = dueDebts.length
    ? dueDebts.slice(0, 5).map(d => row(`${esc(d.name)} <small class="mute">${esc(d.due)}</small>`, vnd(d.left), "neg")).join("")
    : empty("Không có khoản nợ cần trả.");

  const planHtml = activePlans.length
    ? activePlans.slice(0, 5).map(p => row(`${esc(p.name)} <small class="mute">${esc(p.dateText || p.date || "Chưa chốt ngày")}</small>`, vnd(p.amount))).join("")
      + (activePlans.length > 5 ? `<div class="mute" style="font-size:12px;margin-top:6px">+${activePlans.length - 5} kế hoạch khác</div>` : "")
    : empty("Chưa có kế hoạch mua sắm sắp tới.");

  return `<section style="margin-bottom:18px">
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><h3 style="margin:0;font-size:14px;letter-spacing:.4px">B. TƯƠNG LAI</h3>${tag("Dự kiến & Dự báo", "plan")}</div>
    <div class="f-grid f-two" style="margin-bottom:10px">
      ${kpi("Tổng tiền dự kiến nhận", vnd(expReceive), "pos", `Định kỳ tháng: ${vnd(fc.inc)} · Cho vay: ${vnd(s.owed)}`)}
      ${kpi("Dự báo còn lại sau các khoản dự kiến", vnd(projectedLeft), projectedLeft >= 0 ? "pos" : "neg", `Hiện có + Định kỳ thu − Định kỳ chi (${vnd(fc.exp)}) − Kế hoạch (${vnd(planTotal)})`)}
    </div>
    <div class="f-grid f-three">
      ${card("Khoản chi sắp tới (30 ngày)", upHtml)}
      ${card("Khoản nợ cần thanh toán", debtHtml)}
      ${card("Kế hoạch mua sắm", planHtml)}
    </div>
  </section>`;
}

function pastSection(curYM) {
  const f = state.finance, flt = f.ui?.filters || {};
  const years = [...new Set([curYM.slice(0, 4), ...(f.transactions || []).map(t => String(t.date || "").slice(0, 4)).filter(Boolean)])].sort().reverse();
  const selYear = years.includes(flt.ovYear) ? flt.ovYear : curYM.slice(0, 4);
  const selMonth = flt.ovMonth !== undefined ? flt.ovMonth : "all";

  const months = Array.from({ length: 12 }, (_, i) => `${selYear}-${String(i + 1).padStart(2, "0")}`);
  const rowsData = months.map(m => ({ m, ...monthFlow(m) }));
  const mx = Math.max(1, ...rowsData.flatMap(x => [x.income, x.expense]));

  const chartHtml = (f.transactions || []).length
    ? `<div class="f-chart">${rowsData.map(x => `<div class="f-col" title="${x.m}: thu ${vnd(x.income)} · chi ${vnd(x.expense)}"><div class="f-bars"><i class="up" style="height:${x.income / mx * 100}%"></i><i class="dn" style="height:${x.expense / mx * 100}%"></i></div><small>${x.m.slice(5)}</small></div>`).join("")}</div>
       <div class="f-leg"><span><i class="up"></i> Thu</span><span><i class="dn"></i> Chi</span><span class="mute">Năm ${selYear}</span></div>`
    : empty("Chưa có giao dịch thu/chi.");

  const activeMonths = rowsData.filter(x => x.income > 0 || x.expense > 0);
  const tblHtml = activeMonths.length
    ? `<table class="f-tbl"><thead><tr><th>Tháng</th><th>Thu</th><th>Chi</th><th>Số dư</th></tr></thead><tbody>${activeMonths.map((x, idx) => {
        const net = x.income - x.expense;
        const prev = idx > 0 ? activeMonths[idx - 1].income - activeMonths[idx - 1].expense : null;
        const diff = prev !== null ? net - prev : null;
        return `<tr><td><b>${x.m}</b></td><td class="pos">${short(x.income)}</td><td class="neg">${short(x.expense)}</td><td><b class="${net >= 0 ? "pos" : "neg"}">${(net >= 0 ? "+" : "") + short(net)}</b>${diff !== null ? ` <small class="mute">(${diff >= 0 ? "▲" : "▼"} ${short(Math.abs(diff))})</small>` : ""}</td></tr>`;
      }).join("")}</tbody></table>`
    : empty(`Không có giao dịch trong năm ${selYear}.`);

  const prefix = selMonth === "all" ? selYear : `${selYear}-${selMonth}`;
  const catMap = new Map();
  (f.transactions || []).filter(t => t.type === "expense" && String(t.date || "").startsWith(prefix)).forEach(t => {
    const k = t.category || "Khác";
    catMap.set(k, (catMap.get(k) || 0) + n(t.amount));
  });
  const segs = [...catMap].map(([k, v]) => ({ k, v })).sort((a, b) => b.v - a.v);
  const catTotal = segs.reduce((a, x) => a + x.v, 0);
  const catHtml = catTotal
    ? `<div class="f-al">${donut(segs)}<div style="flex:1">${segs.slice(0, 7).map((s, i) => `<div class="f-row"><span><i class="dot" style="background:${PALETTE[i % PALETTE.length]}"></i>${esc(s.k)}</span><b>${(s.v / catTotal * 100).toFixed(1)}% · ${short(s.v)}</b></div>`).join("")}</div></div>`
    : empty(`Chưa có chi tiêu trong ${selMonth === "all" ? "năm " + selYear : "tháng " + selMonth + "/" + selYear}.`);

  const filters = `<div style="display:flex;gap:8px;align-items:center">
    <select class="finp" data-f="ovMonth" style="width:auto"><option value="all" ${selMonth === "all" ? "selected" : ""}>Cả năm</option>${Array.from({ length: 12 }, (_, i) => { const mm = String(i + 1).padStart(2, "0"); return `<option value="${mm}" ${selMonth === mm ? "selected" : ""}>Tháng ${i + 1}</option>`; }).join("")}</select>
    <select class="finp" data-f="ovYear" style="width:auto">${years.map(y => `<option value="${y}" ${selYear === y ? "selected" : ""}>${y}</option>`).join("")}</select>
  </div>`;

  return `<section>
    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px">
      <h3 style="margin:0;font-size:14px;letter-spacing:.4px">C. QUÁ KHỨ</h3>${filters}
    </div>
    <div class="f-grid f-two" style="margin-bottom:10px">
      ${card(`Biểu đồ thu chi (${selYear})`, chartHtml)}
      ${card(`Cơ cấu chi tiêu (${selMonth === "all" ? selYear : selMonth + "/" + selYear})`, catHtml)}
    </div>
    ${card(`So sánh thu chi các tháng (${selYear})`, tblHtml)}
  </section>`;
}

export function overview() {
  const curYM = todayStr().slice(0, 7);
  return currentSection(curYM) + futureSection() + pastSection(curYM);
}
