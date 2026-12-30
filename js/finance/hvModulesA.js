// Modules 01 OVERVIEW, 02 PLAN, 03 PRESENT
import { state } from "../store.js";
import { esc } from "../views.js";
import {
  vnd, short, fmtDateVN, PRESENT_CATEGORIES, lastMonths,
  calcPeriodSummary, calcComparison, ensureFinanceSchema
} from "./finData.js";

const F = () => { ensureFinanceSchema(state.finance); return state.finance; };

export function filterBar(showCategory = false) {
  const flt = F().filters;
  const years = [2025, 2026, 2027, 2028, 2029, 2030];
  return `<div class="fhv-filters">
    <select class="fhv-in" data-hf="periodMode" title="Chế độ thời gian">
      <option value="month" ${flt.periodMode === "month" ? "selected" : ""}>Theo tháng</option>
      <option value="year" ${flt.periodMode === "year" ? "selected" : ""}>Theo năm</option>
      <option value="all" ${flt.periodMode === "all" ? "selected" : ""}>Tất cả</option>
    </select>
    ${flt.periodMode === "month" ? `<input class="fhv-in" type="month" data-hf="month" value="${esc(flt.month || "")}"/>` : ""}
    ${flt.periodMode === "year" ? `<select class="fhv-in" data-hf="year">${years.map(y => `<option value="${y}" ${String(flt.year) === String(y) ? "selected" : ""}>Năm ${y}</option>`).join("")}</select>` : ""}
    <select class="fhv-in" data-hf="person" title="Lọc người / phạm vi">
      <option value="all" ${flt.person === "all" ? "selected" : ""}>Tất cả</option>
      <option value="Hiếu" ${flt.person === "Hiếu" ? "selected" : ""}>Hiếu</option>
      <option value="Vi" ${flt.person === "Vi" ? "selected" : ""}>Vi</option>
      <option value="Chung" ${flt.person === "Chung" ? "selected" : ""}>Chung</option>
    </select>
    ${showCategory ? `<select class="fhv-in" data-hf="category">
      <option value="">Mọi danh mục</option>
      ${PRESENT_CATEGORIES.map(c => `<option value="${c}" ${flt.category === c ? "selected" : ""}>${c}</option>`).join("")}
    </select>` : ""}
    <button class="fhv-btn sm" data-a="hvResetFilter">Đặt lại lọc</button>
  </div>`;
}

function barChartMonthly() {
  const months = lastMonths(6);
  const data = months.map(ym => {
    const s = calcPeriodSummary({ periodMode: "month", month: ym, person: F().filters.person });
    return { ym, inc: s.income, exp: s.expense };
  });
  const max = Math.max(1, ...data.flatMap(d => [d.inc, d.exp]));
  const hasAny = data.some(d => d.inc > 0 || d.exp > 0);
  if (!hasAny) return `<div class="fhv-empty">Chưa có giao dịch trong 6 tháng gần đây. Hãy thêm giao dịch ở mục <b>HISTORY</b>.</div>`;
  return `<div class="fhv-bars">${data.map(d => {
    const ih = Math.round((d.inc / max) * 112);
    const eh = Math.round((d.exp / max) * 112);
    return `<div class="fhv-bar-grp" title="${d.ym}: Thu ${vnd(d.inc)} / Chi ${vnd(d.exp)}">
      <div class="fhv-bar-pair">
        <div class="fhv-col inc" style="height:${d.inc ? Math.max(4, ih) : 2}px"></div>
        <div class="fhv-col exp" style="height:${d.exp ? Math.max(4, eh) : 2}px"></div>
      </div>
      <span class="fhv-bar-lbl">${d.ym.slice(5)}/${d.ym.slice(2, 4)}</span>
    </div>`;
  }).join("")}</div>
  <div style="display:flex;gap:14px;font-size:11px;color:var(--fhv-muted);margin-top:8px;justify-content:center">
    <span><b style="color:var(--fhv-green)">■</b> Thu nhập</span>
    <span><b style="color:var(--fhv-red)">■</b> Chi tiêu</span>
  </div>`;
}

