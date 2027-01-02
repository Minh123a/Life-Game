// KHU PHỐ TRONG FINANCE PRESENT — nối cảnh 3D với giờ, thời tiết và số liệu Finance. Khối này là DOM bền vững như nền trời cũ:
// app vẽ lại bằng innerHTML thì chỉ gắn lại, không dựng lại cảnh. Không có WebGL thì dùng nền trời cũ (weather/sky.js).
import { state, commit } from "../store.js";
import { vnd } from "../finance/finData.js";
import { esc } from "../views.js";
import { todayStr } from "../finance/engine.js";
import { bgHtml, scene } from "../weather/sky.js";
import { vnNow } from "../weather/clock.js";
import { streetData } from "./streetData.js";
import { skyLight, skyCss } from "./skyLight.js";
import { LOOKS } from "./people3d.js";
import { ZONES } from "./streetZones.js";

const SHOPS = ["gold", "silver", "saving", "invest", "rent"], FUNDS = ["f1", "f2"], GOALS = ["baby", "family", "upgrade"], PLACES = ["wedding", "home", "health", ...GOALS], IDS = [...SHOPS, ...PLACES, "hieu", "vi", ...FUNDS];
const ZONE_OF = { wedding: 0, home: 0, health: 2, baby: 2, family: 3, upgrade: 3 }, zoneOf = id => ZONE_OF[id] ?? 1;
const DONE = { wedding: "24/12/2026", home: "24/11/2026" };
const LOOK_KEY = "LIFE_GAME_STREET_LOOK";
const looks = () => { try { return JSON.parse(localStorage.getItem(LOOK_KEY)) || {}; } catch { return {}; } };
const NAME = { wedding: "Đám cưới", home: "Sửa nhà", health: "Sức khỏe", baby: "Sinh con", family: "Mua sắm gia đình", upgrade: "Nâng cấp", invest: "Đầu tư", gold: "Vàng", silver: "Bạc", saving: "Tiết kiệm", rent: "Cho thuê", hieu: "Hiếu", vi: "Vi", f1: "Quỹ 1", f2: "Quỹ 2" };
let root, canvas, flat, tags = {}, card, sumEl, monthEl, street = null, loading = false, dead = false, open = "", data = null, zone = 1, raf = 0, last = 0, t0 = 0, onScreen = true, env = { minutes: 720, wx: null }, slowMs = 0, slowN = 0;
const still = () => document.documentElement.dataset.fx === "reduced";
const sign = x => (x > 0 ? "+" : x < 0 ? "−" : "") + vnd(Math.abs(x));
const tone = x => (x > 0 ? "up" : x < 0 ? "down" : "");
const mon = ym => `${+ym.slice(5, 7)}/${ym.slice(0, 4)}`;

