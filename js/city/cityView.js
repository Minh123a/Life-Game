// OUR CITY — lớp chữ trên cảnh 3D: tổng quan, tên khu, thẻ công trình, danh sách. Khối DOM này bền vững:
// app vẽ lại bằng innerHTML thì chỉ gắn lại, không dựng lại cảnh. Không có WebGL thì vẫn dùng được danh sách.
import { state, commit } from "../store.js";
import { esc } from "../views.js";
import { vnd } from "../finance/finData.js";
import { todayStr } from "../finance/engine.js";
import { DISTRICTS, STATUS } from "./cityDefs.js";
import { cityState, setItem } from "./cityData.js";

let root, stage, scene = null, sceneKey = "", loading = false, failed = false, open = "", listOpen = false, view = 0, data = null, cardKey = "", onScreen = true;
const $ = s => root.querySelector(s);
const calm = () => document.documentElement.dataset.fx === "reduced" || matchMedia("(prefers-reduced-motion: reduce)").matches;
const dmy = s => s.split("-").reverse().join("/");
const mon = s => `${s.slice(5, 7)}/${s.slice(0, 4)}`;
const pctText = b => (b.pct === null ? "" : `${b.pct}%`);
const chip = b => `<span class="cy-st" style="background:${STATUS[b.status].color}">${STATUS[b.status].label}</span>${b.waiting ? `<span class="cy-st cy-wait">Chờ xác nhận</span>` : ""}`;

export const renderCity = () => `<div id="city-slot" class="cy-slot"></div>`;

/* ---------- thẻ công trình ---------- */
function cardHtml(b) {
  const row = (l, v) => `<div class="cy-row"><span>${l}</span><b>${v}</b></div>`, act = (a, t, cls = "") => `<button type="button" class="cy-btn ${cls}" data-cy="${a}">${t}</button>`;
  let rows = "", note = "", acts = "";
  if (b.d === 1) rows = row("Hoàn thành", dmy(b.doneAt));
  else {
    if (b.pct !== null) rows += `<div class="cy-bar"><i style="width:${b.pct}%;background:${STATUS[b.status].color}"></i></div>${row("Tiến độ", `${b.pct}%${b.source === "manual" && b.status !== "done" ? " (tự nhập)" : ""}`)}`;
    else if (!b.worker && !b.metal) rows += row("Tiến độ", "Chưa nhập");
    if (b.doneAt) rows += row("Xác nhận xong", dmy(b.doneAt));
    if (b.due && b.status !== "done") rows += row("Dự kiến xong", mon(b.due));
    if (b.money?.target) rows += row("Đã gom", vnd(b.money.have)) + row("Mục tiêu", vnd(b.money.target));
    else if (b.money) rows += row("Trong quỹ", vnd(b.money.have));
    if (b.work) rows += row("Tiền công mỗi ngày", b.work.src ? vnd(b.work.day) : "Chưa có");
    if (b.metal) rows += b.metal.has ? row("Giá trị hiện tại", vnd(b.metal.value)) + (b.metal.diff === null ? "" : row(b.metal.diff < 0 ? "Đang lỗ" : "Đang lời", vnd(Math.abs(b.metal.diff)))) : row("Giá trị", "Chưa có");
    if (b.saving) rows += row("Đang gửi", b.saving.has ? vnd(b.saving.principal) : "Chưa có");
    const planned = b.status === "plan", editable = !planned && !b.doneAt && !b.worker && !b.metal && b.source !== "money";
    if (editable) acts += `<label class="cy-in">Tiến độ tự nhập (%)<span><input type="number" min="0" max="100" inputmode="numeric" value="${b.pct ?? ""}" data-cy-pct>${act("save", "Lưu")}</span></label>`;
    if (planned) acts += act("on", "Kích hoạt", "cy-main");
    if (b.waiting) acts += act("done", "Xác nhận hoàn thành", "cy-main");
    if (b.doneAt) acts += act("undone", "Bỏ xác nhận");
    if (b.activated && !b.doneAt) acts += act("off", "Đưa về quy hoạch");
    if (planned && b.money) note = "Kích hoạt khi bạn bắt đầu dành tiền cho công trình này.";
    if (b.fund && b.money && !b.money.target && !planned) note = "Quỹ này chưa đặt mục tiêu ở Finance nên % là số tự nhập.";
    if (b.go) acts += act("go", b.go === "health" ? "Xem ở Health" : "Xem ở Finance");
  }
  return `<div class="cy-card-h"><b>${esc(b.name)}</b><button type="button" data-cy="close" aria-label="Đóng">✕</button></div><div>${chip(b)}</div>${rows}${note ? `<p>${note}</p>` : ""}${acts ? `<div class="cy-acts">${acts}</div>` : ""}`;
}
const listHtml = () => DISTRICTS.map(d => `<h4>${d.full}</h4>${data.list.filter(b => b.d === d.id).map(b => `<button type="button" class="cy-item" data-cy="pick" data-id="${b.id}"><i style="background:${STATUS[b.status].color}"></i><span>${esc(b.name)}<small>${STATUS[b.status].label}${b.waiting ? " · chờ xác nhận" : ""}</small></span><b>${pctText(b)}</b></button>`).join("")}`).join("");
const sumHtml = () => {
  const n = (v, l, c) => (v ? `<span><i style="background:${c}"></i>${v} ${l}</span>` : "");
  return `<div class="cy-all"><small>Tiến độ chung</small><b>${data.progress}%</b></div><div class="cy-counts"><span>${data.total} công trình</span>${n(data.done, "hoàn thành", STATUS.done.color)}${n(data.active, "đang hoạt động", STATUS.active.color)}${n(data.build, "đang xây", STATUS.build.color)}${n(data.plan, "quy hoạch", STATUS.plan.color)}${n(data.waiting, "chờ xác nhận", "#c2410c")}</div>`;
};
const zoneState = d => { const s = data.list.filter(b => b.d === d).map(b => b.status); return s.every(x => x === "done") ? "done" : s.includes("build") && d > 2 ? "build" : s.includes("active") ? "active" : "plan"; };

