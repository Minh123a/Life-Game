// Khối đầu trang PRESENT theo ảnh mẫu: 4 ô số, biểu đồ thu chi và giao dịch gần đây. Chỉ đọc dữ liệu, không ghi.
import { esc } from "../views.js";
import { vnd, fmtDateVN } from "./finData.js";
import { todayStr } from "./engine.js";
import { amt, typeOf, ymOf, monthSummary, monthsBack, shiftMonth } from "./finCalc.js";
import { icon } from "./finIcons.js";
import { mShort, num, openBtn } from "./finUi.js";

const pct = (now, was) => (was > 0 ? Math.round((now - was) / was * 100) : null);
const signed = p => `${p > 0 ? "+" : ""}${p}%`;
/** Dòng so với tháng trước. upGood: tăng là tốt (thu) hay xấu (chi). Không có tháng trước thì nói rõ. */
function versus(now, was, upGood) {
  const p = pct(now, was);
  if (p === null) return "Chưa có số tháng trước";
  return `<span class="${p === 0 ? "" : (p > 0) === upGood ? "rf-good" : "rf-bad"}">${signed(p)} so với tháng trước</span>`;
}
const card = (label, ic, value, sub) => `<section class="fhv-card rf-card"><div class="rf-top"><span>${label}</span>${icon(ic, 18)}</div><div class="rf-num">${value}</div><div class="rf-sub">${sub}</div></section>`;

export function statCards(f, w, ym) {
  const s = monthSummary(f, ym), was = monthSummary(f, shiftMonth(ym, -1));
  const free = w.hasAccounts ? num(vnd(w.free), { t: "free" }, w.free < 0 ? "fhv-neg" : "") : openBtn("wealth", "", "Khai báo số dư", "pri");
  const net = w.known && w.debtKnown ? `<span class="${w.net < 0 ? "rf-bad" : "rf-good"}">Tài sản ròng ${num(vnd(w.net), { t: "net" })}</span>` : "Tài sản ròng: chưa khai báo";
  const kept = s.income > 0 ? `<span class="${s.left < 0 ? "rf-bad" : "rf-good"}">Giữ được ${Math.round(s.left / s.income * 100)}% tiền thu</span>` : "Chưa ghi khoản thu";
  return `<div class="rf-cards">${card("Dùng được ngay", "wallet", free, net)}${card("Thu", "trending-up", num(vnd(s.income), { t: "in", ym }), versus(s.income, was.income, true))}${card("Chi", "receipt", num(vnd(s.expense), { t: "out", ym }), versus(s.expense, was.expense, false))}${card("Còn lại", "piggy-bank", `<b class="rf-num${s.left < 0 ? " fhv-neg" : ""}" style="margin:0">${vnd(s.left)}</b>`, kept)}</div>`;
}

const short = v => (Math.abs(v) >= 1e9 ? `${+(v / 1e9).toFixed(1)} tỷ` : Math.abs(v) >= 1e6 ? `${+(v / 1e6).toFixed(1)}tr` : `${Math.round(v / 1e3)}k`);
const W = 600, H = 200;
/** Đường cong mượt qua các điểm, không vượt ra ngoài giá trị của hai đầu đoạn. */
const curve = p => p.map(([x, y], i) => { if (!i) return `M${x},${y}`; const [a, b] = p[i - 1], m = (a + x) / 2; return `C${m},${b} ${m},${y} ${x},${y}`; }).join("");