/* ---------- nhãn trên phố: chỉ tên và một con số ---------- */
function tagHtml(id) {
  const d = data[id], add = `<em class="st-add">Chưa có</em>`, u = `<i>/ngày</i>`;
  if (id === "hieu" || id === "vi") return d.src ? `<em class="up">${sign(d.day)}${u}</em>` : add;
  if (id === "rent" || id === "invest") return `<em class="st-soon">${d.left ? `Đang xây ${d.percent}%` : "Xây xong"}</em>`;
  if (DONE[id]) return `<em class="up">✓ ${DONE[id].slice(0, 5)}</em>`;
  if (id === "health") return `<em class="st-soon">Xem Health</em>`;
  if (GOALS.includes(id)) return !d.has ? add : `<em class="st-soon">${d.progress === null ? vnd(d.balance) : `${Math.floor(d.progress * 100)}%`}</em>`;
  if (FUNDS.includes(id)) return `<em class="st-soon">Thu tiền</em>`;
  if (id === "saving") return !d.has ? add : (d.day ? `<em class="up">${sign(d.day)}${u}</em>` : `<em>${vnd(d.principal)}</em>`) + (d.sofar ? `<small>Tổng lãi</small><em class="up">${sign(d.sofar)}</em>` : "");
  return !d.has ? add : d.diff === null ? `<em>${vnd(d.value)}</em>` : `<em class="${tone(d.diff)}">${sign(d.diff)}</em>`;
}
/* ---------- thẻ chi tiết khi bấm vào ---------- */
function cardHtml(id) {
  const d = data[id], row = (l, v, c = "") => `<div class="st-row"><span>${l}</span><b class="${c}">${v}</b></div>`;
  let rows = "", note = "", tab = "assets", go = "Xem ở Finance";
  if (id === "hieu" || id === "vi") {
    tab = "history"; go = d.src ? "Xem thu chi" : "Ghi lương";
    if (d.src) rows = row("Mỗi ngày", sign(d.day), "up") + row("Mỗi tháng", sign(d.month), "up");
    note = d.src === "tx" ? `Tiền công đã ghi tháng ${mon(d.ym)}, chia ${d.days} ngày công.` : d.src === "ref" ? `Theo thu nhập tham chiếu, chia ${d.days} ngày công. Ghi lương để có số thật.` : `Chưa ghi lương của ${NAME[id]}.`;
  } else if (DONE[id]) {
    rows = row("Đã xong", DONE[id]); note = id === "wedding" ? "Đám cưới của Hiếu và Vi." : "Nhà đã sửa xong."; go = "";
  } else if (id === "health") {
    note = "Phòng khám mở phần Health để xem chỗ đau và bài tập."; go = "Mở Health"; tab = "health";
  } else if (GOALS.includes(id)) {
    tab = "funds"; if (d.has) rows = row("Đang có", vnd(d.balance), d.balance < 0 ? "down" : "") + (d.target ? row("Mức cần", vnd(d.target)) + row("Đạt", `${Math.floor(d.progress * 100)}%`) : "");
    note = !d.has ? "Quỹ này đang ẩn hoặc chưa có." : d.target ? "Công trình cao dần theo số tiền trong quỹ." : "Đặt mức cần cho quỹ để công trình cao dần.";
  } else if (id === "rent" || id === "invest") {
    rows = row("Hoàn thành", `${d.percent}%`) + row("Tình trạng", d.left ? "Đang xây" : "Xây xong") + row("Dự kiến xong", `Tháng ${mon(d.from)}`) + (d.left ? row("Còn lại", `${d.left} ngày`) : ""); note = `% tính theo ngày, tạm coi khởi công từ tháng ${mon(d.start)}. Chưa có tiền nên chưa tính vào tiền thu.`; go = "";
  } else if (FUNDS.includes(id)) {
    tab = "funds"; if (d.has) rows = row(`Đã đóng tháng ${mon(d.ym)}`, d.quota ? `${vnd(d.paid)} / ${vnd(d.quota)}` : vnd(d.paid)) + row("Còn trong quỹ", vnd(d.balance), d.balance < 0 ? "down" : ""); note = "Nhân vật chỉ minh họa, không tự trừ tiền.";
  } else if (id === "saving") {
    if (d.has) rows = row("Mỗi ngày", sign(d.day), "up") + row("Mỗi tháng", sign(d.month), "up") + row("Tổng lãi đến hôm nay", sign(d.sofar), "up") + row("Tiền gốc", vnd(d.principal));
    note = !d.has ? "Chưa có khoản gửi nào." : [`Lãi dự kiến, chưa phải tiền đã nhận. ${d.count} khoản đang gửi.`, d.due ? `${d.due} khoản đã đáo hạn, không tính lãi tiếp.` : "", d.noDate ? `${d.noDate} khoản chưa ghi ngày gửi nên chưa cộng.` : "", d.noRate ? `${d.noRate} khoản chưa ghi lãi suất.` : ""].filter(Boolean).join(" "); if (!d.has) go = "Thêm khoản gửi";
  } else {
    if (d.has) rows = (d.diff === null ? "" : row(d.diff < 0 ? "Đang lỗ" : "Đang lời", sign(d.diff), tone(d.diff)) + row("Giá mua", vnd(d.cost))) + row("Giá hiện tại", vnd(d.value));
    note = !d.has ? `Chưa có ${NAME[id].toLowerCase()} nào.` : d.diff === null ? "Chưa ghi giá mua nên chưa biết lời lỗ." : `Tạm tính, chưa bán nên không cộng vào tiền kiếm được.${d.noCost ? ` ${d.noCost} món chưa ghi giá mua.` : ""}`; if (!d.has) go = `Thêm ${NAME[id].toLowerCase()}`;
  }
  const pick = id === "hieu" || id === "vi" ? `<div class="st-looks" role="group" aria-label="Chọn mẫu nhân vật">${LOOKS[id].map((l, i) => `<button type="button" data-st="look" data-i="${i}" aria-pressed="${(looks()[id] || 0) === i}">${l.name}</button>`).join("")}</div>` : "";
  return `<div class="st-card-h"><b>${esc(d.name || NAME[id])}</b><button type="button" data-st="close" aria-label="Đóng">✕</button></div>${pick}${rows}<p>${note}</p>${go ? `<button type="button" class="st-go" data-st="go" data-t="${tab}">${go}</button>` : ""}`;
}
/* Tiền công mỗi ngày, rồi Thu, Chi, Còn lại của đúng tháng đang xem ở PRESENT. */
const sumHtml = () => { const w = data.work;
  return `<small>Hiếu và Vi, mỗi ngày công</small>${w.has ? `<b>${sign(w.day)}</b>` : `<b class="none">Chưa có số</b><button type="button" class="st-go" data-st="go" data-t="history">Ghi lương</button>`}`; };
