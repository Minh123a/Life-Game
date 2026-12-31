// FUNDS = Quỹ & Mục tiêu (gộp WISHLIST). Mỗi việc cần tiền là một dòng; bấm vào mới hiện chi tiết. Số dư tính từ sổ, không sửa tay.
import { state } from "../store.js";
import { esc } from "../views.js";
import { vnd, short, fmtDateVN } from "./finData.js";
import { todayStr } from "./engine.js";
import { fundTotals, fundMonth, fundBalance, goalPlan, gifts, paidIn, ymOf, amt, isFundSpend, fundIdOf, isGoal, isOpen, isSaving, ready, assetValue, interest, GIFT_FUND, MOVE_TAG, GROUP_FUNDS, SAVING_FUNDS, parentOf, waitingFor, depositOf, deposits, unassigned } from "./finCalc.js";
import { moneyUi, openBtn, placeName, plannedIn, fundOptions, byOrder } from "./finMoney.js";
import { mini, who, fundBadge, monthBar } from "./finPresent.js";

const n = x => Number(x) || 0;
const money = x => (x ? vnd(x) : "—");
const sum = a => a.reduce((s, x) => s + n(x), 0);
export const fundsUi = { month: "" };

function logLine(l) {
  const dep = depositOf(l);
  const out = n(l.amount) < 0, way = l.accountId ? `từ ${placeName(l.accountId)}${l.toAccountId ? ` sang ${placeName(l.toAccountId)}` : ""}` : "";
  if (String(l.note || "").startsWith(MOVE_TAG)) return `<div class="fd-tx"><span>${fmtDateVN(l.date)} · Chuyển ${esc(l.note.slice(MOVE_TAG.length).trim())}</span><b>${out ? "" : "+"}${vnd(l.amount)}</b></div>`;
  return `<div class="fd-tx"><span>${fmtDateVN(l.date)} · ${who(l.person)}${out ? " · Bù vượt ngân sách" : " đóng"}${way ? ` · ${esc(way)}` : ""}${dep ? " và gửi tiết kiệm" : ""}${(dep || l).note ? ` · ${esc((dep || l).note)}` : ""}</span><b class="${out ? "fhv-neg" : "fhv-pos"}">${out ? "" : "+"}${vnd(l.amount)}</b><span>${out ? "" : openBtn(dep ? "dep" : "log", l.id, "Sửa") + " "}<button type="button" class="fhv-btn sm bad" data-a="hvmDelLog" data-id="${esc(l.id)}">Xóa</button></span></div>`;
}
const spendLine = t => `<div class="fd-tx"><span>${fmtDateVN(t.date)} · ${who(t.payer || t.actor)} ${t.type === "Trả nợ" ? "trả nợ" : "chi"} · ${esc(t.content)}</span><b class="fhv-neg">-${vnd(amt(t))}</b><button type="button" class="fhv-btn sm" data-a="finTab" data-t="history">Mở HISTORY</button></div>`;

const act = (a, id, t, c = "sm") => `<button type="button" class="fhv-btn ${c}" data-a="${a}" data-id="${esc(id)}">${t}</button>`;
/** Một dòng quỹ/mục tiêu: tên và số chính, thanh tiến độ, một dòng phụ. */
const row = (key, name, right, bar, sub, detail) => {
  const open = moneyUi.open[key];
  return `<div class="gf-item"><div class="gf-row" data-a="hvmToggle" data-k="${esc(key)}" role="button" tabindex="0" aria-expanded="${!!open}"><div class="pm-row"><b>${open ? "▾" : "▸"} ${name}</b><span>${right}</span></div>${bar}<small>${sub}</small></div>${open ? `<div class="gf-detail">${detail()}</div>` : ""}</div>`;
};
const bar = (pct, c) => `<div class="fhv-bar"><i class="${c}" style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>`;
const fold = (key, title, right, body) => `<div class="fhv-card gf-fold"><div class="pm-row gf-row" data-a="hvmToggle" data-k="${key}" role="button" tabindex="0" aria-expanded="${!!moneyUi.open[key]}"><b>${moneyUi.open[key] ? "▾" : "▸"} ${title}</b><span>${right}</span></div>${moneyUi.open[key] ? `<div class="gf-body">${body()}</div>` : ""}</div>`;