function categoryBreakdown(byCategory) {
  const items = Object.entries(byCategory)
    .map(([k, v]) => ({ k, v: Math.abs(Math.min(0, v.actual)) }))
    .filter(x => x.v > 0)
    .sort((a, b) => b.v - a.v);
  if (!items.length) return `<div class="fhv-empty">Chưa có khoản chi theo danh mục trong kỳ đã chọn.</div>`;
  const total = items.reduce((s, x) => s + x.v, 0) || 1;
  return items.map(x => {
    const pct = Math.round((x.v / total) * 100);
    return `<div style="margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;font-size:12px">
        <span><b>${esc(x.k)}</b></span><span>${vnd(x.v)} (${pct}%)</span>
      </div>
      <div class="fhv-bar"><i class="bad" style="width:${pct}%"></i></div>
    </div>`;
  }).join("");
}

export function renderOverview() {
  const f = F();
  const sum = calcPeriodSummary(f.filters);
  const cmp = calcComparison(f.filters);
  const totalIncRef = (Number(f.config.incomeHieu) || 0) + (Number(f.config.incomeVi) || 0);
  const hieuShare = totalIncRef ? Math.round((f.config.incomeHieu / totalIncRef) * 100) : 50;
  const viShare = 100 - hieuShare;

  const roadmapProgress = f.plan.roadmap.map(rm => {
    const pct = rm.target > 0 ? Math.min(100, Math.round((Math.max(0, sum.totalAssets) / rm.target) * 100)) : 0;
    return `<div style="margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;font-size:12px">
        <span>${esc(rm.title)}</span><b>${pct}%</b>
      </div>
      <div class="fhv-bar"><i class="${pct >= 100 ? "ok" : "info"}" style="width:${pct}%"></i></div>
      <div style="font-size:11px;color:var(--fhv-muted)">${short(sum.totalAssets)} / ${short(rm.target)}</div>
    </div>`;
  }).join("");

  const maxCmp = Math.max(1, cmp.hieu.personalExpense, cmp.vi.personalExpense, cmp.sharedTotal);

  return `${filterBar(false)}
  <div class="fhv-kpis">
    <div class="fhv-card"><div class="fhv-kpi-label">Tổng thu nhập kỳ</div><div class="fhv-kpi-val fhv-pos">${vnd(sum.income)}</div><div class="fhv-kpi-sub">Từ HISTORY</div></div>
    <div class="fhv-card"><div class="fhv-kpi-label">Tổng chi tiêu kỳ</div><div class="fhv-kpi-val fhv-neg">${vnd(sum.expense)}</div><div class="fhv-kpi-sub">Không tính phân bổ quỹ</div></div>
    <div class="fhv-card"><div class="fhv-kpi-label">Số tiền còn lại</div><div class="fhv-kpi-val ${sum.remaining >= 0 ? "fhv-blue" : "fhv-neg"}">${vnd(sum.remaining)}</div><div class="fhv-kpi-sub">Thu − Chi</div></div>
    <div class="fhv-card"><div class="fhv-kpi-label">Tỷ lệ tiết kiệm</div><div class="fhv-kpi-val fhv-blue">${sum.savingRate.toFixed(1)}%</div><div class="fhv-kpi-sub">Còn lại / Thu nhập</div></div>
    <div class="fhv-card"><div class="fhv-kpi-label">Tổng tài sản hiện có</div><div class="fhv-kpi-val">${vnd(sum.totalAssets)}</div><div class="fhv-kpi-sub">Đầu kỳ + Đã tích lũy quỹ</div></div>
    <div class="fhv-card"><div class="fhv-kpi-label">Tổng công nợ phải trả</div><div class="fhv-kpi-val fhv-warn">${vnd(sum.totalDebt)}</div><div class="fhv-kpi-sub">Hiếu ${short(f.config.debtHieu)} · Vi ${short(f.config.debtVi)}</div></div>
    <div class="fhv-card"><div class="fhv-kpi-label">Tài sản ròng</div><div class="fhv-kpi-val ${sum.netWorth >= 0 ? "fhv-pos" : "fhv-neg"}">${vnd(sum.netWorth)}</div><div class="fhv-kpi-sub">Tài sản − Công nợ</div></div>
  </div>

  <div class="fhv-grid-2">
    <div class="fhv-card"><h3 class="fhv-card-title">Thu nhập & Chi tiêu 6 tháng</h3>${barChartMonthly()}</div>
    <div class="fhv-card"><h3 class="fhv-card-title">Chi tiêu theo danh mục</h3>${categoryBreakdown(sum.byCategory)}</div>
  </div>

  <div class="fhv-card" style="margin-bottom:16px">
    <h3 class="fhv-card-title">Financial Comparison – Hiếu & Vi <span class="fhv-badge info">Minh bạch tài chính</span></h3>
    <div class="fhv-tbl-wrap">
      <table class="fhv-tbl">
        <thead><tr><th>Chỉ số</th><th class="num">Hiếu</th><th class="num">Vi</th><th class="num">Chung / Khác</th><th class="num">Tổng</th></tr></thead>
        <tbody>
          <tr><td>Thu nhập thực tế</td><td class="num fhv-pos">${vnd(cmp.hieu.income)}</td><td class="num fhv-pos">${vnd(cmp.vi.income)}</td><td class="num">—</td><td class="num fhv-pos"><b>${vnd(cmp.hieu.income + cmp.vi.income)}</b></td></tr>
          <tr><td>Chi tiêu cá nhân</td><td class="num fhv-neg">${vnd(cmp.hieu.personalExpense)}</td><td class="num fhv-neg">${vnd(cmp.vi.personalExpense)}</td><td class="num">—</td><td class="num fhv-neg"><b>${vnd(cmp.hieu.personalExpense + cmp.vi.personalExpense)}</b></td></tr>
          <tr><td>Chi tiêu chung (người thanh toán)</td><td class="num">${vnd(cmp.hieu.sharedPaid)}</td><td class="num">${vnd(cmp.vi.sharedPaid)}</td><td class="num fhv-warn">${vnd(cmp.sharedTotal)}</td><td class="num"><b>${vnd(cmp.sharedTotal)}</b></td></tr>
          <tr><td>Đóng góp quỹ (tham chiếu/tháng)</td><td class="num fhv-blue">${vnd(cmp.hieu.fundContrib)}</td><td class="num fhv-blue">${vnd(cmp.vi.fundContrib)}</td><td class="num">${hieuShare}% / ${viShare}%</td><td class="num fhv-blue"><b>${vnd(cmp.hieu.fundContrib + cmp.vi.fundContrib)}</b></td></tr>
          <tr><td>Chênh lệch thu − chi (kỳ)</td><td class="num"><b>${vnd(cmp.hieu.saving)}</b></td><td class="num"><b>${vnd(cmp.vi.saving)}</b></td><td class="num">—</td><td class="num"><b>${vnd(cmp.hieu.saving + cmp.vi.saving)}</b></td></tr>
        </tbody>
      </table>
    </div>
    <p style="font-size:11px;color:var(--fhv-muted);margin:10px 0 0">
      Lưu ý: Các khoản có phạm vi <b>Chung</b> không bị tính nhầm thành chi tiêu cá nhân của người thanh toán.
    </p>
  </div>

  <div class="fhv-grid-2">
    <div class="fhv-card"><h3 class="fhv-card-title">So sánh trực quan chi tiêu</h3>
      <div style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;font-size:12px"><span>Cá nhân – Hiếu</span><b>${vnd(cmp.hieu.personalExpense)}</b></div><div class="fhv-bar"><i style="width:${Math.round((cmp.hieu.personalExpense / maxCmp) * 100)}%"></i></div></div>
      <div style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;font-size:12px"><span>Cá nhân – Vi</span><b>${vnd(cmp.vi.personalExpense)}</b></div><div class="fhv-bar"><i style="background:#7c3aed;width:${Math.round((cmp.vi.personalExpense / maxCmp) * 100)}%"></i></div></div>
      <div><div style="display:flex;justify-content:space-between;font-size:12px"><span>Chi tiêu chung gia đình</span><b>${vnd(cmp.sharedTotal)}</b></div><div class="fhv-bar"><i class="warn" style="width:${Math.round((cmp.sharedTotal / maxCmp) * 100)}%"></i></div></div>
    </div>
    <div class="fhv-card"><h3 class="fhv-card-title">Tiến độ Roadmap 5 Level</h3>${roadmapProgress}</div>
  </div>`;
}