/** Vẽ lại phần chữ. Thẻ đang mở chỉ vẽ lại khi số liệu đổi, để không mất chữ đang gõ. */
function paint() {
  data = cityState(state.finance, state.city, todayStr());
  $(".cy-sum").innerHTML = sumHtml();
  DISTRICTS.forEach((d, i) => { const e = root.querySelectorAll(".cy-zone")[i], s = STATUS[zoneState(d.id)]; e.innerHTML = `<i style="background:${s.color}"></i>${d.full}<small>${s.label}</small>`; });
  const b = data.list.find(x => x.id === open), card = $(".cy-card"), key = b ? JSON.stringify(b) : "";
  card.hidden = !b; if (key !== cardKey) { cardKey = key; card.innerHTML = b ? cardHtml(b) : ""; }
  const list = $(".cy-list"); list.hidden = !listOpen; if (listOpen) list.innerHTML = listHtml();
  $("[data-cy=list]").setAttribute("aria-expanded", String(listOpen));
  root.querySelectorAll(".cy-nav [data-v]").forEach(e => e.classList.toggle("on", +e.dataset.v === view));
}
function pick(id, focus) { open = id; listOpen = false; cardKey = ""; paint(); scene?.select(id, focus); if (!id) $(".cy-card").style.cssText = ""; }
function go(i) { view = i; open = ""; listOpen = false; paint(); scene?.view(i); }

/* ---------- đặt nhãn khu và thẻ theo cảnh ---------- */
function onFrame(f) {
  const w = stage.clientWidth, h = stage.clientHeight, narrow = w < 700;
  root.querySelectorAll(".cy-zone").forEach((e, i) => { const [x, y] = f.zones[i]; e.style.display = f.overview && !listOpen ? "" : "none"; const hw = e.offsetWidth / 2 + 8; e.style.left = Math.max(hw, Math.min(w - hw, x)) + "px"; e.style.top = Math.max(70, Math.min(h - 70, y)) + "px"; });
  const card = $(".cy-card"), hint = $(".cy-hint"), b = f.focus;
  const hover = b && b.id !== open && !open ? data.list.find(x => x.id === b.id) : null;
  hint.hidden = !hover; if (hover) { hint.innerHTML = `<b>${esc(hover.name)}</b><small>${STATUS[hover.status].label}${hover.pct !== null && hover.d > 1 ? ` · ${hover.pct}%` : ""}</small>`; hint.style.left = (b.left + b.right) / 2 + "px"; hint.style.top = Math.max(8, b.top - 10) + "px"; }
  if (!open || narrow || !b || b.id !== open) { if (narrow) card.style.cssText = ""; return; }
  // Thẻ nằm cạnh công trình, không che nó
  const cw = card.offsetWidth || 270, ch = card.offsetHeight || 220; let left = b.right + 16; if (left + cw > w - 12) left = b.left - cw - 16;
  const x = Math.round(Math.max(12, Math.min(w - cw - 12, left))), y = Math.round(Math.max(12, Math.min(h - ch - 70, (b.top + b.bottom) / 2 - ch / 2)));
  // Lệch vài px thì giữ nguyên, để nút và ô nhập không rung
  if (Math.abs(x - parseFloat(card.style.left || -999)) > 3 || Math.abs(y - parseFloat(card.style.top || -999)) > 3) Object.assign(card.style, { left: x + "px", top: y + "px" });
}

