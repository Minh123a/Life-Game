// Đổi giao diện với hiệu ứng "dâng lên". Trình duyệt không hỗ trợ hoặc tắt chuyển động thì đổi ngay.
export function riseTheme(apply) {
  const root = document.documentElement;
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
  root.classList.add("arc-rise");
  document.startViewTransition(apply).finished.finally(() => root.classList.remove("arc-rise"));
}

// Mùng 1 Tết Âm lịch (dương lịch). Hết bảng thì ẩn ô đếm ngược.
const TET = [["2027-02-06", "Đinh Mùi"], ["2028-01-26", "Mậu Thân"], ["2029-02-13", "Kỷ Dậu"], ["2030-02-03", "Canh Tuất"], ["2031-01-23", "Tân Hợi"]];
export function nextTet(now = new Date()) {
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const hit = TET.map(([d, name]) => ({ date: d, name, days: Math.round((Date.parse(d + "T00:00:00Z") - today) / 864e5) })).find(t => t.days >= 0);
  return hit || null;
}

/** gauge: nửa vòng tròn, value trên max. */
export const gauge = (value, max, label) => `<div class="arc-gauge" role="img" aria-label="${label}: ${value} trên ${max}"><svg viewBox="0 0 100 56"><path d="M8 50a42 42 0 0 1 84 0"/>${value > 0 ? `<path class="on" d="M8 50a42 42 0 0 1 84 0" pathLength="100" stroke-dasharray="${Math.min(100, value / max * 100)} 100"/>` : ""}</svg><b>${value}/${max}</b><small>${label}</small></div>`;

/** sparkline: đường nhỏ cho một dãy số. Toàn 0 thì không vẽ. */
export function sparkline(v) {
  if (v.length < 2 || !v.some(Boolean)) return "";
  const lo = Math.min(...v), gap = Math.max(...v) - lo || 1;
  return `<svg class="arc-spark" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><polyline points="${v.map((n, i) => `${i / (v.length - 1) * 100},${22 - (n - lo) / gap * 20}`).join(" ")}"/></svg>`;
}

const DONUT = ["#6d8bff", "#f0689c", "#34c77b", "#e5a23a", "#a783f5", "#38bdd1", "#8a8fa3"];
/** donut-chart: parts = [[tên, số]]. Quá 6 phần thì gộp phần nhỏ vào "Khác còn lại". */
export function donut(parts, center) {
  const a = [...parts].filter(p => p[1] > 0).sort((x, y) => y[1] - x[1]);
  if (a.length > 7) a.splice(6, a.length, ["Các mục còn lại", a.slice(6).reduce((s, p) => s + p[1], 0)]);
  const total = a.reduce((s, p) => s + p[1], 0); if (!total) return "";
  let at = 0;
  const arcs = a.map(([, n], i) => { const len = n / total * 100, c = `<circle cx="21" cy="21" r="15.9" pathLength="100" stroke="${DONUT[i]}" stroke-dasharray="${len} ${100 - len}" stroke-dashoffset="${25 - at}"/>`; at += len; return c; }).join("");
  return `<div class="arc-donut"><div><svg viewBox="0 0 42 42" aria-hidden="true">${arcs}</svg><span>${center}</span></div><ul>${a.map(([t, n], i) => `<li><i style="background:${DONUT[i]}"></i>${t}<b>${Math.round(n / total * 100)}%</b></li>`).join("")}</ul></div>`;
}

/** slot-text: số tiền lăn lên khi vừa đổi giá trị. */
const seen = new Map();
export function slotText(root) {
  root.querySelectorAll(".bd-big b, .fx-kpi .fx-num, .bd-hero > .fx-num").forEach((el, i) => {
    if (el.children.length) return;
    const text = el.textContent, key = `${el.closest("section,.bd-tile,.fhv-card")?.querySelector("span,button,h3")?.textContent || ""}|${i}`;
    if (seen.get(key) === text) return;
    seen.set(key, text);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.setAttribute("aria-label", text);
    el.textContent = "";
    [...text].forEach((c, n) => { const s = document.createElement("span"); s.className = "arc-slot"; s.setAttribute("aria-hidden", "true"); s.style.animationDelay = `${n * 25}ms`; s.textContent = c === " " ? "\u00a0" : c; el.appendChild(s); });
  });
}

/* carousel: nút ‹ › cuộn một thẻ */
if (typeof document !== "undefined") document.addEventListener("click", e => {
  const b = e.target.closest("[data-arc-slide]"); if (!b) return;
  const track = b.closest(".arc-carousel").querySelector(".arc-track");
  track.scrollBy({ left: Number(b.dataset.arcSlide) * (track.firstElementChild?.offsetWidth || 260), behavior: "smooth" });
});
export const carousel = items => `<div class="arc-carousel"><div class="arc-track">${items.join("")}</div>${items.length > 2 ? `<div class="arc-nav"><button type="button" data-arc-slide="-1" aria-label="Mục trước">‹</button><button type="button" data-arc-slide="1" aria-label="Mục sau">›</button></div>` : ""}</div>`;
