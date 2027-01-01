// KHU PHỐ TRONG FINANCE PRESENT — nối cảnh 3D với giờ, thời tiết và số liệu Finance. Khối này là DOM bền vững như nền trời cũ:
// app vẽ lại bằng innerHTML thì chỉ gắn lại, không dựng lại cảnh. Không có WebGL thì dùng nền trời cũ (weather/sky.js).
import { state, commit } from "../store.js";
import { vnd, fmtDateVN } from "../finance/finData.js";
import { todayStr } from "../finance/engine.js";
import { bgHtml, scene } from "../weather/sky.js";
import { vnNow } from "../weather/clock.js";
import { streetData } from "./streetData.js";
import { skyLight, skyCss } from "./skyLight.js";

const IDS = ["gold", "silver", "saving", "hieu", "vi"], NAME = { gold: "Vàng", silver: "Bạc", saving: "Tiết kiệm", hieu: "Hiếu", vi: "Vi" };
let root, canvas, flat, tags = {}, card, sumEl, street = null, loading = false, dead = false, open = "", data = null, raf = 0, last = 0, t0 = 0, onScreen = true, env = { minutes: 720, wx: null }, slowMs = 0, slowN = 0;
const still = () => document.documentElement.dataset.fx === "reduced";
const sign = x => (x > 0 ? "+" : x < 0 ? "−" : "") + vnd(Math.abs(x));
const tone = x => (x > 0 ? "up" : x < 0 ? "down" : "");
const mon = ym => `${+ym.slice(5, 7)}/${ym.slice(0, 4)}`;

/* ---------- nhãn trên phố: chỉ tên và một con số ---------- */
function tagHtml(id) {
  const d = data[id], add = `<em class="st-add">Chưa có</em>`, u = `<i>/ngày</i>`;
  if (id === "hieu" || id === "vi") return d.src ? `<em class="up">${sign(d.day)}${u}</em>` : add;
  if (id === "saving") return !d.has ? add : d.day ? `<em class="up">${sign(d.day)}${u}</em>` : `<em>${vnd(d.principal)}</em>`;
  return !d.has ? add : d.diff === null ? `<em>${vnd(d.value)}</em>` : `<em class="${tone(d.diff)}">${sign(d.diff)}</em>`;
}
/* ---------- thẻ chi tiết khi bấm vào ---------- */
function cardHtml(id) {
  const d = data[id], row = (l, v, c = "") => `<div class="st-row"><span>${l}</span><b class="${c}">${v}</b></div>`;
  let rows = "", note = "", tab = "assets", go = "Xem ở Finance";
  if (id === "hieu" || id === "vi") {
    tab = d.src ? "history" : "history"; go = d.src ? "Xem thu chi" : "Ghi lương";
    if (d.src) rows = row("Mỗi ngày", sign(d.day), "up") + row("Mỗi tháng", sign(d.month), "up");
    note = d.src === "tx" ? `Tiền công đã ghi tháng ${mon(d.ym)}, chia đều ${d.days} ngày.` : d.src === "ref" ? `Theo thu nhập tham chiếu. Ghi lương để có số thật.` : `Chưa ghi lương của ${NAME[id]}.`;
  } else if (id === "saving") {
    if (d.has) rows = row("Mỗi ngày", sign(d.day), "up") + row("Mỗi tháng", sign(d.month), "up") + row("Tiền gốc", vnd(d.principal));
    note = !d.has ? "Chưa có khoản gửi nào." : [`Lãi dự kiến của ${d.count} khoản đang gửi.`, d.due ? `${d.due} khoản đã đáo hạn, không tính lãi tiếp.` : "", d.noRate ? `${d.noRate} khoản chưa ghi lãi suất.` : ""].filter(Boolean).join(" "); if (!d.has) go = "Thêm khoản gửi";
  } else {
    if (d.has) rows = (d.diff === null ? "" : row(d.diff < 0 ? "Đang lỗ" : "Đang lời", sign(d.diff), tone(d.diff)) + row("Giá mua", vnd(d.cost))) + row("Giá hiện tại", vnd(d.value));
    note = !d.has ? `Chưa có ${NAME[id].toLowerCase()} nào.` : d.diff === null ? "Chưa ghi giá mua nên chưa biết lời lỗ." : `Tạm tính, chưa bán nên không cộng vào tiền kiếm được.${d.noCost ? ` ${d.noCost} món chưa ghi giá mua.` : ""}`; if (!d.has) go = `Thêm ${NAME[id].toLowerCase()}`;
  }
  return `<div class="st-card-h"><b>${NAME[id]}</b><button type="button" data-st="close" aria-label="Đóng">✕</button></div>${rows}<p>${note}</p><button type="button" class="st-go" data-st="go" data-t="${tab}">${go}</button>`;
}
const sumHtml = () => { const w = data.work; return w.has ? `<small>Hiếu và Vi kiếm</small><b>${sign(w.day)}<i>/ngày</i></b><span>${sign(w.month)}/tháng</span>` : `<small>Hiếu và Vi kiếm</small><b class="none">Chưa có số</b><button type="button" class="st-go" data-st="go" data-t="history">Ghi lương</button>`; };

function setOpen(id, focus) {
  const was = open; open = id; card.hidden = !id; if (id) card.innerHTML = cardHtml(id);
  for (const k of IDS) tags[k].setAttribute("aria-expanded", String(k === id));
  street?.setHot(id); if (still()) draw();
  if (focus && id) card.querySelector("[data-st=close]").focus({ preventScroll: true }); else if (focus && was) tags[was].focus({ preventScroll: true });
}
function goTab(tab) { setOpen(""); state.nav = "finance"; state.finance.tab = tab; try { location.hash = `finance/${tab}`; } catch { /* bỏ qua */ } commit(); window.scrollTo(0, 0); }

