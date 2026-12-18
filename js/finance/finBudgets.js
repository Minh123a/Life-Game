import { state } from "../store.js";
import { esc } from "../views.js";
import { vnd } from "./finData.js";

const f = () => state.finance;
const v = id => (document.getElementById(id)?.value ?? "").trim();
const curMonth = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; };
const uid = () => "b" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

export function budgetAction(a, t) {
  if (a === "bdAdd") {
    const cat = v("bd-c"), limit = parseFloat(v("bd-l")), month = v("bd-m") || curMonth();
    if (!cat) { alert("Vui lòng nhập danh mục."); return "skip"; }
    if (!(limit > 0)) { alert("Hạn mức phải lớn hơn 0."); return "skip"; }
    const list = f().budgets || (f().budgets = []);
    const idx = list.findIndex(x => x.category.toLowerCase() === cat.toLowerCase() && x.month === month);
    if (idx >= 0) list[idx].limit = limit;
    else list.push({ id: uid(), category: cat, limit, month });
    return true;
  }
  if (a === "bdDel") {
    if (!confirm("Xóa ngân sách này?")) return "skip";
    f().budgets = (f().budgets || []).filter(x => x.id !== t.dataset.id);
    return true;
  }
}

export function budgetsView() {
  const ym = f().ui?.filters?.bdMonth || curMonth();
  const list = (f().budgets || []).filter(b => !b.month || b.month === ym);
  const txs = (f().transactions || []).filter(t => t.type === "expense" && (t.date || "").startsWith(ym));
  const spentOf = cat => txs.filter(t => (t.category || "").toLowerCase() === cat.toLowerCase()).reduce((s, t) => s + (+t.amount || 0), 0);

  const totalLimit = list.reduce((s, b) => s + (+b.limit || 0), 0);
  const totalSpent = list.reduce((s, b) => s + spentOf(b.category), 0);
  const remain = totalLimit - totalSpent;

  const rows = list.map(b => {
    const sp = spentOf(b.category), lim = +b.limit || 0;
    const pct = lim > 0 ? Math.min(100, Math.round((sp / lim) * 100)) : 0;
    const over = sp > lim;
    const color = over ? "#ef4444" : pct >= 80 ? "#f59e0b" : "#10b981";
    const warn = over ? `<span class="chip bad">Vượt ${vnd(sp - lim)}</span>` : pct >= 80 ? `<span class="chip warn">Gần đạt (${pct}%)</span>` : `<span class="mute">${pct}%</span>`;
    return `<tr>
      <td><b>${esc(b.category)}</b></td>
      <td>${vnd(lim)}</td>
      <td>${vnd(sp)}</td>
      <td class="${over ? "neg" : "pos"}">${vnd(lim - sp)}</td>
      <td style="min-width:140px"><div class="bar" style="height:8px"><i style="width:${pct}%;background:${color}"></i></div><small>${warn}</small></td>
      <td><button class="fbtn" data-a="bdDel" data-id="${b.id}">Xóa</button></td>
    </tr>`;
  }).join("");

  return `<div class="f-g3" style="margin-bottom:14px">
    <div class="fp"><div class="fp-t">Tổng ngân sách (${ym})</div><div class="fp-n">${vnd(totalLimit)}</div></div>
    <div class="fp"><div class="fp-t">Đã chi thực tế</div><div class="fp-n">${vnd(totalSpent)}</div></div>
    <div class="fp"><div class="fp-t">Còn lại</div><div class="fp-n ${remain < 0 ? "f-neg" : "f-pos"}">${vnd(remain)}</div></div>
  </div>
  <div class="fp" style="margin-bottom:14px">
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
      <div class="fp-t">Thêm / cập nhật ngân sách tháng ${ym}</div>
      <label class="mute" style="font-size:12px">Xem tháng: <input class="finp" type="month" data-f="bdMonth" value="${esc(ym)}" style="width:145px;display:inline-block"/></label>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
      <input id="bd-c" class="finp" placeholder="Danh mục (vd: Ăn uống, Đi lại)" style="flex:2;min-width:160px" />
      <input id="bd-l" class="finp" type="number" min="1" placeholder="Hạn mức (VNĐ)" style="flex:1;min-width:130px" />
      <input id="bd-m" class="finp" type="month" value="${esc(ym)}" style="width:150px" />
      <button class="fbtn pri" data-a="bdAdd">+ Lưu ngân sách</button>
    </div>
  </div>
  <div class="fp"><div class="fp-t">Danh sách ngân sách (${ym})</div>
    ${list.length ? `<table class="f-tbl"><thead><tr><th>Danh mục</th><th>Ngân sách</th><th>Đã chi</th><th>Còn lại</th><th>Tiến độ</th><th></th></tr></thead><tbody>${rows}</tbody></table>`
      : `<p class="mute" style="padding:10px 0">Chưa có ngân sách nào cho tháng ${ym}. Hãy thêm ở trên (tự khớp theo Danh mục chi tiêu thực tế).</p>`}
  </div>`;
}