function ledger(f, x) {
  const all = [...(f.fundLogs || []).filter(l => l.fundId === x.id && n(l.amount)).map(l => [l.date, logLine(l)]), ...f.historyTx.filter(h => isFundSpend(h) && fundIdOf(h) === x.id).map(h => [h.date, spendLine(h)])].sort((a, b) => String(b[0]).localeCompare(String(a[0])));
  const key = "all_" + x.id, open = moneyUi.open[key];
  return all.length ? all.slice(0, open ? 999 : 5).map(i => i[1]).join("") + (all.length > 5 ? `<button type="button" class="fhv-btn sm" data-a="hvmToggle" data-k="${esc(key)}">${open ? "Thu gọn" : `Xem đủ ${all.length} lần`}</button>` : "") : `<p class="pm-note">Chưa có lần đóng hay chi nào.</p>`;
}
/* Danh sách khoản gửi: ngày - tiền gốc - lãi suất = lãi mỗi tháng = lãi mỗi ngày */
const depInt = o => interest(o.p, o.r, o.date, o.e, o.m);
const rate = r => `${String(n(r)).replace(".", ",")}%/năm`;
function depLine(o) {
  const i = depInt(o);
  return `<div class="fd-tx gf-dep ${o.c ? "off" : ""}"><span><b>${fmtDateVN(o.date)}</b> · <b>${vnd(o.p)}</b> · ${rate(o.r)}${o.c ? `<br>Đã rút ${fmtDateVN(o.c)}` : `<br>= <b class="fhv-pos">${vnd(i.month)}</b>/tháng = <b class="fhv-pos">${vnd(i.day)}</b>/ngày`}<small>${[o.person ? `${o.person} gửi` : esc(o.name || ""), o.e && !o.c ? `đáo hạn ${fmtDateVN(o.e)}, nhận ${vnd(i.final)}` : "", esc(o.note || "")].filter(Boolean).join(" · ")}</small></span>${openBtn(o.k, o.id, "Sửa")}</div>`;
}
const depNow = (f, id) => { const a = deposits(f, id).filter(o => !o.c); return { list: a, p: sum(a.map(o => o.p)), month: sum(a.map(o => depInt(o).month)), day: sum(a.map(o => depInt(o).day)) }; };
function depBlock(f, x) {
  const all = deposits(f, x.id), t = depNow(f, x.id); if (!all.length && !SAVING_FUNDS.includes(x.id)) return "";
  return `<div class="gf-deps"><div class="pm-row"><b>Khoản gửi tiết kiệm</b>${openBtn("dep", "", "+ Khoản gửi", "sm ok", `data-f="${esc(x.id)}"`)}</div>${all.map(depLine).join("") || `<p class="pm-note">Chưa có khoản gửi nào.</p>`}${t.list.length ? `<div class="gf-sum">Đang gửi <b>${vnd(t.p)}</b> · lãi <b>${vnd(t.month)}</b>/tháng · <b>${vnd(t.day)}</b>/ngày</div>` : ""}</div>`;
}
const depSub = (f, id) => { const t = depNow(f, id); return t.list.length ? `gửi ${short(t.p)}, lãi ${short(t.month)}/tháng` : ""; };
const addBtn = x => openBtn("log", "", "+ Góp tiền", "sm ok", `data-f="${esc(x.id)}"`);

