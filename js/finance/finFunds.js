// FUNDS = Quỹ & Mục tiêu (gộp WISHLIST). Mỗi việc cần tiền là một dòng; bấm vào mới hiện chi tiết. Số dư tính từ sổ, không sửa tay.
import { state } from "../store.js";
import { esc } from "../views.js";
import { vnd, short, fullMoney, fmtDateVN } from "./finData.js";
import { todayStr } from "./engine.js";
import { fundTotals, fundMonth, fundBalance, goalPlan, gifts, paidIn, ymOf, amt, isFundSpend, fundIdOf, isGoal, isOpen, isSaving, ready, assetValue, interest, isOldPay, GIFT_FUND, MOVE_TAG, GROUP_FUNDS, PARENT_FUNDS, targetOf, itemsOf, quotaOf, SAVING_FUNDS, parentOf, waitingFor, depositOf, deposits, unassigned } from "./finCalc.js";
import { moneyUi, openBtn, placeName, plannedIn, fundOptions, byOrder, cardFunds } from "./finMoney.js";
import { lossBox, mini, who, fundBadge, monthBar } from "./finPresent.js";

const n = x => Number(x) || 0;
const cell = x => (x ? short(x) : "—");
const sum = a => a.reduce((s, x) => s + n(x), 0);
export const fundsUi = { month: "" };

function logLine(l) {
  const dep = depositOf(l);
  const out = n(l.amount) < 0, way = l.accountId ? `từ ${placeName(l.accountId)}${l.toAccountId ? ` sang ${placeName(l.toAccountId)}` : ""}` : "";
  if (String(l.note || "").startsWith(MOVE_TAG)) return `<div class="fd-tx"><span>${fmtDateVN(l.date)} · Chuyển ${esc(l.note.slice(MOVE_TAG.length).trim())}</span><b>${out ? "" : "+"}${vnd(l.amount)}</b></div>`;
  return `<div class="fd-tx"><span>${fmtDateVN(l.date)} · ${who(l.person)}${out ? " · Bù vượt ngân sách" : " đóng"}${way ? ` · ${esc(way)}` : ""}${dep ? " và gửi tiết kiệm" : ""}${(dep || l).note ? ` · ${esc((dep || l).note)}` : ""}</span><b class="${out ? "fhv-neg" : "fhv-pos"}">${out ? "" : "+"}${vnd(l.amount)}</b><span>${out || isOldPay(l) ? "" : openBtn(dep ? "dep" : "log", l.id, "Sửa") + " "}<button type="button" class="fhv-btn sm bad" data-a="hvmDelLog" data-id="${esc(l.id)}">Xóa</button></span></div>`;
}
const spendLine = t => `<div class="fd-tx"><span>${fmtDateVN(t.date)} · ${who(t.payer || t.actor)} ${t.type === "Trả nợ" ? "trả nợ" : "chi"} · ${esc(t.content)}</span><b class="fhv-neg">-${vnd(amt(t))}</b><button type="button" class="fhv-btn sm" data-a="finTab" data-t="history">Mở HISTORY</button></div>`;

