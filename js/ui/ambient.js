import { slotText } from "./arc.js";
// NỀN ĐỘNG + CHẾ ĐỘ GIẢM HIỆU ỨNG + CHUYỂN TRANG + ĐẾM SỐ + TOAST (v2.11.0).
// Chỉ thêm DOM node riêng (#ds-ambient, #ds-fx-btn, #ds-toasts) ngoài #side/#main nên app vẽ lại innerHTML không ảnh hưởng.
// Lưu tuỳ chọn ở khóa RIÊNG `LIFE_GAME_UI_V1`; KHÔNG đụng `LIFE_GAME_V2`.
import { getUi, setUi } from "./prefs.js";
import { initNav, navAfterRender } from "./nav.js";
import { initWidgets } from "./widgets.js";
const sysReduced = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
let pref = "full", inited = false, canvas, ctx, parts = [], W = 0, H = 0, raf = 0, last = 0, glow, gx = 0, gy = 0, tx = 0, ty = 0, glowRaf = 0, btn;
const reduced = () => pref === "reduced" || sysReduced();

const loadPref = () => getUi().fx === "reduced" ? "reduced" : "full";
const savePref = () => setUi({ fx: pref });

function applyFx() {
  const r = reduced();
  document.documentElement.dataset.fx = r ? "reduced" : "full";
  if (btn) { const lb = sysReduced() ? "Hiệu ứng: giảm (theo hệ thống)" : r ? "Hiệu ứng: giảm" : "Hiệu ứng: đầy đủ"; btn.innerHTML = `<i class="ic">✨</i> <span class="fx-t">${lb}</span>`; btn.setAttribute("aria-label", lb); btn.disabled = sysReduced(); btn.setAttribute("aria-pressed", String(r)); btn.title = sysReduced() ? "Hệ điều hành đang bật giảm chuyển động" : "Bật/tắt hiệu ứng nền và chuyển động"; }
  r ? stopParticles() : startParticles();
}

/* ---------- Hạt sáng (canvas nhẹ: ~30fps, dừng khi tab ẩn / giảm hiệu ứng) ---------- */
function resize() {
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const n = W < 760 ? 16 : 34;
  parts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: .6 + Math.random() * 1.1, vx: (Math.random() - .5) * .08, vy: -.03 - Math.random() * .07, p: Math.random() * 6.28, s: .4 + Math.random() * .8 }));
}
function frame(t) {
  raf = requestAnimationFrame(frame);
  if (t - last < 33) return; // ~30fps
  const dt = Math.min(64, t - last || 33); last = t;
  ctx.clearRect(0, 0, W, H);
  for (const q of parts) {
    q.x += q.vx * dt * .06; q.y += q.vy * dt * .06; q.p += q.s * dt * .0012;
    if (q.y < -4) { q.y = H + 4; q.x = Math.random() * W; } if (q.x < -4) q.x = W + 4; else if (q.x > W + 4) q.x = -4;
    const a = .10 + .22 * (.5 + .5 * Math.sin(q.p));
    ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 6.2832); ctx.fillStyle = `rgba(196,205,255,${a.toFixed(3)})`; ctx.fill();
  }
}
function startParticles() { if (raf || !canvas || document.hidden || reduced()) return; if (!parts.length) resize(); last = 0; raf = requestAnimationFrame(frame); }
function stopParticles() { if (raf) cancelAnimationFrame(raf); raf = 0; if (ctx) ctx.clearRect(0, 0, W, H); }

/* ---------- Ánh sáng theo chuột (chỉ desktop có chuột; chỉ chạy vòng lặp khi đang di chuyển) ---------- */
function glowLoop() {
  gx += (tx - gx) * .08; gy += (ty - gy) * .08;
  glow.style.transform = `translate3d(${gx.toFixed(1)}px,${gy.toFixed(1)}px,0)`;
  glowRaf = (Math.abs(tx - gx) > .5 || Math.abs(ty - gy) > .5) ? requestAnimationFrame(glowLoop) : 0;
}
function onMove(e) {
  if (reduced()) return;
  tx = e.clientX; ty = e.clientY; glow.classList.add("on");
  if (!glowRaf) glowRaf = requestAnimationFrame(glowLoop);
}

