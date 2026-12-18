import { state } from "../store.js";
import { esc } from "../views.js";
import { todayStr } from "./engine.js";
import { vnd, monthFlow } from "./finData.js";

const f = () => state.finance;
const n = x => Number(x) || 0;
const v = id => (document.getElementById(id)?.value ?? "").trim();
const uid = () => "hi" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const ui = () => (f().ui.histView || (f().ui.histView = {}));
const planActual = p => (Array.isArray(p.items) && p.items.length) ? p.items.reduce((s, it) => s + n(it.price), 0) : n(p.actualAmount ?? p.amount);

export function historyAction(a, t) {
  const id = t.dataset.id, U = ui();
  if (a === "histMonth") { U.month = U.month === t.dataset.m ? "" : t.dataset.m; return true; }
  if (a === "histPlan") { U.plan = U.plan === id ? "" : id; return true; }
  if (a === "histDebt") { U.debt = U.debt === id ? "" : id; return true; }
  if (a === "histItemAdd") {
    const p = (f().plans || []).find(x => x.id === id); if (!p) return "skip";
    const name = v(`hi-n-${id}`), price = parseFloat(v(`hi-p-${id}`)), date = v(`hi-d-${id}`) || todayStr(), note = v(`hi-nt-${id}`);
    if (!name) { alert("Vui lòng nhập tên món đã mua."); return "skip"; }
    if (!(price > 0)) { alert("Giá tiền phải lớn hơn 0."); return "skip"; }
    (p.items || (p.items = [])).push({ id: uid(), name, date, price, note });
    p.actualAmount = p.items.reduce((s, it) => s + n(it.price), 0);
    return true;
  }
  if (a === "histItemDel") {
    const p = (f().plans || []).find(x => x.id === id); if (!p || !Array.isArray(p.items)) return "skip";
    if (!confirm("Xóa món này?")) return "skip";
    p.items = p.items.filter(it => it.id !== t.dataset.item);
    p.actualAmount = p.items.length ? p.items.reduce((s, it) => s + n(it.price), 0) : n(p.actualAmount ?? p.amount);
    return true;
  }
}

function monthlySection(curYM) {
  const flt = f().ui.filters || {}, U = ui();
  const years = [...new Set([curYM.slice(0, 4), ...(f().transactions || []).map(t => String(t.date || "").slice(0, 4)).filter(Boolean)])].sort().reverse();
  const yr = years.includes(flt.histYear) ? flt.histYear : curYM.slice(0, 4);
  const months = Array.from({ length: 12 }, (_, i) => `${yr}-${String(i + 1).padStart(2, "0")}`);

  const rows = months.map(ym => {
    const mf = monthFlow(ym), diff = mf.income - mf.expense, open = U.month === ym;
    let detail = "";
    if (open) {
      const txs = (f().transactions || []).filter(t => String(t.date || "").startsWith(ym) && (t.type === "income" || t.type === "expense"));
      const incList = txs.filter(t => t.type === "income"), expList = txs.filter(t => t.type === "expense");
      const listHtml = arr => arr.length ? arr.map(x => `<div class="f-row"><span>${esc(x.date)} · ${esc(x.note || x.category || "—")}</span><b>${vnd(x.amount)}</b></div>`).join("") : `<p class="mute" style="font-size:12px">Không có khoản nào.</p>`;
      detail = `<tr><td colspan="4" style="background:rgba(255,255,255,.02);padding:12px">
        <div class="f-grid f-two">
          <div><b class="pos">Khoản thu (${incList.length}) — ${vnd(mf.income)}</b>${listHtml(incList)}</div>
          <div><b class="neg">Khoản chi (${expList.length}) — ${vnd(mf.expense)}</b>${listHtml(expList)}</div>
        </div>
        <div class="f-row f-sum" style="margin-top:8px"><span>Số dư tháng ${ym}</span><b class="${diff >= 0 ? "pos" : "neg"}">${(diff >= 0 ? "+" : "") + vnd(diff)}</b></div>
      </td></tr>`;
    }
    return `<tr style="cursor:pointer" data-a="histMonth" data-m="${ym}">
      <td><b>${open ? "▾" : "▸"} Tháng ${Number(ym.slice(5))}</b></td>
      <td class="pos">${vnd(mf.income)}</td>
      <td class="neg">${vnd(mf.expense)}</td>
      <td class="${diff >= 0 ? "pos" : "neg"}"><b>${(diff >= 0 ? "+" : "") + vnd(diff)}</b></td>
    </tr>${detail}`;
  }).join("");

  return `<section style="margin-bottom:20px">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
      <h3 style="margin:0;font-size:14px;letter-spacing:.4px">A. THU CHI THEO THÁNG</h3>
      <select class="finp" data-f="histYear" style="width:auto">${years.map(y => `<option value="${y}" ${y === yr ? "selected" : ""}>Năm ${y}</option>`).join("")}</select>
    </div>
    <div class="fp"><p class="mute" style="font-size:12px;margin:0 0 8px">Nhấn vào từng tháng để xem chi tiết khoản thu và khoản chi.</p>
      <table class="f-tbl"><thead><tr><th>Tháng</th><th>Tổng thu</th><th>Tổng chi</th><th>Chênh lệch</th></tr></thead><tbody>${rows}</tbody></table>
    </div>
  </section>`;
}