function onClick(e) {
  const t = e.target.closest("[data-cy]"); if (!t) return;
  const a = t.dataset.cy, b = data.list.find(x => x.id === open);
  if (a === "close") return pick("");
  if (a === "pick") return pick(t.dataset.id, true);
  if (a === "nav") return go(+t.dataset.v);
  if (a === "list") { listOpen = !listOpen; if (listOpen) { open = ""; scene?.select(""); } return paint(); }
  if (!b) return;
  if (a === "go") {
    state.nav = b.go === "health" ? "health" : "finance";
    if (b.go !== "health") { state.finance.tab = b.go; try { location.hash = `finance/${b.go}`; } catch { /* bỏ qua */ } }
    commit(); return window.scrollTo(0, 0);
  }
  if (a === "save") { const v = $("[data-cy-pct]").value.trim(); setItem(state, b.id, { pct: v === "" ? null : v }); }
  else if (a === "on") setItem(state, b.id, { on: true });
  else if (a === "off") setItem(state, b.id, { on: false });
  else if (a === "done") { if (!confirm(`Xác nhận "${b.name}" đã hoàn thành?`)) return; setItem(state, b.id, { done: todayStr() }); }
  else if (a === "undone") setItem(state, b.id, { done: "" });
  commit();
}

function build() {
  root = document.createElement("div"); root.className = "cy-root";
  root.innerHTML = `<div class="cy-sum"></div><div class="cy-stage"><canvas class="cy-canvas" aria-hidden="true"></canvas><div class="cy-load">Đang dựng thành phố…</div>
    ${DISTRICTS.map(d => `<button type="button" class="cy-zone" data-cy="nav" data-v="${d.id}"></button>`).join("")}
    <div class="cy-hint" hidden></div><div class="cy-card" role="dialog" aria-label="Chi tiết công trình" hidden></div><div class="cy-list" hidden></div>
    <div class="cy-nav"><button type="button" data-cy="nav" data-v="0">Toàn phố</button>${DISTRICTS.map(d => `<button type="button" data-cy="nav" data-v="${d.id}">Khu ${d.id}</button>`).join("")}<button type="button" data-cy="list" aria-expanded="false">Danh sách</button></div></div>`;
  stage = $(".cy-stage");
  root.addEventListener("click", onClick);
  root.addEventListener("keydown", e => { if (e.key === "Escape" && (open || listOpen)) { e.stopPropagation(); pick(""); } else if (e.key === "Enter" && e.target.matches("[data-cy-pct]")) $("[data-cy=save]").click(); });
  new ResizeObserver(() => { if (root.isConnected) scene?.size(); }).observe(stage);
  new IntersectionObserver(es => { onScreen = es[es.length - 1].isIntersecting; run(); }).observe(stage);
  document.addEventListener("visibilitychange", run);
  new MutationObserver(run).observe(document.documentElement, { attributes: true, attributeFilter: ["data-fx"] });
}
function run() {
  if (!scene) return;
  scene.stop(); if (root.isConnected && onScreen && !document.hidden) scene.start();
}
/** Hình dạng công trình đổi theo trạng thái, nên chỉ dựng lại khi trạng thái của chúng đổi. */
const keyOf = () => data.list.map(b => b.status).join();
function fail(e) { console.warn("Our City không chạy được 3D, dùng danh sách:", e?.message || e); scene = null; failed = true; listOpen = true; root.classList.add("cy-flat"); paint(); }
async function load() {
  if (loading || failed || (scene && sceneKey === keyOf())) return; loading = true;
  try {
    const m = await import("./cityScene.js");
    if (scene) { scene.dispose(); scene = null; const old = $(".cy-canvas"), c = old.cloneNode(); old.replaceWith(c); }
    const canvas = $(".cy-canvas"); sceneKey = keyOf();
    const small = Math.min(innerWidth, screen.width || innerWidth) < 760;
    scene = m.createCity(canvas, stage, { states: Object.fromEntries(data.list.map(b => [b.id, b.status])), small, calm, onPick: id => pick(id, view === 0), onFrame });
    canvas.addEventListener("webglcontextlost", () => { if (canvas.isConnected) fail("mất ngữ cảnh đồ họa"); });
    scene.size(); scene.view(view); if (open) scene.select(open, view === 0); run(); root.classList.add("cy-on");
  } catch (e) { fail(e); }
  loading = false;
}
/** Gọi sau mỗi lần app vẽ lại. */
export function mountCity() {
  const slot = document.getElementById("city-slot");
  if (!slot) { scene?.stop(); return; }
  if (!root) build();
  slot.append(root); paint();
  if (scene && sceneKey === keyOf()) { scene.size(); run(); } else load();
}
