// HOME DASHBOARD (v2.13.0) — bản giao diện mới, dùng LẠI toàn bộ dữ liệu/hàm của store. Không đổi logic.
// Hàm cũ renderDashboard() trong views.js vẫn còn nguyên (đổi 1 dòng ở app.js là quay lại bản cũ).
import { MODULES, EXP_PER_LEVEL, shown } from "../data.js";
import { state, charLevel, charExp, modLevel, questsDone, badges, rank, status, power, achPoints, streak, todayExp } from "../store.js";
import { esc } from "../views.js";
import { renderToday } from "../home/todayView.js";
import { vnNow } from "../weather/clock.js";
import { statCard, sectionHeader, progressBar, animatedNumber, chartContainer } from "./components.js";
import { widget } from "./widgets.js";

const pc = r => Math.round(Math.max(0, Math.min(1, r)) * 100);
const allQuests = () => Object.values(state.modules).flatMap(m => m.quests || []);
const greet = () => { const m = vnNow().minutes; return m < 300 ? ["🌙", "Khuya rồi"] : m < 660 ? ["🌅", "Chào buổi sáng"] : m < 780 ? ["☀️", "Chào buổi trưa"] : m < 1080 ? ["🌤", "Chào buổi chiều"] : m < 1320 ? ["🌆", "Chào buổi tối"] : ["🌙", "Khuya rồi"]; };
const shortDate = d => { const p = String(d || "").split("-"); return p.length === 3 ? `${p[2]}/${p[1]}` : esc(d); };
// tiến độ huy hiệu: phản chiếu đúng công thức của store.badges() (chỉ đọc)
const badgeCount = b => Math.min(b.n, b.kind === "quests" ? (b.mod ? state.modules[b.mod]?.quests || [] : allQuests()).filter(q => q.done).length : b.kind === "level" ? charLevel() : Object.values(state.modules).flatMap(m => m.notes || []).length);

function expChart() { // EXP 7 ngày gần nhất, tính từ state.history (cùng cách tính ngày với todayExp/streak)
  const WD = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"], days = [];
  for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = d.toISOString().slice(0, 10); days.push({ k, wd: WD[new Date(k + "T00:00:00Z").getUTCDay()], v: state.history.filter(h => h.date === k).reduce((n, h) => n + (h.exp || 0), 0) }); }
  const total = days.reduce((n, d) => n + d.v, 0), max = Math.max(20, ...days.map(d => d.v)), base = 150, maxH = 118;
  const bars = days.map((d, i) => { const h = d.v ? Math.max(6, d.v / max * maxH) : 3, x = 14 + i * 58;
    return `<g><rect class="ds-bar ${i === 6 ? "now" : ""} ${d.v ? "" : "zero"}" style="--i:${i}" x="${x}" y="${base - h}" width="32" height="${h}" rx="7" fill="${d.v ? "url(#dsg)" : "rgba(255,255,255,.07)"}"/>${d.v ? `<text x="${x + 16}" y="${base - h - 6}" text-anchor="middle" class="ds-bv">${d.v}</text>` : ""}<text x="${x + 16}" y="${base + 18}" text-anchor="middle" class="ds-bl ${i === 6 ? "now" : ""}">${d.wd}</text></g>`; }).join("");
  const svg = `<svg viewBox="0 0 420 172" role="img" aria-label="EXP 7 ngày gần nhất: tổng ${total}"><defs><linearGradient id="dsg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A78BFA"/><stop offset="1" stop-color="#8B9CFB" stop-opacity=".55"/></linearGradient></defs><line x1="6" x2="414" y1="${base}" y2="${base}" stroke="rgba(255,255,255,.10)"/>${bars}</svg>`;
  return { total, html: chartContainer("", svg + (total ? "" : `<div class="mute" style="text-align:center;margin-top:4px">Chưa có EXP trong 7 ngày qua — hoàn thành một quest để bắt đầu.</div>`)) };
}

