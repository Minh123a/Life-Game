// OVERVIEW: nhìn nhiều tháng cùng lúc, so sánh Hiếu và Vi. Không lặp lại số dư (PRESENT) hay từng giao dịch (HISTORY).
import { state } from "../store.js";
import { esc } from "../views.js";
import { vnd, fullMoney, fmtDateVN } from "./finData.js";
import { todayStr } from "./engine.js";
import { overview, wealth } from "./finCalc.js";
import { moneyUi } from "./finMoney.js";
import { bar, card, empty, fold, kpi, mShort, num, seg, who } from "./finUi.js";
import { donut, sparkline } from "../ui/arc.js";

/** Biểu đồ cột thu và chi từng tháng. Rê chuột hoặc chạm để xem số, bấm vào cột để mở danh sách. */
function monthChart(ms) {
  const max = Math.max(1, ...ms.flatMap(m => [m.income, m.expense])), h = v => (v ? Math.max(3, v / max * 100) : 0);
  const col = (m, k, t) => `<button type="button" class="fx-col c-${k}" style="height:${h(m[k === "in" ? "income" : "expense"])}%" data-a="hvmOpen" data-k="drill" data-t="${k}" data-ym="${m.ym}" aria-label="${t} tháng ${mShort(m.ym)}: ${vnd(m[k === "in" ? "income" : "expense"])}"></button>`;
  return `<div class="fx-chart" role="img" aria-label="Thu và chi từng tháng"><div class="fx-top">${vnd(max)}</div>${ms.map(m => `<div class="fx-mon"><div class="fx-cols">${col(m, "in", "Thu")}${col(m, "out", "Chi")}</div><span>${+m.ym.slice(5)}${ms.length < 7 ? `/${m.ym.slice(2, 4)}` : ""}</span><div class="fx-tip"><b>Tháng ${mShort(m.ym)}</b><span>Thu ${vnd(m.income)}</span><span>Chi ${vnd(m.expense)}</span><span>Còn lại ${vnd(m.left)}</span></div></div>`).join("")}</div>
    <div class="fx-legend"><span><i class="c-in"></i>Thu</span><span><i class="c-out"></i>Chi</span></div>`;
}
/** Đường số dư cộng dồn (thu trừ chi) trong khoảng đang xem. */
function sumLine(ms) {
  const v = ms.map(m => m.sum), lo = Math.min(0, ...v), hi = Math.max(0, ...v), span = hi - lo || 1, W = 600, H = 120, x = i => (ms.length > 1 ? 10 + i / (ms.length - 1) * (W - 20) : W / 2), y = a => 8 + (hi - a) / span * (H - 16);
  return `<div class="fx-run"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><line x1="0" x2="${W}" y1="${y(0)}" y2="${y(0)}" class="zero"/><polyline points="${v.map((a, i) => `${x(i)},${y(a)}`).join(" ")}"/></svg>
    ${ms.map((m, i) => `<span class="fx-pt" tabindex="0" style="left:${x(i) / W * 100}%;top:${y(m.sum) / H * 100}%"><span class="fx-tip"><b>Đến hết tháng ${mShort(m.ym)}</b><span>${vnd(m.sum)}</span></span></span>`).join("")}</div>`;
}