export function renderFunds() {
  const f = state.finance, today = todayStr(), ym = f.filters.month || today.slice(0, 7), logs = f.fundLogs || [], mo = `Tháng ${+ym.slice(5)}`;
  const live = f.funds.filter(isOpen), goals = live.filter(x => isGoal(x) && !parentOf(x)), monthly = live.filter(x => !isGoal(x) && x.id !== GIFT_FUND).sort(byOrder);
  const RANK = { Cao: 0, "Trung bình": 1, "Thấp": 2 };
  const month = live.map(x => fundMonth(f, x, ym, today)), all = k => sum(month.map(m => m[k]));

  const monthlyRow = x => {
    const t = fundTotals(f, x), wait = waitingFor(f, x), m = fundMonth(f, x, ym, today), part = (p, a, q) => `${p} ${short(a)}${q ? ` / ${short(q)}` : ""}`;
    return row("f_" + x.id, esc(x.name), `có <b class="${t.balance < 0 ? "fhv-neg" : ""}">${short(t.balance)}</b>${n(x.target) > 0 ? ` / ${short(x.target)}` : ""}`, m.quota ? bar(m.paid / m.quota * 100, m.status === "full" ? "ok" : m.status === "late" ? "bad" : "warn") : "",
      [wait ? `Bắt đầu khi xong ${esc(wait.name)}` : m.quota || m.paid ? `${mo}: ${part("Hiếu", m.h, m.qh)} · ${part("Vi", m.v, m.qv)}${m.status === "full" ? " · đã đủ" : m.status === "late" ? " · quá hạn" : ""}` : "Chưa đặt số tiền góp", depSub(f, x.id)].filter(Boolean).join(" · "),
      () => `<div class="pm-btns">${addBtn(x)}${openBtn("fund", x.id, "Sửa")}${t.balance > 0 ? openBtn("move", x.id, "Rút, chuyển") : ""}</div>${depBlock(f, x)}<p class="pm-note">${esc([].concat(x.details || []).join(" · "))}</p><p class="pm-note">Đã góp ${vnd(t.contributed)}, đã dùng ${vnd(t.used)}.</p>${ledger(f, x)}`);
  };
  const itemLine = k => { const own = fundBalance(f, k); return `<div class="fd-tx"><span>${esc(k.name)}${k.hold ? " · tạm hoãn" : ""}${k.deadline ? ` · hạn ${fmtDateVN(k.deadline).slice(3)}` : ""}${own > 0 ? ` · có riêng ${short(own)}` : ""}</span><b>${n(k.target) ? short(k.target) : "chưa có giá"}</b><span>${openBtn("done", k.id, "Đã chi")} ${openBtn("fund", k.id, "Sửa")}</span></div>`; };
  const goalRow = x => {
    const g = goalPlan(f, x, today), group = GROUP_FUNDS.includes(x.id), plan = plannedIn(x), sub = x.hold ? "Tạm hoãn" : !g.target ? "Chưa đặt số tiền cần" : g.missing <= 0 ? "Đã đủ tiền" : [`còn thiếu ${short(g.missing)}`, x.deadline ? `${g.late ? "quá hạn" : "hạn"} ${fmtDateVN(x.deadline).slice(3)}` : "", g.perMonth ? `cần ${short(g.perMonth)}/tháng` : ""].filter(Boolean).join(" · ");
    return row("f_" + x.id, `${esc(x.name)}${x.priority === "Cao" ? ` <span class="fhv-badge gray">Ưu tiên</span>` : ""}`, `<b>${short(g.have)}</b>${g.target ? ` / ${short(g.target)}` : ""}`, bar(g.pct, g.target && g.missing <= 0 ? "ok" : g.late ? "bad" : "warn"), `${g.target ? `<b>${g.pct}%</b> · ` : ""}${sub}${g.items.length ? ` · ${g.items.length} món` : ""}`,
      () => `<div class="pm-btns">${addBtn(x)}${group ? openBtn("fund", "", "+ Món", "sm", `data-t="goal" data-f="${x.id}"`) : openBtn("done", x.id, "Hoàn thành")}${openBtn("fund", x.id, "Sửa")}${fundBalance(f, x) > 0 ? openBtn("move", x.id, "Rút, chuyển") : ""}</div>${x.note ? `<p class="pm-note">${esc(x.note)}</p>` : ""}${g.items.length ? g.items.map(itemLine).join("") : group ? `<p class="pm-note">Dành cho: ${esc([].concat(x.details || []).join(", "))}. Bấm "+ Món" để thêm từng món và giá.</p>` : ""}${depBlock(f, x)}
        ${plan.length ? `<div class="fhv-alert info"><span>Quỹ này đang gom chung ${plan.length} mục tiêu: ${esc(plan.map(p => p.name).join(", "))}.</span>${act("hvmSplit", x.id, "Tách thành từng mục tiêu")}</div>` : ""}${ledger(f, x)}`);
  };
  const gs = gifts(f), owe = sum(gs.map(g => g.left)), left = gs.filter(g => g.left > 0), gx = f.funds.find(x => x.id === GIFT_FUND);
  const giftLine = g => `<div class="fd-tx"><span><b>${esc(g.t.content)}</b> · ${fmtDateVN(g.t.date)}${g.back ? ` · đã mừng lại ${vnd(g.back)}` : ""}</span><b>${vnd(amt(g.t))}</b><span>${g.left > 0 ? openBtn("back", g.t.id, "Mừng lại") : `<span class="fhv-badge ok">Xong</span>`} ${openBtn("gift", g.t.id, "Sửa")}</span></div>`;
  const giftRow = row("gift", esc(gx?.name || "Mừng cưới"), `giữ <b>${short(gx ? fundBalance(f, gx) : 0)}</b>`, "", gs.length ? `${gs.length} người mừng · còn nợ ${left.length} người, ${short(owe)}${depSub(f, GIFT_FUND) ? ` · ${depSub(f, GIFT_FUND)}` : ""}` : "Ghi tiền mừng nhận được để sau này mừng lại",
    () => `<div class="pm-btns">${openBtn("gift", "", "+ Tiền mừng", "sm ok")}</div>${gx ? depBlock(f, gx) : ""}${[...left, ...gs.filter(g => g.left <= 0)].slice(0, moneyUi.open.giftAll ? 999 : 10).map(giftLine).join("")}${gs.length > 10 ? `<button type="button" class="fhv-btn sm" data-a="hvmToggle" data-k="giftAll">${moneyUi.open.giftAll ? "Thu gọn" : `Xem đủ ${gs.length} người`}</button>` : ""}<p class="pm-note">Tiền mừng là khoản phải mừng lại nên không tính vào thu nhập. Lãi khi gửi tiết kiệm mới là thu.</p>`);

  const done = f.funds.filter(x => x.done && !x.archived), plans = goals.map(x => goalPlan(f, x, today)), need = sum(plans.map(g => g.target)), have = sum(plans.map(g => g.have));
  const doneBody = () => done.map(x => { const b = fundBalance(f, x), cost = sum(f.historyTx.filter(t => String(x.historyId || "").split(",").includes(t.id)).map(amt)) || n(x.target);
    return `<div class="fd-tx"><span><b>${esc(x.name)}</b>${x.done.length > 1 ? ` · ${fmtDateVN(x.done)}` : ""}${b > 0 ? ` · còn dư ${vnd(b)}` : ""}</span><b>${vnd(cost)}</b><span>${b > 0 ? openBtn("move", x.id, "Rút, chuyển") + " " : ""}${act("hvmReopen", x.id, "Mở lại")}</span></div>`; }).join("");

  const year = f.filters.fundYear || ym.slice(0, 4), pick = live.some(x => x.id === f.filters.fundPick) ? f.filters.fundPick : "";
  const ids = pick ? [pick] : f.funds.map(x => x.id), paid = (m, p) => sum(ids.map(id => paidIn(f, id, m, p)));
  const list = Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, "0")}`);
  const monthsBody = () => {
    const years = [...new Set([today.slice(0, 4), year, ...logs.map(l => ymOf(l).slice(0, 4))])].filter(Boolean).sort().reverse();
    const rows = list.filter(m => paid(m) || m === today.slice(0, 7) || fundsUi.month === m).map(m => {
      const open = fundsUi.month === m, a = logs.filter(l => ymOf(l) === m && ids.includes(l.fundId) && n(l.amount) > 0 && !String(l.note || "").startsWith(MOVE_TAG));
      return `<tr class="fd-month" data-a="hvFundMonth" data-m="${m}" tabindex="0"><td>${open ? "▾" : "▸"} Tháng ${+m.slice(5)}</td><td class="num">${money(paid(m, "Hiếu"))}</td><td class="num">${money(paid(m, "Vi"))}</td><td class="num"><b>${money(paid(m))}</b></td></tr>
        ${open ? `<tr class="fd-detail"><td colspan="4">${a.map(l => `<small>${esc(f.funds.find(x => x.id === l.fundId)?.name || "")}</small>${logLine(l)}`).join("") || "Chưa có lần đóng nào."}</td></tr>` : ""}`;
    }).join("");
    return `<div class="pm-btns"><select class="fhv-in" data-hf="fundPick" aria-label="Quỹ"><option value="">Mọi quỹ và mục tiêu</option>${fundOptions(pick).map(([id, t]) => `<option value="${esc(id)}" ${id === pick ? "selected" : ""}>${esc(t)}</option>`).join("")}</select><select class="fhv-in" data-hf="fundYear" aria-label="Năm">${years.map(y => `<option ${y === year ? "selected" : ""}>${y}</option>`).join("")}</select></div>
      <table class="fhv-tbl pm-tbl"><thead><tr><th>Tháng</th><th class="num pm-h">Hiếu</th><th class="num pm-v">Vi</th><th class="num">Tổng</th></tr></thead><tbody>${rows}</tbody><tfoot><tr class="pm-strong"><td>Cả năm</td>${["Hiếu", "Vi", null].map(p => `<td class="num">${money(sum(list.map(m => paid(m, p))))}</td>`).join("")}</tr></tfoot></table>`;
  };

  const loose = unassigned(f).length, books = f.assets.filter(a => ready(a) && isSaving(a));
  const dep = depNow(f).list, savingBody = () => (dep.filter(o => o.k === "dep").map(o => `<div><small>${esc(f.funds.find(x => x.id === o.fundId)?.name || "")}</small>${depLine(o)}</div>`).join("") + books.map(a => {
    const g = assetValue(f, a), i = interest(g, a.rate, a.startDate, a.maturityDate, a.method), fd = f.funds.find(x => x.id === a.fundId), line = (l, v) => `<div class="pm-line"><span>${l}</span><b>${v}</b></div>`;
    return `<div class="pm-saving"><div class="pm-row"><b>${esc(a.name)}</b>${openBtn("asset", a.id, "Sửa lãi suất")}</div><small>${fd ? `Thuộc ${esc(fd.name)}` : "Không thuộc quỹ nào"}</small>
      ${line("Tiền gốc", vnd(g))}${line("Lãi suất năm", `${String(n(a.rate)).replace(".", ",")}%`)}${line("Lãi dự kiến một tháng", vnd(i.month))}${line("Lãi dự kiến một ngày", vnd(i.day))}${line(a.maturityDate ? `Gốc và lãi đến ${fmtDateVN(a.maturityDate)}` : "Gốc và lãi sau 1 năm", vnd(i.final))}</div>`;
  }).join("") || `<p class="pm-note">Chưa có khoản gửi nào. Mở Quỹ 3, Quỹ 5 hoặc Quỹ 10 để thêm.</p>`) + `${openBtn("asset", "", "+ Sổ tiết kiệm")}<p class="pm-note">Lãi chỉ là dự kiến. Khi nhận lãi, ghi một khoản Thu với danh mục Lãi.</p>`;

  return `<div class="fd pm">${monthBar(ym)}
    <div class="pm-kpis pm-k3">${mini("Tổng tiền đang để dành", vnd(sum(live.map(x => fundBalance(f, x))) + sum(done.map(x => fundBalance(f, x)))), "Đã nằm trong tài khoản, tiết kiệm")}${mini(`Đã góp tháng ${+ym.slice(5)}`, vnd(all("paid")), all("quota") ? `trên ${vnd(all("quota"))} cần góp` : "Chưa đặt mức góp")}${mini("Mục tiêu", need ? `${Math.floor(have / need * 100)}%` : "—", need ? `${short(have)} / ${short(need)}` : "Chưa có mục tiêu")}</div>
    <div class="pm-two"><div class="fhv-card"><h3 class="fhv-card-title">Mục tiêu${openBtn("fund", "", "+ Mục tiêu", "sm pri", `data-t="goal"`)}</h3>${[...goals].sort((a, b) => byOrder(a, b) || !!a.hold - !!b.hold || (RANK[a.priority] ?? 1) - (RANK[b.priority] ?? 1) || String(a.deadline || "9").localeCompare(String(b.deadline || "9"))).map(goalRow).join("") || `<div class="fhv-empty">Chưa có mục tiêu nào.</div>`}${giftRow}</div>
    <div class="fhv-card"><h3 class="fhv-card-title">Quỹ hằng tháng<span class="pm-btns">${openBtn("batch", "", `Đóng ${mo.toLowerCase()}`, "sm pri")}${openBtn("fund", "", "+ Quỹ")}</span></h3>${monthly.map(monthlyRow).join("") || `<div class="fhv-empty">Chưa có quỹ nào.</div>`}${loose ? `<p class="pm-note gf-loose">Có ${loose} khoản chi đã ghi nhưng chưa trừ quỹ nào. ${openBtn("apply", "", "Xem trước")}</p>` : ""}</div></div>
    ${fold("s_month", "Ai đã góp bao nhiêu", `năm ${esc(year)}: ${short(sum(list.map(m => paid(m))))}`, monthsBody)}
    ${fold("s_save", "Tiền gửi tiết kiệm", dep.length ? `${short(sum(dep.map(o => o.p)))}, lãi ${short(sum(dep.map(o => depInt(o).month)))}/tháng` : "chưa có", savingBody)}
    ${done.length ? fold("s_done", "Đã hoàn thành", `${done.length} mục tiêu`, doneBody) : ""}</div>`;
}