export function vaultAction(a, t) {
  if (a === "vtAdd") {
    const name = v("vt-n"), target = parseFloat(v("vt-t")), saved = parseFloat(v("vt-s") || "0"), deadline = v("vt-d");
    if (!name) { alert("Vui lòng nhập tên quỹ."); return "skip"; }
    if (!(target > 0)) { alert("Mục tiêu phải lớn hơn 0."); return "skip"; }
    if (isNaN(saved) || saved < 0) { alert("Số tiền đã có không hợp lệ."); return "skip"; }
    (f().vaults || (f().vaults = [])).push({ id: uid(), name, target, saved, deadline });
    return true;
  }
  if (a === "vtDeposit") {
    const vt = (f().vaults || []).find(x => x.id === t.dataset.id);
    if (!vt) return "skip";
    const raw = prompt(`Nạp thêm vào quỹ "${vt.name}" (VNĐ):`, "500000");
    if (raw === null) return "skip";
    const add = parseFloat(raw);
    if (!(add > 0)) { alert("Số tiền nạp phải lớn hơn 0."); return "skip"; }
    vt.saved = (+vt.saved || 0) + add;
    return true;
  }
  if (a === "vtDel") {
    if (!confirm("Xóa quỹ tiết kiệm này?")) return "skip";
    f().vaults = (f().vaults || []).filter(x => x.id !== t.dataset.id);
    return true;
  }
}

export function vaultsView() {
  const list = f().vaults || [];
  const totalSaved = list.reduce((s, x) => s + (+x.saved || 0), 0);
  const totalTarget = list.reduce((s, x) => s + (+x.target || 0), 0);
  const rows = list.map(x => {
    const sv = +x.saved || 0, tg = +x.target || 0;
    const pct = tg > 0 ? Math.min(100, Math.round((sv / tg) * 100)) : 0;
    return `<tr>
      <td><b>${esc(x.name)}</b>${x.deadline ? `<div class="mute" style="font-size:12px">Hạn: ${esc(x.deadline)}</div>` : ""}</td>
      <td>${vnd(sv)} / ${vnd(tg)}</td>
      <td style="min-width:140px"><div class="bar" style="height:8px"><i style="width:${pct}%;background:${sv >= tg ? "#10b981" : "#6366f1"}"></i></div><small class="mute">${pct}%</small></td>
      <td style="white-space:nowrap"><button class="fbtn" data-a="vtDeposit" data-id="${x.id}">+ Nạp</button> <button class="fbtn" data-a="vtDel" data-id="${x.id}">Xóa</button></td>
    </tr>`;
  }).join("");

  return `<div class="f-g3" style="margin-bottom:14px">
    <div class="fp"><div class="fp-t">Số quỹ đang có</div><div class="fp-n">${list.length}</div></div>
    <div class="fp"><div class="fp-t">Tổng đã trích</div><div class="fp-n f-pos">${vnd(totalSaved)}</div></div>
    <div class="fp"><div class="fp-t">Tổng mục tiêu</div><div class="fp-n">${vnd(totalTarget)}</div></div>
  </div>
  <div class="fp" style="margin-bottom:14px">
    <div class="fp-t">Tạo quỹ tiết kiệm mới</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
      <input id="vt-n" class="finp" placeholder="Tên quỹ (vd: Quỹ khẩn cấp, Mua xe)" style="flex:2;min-width:160px" />
      <input id="vt-t" class="finp" type="number" min="1" placeholder="Mục tiêu (VNĐ)" style="flex:1;min-width:120px" />
      <input id="vt-s" class="finp" type="number" min="0" placeholder="Đã có (VNĐ)" style="flex:1;min-width:110px" />
      <input id="vt-d" class="finp" type="date" style="width:145px" />
      <button class="fbtn pri" data-a="vtAdd">+ Tạo quỹ</button>
    </div>
  </div>
  <div class="fp"><div class="fp-t">Danh sách quỹ tiết kiệm</div>
    ${list.length ? `<table class="f-tbl"><thead><tr><th>Quỹ</th><th>Đã có / Mục tiêu</th><th>Tiến độ</th><th></th></tr></thead><tbody>${rows}</tbody></table>`
      : `<p class="mute" style="padding:10px 0">Chưa có quỹ tiết kiệm nào. Hãy tạo quỹ đầu tiên ở trên.</p>`}
  </div>`;
}