export function renderHome() {
  const c = state.character, lv = charLevel(), ex = charExp(), rk = rank(), st = status();
  const pend = MODULES.flatMap(m => state.modules[m.id].quests.map((q, i) => ({ q, i, m })).filter(x => !x.q.done));
  const mods = MODULES.filter(m => !["character", "achievement"].includes(m.id));
  const cards = mods.filter(m => shown(state, m.id));
  const [gi, gt] = greet(), tot = allQuests().length, ch = expChart();
  const kpi = (l, v) => `<div class="kpi"><small>${l}</small><b>${v}</b></div>`;
  const vit = (l, v, r, ok) => `<div class="ds-vit"><div class="ds-vit-h"><span>${l}</span><b>${v}</b></div>${progressBar(r * 100, { ok })}</div>`;

  const hero = `<div class="panel hero2 sky-hero">
    <div id="sky-bg-slot"></div><div id="sky-info-slot"></div>
    <div class="av" data-a="nav" data-n="character">${c.image ? `<img src="${esc(c.image)}" alt="" onerror="this.remove()"/>` : esc(c.avatar)}<span class="lvb">${lv}</span></div>
    <div style="flex:1;min-width:230px">
      <div class="ds-eyebrow">${gi} ${gt}</div>
      <h1 style="margin:0">${esc(c.name)} <span class="rk">${rk.title}</span></h1>
      <div class="mute">Rank ${rk.rank} · ${esc(c.className)} · ${esc(c.chapter)}</div>
      <div class="mute" style="display:flex;justify-content:space-between;margin-top:14px"><span>TIẾN TRÌNH LEVEL</span><span>${ex}/${EXP_PER_LEVEL} EXP</span></div><div class="bar"><i style="width:${Math.min(100, ex / EXP_PER_LEVEL * 100)}%"></i></div>
    </div>
    <div class="kpis">${kpi("POWER", animatedNumber(power(), { key: "h-power" }))}${kpi("STREAK", animatedNumber(streak(), { key: "h-streak", suffix: " ngày" }))}${kpi("KỶ LUẬT", animatedNumber(pc(st.prog), { key: "h-disc", suffix: "%" }))}${kpi("THÀNH TỰU", animatedNumber(achPoints(), { key: "h-pts", suffix: " pts" }))}</div>
  </div>`;

  const stats = `${sectionHeader("Tổng quan", "Số liệu tính từ dữ liệu thật của các module")}<div class="ds-stats ds-stagger">
    ${statCard("EXP hôm nay", animatedNumber(todayExp(), { key: "s-exp", prefix: "+" }), { sub: `Level ${lv} · ${ex}/${EXP_PER_LEVEL} EXP` })}
    ${statCard("Quest đã xong", animatedNumber(questsDone(), { key: "s-done" }), { sub: `trên tổng ${tot} quest` })}
    ${statCard("Chuỗi ngày", animatedNumber(streak(), { key: "s-streak", suffix: " ngày" }), { sub: "ngày liên tiếp hoàn thành quest" })}
    ${statCard("Quest đang chờ", animatedNumber(pend.length, { key: "s-pend" }), { sub: pend.length ? "đang trong Active Campaigns" : "chưa có quest chờ" })}
  </div>`;

  const quick = widget("quick", "Ghi nhanh", `<div class="form" style="margin-top:0"><input id="qc-t" class="in" placeholder="Việc cần làm hoặc ghi chú..."/>
      <select id="qc-m" class="in" style="max-width:150px">${mods.map(m => `<option value="${m.id}">${m.name}</option>`).join("")}</select></div>
    <div class="form"><button class="btn pri" data-a="quick" data-k="quest">+ Quest</button><button class="btn" data-a="quick" data-k="note">+ Ghi chú</button><button class="btn" data-a="quick" data-k="journal">+ Nhật ký</button></div>`);

  const withQ = mods.map(m => { const q = state.modules[m.id].quests, d = q.filter(x => x.done).length; return { m, n: q.length, d }; }).filter(x => x.n).sort((a, b) => b.n - a.n).slice(0, 5);
  const progress = widget("progress", "Tiến độ", `<div class="ds-vits">${vit("❤ HP", st.hp, st.hpR)}${vit("✦ MP", st.mp, st.mpR)}${vit("Tiến độ tổng", pc(st.prog) + "%", st.prog, st.prog >= 1)}</div>
    <div class="ds-sub">Theo module</div>${withQ.map(x => `<div class="ds-mrow"><span>${x.m.icon} ${x.m.name}</span><div>${progressBar(x.d / x.n * 100, { ok: x.d === x.n })}</div><b>${x.d}/${x.n}</b></div>`).join("") || `<p class="mute">Chưa có quest nào để tính tiến độ theo module.</p>`}`);

  const chart = widget("chart", "EXP 7 ngày", ch.html, { head: `<span class="ds-chip">${ch.total} EXP</span>`, sub: "Tính từ lịch sử hoàn thành quest" });

  const camp = widget("camp", `Active Campaigns (${pend.length})`, pend.slice(0, 6).map(x => `<div class="ds-q"><label><input type="checkbox" data-a="toggle" data-m="${x.m.id}" data-i="${x.i}"/> <span>${esc(x.q.title)}</span> <small class="mute">${x.m.icon} ${x.m.name}</small></label><span class="ds-chip">+${x.q.exp}</span></div>`).join("") || `<p class="mute">Chưa có quest nào. Thêm ở ô "Ghi nhanh" để bắt đầu.</p>`);

  const tl = widget("timeline", "Hoạt động gần đây", state.history.length ? `<ol class="ds-tl">${state.history.slice(0, 6).map(h => `<li><i></i><div><b>${esc(h.text)}</b><small>${shortDate(h.date)}${h.exp ? ` · +${h.exp} EXP` : ""}</small></div></li>`).join("")}</ol>` : `<p class="mute">Chưa có hoạt động.</p>`);

  const B = badges().map(b => ({ ...b, p: badgeCount(b) })), got = B.filter(b => b.got), lock = B.filter(b => !b.got).sort((a, b) => b.p / b.n - a.p / a.n);
  const ach = widget("ach", "Thành tựu", `<div class="ds-achs">${[...got.slice(-2), ...lock.slice(0, 4 - Math.min(2, got.length))].map(b => `<div class="ds-ach ${b.got ? "got" : ""}"><span class="ds-ach-i">${b.got ? "🏅" : "🔒"}</span><div><b>${esc(b.name)}</b><small>${esc(b.desc)}</small>${b.got ? "" : `${progressBar(b.p / b.n * 100)}<small>${b.p}/${b.n}</small>`}</div><span class="ds-chip">${b.pts} pts</span></div>`).join("")}</div>`,
    { head: `<span class="ds-chip">${got.length}/${B.length}</span><a class="ds-more" data-a="nav" data-n="achievement">Xem tất cả</a>` });

  const grid = `${sectionHeader("Life OS", "Các module của bạn")}<div class="ds-mods ds-stagger">${cards.map(m => { const q = state.modules[m.id].quests, d = q.filter(x => x.done).length;
    return `<div class="ds-glass ds-hover ds-mod" data-a="nav" data-n="${m.id}"><b>${m.icon} ${m.name} <small>${m.vn}</small></b><span class="mute">Level ${modLevel(m.id)} · ${q.length - d} quest chờ</span>${progressBar(q.length ? d / q.length * 100 : 0, { ok: q.length > 0 && d === q.length })}</div>`; }).join("")}</div>`;

  return `<div class="dash ds-home">${hero}${renderToday()}${stats}<div class="ds-cols"><div class="ds-col">${quick}${progress}${chart}${camp}</div><div class="ds-col">${tl}${ach}</div></div>${grid}</div>`;
}