/** Gọi MỘT lần khi khởi động app. Gọi lại không tạo trùng (cờ inited). */
export function initAmbient() {
  if (inited) return; inited = true;
  pref = loadPref();
  initNav(); // v2.12.0: sidebar thu gọn + điều hướng mobile
  initWidgets(); // v2.13.0: widget thu gọn/mở rộng
  const amb = document.createElement("div"); amb.id = "ds-ambient"; amb.setAttribute("aria-hidden", "true");
  amb.innerHTML = `<div class="ds-mesh"><i></i><i></i><i></i></div><canvas></canvas><div class="ds-glow"></div><div class="ds-vig"></div>`;
  document.body.prepend(amb);
  canvas = amb.querySelector("canvas"); ctx = canvas.getContext("2d"); glow = amb.querySelector(".ds-glow");
  btn = document.createElement("button"); btn.id = "ds-fx-btn"; btn.type = "button";
  btn.addEventListener("click", () => { pref = pref === "reduced" ? "full" : "reduced"; savePref(); applyFx(); });
  document.body.appendChild(btn);
  const tw = document.createElement("div"); tw.id = "ds-toasts"; tw.setAttribute("aria-live", "polite"); document.body.appendChild(tw);
  let rt = 0; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 200); }, { passive: true });
  document.addEventListener("visibilitychange", () => document.hidden ? stopParticles() : startParticles());
  if (window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches) window.addEventListener("pointermove", onMove, { passive: true });
  if (window.matchMedia) { const mq = matchMedia("(prefers-reduced-motion: reduce)"); (mq.addEventListener ? mq.addEventListener("change", applyFx) : mq.addListener && mq.addListener(applyFx)); }
  applyFx();
}

/* ---------- Chuyển trang: chỉ phát hiệu ứng khi ĐỔI trang (không phát lại khi vẽ lại do thao tác) ---------- */
let lastNav = null, lastSub = "", enterTimer = 0, subTimer = 0;
const counted = new Map(); // key -> giá trị đã hiển thị gần nhất
const fmt = (v, el) => (el.dataset.dsPre || "") + v.toLocaleString("vi-VN", { minimumFractionDigits: +el.dataset.dsDec || 0, maximumFractionDigits: +el.dataset.dsDec || 0 }) + (el.dataset.dsSuf || "");

/** AnimatedNumber: phần tử có data-ds-count/data-ds-key đếm từ giá trị cũ (hoặc 0 lần đầu) tới giá trị mới; không đổi thì giữ nguyên. */
export function animateNumbers(root) {
  if (!root) return;
  root.querySelectorAll("[data-ds-count]").forEach(el => {
    const to = Number(el.dataset.dsCount) || 0, key = el.dataset.dsKey || "", from = key && counted.has(key) ? counted.get(key) : 0;
    if (key) counted.set(key, to);
    if (reduced() || from === to) { el.textContent = fmt(to, el); return; }
    const t0 = performance.now(), d = 800;
    const step = t => { const k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(from + (to - from) * e, el); if (k < 1 && el.isConnected) requestAnimationFrame(step); else el.textContent = fmt(to, el); };
    requestAnimationFrame(step);
  });
}

/** Gọi cuối mỗi lần render() của app. */
export function uiAfterRender(nav, sub = "") {
  const main = document.getElementById("main"); if (!main) return;
  if (nav === "finance") {
    lastNav = nav; lastSub = sub;
    main.classList.remove("ds-enter", "ds-sub");
  } else if (nav !== lastNav) {
    lastNav = nav; main.classList.remove("ds-enter"); void main.offsetWidth; main.classList.add("ds-enter");
    clearTimeout(enterTimer); enterTimer = setTimeout(() => main.classList.remove("ds-enter"), 1300); lastSub = sub;
  } else if (sub !== lastSub) { // đổi tab con (vd. Finance): chỉ làm mờ + trượt phần nội dung
    lastSub = sub; main.classList.remove("ds-sub"); void main.offsetWidth; main.classList.add("ds-sub");
    clearTimeout(subTimer); subTimer = setTimeout(() => main.classList.remove("ds-sub"), 700);
  }
  animateNumbers(main);
  if (nav === "finance") slotText(main);
  navAfterRender(nav);
}

/** Toast: trượt vào + mờ dần. type: "ok" | "err" | "" */
export function toast(msg, type = "", ms = 3200) {
  const box = document.getElementById("ds-toasts"); if (!box) return;
  const el = document.createElement("div"); el.className = "ds-toast " + type; el.textContent = String(msg); box.appendChild(el);
  while (box.children.length > 4) box.firstChild.remove();
  setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 300); }, ms);
}