const monthHtml = () => { const m = data.total, li = (l, v, c = "") => `<div><span>${l}</span><b class="${c}">${v}</b></div>`;
  return `${li(`Thu tháng ${+m.ym.slice(5)}`, vnd(m.income), "up")}${li("Chi", vnd(m.expense))}${li("Còn lại", vnd(m.left), m.left < 0 ? "down" : "")}`; };

function setOpen(id, focus) {
  const was = open; open = id; card.hidden = !id; if (id) card.innerHTML = cardHtml(id);
  for (const k of IDS) tags[k].setAttribute("aria-expanded", String(k === id));
  zoom(); street?.setHot(id); if (still()) draw();
  if (focus && id) card.querySelector("[data-st=close]").focus({ preventScroll: true }); else if (focus && was) tags[was].focus({ preventScroll: true });
}
// Mở thẻ một cửa hàng thì máy quay tiến lại gần, các nhãn khác tạm ẩn
function zoom() { root.classList.toggle("st-zoom", !!street && [...SHOPS, ...PLACES].includes(open)); street?.focus(open, still()); }
function goTab(tab) { setOpen(""); if (tab === "health") { state.nav = "health"; commit(); window.scrollTo(0, 0); return; } state.nav = "finance"; state.finance.tab = tab; try { location.hash = `finance/${tab}`; } catch { /* bỏ qua */ } commit(); window.scrollTo(0, 0); }