const act = (a, id, t, c = "sm") => `<button type="button" class="fhv-btn ${c}" data-a="${a}" data-id="${esc(id)}">${t}</button>`;
/** Một dòng quỹ/mục tiêu: tên và số chính, thanh tiến độ, một dòng phụ. */
const row = (key, name, have, bar, sub, detail, side = "") => {
  const id = key === "gift" ? GIFT_FUND : key.slice(2), step = (d, t, l) => `<button type="button" class="fhv-btn sm" data-a="hvmMove" data-id="${esc(id)}" data-d="${d}" aria-label="${l}">${t}</button>`;
  if (moneyUi.open.sort) side = `<span class="pm-btns gf-step">${step(-1, "↑", "Chuyển lên")}${step(1, "↓", "Chuyển xuống")}</span>`;
  const open = moneyUi.open[key];
  return `<div class="gf-item"><div class="gf-row" data-a="hvmToggle" data-k="${esc(key)}" role="button" tabindex="0" aria-expanded="${!!open}"><div class="pm-row"><b>${open ? "▾" : "▸"} ${name}</b>${side}</div><div class="gf-have">Đang có ${have}</div>${bar}<div class="gf-sub">${sub}</div></div>${open ? `<div class="gf-detail">${detail()}</div>` : ""}</div>`;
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
const depSub = (f, id) => { const t = depNow(f, id); return t.list.length ? `<span class="gf-line">Đang gửi <b>${short(t.p)}</b>, lãi <b class="fhv-pos">${short(t.month)}</b>/tháng</span>` : ""; };
const addBtn = x => openBtn("log", "", "+ Góp tiền", "sm ok", `data-f="${esc(x.id)}"`);

export function renderFunds() {
  const f = state.finance, today = todayStr(), ym = f.filters.month || today.slice(0, 7), logs = f.fundLogs || [], mo = `Tháng ${+ym.slice(5)}`;
  const live = f.funds.filter(isOpen), goalCard = cardFunds(true), goals = goalCard.filter(x => x.id !== GIFT_FUND), monthly = cardFunds(false);
  const month = live.map(x => fundMonth(f, x, ym, today)), all = k => sum(month.map(m => m[k]));

  const monthlyRow = x => {
    const t = fundTotals(f, x), wait = waitingFor(f, x), m = fundMonth(f, x, ym, today), aim = targetOf(f, x), items = PARENT_FUNDS.includes(x.id) ? itemsOf(f, x.id) : [], part = (p, a, q) => `<span class="gf-who ${p === "Vi" ? "v" : "h"}"><em>${p} đóng</em><b>${short(a)}</b>${q ? ` / ${short(q)}` : ""}</span>`;
    return row("f_" + x.id, esc(x.name), `<b class="${t.balance < 0 ? "fhv-neg" : ""}">${short(t.balance)}</b>${aim ? ` / ${short(aim)}` : ""}`, m.quota ? bar(m.paid / m.quota * 100, m.status === "full" ? "ok" : m.status === "late" ? "bad" : "warn") : "",
      `${wait ? `<span>Bắt đầu khi xong ${esc(wait.name.split(" – ")[0])}</span>` : m.quota || m.paid ? part("Hiếu", m.h, m.qh) + part("Vi", m.v, m.qv) : "<span>Chưa đặt số tiền góp</span>"}${depSub(f, x.id)}`,
      () => `<div class="pm-btns">${addBtn(x)}${openBtn("fund", x.id, "Sửa")}${t.balance > 0 ? openBtn("move", x.id, "Rút, chuyển") : ""}</div>${depBlock(f, x)}<p class="pm-note">${esc(fullMoney([].concat(x.details || []).join(" · ")))}</p>${items.map(k => itemLine(k)).join("")}<p class="pm-note">Đã góp ${vnd(t.contributed)}, đã dùng ${vnd(t.used)}.</p>${ledger(f, x)}`, !wait && m.quota ? fundBadge(m.status) : "");
  };
  const itemLine = k => { const own = fundBalance(f, k); return `<div class="fd-tx"><span>${esc(k.name)}${k.hold ? " · tạm hoãn" : ""}${k.deadline ? ` · hạn ${fmtDateVN(k.deadline).slice(3)}` : ""}${own > 0 ? ` · có riêng ${short(own)}` : ""}</span><b>${n(k.target) ? short(k.target) : "chưa có giá"}</b><span>${openBtn("done", k.id, "Đã chi")} ${openBtn("fund", k.id, "Sửa")}</span></div>`; };
  const goalRow = x => {
    const g = goalPlan(f, x, today), group = GROUP_FUNDS.includes(x.id), plan = plannedIn(x), sub = x.hold ? "Tạm hoãn" : !g.target ? "Chưa đặt số tiền cần" : g.missing <= 0 ? "Đã đủ tiền" : [`Còn thiếu <b>${short(g.missing)}</b>`, x.deadline ? `${g.late ? "quá hạn" : "hạn"} ${fmtDateVN(x.deadline).slice(3)}` : "", g.perMonth ? `cần ${short(g.perMonth)}/tháng` : ""].filter(Boolean).join(", ");
    return row("f_" + x.id, `${esc(x.name)}${x.priority === "Cao" ? ` <span class="fhv-badge gray">Ưu tiên</span>` : ""}`, `<b>${short(g.have)}</b>${g.target ? ` / ${short(g.target)}` : ""}`, bar(g.pct, g.target && g.missing <= 0 ? "ok" : g.late ? "bad" : "warn"), `<span>${sub}</span>${g.items.length ? `<span>${g.items.length} món</span>` : ""}`,
      () => `<div class="pm-btns">${addBtn(x)}${group ? openBtn("fund", "", "+ Món", "sm", `data-t="goal" data-f="${x.id}"`) : openBtn("done", x.id, "Hoàn thành")}${openBtn("fund", x.id, "Sửa")}${fundBalance(f, x) > 0 ? openBtn("move", x.id, "Rút, chuyển") : ""}</div>${x.note ? `<p class="pm-note">${esc(x.note)}</p>` : ""}${g.items.length ? g.items.map(itemLine).join("") : group ? `<p class="pm-note">Dành cho: ${esc([].concat(x.details || []).join(", "))}. Bấm "+ Món" để thêm từng món và giá.</p>` : ""}${depBlock(f, x)}
        ${plan.length ? `<div class="fhv-alert info"><span>Quỹ này đang gom chung ${plan.length} mục tiêu: ${esc(plan.map(p => p.name).join(", "))}.</span>${act("hvmSplit", x.id, "Tách thành từng mục tiêu")}</div>` : ""}${ledger(f, x)}`, g.target ? `<b>${g.pct}%</b>` : "");
  };
  const gs = gifts(f), owe = sum(gs.map(g => g.left)), left = gs.filter(g => g.left > 0), gx = f.funds.find(x => x.id === GIFT_FUND);
  const giftLine = g => `<div class="fd-tx"><span><b>${esc(g.t.content)}</b> · ${fmtDateVN(g.t.date)}${g.back ? ` · đã mừng lại ${vnd(g.back)}` : ""}</span><b>${vnd(amt(g.t))}</b><span>${g.left > 0 ? openBtn("back", g.t.id, "Mừng lại") : `<span class="fhv-badge ok">Xong</span>`} ${openBtn("gift", g.t.id, "Sửa")}</span></div>`;
  const giftRow = row("gift", esc(gx?.name || "Mừng cưới"), `<b>${short(gx ? fundBalance(f, gx) : 0)}</b>`, "", gs.length ? `<span>${gs.length} người mừng</span><span>Còn phải mừng lại ${left.length} người, <b>${short(owe)}</b></span>${depSub(f, GIFT_FUND)}` : "<span>Ghi tiền mừng nhận được để sau này mừng lại</span>",
    () => `<div class="pm-btns">${openBtn("gift", "", "+ Tiền mừng", "sm ok")}</div>${gx ? depBlock(f, gx) : ""}${[...left, ...gs.filter(g => g.left <= 0)].slice(0, moneyUi.open.giftAll ? 999 : 10).map(giftLine).join("")}${gs.length > 10 ? `<button type="button" class="fhv-btn sm" data-a="hvmToggle" data-k="giftAll">${moneyUi.open.giftAll ? "Thu gọn" : `Xem đủ ${gs.length} người`}</button>` : ""}<p class="pm-note">Tiền mừng là khoản phải mừng lại nên không tính vào thu nhập. Lãi khi gửi tiết kiệm mới là thu.</p>`);

  const hidden = f.funds.filter(x => x.archived), done = f.funds.filter(x => x.done && !x.archived), plans = goals.map(x => goalPlan(f, x, today)), need = sum(plans.map(g => g.target)), have = sum(plans.map(g => g.have));
  const doneBody = () => done.map(x => { const b = fundBalance(f, x), cost = sum(f.historyTx.filter(t => String(x.historyId || "").split(",").includes(t.id)).map(amt)) || n(x.target);
    return `<div class="fd-tx"><span><b>${esc(x.name)}</b>${x.done.length > 1 ? ` · ${fmtDateVN(x.done)}` : ""}${b > 0 ? ` · còn dư ${vnd(b)}` : ""}</span><b>${vnd(cost)}</b><span>${b > 0 ? openBtn("move", x.id, "Rút, chuyển") + " " : ""}${act("hvmReopen", x.id, "Mở lại")}</span></div>`; }).join("");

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
  // Bảng mức đóng mỗi tháng của từng quỹ
  const quotaCard = () => {
    const rows = [...live].filter(x => x.id !== GIFT_FUND).sort(byOrder).map(x => ({ x, h: quotaOf(f, x, "Hiếu"), v: quotaOf(f, x, "Vi"), wait: waitingFor(f, x) })).filter(o => o.h + o.v || monthly.includes(o.x));
    return `<div class="fhv-card"><h3 class="fhv-card-title">Mức đóng mỗi tháng</h3><table class="fhv-tbl pm-tbl gf-quota"><thead><tr><th>Quỹ</th><th class="num pm-h">Hiếu/tháng</th><th class="num pm-v">Vi/tháng</th><th class="num">Tổng/tháng</th></tr></thead><tbody>
      ${rows.map(o => `<tr class="${o.wait ? "gf-wait" : ""}"><td>${esc(o.x.name)}${o.wait ? `<small>Bắt đầu khi xong ${esc(o.wait.name.split(" – ")[0])}</small>` : ""}</td><td class="num">${short(o.h)}</td><td class="num">${short(o.v)}</td><td class="num"><b>${short(o.h + o.v)}</b></td></tr>`).join("")}</tbody></table></div>`;
  };

  const others = f.assets.filter(a => ready(a) && !isSaving(a));
  const assetBody = () => `<div class="gf-sum"><b>Tiết kiệm</b></div>${savingBody()}<div class="gf-sum"><b>Vàng, bạc, tài sản khác</b></div>${others.map(a => `<div class="fd-tx"><span>${esc(a.name)}<small>${esc([a.type, a.owner, a.qty].filter(Boolean).join(" · "))}</small></span><b>${vnd(assetValue(f, a))}</b>${openBtn("asset", a.id, "Sửa")}</div>`).join("") || `<p class="pm-note">Chưa có.</p>`}${lossBox(f)}<div class="pm-btns">${openBtn("asset", "", "+ Tài sản", "sm", `data-t="Vàng"`)}${openBtn("paste", "", "Dán từ bảng")}</div>`;
  const loose = unassigned(f).length, books = f.assets.filter(a => ready(a) && isSaving(a));
  const dep = depNow(f).list, savingBody = () => (dep.filter(o => o.k === "dep").map(o => `<div><small>${esc(f.funds.find(x => x.id === o.fundId)?.name || "")}</small>${depLine(o)}</div>`).join("") + books.map(a => {
    const g = assetValue(f, a), i = interest(g, a.rate, a.startDate, a.maturityDate, a.method), fd = f.funds.find(x => x.id === a.fundId), line = (l, v) => `<div class="pm-line"><span>${l}</span><b>${v}</b></div>`;
    return `<div class="pm-saving"><div class="pm-row"><b>${esc(a.name)}</b>${openBtn("asset", a.id, "Sửa lãi suất")}</div><small>${fd ? `Thuộc ${esc(fd.name)}` : "Không thuộc quỹ nào"}</small>
      ${line("Tiền gốc", vnd(g))}${line("Lãi suất năm", `${String(n(a.rate)).replace(".", ",")}%`)}${line("Lãi dự kiến một tháng", vnd(i.month))}${line("Lãi dự kiến một ngày", vnd(i.day))}${line(a.maturityDate ? `Gốc và lãi đến ${fmtDateVN(a.maturityDate)}` : "Gốc và lãi sau 1 năm", vnd(i.final))}</div>`;
  }).join("") || `<p class="pm-note">Chưa có khoản gửi nào. Mở Quỹ 3, Quỹ 5 hoặc Quỹ 10 để thêm.</p>`) + `${openBtn("asset", "", "+ Sổ tiết kiệm")}<p class="pm-note">Lãi chỉ là dự kiến. Khi nhận lãi, ghi một khoản Thu với danh mục Lãi.</p>`;

  const sortBtn = `<button type="button" class="fhv-btn sm" data-a="hvmToggle" data-k="sort">${moneyUi.open.sort ? "Xong" : "Sắp xếp"}</button>`;
  return `<div class="fd pm">${monthBar(ym)}
    <div class="pm-kpis pm-k3">${mini("Tổng tiền đang để dành", vnd(sum(live.map(x => fundBalance(f, x))) + sum(done.map(x => fundBalance(f, x)))), "Đã nằm trong tài khoản, tiết kiệm")}${mini(`Đã góp tháng ${+ym.slice(5)}`, vnd(all("paid")), all("quota") ? `trên ${vnd(all("quota"))} cần góp` : "Chưa đặt mức góp")}${mini("Mục tiêu", need ? `${Math.floor(have / need * 100)}%` : "—", need ? `${short(have)} / ${short(need)}` : "Chưa có mục tiêu")}</div>
    <div class="gf-tables">${quotaCard()}</div>
    <div class="pm-two"><div class="fhv-card"><h3 class="fhv-card-title">Mục tiêu<span class="pm-btns">${sortBtn}${openBtn("fund", "", "+ Mục tiêu", "sm pri", `data-t="goal"`)}</span></h3>${goalCard.map(x => (x.id === GIFT_FUND ? giftRow : goalRow(x))).join("")}</div>
    <div class="fhv-card"><h3 class="fhv-card-title">Quỹ hằng tháng<span class="pm-btns">${openBtn("batch", "", `Đóng ${mo.toLowerCase()}`, "sm pri")}${sortBtn}${openBtn("fund", "", "+ Quỹ")}</span></h3>${monthly.map(monthlyRow).join("") || `<div class="fhv-empty">Chưa có quỹ nào.</div>`}${loose ? `<p class="pm-note gf-loose">Có ${loose} khoản chi đã ghi nhưng chưa trừ quỹ nào. ${openBtn("apply", "", "Xem trước")}</p>` : ""}</div></div>
    ${fold("s_month", "Ai đã góp bao nhiêu", `năm ${esc(year)}: ${short(sum(list.map(m => paid(m))))}`, () => `<div class="gf-tables">${monthCard()}</div>`)}
    ${fold("s_save", "Tài sản", short(sum(dep.map(o => o.p)) + sum(others.map(a => assetValue(f, a)))), assetBody)}
    ${done.length ? fold("s_done", "Đã hoàn thành", `${done.length} mục tiêu`, doneBody) : ""}
    ${hidden.length ? fold("s_hide", "Đã ẩn", `${hidden.length} mục`, () => hidden.map(x => `<div class="fd-tx"><span><b>${esc(x.name)}</b></span><b>${n(x.target) ? short(x.target) : ""}</b><span>${act("hvmShow", x.id, "Hiện lại")}</span></div>`).join("")) : ""}</div>`;
}
