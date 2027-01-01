// CHI TIẾT MỘT QUỸ, THIẾT LẬP QUỸ và LỊCH SỬ ĐÓNG GÓP, hiện trong cửa sổ mở từ trang tổng quát (finBoard.js). Số dư tính từ sổ, không sửa tay.
import { state } from "../store.js";
import { esc } from "../views.js";
import { vnd, short, fullMoney, fmtDateVN } from "./finData.js";
import { todayStr } from "./engine.js";
import { fundTotals, fundMonth, fundBalance, goalPlan, gifts, paidIn, ymOf, amt, isFundSpend, fundIdOf, isGoal, isOpen, interest, isOldPay, GIFT_FUND, MOVE_TAG, GROUP_FUNDS, PARENT_FUNDS, targetOf, itemsOf, SAVING_FUNDS, waitingFor, depositOf, deposits, unassigned } from "./finCalc.js";
import { moneyUi, placeName, plannedIn, fundOptions, byOrder, cardFunds } from "./finMoney.js";
import { bar, empty, num, openBtn, txRow, who } from "./finUi.js";
import { logRow } from "./finDrill.js";

const n = x => Number(x) || 0;
const cell = x => (x ? short(x) : "—");
const sum = a => a.reduce((s, x) => s + n(x), 0);
export const fundsUi = { month: "" };

function logLine(l) {
  const dep = depositOf(l);
  const out = n(l.amount) < 0, way = l.accountId ? `từ ${placeName(l.accountId)}${l.toAccountId ? ` sang ${placeName(l.toAccountId)}` : ""}` : "";
  if (String(l.note || "").startsWith(MOVE_TAG)) return `<div class="fd-tx"><span>${fmtDateVN(l.date)}&ensp;Chuyển ${esc(l.note.slice(MOVE_TAG.length).trim())}</span><b>${out ? "" : "+"}${vnd(l.amount)}</b></div>`;
  return `<div class="fd-tx"><span>${fmtDateVN(l.date)}&ensp;${who(l.person)}${out ? " bù vượt ngân sách" : " đóng"}${way ? `, ${esc(way)}` : ""}${dep ? " và gửi tiết kiệm" : ""}${(dep || l).note ? `, ${esc((dep || l).note)}` : ""}</span><b class="${out ? "fhv-neg" : "fhv-pos"}">${out ? "" : "+"}${vnd(l.amount)}</b><span>${out || isOldPay(l) ? "" : openBtn(dep ? "dep" : "log", l.id, "Sửa") + " "}<button type="button" class="fhv-btn sm bad" data-a="hvmDelLog" data-id="${esc(l.id)}">Xóa</button></span></div>`;
}
const spendLine = t => `<div class="fd-tx"><span>${fmtDateVN(t.date)}&ensp;${who(t.payer || t.actor)} ${t.type === "Trả nợ" ? "trả nợ" : "chi"}: ${esc(t.content)}</span><b class="fhv-neg">-${vnd(amt(t))}</b>${openBtn("tx", t.id, "Sửa")}</div>`;

const act = (a, id, t, c = "sm") => `<button type="button" class="fhv-btn ${c}" data-a="${a}" data-id="${esc(id)}">${t}</button>`;
export function fundLedger(f, x) {
  const all = [...(f.fundLogs || []).filter(l => l.fundId === x.id && n(l.amount)).map(l => [l.date, logLine(l)]), ...f.historyTx.filter(h => isFundSpend(h) && fundIdOf(h) === x.id).map(h => [h.date, spendLine(h)])].sort((a, b) => String(b[0]).localeCompare(String(a[0])));
  const key = "all_" + x.id, open = moneyUi.open[key];
  return all.length ? all.slice(0, open ? 999 : 5).map(i => i[1]).join("") + (all.length > 5 ? `<button type="button" class="fhv-btn sm" data-a="hvmToggle" data-k="${esc(key)}">${open ? "Thu gọn" : `Xem đủ ${all.length} lần`}</button>` : "") : `<p class="pm-note">Chưa có lần đóng hay chi nào.</p>`;
}
/* Danh sách khoản gửi: ngày - tiền gốc - lãi suất = lãi mỗi tháng = lãi mỗi ngày */
const depInt = o => interest(o.p, o.r, o.date, o.e, o.m);
const rate = r => `${String(n(r)).replace(".", ",")}%/năm`;
export function depLine(o) {
  const i = depInt(o);
  return `<div class="fd-tx gf-dep ${o.c ? "off" : ""}"><span><b>${fmtDateVN(o.date)}</b> · <b>${vnd(o.p)}</b> · ${rate(o.r)}${o.c ? `<br>Đã rút ${fmtDateVN(o.c)}` : `<br>= <b class="fhv-pos">${vnd(i.month)}</b>/tháng = <b class="fhv-pos">${vnd(i.day)}</b>/ngày`}<small>${[o.person ? `${o.person} gửi` : esc(o.name || ""), o.e && !o.c ? `đáo hạn ${fmtDateVN(o.e)}, nhận ${vnd(i.final)}` : "", esc(o.note || "")].filter(Boolean).join(", ")}</small></span>${openBtn(o.k, o.id, "Sửa")}</div>`;
}
export const depNow = (f, id) => { const a = deposits(f, id).filter(o => !o.c); return { list: a, p: sum(a.map(o => o.p)), month: sum(a.map(o => depInt(o).month)), day: sum(a.map(o => depInt(o).day)) }; };
function depBlock(f, x) {
  const all = deposits(f, x.id), t = depNow(f, x.id); if (!all.length && !SAVING_FUNDS.includes(x.id)) return "";
  return `<div class="gf-deps"><div class="pm-row"><b>Khoản gửi tiết kiệm</b>${openBtn("dep", "", "+ Khoản gửi", "sm ok", `data-f="${esc(x.id)}"`)}</div>${all.map(depLine).join("") || `<p class="pm-note">Chưa có khoản gửi nào.</p>`}${t.list.length ? `<div class="gf-sum">Đang gửi <b>${vnd(t.p)}</b> · lãi <b>${vnd(t.month)}</b>/tháng · <b>${vnd(t.day)}</b>/ngày</div>` : ""}</div>`;
}