function setZone(i) {
  zone = Math.max(0, Math.min(ZONES.length - 1, i)); if (open) setOpen("");
  root.dataset.zone = zone; for (const b of root.querySelectorAll("[data-st=zone]")) b.setAttribute("aria-pressed", String(+b.dataset.i === zone));
  street?.zone(zone, still()); if (still() || !active()) draw();
}
function wear(who, i) { const v = { ...looks(), [who]: i }; try { localStorage.setItem(LOOK_KEY, JSON.stringify(v)); } catch { /* bỏ qua */ } street?.dress(who, i); card.innerHTML = cardHtml(who); draw(); }
function build() {
  root = document.createElement("div"); root.className = "st-root";
  root.innerHTML = `<div class="st-flat"></div><canvas class="st-canvas" aria-hidden="true"></canvas><div class="st-shade"></div><div class="st-sum"></div><div class="st-month"></div><div class="st-zones" role="group" aria-label="Chọn khu">${ZONES.map((z, i) => `<button type="button" data-st="zone" data-i="${i}" aria-pressed="${i === 1}"><b>Khu ${i + 1}</b><span>${z.name}</span></button>`).join("")}</div>${IDS.map(id => `<button type="button" class="st-tag st-${id}" data-st="tag" data-id="${id}" aria-expanded="false"></button>`).join("")}<div class="st-card" role="dialog" aria-label="Chi tiết" hidden></div>`;
  canvas = root.querySelector("canvas"); flat = root.querySelector(".st-flat"); card = root.querySelector(".st-card"); sumEl = root.querySelector(".st-sum"); monthEl = root.querySelector(".st-month"); IDS.forEach(id => (tags[id] = root.querySelector(".st-" + id)));
  root.addEventListener("click", e => { const b = e.target.closest("[data-st]"), k = b?.dataset.st; if (k === "tag") setOpen(open === b.dataset.id ? "" : b.dataset.id, true); else if (k === "close") setOpen("", true); else if (k === "zone") setZone(+b.dataset.i); else if (k === "look") wear(open, +b.dataset.i); else if (k === "go") goTab(b.dataset.t); else if (!e.target.closest(".st-card,.st-zones")) { const id = pickAt(e); setOpen(id === open ? "" : id); } });
  root.addEventListener("keydown", e => { if (e.key === "Escape" && open) { e.stopPropagation(); setOpen("", true); } });
  root.addEventListener("pointermove", e => { if (e.pointerType === "touch" || !street) return; const r = root.getBoundingClientRect(); street.look((e.clientX - r.left) / r.width * 2 - 1); const id = pickAt(e); street.setHot(id || open); canvas.style.cursor = id ? "pointer" : ""; });
  root.addEventListener("pointerleave", () => { street?.look(0); street?.setHot(open); });
  new ResizeObserver(() => { if (!root.isConnected) return; size(); draw(); }).observe(root);
  new IntersectionObserver(es => { onScreen = es[es.length - 1].isIntersecting; run(); }).observe(root);
  document.addEventListener("visibilitychange", run);
  new MutationObserver(() => { run(); draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-fx"] });
}
const pickAt = e => { if (!street) return ""; const r = canvas.getBoundingClientRect(); return street.pick(e.clientX - r.left, e.clientY - r.top); };
function size() { root.classList.toggle("st-narrow", root.clientWidth < 900); if (street && root.clientWidth) street.resize(root.clientWidth, root.clientHeight); }

async function load() {
  if (street || loading || dead) return; loading = true;
  try {
    const m = await import("./street3d.js"); street = m.createStreet(canvas, { small: Math.min(innerWidth, screen.width || innerWidth) < 760, looks: looks() });
    canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); fallback(); });
    street.zone(zone, true); applyEnv(); feed(); size(); zoom(); draw(); root.classList.add("on"); run();
  } catch (e) { console.warn("Khu phố 3D không chạy được, dùng nền đơn giản:", e?.message || e); fallback(); }
  loading = false;
}
function fallback() { // xếp nhãn thành hàng trên nền trời cũ
  dead = true; street = null; root.classList.remove("st-zoom"); cancelAnimationFrame(raf); raf = 0; root.classList.remove("on"); root.classList.add("st-plain"); flat.innerHTML = `<div class="sk-bg">${bgHtml()}</div>`; IDS.forEach(id => { tags[id].style.transform = ""; }); applyEnv();
}
const modeOf = m => (m >= 420 && m < 1080 ? "work" : m >= 1080 && m < 1380 ? "stroll" : m >= 330 && m < 420 ? "stroll" : "rest");
function applyEnv() {
  const s = skyLight(env.minutes, env.wx); root.style.background = skyCss(s);
  if (dead) { const c = scene(env.minutes, env.wx); flat.firstChild.className = `sk-bg ph-${c.phase} wx-${c.kind}`; }
  street?.setEnv({ ...s, mode: modeOf(env.minutes), storm: +env.wx?.code >= 95 && !still(), code: env.wx?.code, wind: env.wx?.wind });
}
function feed() {
  data = streetData(state.finance, todayStr());
  for (const id of IDS) { tags[id].innerHTML = `<b>${NAME[id]}</b>${tagHtml(id)}`; tags[id].title = "Bấm để xem chi tiết"; }
  sumEl.innerHTML = sumHtml(); monthEl.innerHTML = monthHtml(); if (open) card.innerHTML = cardHtml(open);
  const metal = m => ({ has: m.has, mood: m.diff ?? 0 });
  street?.setData({ rent: data.rent, invest: data.invest, baby: data.baby, family: data.family, upgrade: data.upgrade, gold: metal(data.gold), silver: metal(data.silver), saving: { has: data.saving.has, mood: 0, earn: data.saving.day > 0 }, hieu: { has: !!data.hieu.src }, vi: { has: !!data.vi.src }, funds: { f1: data.f1.has, f2: data.f2.has } });
}
function place() {
  const W = root.clientWidth, H = root.clientHeight, here = street.guest(), low = W < 900 ? 112 : 60; // màn hình hẹp: hàng Thu, Chi, Còn lại nằm sát đáy
  const at = {};
  for (const id of IDS) { const el = tags[id]; el.hidden = zoneOf(id) !== zone; if (el.hidden) continue; if (FUNDS.includes(id)) { const q = street.at(id); el.hidden = id !== here || q.x < 16 || q.x > W - 16; if (el.hidden) continue; }
    const p = street.at(id), w = el.offsetWidth, h = el.offsetHeight, man = id === "hieu" || id === "vi", wide = W >= 900, ax = id === "hieu" ? (wide ? 1.4 : .8) : id === "vi" ? (wide ? -.4 : .2) : .5;
    at[id] = { w, h, x: Math.max(6, Math.min(W - w - 6, p.x - w * ax)), y: Math.max(6, Math.min(H - h - low, p.y - (man ? (wide ? h + 30 : 0) : h))) }; }
  // Hiếu và Vi đi cạnh nhau: hai nhãn đứng liền nhau, không đè lên nhau
  if (zone === 1) { const need = at.hieu.x + at.hieu.w + 6 - at.vi.x; if (need > 0) { const right = Math.min(need, W - 6 - at.vi.w - at.vi.x); at.vi.x += right; at.hieu.x -= need - right; } }
  // bốn nhãn cửa hàng chạm nhau trên màn hình hẹp: nhãn xếp sau đứng cao hơn nhãn nó chạm
  const set = []; for (const id of ["gold", "saving", "rent", "silver", "invest", ...PLACES]) { const b = at[id]; if (!b) continue; for (let k = 0; k < 3; k++) { const a = set.find(q => q.x < b.x + b.w + 4 && b.x < q.x + q.w + 4 && q.y < b.y + b.h + 4 && b.y < q.y + q.h + 4); if (!a) break; b.y = a.y - b.h - 5; } set.push(b); }
  for (const id of IDS) if (at[id] && !tags[id].hidden) tags[id].style.transform = `translate(${Math.round(at[id].x)}px,${Math.round(at[id].y)}px)`;
}
function draw(dt = .016) { if (!street || !root.isConnected) return; street.frame(still() ? 2.2 : t0, dt); place(); }
const active = () => street && root.isConnected && onScreen && !document.hidden && !still();
function loop(t) {
  raf = 0; if (!active()) return; raf = requestAnimationFrame(loop);
  const gap = t - last; if (gap < 30) return; last = t; const dt = Math.min(gap, 100) / 1000; t0 += dt; const a = performance.now(); draw(dt);
  // đo 40 khung: máy vẽ quá chậm thì hạ độ nét, sau đó tắt bóng đổ
  if (gap < 1000) { slowMs += Math.max(gap, performance.now() - a); if (++slowN === 40) { if (slowMs / slowN > 48) street.lighter(); slowMs = slowN = 0; } }
}
function run() { if (active() && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }

/** Gắn khu phố vào ô giữ chỗ sau mỗi lần app vẽ lại. */
export function mountStreet(slot) { if (!root) build(); if (!data) env.minutes = vnNow().minutes; slot.appendChild(root); applyEnv(); feed(); size(); draw(); load(); run(); }
/** Đổi giờ hoặc thời tiết. */
export function setStreetSky(minutes, wx) { env = { minutes, wx }; if (!root) return; applyEnv(); if (still()) draw(); }