function completedPlansSection() {
  const U = ui(), paid = (f().plans || []).filter(p => p.status === "paid");
  const listHtml = paid.length ? paid.map(p => {
    const budget = n(p.amount), actual = planActual(p), rem = budget - actual, open = U.plan === p.id, items = p.items || [];
    const detail = open ? `<div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--fl)">
      <div class="f-g3" style="margin-bottom:10px">
        <div class="fp"><div class="fp-t">Tổng ngân sách</div><div class="fp-n">${vnd(budget)}</div></div>
        <div class="fp"><div class="fp-t">Thực tế đã chi</div><div class="fp-n">${vnd(actual)}</div></div>
        <div class="fp"><div class="fp-t">Còn lại / Chênh lệch</div><div class="fp-n ${rem >= 0 ? "pos" : "neg"}">${vnd(rem)}</div></div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
        <input id="hi-n-${p.id}" class="finp" placeholder="Tên món đã mua (vd: Sơn nhà, Đèn LED)" style="flex:2;min-width:150px"/>
        <input id="hi-p-${p.id}" class="finp" type="number" min="1" placeholder="Giá tiền" style="flex:1;min-width:110px"/>
        <input id="hi-d-${p.id}" class="finp" type="date" value="${todayStr()}" style="width:140px"/>
        <input id="hi-nt-${p.id}" class="finp" placeholder="Ghi chú" style="flex:1;min-width:110px"/>
        <button class="fbtn pri" data-a="histItemAdd" data-id="${p.id}">+ Thêm món</button>
      </div>
      ${items.length ? `<table class="f-tbl"><thead><tr><th>Món đã mua</th><th>Ngày mua</th><th>Giá tiền</th><th>Ghi chú</th><th></th></tr></thead><tbody>${items.map(it =>
        `<tr><td><b>${esc(it.name)}</b></td><td>${esc(it.date || "—")}</td><td>${vnd(it.price)}</td><td class="mute">${esc(it.note || "—")}</td><td><button class="fbtn" data-a="histItemDel" data-id="${p.id}" data-item="${it.id}">Xóa</button></td></tr>`).join("")}</tbody></table>`
        : `<p class="mute" style="font-size:12px">Chưa liệt kê từng món. Bạn có thể thêm danh sách món ở trên để tự động cộng tổng tiền thực tế.</p>`}
    </div>` : "";

    return `<div class="fp" style="margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;cursor:pointer" data-a="histPlan" data-id="${p.id}">
        <div><b>${open ? "▾" : "▸"} ${esc(p.name)}</b> <span class="mute" style="font-size:12px">· Hoàn thành: ${esc(p.paidDate || "—")}</span></div>
        <div style="display:flex;gap:12px;align-items:center;font-size:13px">
          <span>Dự kiến: <b>${vnd(budget)}</b></span>
          <span>Thực tế: <b class="${actual > budget ? "neg" : "pos"}">${vnd(actual)}</b></span>
          <button class="fbtn" data-a="plUnpay" data-id="${p.id}">Hoàn tác</button>
        </div>
      </div>${detail}
    </div>`;
  }).join("") : `<div class="fp"><p class="mute" style="margin:6px 0">Chưa có kế hoạch nào hoàn thành. Khi bấm “✓ Hoàn thành” ở tab PLAN, kế hoạch sẽ tự chuyển sang đây.</p></div>`;

  return `<section style="margin-bottom:20px">
    <h3 style="margin:0 0 8px;font-size:14px;letter-spacing:.4px">B. CÁC KẾ HOẠCH ĐÃ HOÀN THÀNH</h3>
    ${listHtml}
  </section>`;
}

function paidDebtsSection() {
  const U = ui(), accName = id => esc(f().accounts.find(a => a.id === id)?.name || "—");
  const paidDebts = (f().debts || []).filter(d => n(d.principal) > 0 && n(d.paid) >= n(d.principal));
  const body = paidDebts.length ? paidDebts.map(d => {
    const open = U.debt === d.id;
    const hist = open ? `<div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--fl)">${(d.history || []).map(h =>
      `<div class="f-row"><span>${esc(h.date)} <small class="mute">${accName(h.accountId)}</small></span><b>${vnd(h.amount)}</b></div>`).join("") || `<p class="mute" style="font-size:12px">Không có chi tiết từng lần trả.</p>`}</div>` : "";
    return `<div class="fp" style="margin-bottom:8px">
      <div style="display:flex;justify-content:space-between;align-items:center;cursor:pointer" data-a="histDebt" data-id="${d.id}">
        <span><b>${open ? "▾" : "▸"} ${esc(d.party)}</b> <span class="chip ok">Đã thanh toán</span></span>
        <b>${vnd(d.principal)}</b>
      </div>${hist}
    </div>`;
  }).join("") : `<div class="fp"><p class="mute" style="margin:6px 0">Chưa có khoản nợ nào đã thanh toán xong.</p></div>`;

  return `<section><h3 style="margin:0 0 8px;font-size:14px;letter-spacing:.4px">C. CÁC KHOẢN NỢ ĐÃ THANH TOÁN</h3>${body}</section>`;
}

export function historyView() {
  const curYM = todayStr().slice(0, 7);
  return monthlySection(curYM) + completedPlansSection() + paidDebtsSection();
}