const cells = list => `<div class="gf-cells">${list.map(([l, v]) => `<div><em>${l}</em>${v}</div>`).join("")}</div>`;
/** Một món nằm trong Quỹ 5 đến 9. */
const itemLine = (f, k) => { const own = fundBalance(f, k); return `<div class="fd-tx"><span>${num(esc(k.name), { t: "fund", id: k.id })}${k.hold ? " · tạm hoãn" : ""}${k.deadline ? ` · hạn ${fmtDateVN(k.deadline).slice(3)}` : ""}${own > 0 ? ` · có riêng ${short(own)}` : ""}</span><b>${n(k.target) ? short(k.target) : "chưa có giá"}</b><span>${openBtn("done", k.id, "Đã chi")} ${openBtn("fund", k.id, "Sửa")}</span></div>`; };
/** Mọi thứ của một quỹ hoặc mục tiêu: số chính, nút thao tác, khoản gửi, món bên trong, từng lần góp và chi. */
export function fundDetail(f, x) {
  if (x.id === GIFT_FUND) return giftDetail(f, x);
  const today = todayStr(), ym = f.filters.month || today.slice(0, 7), t = fundTotals(f, x), m = fundMonth(f, x, ym, today), goal = isGoal(x), group = GROUP_FUNDS.includes(x.id), g = goalPlan(f, x, today), aim = targetOf(f, x), wait = waitingFor(f, x), items = PARENT_FUNDS.includes(x.id) ? itemsOf(f, x.id) : [], plan = goal ? plannedIn(x) : [];
  const part = (a, q) => `<b>${short(a)}</b>${q ? `<small>/ ${short(q)}</small>` : ""}`, pay = [["Hiếu đóng", part(m.h, m.qh)], ["Vi đóng", part(m.v, m.qv)], [`Tháng ${+ym.slice(5)}`, part(m.paid, m.quota)]];
  const note = [x.hold ? "Tạm hoãn" : "", wait ? `Bắt đầu sau ${esc(wait.name.split(" – ")[0])}` : "", goal && x.deadline ? `${g.late ? "Quá hạn" : "Hạn"} ${fmtDateVN(x.deadline)}` : "", goal && g.perMonth ? `cần ${short(g.perMonth)}/tháng` : "", goal && x.priority === "Cao" ? "ưu tiên" : "", esc(x.note || "")].filter(Boolean).join(", ");
  return `<div class="pm-btns">${openBtn("log", "", "+ Góp tiền", "sm pri", `data-f="${esc(x.id)}"`)}${group ? openBtn("fund", "", "+ Món", "sm", `data-t="goal" data-f="${x.id}"`) : goal ? openBtn("done", x.id, "Hoàn thành") : ""}${openBtn("fund", x.id, goal ? "Sửa" : "Sửa mức đóng")}${t.balance > 0 ? openBtn("move", x.id, "Rút, chuyển") : ""}</div>
    ${cells([["Đang có", `<b class="${t.balance < 0 ? "fhv-neg" : ""}">${short(t.balance)}</b>`], ...(goal && !m.quota ? [] : pay), ...(aim ? [["Cần", `<b>${short(aim)}</b>`], ["Còn thiếu", `<b>${short(Math.max(0, aim - g.have))}</b>`]] : [])])}${aim ? bar(g.have / aim * 100, "ok") : ""}
    ${note ? `<p class="pm-note">${note}</p>` : ""}${depBlock(f, x)}${items.length ? `<h4>Các món</h4>${items.map(k => itemLine(f, k)).join("")}` : [].concat(x.details || []).length ? `<p class="pm-note">Dành cho: ${esc(fullMoney([].concat(x.details).join(", ")))}</p>` : ""}
    ${plan.length ? `<div class="fhv-alert info"><span>Quỹ này đang gom chung ${plan.length} mục tiêu: ${esc(plan.map(p => p.name).join(", "))}.</span>${act("hvmSplit", x.id, "Tách thành từng mục tiêu")}</div>` : ""}
    <h4>Góp và chi</h4>${fundLedger(f, x)}<p class="pm-note">Đã góp ${vnd(t.contributed)}${n(x.opening) ? `, gồm ${vnd(x.opening)} có trước khi ghi sổ` : ""}. Đã dùng ${vnd(t.used)}.</p>`;
}
/** Quỹ Mừng cưới: từng người đã mừng, còn phải mừng lại bao nhiêu. */
function giftDetail(f, x) {
  const gs = gifts(f), left = gs.filter(g => g.left > 0), due = x.deadline;
  const giftLine = g => `<div class="fd-tx"><span><b>${esc(g.t.content)}</b> · ${fmtDateVN(g.t.date)}${g.back ? ` · đã mừng lại ${vnd(g.back)}` : ""}</span><b>${vnd(amt(g.t))}</b><span>${g.left > 0 ? openBtn("back", g.t.id, "Mừng lại") : `<span class="fhv-badge ok">Xong</span>`} ${openBtn("gift", g.t.id, "Sửa")}</span></div>`;
  return `<div class="pm-btns">${openBtn("gift", "", "+ Tiền mừng", "sm pri")}${openBtn("giftdue", "", due ? `Hạn ${fmtDateVN(due)}` : "Đặt ngày trả")}</div>
    ${cells([["Đang có", `<b>${short(fundBalance(f, x))}</b>`], ["Phải mừng lại", `<b>${short(sum(gs.map(g => g.left)))}</b>`], ["Còn", `<b>${left.length} người</b>`], ["Đã nhận", `<b>${gs.length} người</b>`]])}
    ${depBlock(f, x)}${[...left, ...gs.filter(g => g.left <= 0)].slice(0, moneyUi.open.giftAll ? 999 : 10).map(giftLine).join("")}${gs.length > 10 ? `<button type="button" class="fhv-btn sm" data-a="hvmToggle" data-k="giftAll">${moneyUi.open.giftAll ? "Thu gọn" : `Xem đủ ${gs.length} người`}</button>` : ""}<p class="pm-note">Phải mừng lại nên không tính là thu.</p>`;
}
/** Thiết lập quỹ: thêm, xếp thứ tự, hiện lại mục đã ẩn. */
export function fundSetup(f) {
  const step = (id, d, t, l) => `<button type="button" class="fhv-btn sm" data-a="hvmMove" data-id="${esc(id)}" data-d="${d}" aria-label="${l}">${t}</button>`, hidden = f.funds.filter(x => x.archived && !x.done), loose = unassigned(f).length;
  const list = (t, a) => `<h4>${t}</h4>${a.map(x => `<div class="pm-line"><span><b>${esc(x.name)}</b></span><span class="pm-btns gf-step">${step(x.id, -1, "↑", "Chuyển lên")}${step(x.id, 1, "↓", "Chuyển xuống")}</span>${openBtn("fund", x.id, "Sửa")}</div>`).join("") || empty("Chưa có.")}`;
  return `<div class="pm-btns">${openBtn("fund", "", "+ Quỹ")}${openBtn("fund", "", "+ Mục tiêu", "sm", `data-t="goal"`)}${openBtn("catfund", "", "Loại chi nào trừ quỹ nào")}${openBtn("income", "", "Thu nhập tham chiếu")}</div>
    ${loose ? `<p class="pm-note gf-loose">${loose} khoản chi chưa trừ quỹ ${openBtn("apply", "", "Xem")}</p>` : ""}${list("Quỹ hằng tháng", cardFunds(false))}${list("Mục tiêu", cardFunds(true))}
    ${hidden.length ? `<details><summary>Đã ẩn (${hidden.length})</summary>${hidden.map(x => `<div class="pm-line"><span><b>${esc(x.name)}</b></span><b>${n(x.target) ? short(x.target) : ""}</b>${act("hvmShow", x.id, "Hiện lại")}</div>`).join("")}</details>` : ""}`;
}
/** Lịch sử: ai đã góp bao nhiêu từng tháng, và mọi lần đóng, rút, chi từ quỹ. */
export function fundHistory(f) {
  const today = todayStr(), ym = f.filters.month || today.slice(0, 7), logs = f.fundLogs || [], live = f.funds.filter(isOpen), monthly = cardFunds(false), need = sum(cardFunds(true).filter(x => x.id !== GIFT_FUND).map(x => goalPlan(f, x, today).target));
  const year = f.filters.fundYear || ym.slice(0, 4), pick = live.some(x => x.id === f.filters.fundPick) ? f.filters.fundPick : "";
  const ids = pick ? [pick] : ["", ...f.funds.map(x => x.id)], paid = (m, p) => sum(ids.map(id => paidIn(f, id, m, p)));
  const list = Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, "0")}`);
  // Bảng đóng tiền theo tháng: từ tháng đầu tiên có đóng trong năm đến tháng 12, bấm vào một tháng để xem từng lần
  const monthCard = () => {
    const years = [...new Set([today.slice(0, 4), year, ...logs.map(l => ymOf(l).slice(0, 4))])].filter(Boolean).sort().reverse();
    const first = list.find(m => paid(m)) || (year === today.slice(0, 4) ? today.slice(0, 7) : list[0]), P = ["Hiếu", "Vi", null], ever = p => sum(logs.filter(l => ids.includes(l.fundId) && n(l.amount) > 0 && !String(l.note || "").startsWith(MOVE_TAG) && (!p || l.person === p)).map(l => l.amount));
    const aim = pick ? targetOf(f, f.funds.find(x => x.id === pick)) : need + sum(monthly.map(x => targetOf(f, x)));
    const rows = list.filter(m => m >= first).map(m => {
      const open = fundsUi.month === m, a = logs.filter(l => ymOf(l) === m && ids.includes(l.fundId) && n(l.amount) > 0 && !String(l.note || "").startsWith(MOVE_TAG));
      return `<tr class="fd-month" data-a="hvFundMonth" data-m="${m}" tabindex="0"><td>${m.slice(5)}/${m.slice(0, 4)}</td>${P.map(p => `<td class="num">${cell(paid(m, p))}</td>`).join("")}</tr>
        ${open ? `<tr class="fd-detail"><td colspan="4">${a.map(l => `<small>${esc(f.funds.find(x => x.id === l.fundId)?.name || "Lịch sử, không cộng vào quỹ")}</small>${logLine(l)}`).join("") || "Chưa có lần đóng nào."}</td></tr>` : ""}`;
    }).join("");
    return `<div class="pm-btns"><select class="fhv-in" data-hf="fundPick" aria-label="Quỹ"><option value="">Mọi quỹ</option>${fundOptions(pick).map(([id, t]) => `<option value="${esc(id)}" ${id === pick ? "selected" : ""}>${esc(t)}</option>`).join("")}</select><select class="fhv-in" data-hf="fundYear" aria-label="Năm">${years.map(y => `<option ${y === year ? "selected" : ""}>${y}</option>`).join("")}</select>${openBtn("paste", "", "Dán từ bảng")}</div>
      <div class="gf-total"><span>${who("Hiếu")} đã đóng<b>${cell(ever("Hiếu"))}</b></span><span>${who("Vi")} đã đóng<b>${cell(ever("Vi"))}</b></span><span>Tổng đã đóng<b>${cell(ever())}</b></span><span>Mục tiêu quỹ<b>${cell(aim)}</b></span></div>
      <table class="fhv-tbl pm-tbl"><thead><tr><th>Tháng</th><th class="num pm-h">Hiếu</th><th class="num pm-v">Vi</th><th class="num">Tổng</th></tr></thead><tbody>${rows}</tbody><tfoot><tr class="pm-strong"><td>Tổng</td>${P.map(p => `<td class="num">${cell(sum(list.map(m => paid(m, p))))}</td>`).join("")}</tr></tfoot></table>`;
  };
  // Mọi lần đóng, rút và chi từ quỹ, mới nhất ở trên
  const ledger = () => {
    const a = [...logs.filter(l => l.fundId && n(l.amount)).map(l => [l.date, () => logRow(l)]), ...f.historyTx.filter(t => isFundSpend(t) && fundIdOf(t)).map(t => [t.date, () => txRow(t)])].sort((x, y) => String(y[0]).localeCompare(String(x[0]))), all = moneyUi.open.flow;
    return a.length ? `${a.slice(0, all ? 9999 : 20).map(r => r[1]()).join("")}${a.length > 20 ? `<button type="button" class="fhv-btn sm" data-a="hvmToggle" data-k="flow">${all ? "Thu gọn" : `Xem đủ ${a.length} lần`}</button>` : ""}` : empty("Chưa có lần đóng hay chi nào.");
  };
  return `<div class="gf-tables">${monthCard()}</div><h4>Đóng, rút và chi</h4>${ledger()}`;
}