function build() {
  root = document.createElement("div"); root.className = "st-root";
  root.innerHTML = `<div class="st-flat"></div><canvas class="st-canvas" aria-hidden="true"></canvas><div class="st-shade"></div><div class="st-sum"></div>${IDS.map(id => `<button type="button" class="st-tag st-${id}" data-st="tag" data-id="${id}" aria-expanded="false"></button>`).join("")}<div class="st-card" role="dialog" aria-label="Chi tiết" hidden></div>`;
  canvas = root.querySelector("canvas"); flat = root.querySelector(".st-flat"); card = root.querySelector(".st-card"); sumEl = root.querySelector(".st-sum"); IDS.forEach(id => (tags[id] = root.querySelector(".st-" + id)));
  root.addEventListener("click", e => { const b = e.target.closest("[data-st]"), k = b?.dataset.st; if (k === "tag") setOpen(open === b.dataset.id ? "" : b.dataset.id, true); else if (k === "close") setOpen("", true); else if (k === "go") goTab(b.dataset.t); else if (!e.target.closest(".st-card")) { const id = pickAt(e); setOpen(id === open ? "" : id); } });
  root.addEventListener("keydown", e => { if (e.key === "Escape" && open) { e.stopPropagation(); setOpen("", true); } });
  root.addEventListener("pointermove", e => { if (e.pointerType === "touch" || !street) return; const r = root.getBoundingClientRect(); street.look((e.clientX - r.left) / r.width * 2 - 1); const id = pickAt(e); street.setHot(id || open); canvas.style.cursor = id ? "pointer" : ""; });
  root.addEventListener("pointerleave", () => { street?.look(0); street?.setHot(open); });
  new ResizeObserver(() => { if (!root.isConnected) return; size(); draw(); }).observe(root);
  new IntersectionObserver(es => { onScreen = es[es.length - 1].isIntersecting; run(); }).observe(root);
  document.addEventListener("visibilitychange", run);
  new MutationObserver(() => { run(); draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-fx"] });
}
const pickAt = e => { if (!street) return ""; const r = canvas.getBoundingClientRect(); return street.pick(e.clientX - r.left, e.clientY - r.top); };
function size() { if (street && root.clientWidth) street.resize(root.clientWidth, root.clientHeight); }

async function load() {
  if (street || loading || dead) return; loading = true;
  try {
    const m = await import("./street3d.js"); street = m.createStreet(canvas, { small: Math.min(innerWidth, screen.width || innerWidth) < 760 });
    canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); fallback(); });
    applyEnv(); feed(); size(); draw(); root.classList.add("on"); run();
  } catch (e) { console.warn("Khu phố 3D không chạy được, dùng nền đơn giản:", e?.message || e); fallback(); }
  loading = false;
}
function fallback() { // xếp nhãn thành hàng trên nền trời cũ
  dead = true; street = null; cancelAnimationFrame(raf); raf = 0; root.classList.remove("on"); root.classList.add("st-plain"); flat.innerHTML = `<div class="sk-bg">${bgHtml()}</div>`; IDS.forEach(id => { tags[id].style.transform = ""; }); applyEnv();
}
const modeOf = m => (m >= 420 && m < 1080 ? "work" : m >= 1080 && m < 1380 ? "stroll" : m >= 330 && m < 420 ? "stroll" : "rest");
function applyEnv() {
  const s = skyLight(env.minutes, env.wx); root.style.background = skyCss(s);
  if (dead) { const c = scene(env.minutes, env.wx); flat.firstChild.className = `sk-bg ph-${c.phase} wx-${c.kind}`; }
  street?.setEnv({ ...s, mode: modeOf(env.minutes), storm: +env.wx?.code >= 95 && !still() });
}
function feed() {
  data = streetData(state.finance, todayStr());
  for (const id of IDS) { tags[id].innerHTML = `<b>${NAME[id]}</b>${tagHtml(id)}`; tags[id].title = "Bấm để xem chi tiết"; }
  sumEl.innerHTML = sumHtml(); if (open) card.innerHTML = cardHtml(open);
  const metal = m => ({ has: m.has, mood: m.diff ?? 0 });
  street?.setData({ gold: metal(data.gold), silver: metal(data.silver), saving: { has: data.saving.has, mood: 0, earn: data.saving.day > 0 }, hieu: { has: !!data.hieu.src }, vi: { has: !!data.vi.src } });
}
function place() {
  const W = root.clientWidth, H = root.clientHeight;
  const at = {};
  for (const id of IDS) { const el = tags[id], p = street.at(id), w = el.offsetWidth, h = el.offsetHeight, man = id === "hieu" || id === "vi", ax = id === "hieu" ? .8 : id === "vi" ? .2 : .5;
    at[id] = { w, x: Math.max(6, Math.min(W - w - 6, p.x - w * ax)), y: Math.max(6, Math.min(H - h - 8, p.y - (man ? 0 : h))) }; }
  // Hiếu và Vi đi cạnh nhau: hai nhãn đứng liền nhau, không đè lên nhau
  const need = at.hieu.x + at.hieu.w + 6 - at.vi.x; if (need > 0) { const right = Math.min(need, W - 6 - at.vi.w - at.vi.x); at.vi.x += right; at.hieu.x -= need - right; }
  for (const id of IDS) tags[id].style.transform = `translate(${Math.round(at[id].x)}px,${Math.round(at[id].y)}px)`;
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