export function renderOverview() {
  const f = state.finance, k = [3, 6, 12].includes(+f.filters.span) ? +f.filters.span : 6, end = todayStr().slice(0, 7), o = overview(f, end, k), range = `${o.months[0].ym}..${end}`, [H, V] = o.people;
  const top = [...o.cats].filter(c => c.diff).sort((a, b) => b.diff - a.diff), up = top.filter(c => c.diff > 0).slice(0, 2), down = top.filter(c => c.diff < 0).slice(-2).reverse();
  const spent = o.cats.filter(c => c.v), catLine = c => `<div class="fx-group"><div class="fx-line"><span>${esc(c.c)} <small>${Math.round(c.pct)}%</small></span>${num(vnd(c.v), { t: "out", ym: range, c: c.c })}</div>${bar(c.pct, "out")}</div>`;
  const share = (label, a, b, link) => { const t = a + b, p = t ? Math.round(a / t * 100) : 50; return `<div class="fx-vs"><div class="fx-line"><span>${label}</span><small>${t ? `Hiếu ${p}%, Vi ${100 - p}%` : "chưa có"}</small></div><div class="fx-split"><i class="h" style="flex:${t ? a : 1}"></i><i class="v" style="flex:${t ? b : 1}"></i></div><div class="fx-line"><span class="pm-h">${link ? num(vnd(a), { ...link, p: "Hiếu" }) : vnd(a)}</span><span class="pm-v">${link ? num(vnd(b), { ...link, p: "Vi" }) : vnd(b)}</span></div></div>`; };
  return `<div class="pm"><div class="fx-month">${seg("span", [["3", "3 tháng"], ["6", "6 tháng"], ["12", "12 tháng"]], String(k))}</div>
    ${!o.active ? empty("Chưa có khoản thu chi nào trong khoảng này.", `<button type="button" class="fhv-btn pri" data-a="hvmOpen" data-k="tx">Ghi khoản đầu tiên</button>`) : `
    <div class="fx-kpis">${kpi("Thu mỗi tháng", vnd(o.avgIncome), { t: "in", ym: range }, "fhv-pos").replace(/<\/div>$/, `<span class="arc-metric c-in">${sparkline(o.months.map(m => m.income))}</span></div>`)}${kpi("Chi mỗi tháng", vnd(o.avgExpense), { t: "out", ym: range }, "fhv-neg").replace(/<\/div>$/, `<span class="arc-metric c-out">${sparkline(o.months.map(m => m.expense))}</span></div>`)}${kpi("Còn lại", vnd(o.left), null, o.left < 0 ? "fhv-neg" : "")}${kpi("Giữ được", o.rate === null ? "—" : `${Math.round(o.rate)}%`)}</div>
    <div class="${spent.length ? "dx-two-one" : ""}">${card("Thu và chi", monthChart(o.months))}${spent.length ? card("Chi theo danh mục", donut(spent.map(c => [esc(c.c), c.v]), `${spent.length} mục`)) : ""}</div>
    <div class="dx-two">${card("Số dư cộng dồn", sumLine(o.months))}${fold(moneyUi.open, "ov_cats", "Tiền đi vào đâu", "", () => `${spent.map(catLine).join("") || `<p class="pm-note">Chưa có khoản chi.</p>`}${o.before && (up.length || down.length) ? `<h4>So với ${k} tháng trước</h4>${[...up, ...down].map(c => `<div class="fx-line"><span>${esc(c.c)}</span><b class="${c.diff > 0 ? "fhv-neg" : "fhv-pos"}">${c.diff > 0 ? "+" : "−"}${vnd(Math.abs(c.diff))}/tháng</b></div>`).join("")}` : ""}`, true, "", spent.slice(0, 2).map(c => `<div class="fx-line"><span>${esc(c.c)}</span><b>${Math.round(c.pct)}%</b></div>`).join(""))}</div>
    <div class="dx-two">${fold(moneyUi.open, "ov_people", "Hiếu và Vi", "", () => share("Thu nhập", H.income, V.income, { t: "in", ym: range }) + share("Chi riêng", H.own, V.own, { t: "out", ym: range }) + share("Trả khoản chung", H.shared, V.shared) + share("Đóng quỹ", H.fund, V.fund, { t: "paid", ym: range }) + `<div class="fx-line sum"><span>Chi mỗi tháng</span><span>${who("Hiếu")} ${vnd(H.avg)} &ensp;${who("Vi")} ${vnd(V.avg)}</span></div>`, true, "", `<div class="fx-split"><i class="h" style="flex:${H.avg + V.avg ? H.avg : 1}"></i><i class="v" style="flex:${H.avg + V.avg ? V.avg : 1}"></i></div><small class="fx-line"><span>${who("Hiếu")} chi ${vnd(H.avg)}</span><span>${who("Vi")} chi ${vnd(V.avg)}</span></small>`)}${fold(moneyUi.open, "ov_tbl", "Từng tháng", `<b class="${o.left < 0 ? "fhv-neg" : ""}">${vnd(o.left)}</b>`, () => `<table class="fhv-tbl fx-tbl"><thead><tr><th>Tháng</th><th class="num">Thu</th><th class="num">Chi</th><th class="num">Còn lại</th></tr></thead><tbody>${o.months.map(m => `<tr><td>${mShort(m.ym)}</td><td class="num">${vnd(m.income)}</td><td class="num">${vnd(m.expense)}</td><td class="num">${vnd(m.left)}</td></tr>`).join("")}</tbody></table>`, true)}`}</div>
    ${fold(moneyUi.open, "plan", "Nguyên tắc và lộ trình", `${f.plan.checklist.filter(x => x.done).length}/${f.plan.checklist.length}`, () => renderPlan(wealth(f).total))}</div>`;
}

/** Nguyên tắc, lộ trình và checklist (mục PLAN cũ), nằm trong phần thu gọn cuối OVERVIEW. */
function renderPlan(total) {
  const f = state.finance;
  const list = f.plan.checklist || [];
  const doneCount = list.filter(x => x.done).length;
  const pct = list.length ? Math.round((doneCount / list.length) * 100) : 0;

  return `<div class="fx-plan">
    <div>
      <h3 class="fhv-card-title">Nguyên tắc</h3>
      <ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.9;color:var(--fhv-text)">
        ${f.plan.principles.map(p => `<li>${esc(fullMoney(p))}</li>`).join("")}
      </ul>
    </div>
    <div>
      <h3 class="fhv-card-title">Lộ trình 5 mốc</h3>
      ${f.plan.roadmap.map(r => { const pct = r.target > 0 ? Math.min(100, Math.floor(Math.max(0, total) / r.target * 100)) : 0; return `<div class="fx-group"><div class="fx-line"><span>${esc(fullMoney(r.title))}</span><b>${pct}%</b></div>${bar(pct, pct >= 100 ? "ok" : "")}</div>`; }).join("")}
    </div>
  </div>

  <div>
    <h3 class="fhv-card-title">Việc cần đạt <span class="fhv-badge ${pct === 100 ? "ok" : "info"}">${doneCount}/${list.length} (${pct}%)</span></h3>
    <div class="fhv-bar" style="margin-bottom:16px"><i class="${pct === 100 ? "ok" : "info"}" style="width:${pct}%"></i></div>
    ${list.map(item => `<div class="fhv-check-row ${item.done ? "done" : ""}">
      <label>
        <input type="checkbox" data-a="hvCheckToggle" data-id="${esc(item.id)}" ${item.done ? "checked" : ""}/>
        <span><b>${esc(item.stage)}</b> — ${esc(fullMoney(item.title))}</span>
      </label>
      <div style="display:flex;align-items:center;gap:8px;white-space:nowrap">
        <span class="fhv-badge ${item.done ? "ok" : "gray"}">${item.done ? "Hoàn thành" : "Chưa xong"}</span>
        <span style="font-size:12px;color:var(--fhv-muted)">${item.completedDate ? fmtDateVN(item.completedDate) : ""}</span>
      </div>
    </div>`).join("")}
  </div>`;
}