function chartCard(f, ym, O) {
  const out = !!O.ch_out, bars = !!O.ch_bar, key = out ? "expense" : "income", yms = monthsBack(ym, 6);
  const cur = yms.map(m => monthSummary(f, m)[key]), old = yms.map(m => monthSummary(f, shiftMonth(m, -6))[key]);
  const total = cur.reduce((a, v) => a + v, 0), before = old.reduce((a, v) => a + v, 0), yoy = pct(total, before), good = p => (p === 0 ? "" : (p > 0) !== out ? "rf-good" : "rf-bad");
  const top = Math.max(1, ...cur, ...(before ? old : [])) * 1.12, x = i => i / 5 * W, y = v => H - v / top * H, path = curve(cur.map((v, i) => [x(i), y(v)]));
  const grid = [1, 2 / 3, 1 / 3, 0].map(k => k * top);
  const body = bars
    ? cur.map((v, i) => { const s = W / 6, l = i * s + s * .2; return `${before ? `<rect class="bar old" x="${l}" width="${s * .28}" y="${y(old[i])}" height="${H - y(old[i])}" rx="2"/>` : ""}<rect class="bar" x="${l + (before ? s * .32 : s * .15)}" width="${s * .28}" y="${y(v)}" height="${H - y(v)}" rx="2"/>`; }).join("")
    : `<defs><linearGradient id="rf-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3b82f6" stop-opacity=".32"/><stop offset="1" stop-color="#3b82f6" stop-opacity="0"/></linearGradient></defs><path d="${path}L${W},${H}L0,${H}Z" fill="url(#rf-fill)"/>${before ? `<path class="old" d="${curve(old.map((v, i) => [x(i), y(v)]))}"/>` : ""}<path class="cur" d="${path}"/>`;
  const pts = bars ? "" : yms.map((m, i) => `<span class="fx-pt" tabindex="0" style="left:${i / 5 * 100}%;top:${y(cur[i]) / H * 100}%"><span class="fx-tip"><b>Tháng ${mShort(m)}</b><span>${vnd(cur[i])}</span></span></span>`).join("");
  const seg = (k, on, a, b) => `<div class="rf-seg" role="group">${[[0, a], [1, b]].map(([v, t]) => `<button type="button" class="${+on === v ? "on" : ""}" aria-pressed="${+on === v}" data-a="hvmToggle" data-k="${k}" data-v="${v}">${t}</button>`).join("")}</div>`;
  const last = cur[5], prev = cur[4], mom = pct(last, prev);
  return `<section class="fhv-card rf-flow"><div class="rf-title">${out ? "Chi" : "Thu"} 6 tháng ${yoy === null ? "" : `<span class="rf-pill ${good(yoy)}">${signed(yoy)} so với 6 tháng trước</span>`}</div>
    <div class="rf-big"><b>${vnd(total)}</b>${before ? `6 tháng trước đó ${vnd(before)}` : ""}</div>
    <div class="rf-tools">${seg("ch_bar", bars, "Vùng", "Cột")}${seg("ch_out", out, "Thu", "Chi")}</div>
    <div class="rf-legend"><span><i></i>Tháng ${mShort(ym)}: <b>${vnd(last)}</b></span><span><i class="old"></i>Tháng ${mShort(yms[4])}: <b>${vnd(prev)}</b></span>${mom === null ? "" : `<span class="rf-pill ${good(mom)}">${signed(mom)}</span>`}</div>
    <div class="rf-chart">${grid.map(v => `<span class="rf-y" style="top:${y(v) / H * 100}%">${short(v)}</span>`).join("")}<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${grid.map(v => `<line class="grid" x1="0" x2="${W}" y1="${y(v)}" y2="${y(v)}"/>`).join("")}${body}</svg>${pts}</div>
    <div class="rf-x${bars ? " bars" : ""}">${yms.map(m => `<span>${mShort(m)}</span>`).join("")}</div></section>`;
}

function recentCard(f, ym) {
  const rows = (f.historyTx || []).filter(t => ymOf(t) <= ym).sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.createdAt || "").localeCompare(String(a.createdAt || ""))).slice(0, 7);
  const today = (f.historyTx || []).filter(t => String(t.date).slice(0, 10) === todayStr()).length;
  const row = t => { const type = typeOf(t), sign = type === "Thu" || type === "Vay" ? "+" : type === "Chuyển" ? "" : "−", who = t.actor === "Vi" ? "vi" : "hieu";
    return `<button type="button" class="rf-row" data-a="hvmOpen" data-k="tx" data-id="${esc(t.id)}"><img src="./assets/duo/${who}-face.webp" alt="${who === "vi" ? "Vi" : "Hiếu"}" width="44" height="44"><span><b>${esc(t.content || t.category)}</b><small>${esc(t.category)}</small></span><span class="rf-amt"><b class="${type === "Thu" ? "rf-good" : ""}">${sign}${vnd(amt(t))}</b><small>${fmtDateVN(t.date).slice(0, 5)}</small></span></button>`; };
  return `<section class="fhv-card rf-recent"><div class="rf-head2"><div class="rf-title">Giao dịch gần đây</div>${today ? `<span class="rf-pill" style="color:#60a5fa">+${today} hôm nay</span>` : ""}</div>
    <p class="rf-lead">Tháng ${mShort(ym)} có ${monthSummary(f, ym).rows.length} khoản.</p>${rows.map(row).join("") || `<p class="pm-note">Chưa ghi khoản nào.</p>`}</section>`;
}

export const flowRow = (f, ym, O) => `<div class="rf-main">${chartCard(f, ym, O)}${recentCard(f, ym)}</div>`;