export function renderPlan() {
  const f = F();
  const list = f.plan.checklist || [];
  const doneCount = list.filter(x => x.done).length;
  const pct = list.length ? Math.round((doneCount / list.length) * 100) : 0;

  return `<div class="fhv-grid-2">
    <div class="fhv-card">
      <h3 class="fhv-card-title">A. Nguyên tắc tài chính Hiếu & Vi</h3>
      <ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.9;color:var(--fhv-text)">
        ${f.plan.principles.map(p => `<li>${esc(p)}</li>`).join("")}
      </ul>
      <div class="fhv-alert info" style="margin-top:14px;margin-bottom:0">
        Không tự động thay đổi nguyên tắc hoặc đánh dấu hoàn thành khi chưa có xác nhận.
      </div>
    </div>
    <div class="fhv-card">
      <h3 class="fhv-card-title">B. Financial Roadmap (5 giai đoạn)</h3>
      <div class="fhv-tbl-wrap">
        <table class="fhv-tbl" style="min-width:340px">
          <thead><tr><th>Level</th><th>Mô tả</th><th class="num">Mốc mục tiêu</th></tr></thead>
          <tbody>
            ${f.plan.roadmap.map(r => `<tr>
              <td><span class="fhv-badge info">Level ${r.level}</span></td>
              <td>${esc(r.title.replace(/^Level \d+:\s*/, ""))}</td>
              <td class="num"><b>${vnd(r.target)}</b></td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="fhv-card">
    <h3 class="fhv-card-title">C. Checklist Level Up (Level 1 → Level 6) <span class="fhv-badge ${pct === 100 ? "ok" : "info"}">${doneCount}/${list.length} (${pct}%)</span></h3>
    <div class="fhv-bar" style="margin-bottom:16px"><i class="${pct === 100 ? "ok" : "info"}" style="width:${pct}%"></i></div>
    ${list.map(item => `<div class="fhv-check-row ${item.done ? "done" : ""}">
      <label>
        <input type="checkbox" data-a="hvCheckToggle" data-id="${esc(item.id)}" ${item.done ? "checked" : ""}/>
        <span><b>${esc(item.stage)}</b> — ${esc(item.title)}</span>
      </label>
      <div style="display:flex;align-items:center;gap:8px;white-space:nowrap">
        <span class="fhv-badge ${item.done ? "ok" : "gray"}">${item.done ? "Hoàn thành" : "Chưa xong"}</span>
        <span style="font-size:12px;color:var(--fhv-muted)">${item.completedDate ? fmtDateVN(item.completedDate) : ""}</span>
      </div>
    </div>`).join("")}
  </div>`;
}

export function renderPresent() {
  const f = F();
  const sum = calcPeriodSummary(f.filters);
  const rowsHtml = PRESENT_CATEGORIES.map(cat => {
    const c = sum.byCategory[cat] || { actual: 0, planned: 0 };
    const isInc = (cat === "Lương" || cat === "Thưởng");
    const actualDisplay = isInc ? Math.max(0, c.actual) : c.actual;
    const plannedDisplay = isInc ? Math.max(0, c.planned) : c.planned;
    const diff = actualDisplay - plannedDisplay;
    const cls = diff < 0 ? "fhv-neg" : diff > 0 ? "fhv-pos" : "";
    return `<tr>
      <td><b>${esc(cat)}</b> ${isInc ? `<span class="fhv-badge ok">Thu</span>` : `<span class="fhv-badge gray">Chi</span>`}</td>
      <td class="num">${vnd(actualDisplay)}</td>
      <td class="num">${vnd(plannedDisplay)}</td>
      <td class="num ${cls}"><b>${vnd(diff)}</b></td>
    </tr>`;
  }).join("");

  const activeYm = f.filters.month || new Date().toISOString().slice(0, 7);
  const incH = Number(f.config.incomeHieu) || 0;
  const incV = Number(f.config.incomeVi) || 0;
  const monthLogs = (f.fundLogs || []).filter(l => (l.month || String(l.date || "").slice(0, 7)) === activeYm);
  const fundsSummaryHtml = f.funds.map(fd => {
    const rH = (fd.ratioHieu ?? fd.ratio ?? 0) / 100;
    const rV = (fd.ratioVi ?? fd.ratio ?? 0) / 100;
    const targetH = Math.round(incH * rH);
    const targetV = Math.round(incV * rV);
    const paidH = monthLogs.filter(l => l.fundId === fd.id && l.person === "Hiếu").reduce((s, l) => s + (Number(l.amount) || 0), 0);
    const paidV = monthLogs.filter(l => l.fundId === fd.id && l.person === "Vi").reduce((s, l) => s + (Number(l.amount) || 0), 0);
    return `<tr>
      <td><b>${esc(fd.name)}</b></td>
      <td class="num">${vnd(paidH)} / ${vnd(targetH)}</td>
      <td class="num">${vnd(paidV)} / ${vnd(targetV)}</td>
      <td class="num fhv-blue"><b>${vnd(paidH + paidV)} / ${vnd(targetH + targetV)}</b></td>
    </tr>`;
  }).join("");

  return `${filterBar(false)}
  <div class="fhv-card" style="margin-bottom:16px">
    <h3 class="fhv-card-title">Tổng hợp tài chính theo danh mục <span class="fhv-badge info">Tự động từ HISTORY & FORECAST</span></h3>
    <div class="fhv-tbl-wrap">
      <table class="fhv-tbl">
        <thead><tr><th>Danh mục</th><th class="num">Thực tế</th><th class="num">Dự kiến</th><th class="num">Chênh lệch</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
        <tfoot>
          <tr style="background:#f8fafc;font-weight:700"><td>Tổng thu</td><td class="num fhv-pos">${vnd(sum.income)}</td><td class="num fhv-pos">${vnd(sum.plannedIncome)}</td><td class="num">${vnd(sum.income - sum.plannedIncome)}</td></tr>
          <tr style="background:#f8fafc;font-weight:700"><td>Tổng chi</td><td class="num fhv-neg">${vnd(-sum.expense)}</td><td class="num fhv-neg">${vnd(-sum.plannedExpense)}</td><td class="num ${(-sum.expense + sum.plannedExpense) < 0 ? "fhv-neg" : "fhv-pos"}">${vnd(-sum.expense + sum.plannedExpense)}</td></tr>
          <tr style="background:#eef2ff;font-weight:800"><td>Số tiền còn lại</td><td class="num fhv-blue">${vnd(sum.remaining)}</td><td class="num">${vnd(sum.plannedIncome - sum.plannedExpense)}</td><td class="num">Tiết kiệm: ${sum.savingRate.toFixed(1)}%</td></tr>
        </tfoot>
      </table>
    </div>
    <p style="font-size:11px;color:var(--fhv-muted);margin:10px 0 0">
      Công thức: Chênh lệch = Thực tế − Dự kiến. Đối với khoản chi, số âm nghĩa là vượt ngân sách.
    </p>
  </div>
  <div class="fhv-card">
    <h3 class="fhv-card-title">Liên kết FUNDS tháng ${activeYm.slice(5)}/${activeYm.slice(0, 4)} (Đã đóng / Định mức) <span class="fhv-badge ok">Tự động từ FUNDS</span></h3>
    <div class="fhv-tbl-wrap">
      <table class="fhv-tbl">
        <thead><tr><th>Quỹ</th><th class="num">Hiếu (Đã đóng / Định mức)</th><th class="num">Vi (Đã đóng / Định mức)</th><th class="num">Tổng</th></tr></thead>
        <tbody>${fundsSummaryHtml}</tbody>
      </table>
    </div>
  </div>`;
}
