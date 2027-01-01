// SKY HERO — nền động + đồng hồ + thời tiết cho Hero của Dashboard.
// Nền và khối thông tin là DOM node bền vững: app vẽ lại bằng innerHTML sau mỗi thao tác, mountSky() chỉ "gắn lại" chúng
// vào ô giữ chỗ nên animation không bị giật/khởi động lại.
// Khu phố 3D ở Finance PRESENT (js/street/) dùng chung đồng hồ và thời tiết này, qua viên nhỏ chipEl.
import { vnNow, startClock } from "./clock.js";
import { createWeather, getLocation, searchPlaces, DEFAULT_LOC } from "./weatherService.js";
import { bgHtml, scene, PHASE_LABEL } from "./sky.js";
import { mountStreet, setStreetSky } from "../street/streetHero.js";

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const hm = ts => vnNow(new Date(ts)).time.slice(0, 5);
let chipEl, bgEl, infoEl, timeEl, dateEl, tagEl, wxEl, svc, stopClock = null, wx = { status: "loading", data: null }, lastMin = -1, lastNow = null;

export function weatherHtml(m) { // thuần: nhận model → HTML thẻ thời tiết
  const loc = esc(m.loc?.name || ""), head = `<div class="sk-loc"><span>📍 ${loc}</span><button type="button" data-sk="loc" title="Đổi địa điểm" aria-label="Đổi địa điểm">⚙</button></div>`;
  if (m.status === "loading" && !m.data) return head + `<div class="sk-load"><i></i><i></i><i></i></div><div class="sk-sub">Đang tải thời tiết…</div>`;
  if (!m.data) return head + `<div class="sk-err">⚠️ ${esc(m.error || "Không tải được thời tiết")}</div><button type="button" class="sk-btn" data-sk="retry">Thử lại</button>`;
  const d = m.data, v = (x, u) => (x === null || x === undefined ? "—" : Math.round(x) + u);
  return head + `<div class="sk-main"><span class="sk-ic">${d.icon}</span><div><div class="sk-temp">${Math.round(d.temp)}°C</div><div class="sk-sub">${esc(d.text)}</div></div></div>
    <div class="sk-stats"><span>💧 ${v(d.humidity, "%")}</span><span>🌬 ${v(d.wind, " km/h")}</span><span>🌡 Cảm giác ${v(d.feels, "°")}</span></div>
    <div class="sk-sub">${m.status === "stale" ? `⚠️ ${esc(m.error)} · lúc ${hm(m.ts)} <button type="button" class="sk-link" data-sk="retry">Thử lại</button>` : `Cập nhật ${hm(m.ts)}`}</div>`;
}

function applyScene() {
  if (!bgEl || !lastNow) return;
  const s = scene(lastNow.minutes, wx.data); setStreetSky(lastNow.minutes, wx.data); chipEl.querySelector(".sk-tag").textContent = PHASE_LABEL[s.phase];
  bgEl.className = `sk-bg ph-${s.phase} wx-${s.kind}`; if (tagEl) tagEl.textContent = PHASE_LABEL[s.phase];
}
const paintWeather = () => { if (!wxEl) return; wxEl.innerHTML = weatherHtml(wx); chipEl.querySelector(".sk-wx").innerHTML = weatherHtml(wx); chipEl.querySelector(".sk-chip").textContent = wx.data ? `${wx.data.icon} ${Math.round(wx.data.temp)}°` : ""; };
const live = () => !!(infoEl?.isConnected || chipEl?.isConnected);
const paintTime = n => { timeEl.textContent = n.time; if (dateEl.textContent !== n.date) dateEl.textContent = n.date; chipEl.querySelector(".sk-time").textContent = n.time.slice(0, 5); chipEl.querySelector(".sk-date").textContent = n.date; };
function syncAnim(root) { // giữ animation liền mạch khi gắn lại node: lệch pha theo đồng hồ thật
  root.querySelectorAll("[data-dur]").forEach(e => { const d = +e.dataset.dur; if (d > 0) e.style.animationDelay = `-${((Date.now() / 1000) % d).toFixed(2)}s`; });
}
function build() {
  bgEl = document.createElement("div"); bgEl.className = "sk-bg ph-morning wx-clear"; bgEl.innerHTML = bgHtml();
  infoEl = document.createElement("div"); infoEl.className = "sk-info";
  infoEl.innerHTML = `<div class="sk-clock"><div class="sk-tag"></div><div class="sk-time" aria-live="off">--:--:--</div><div class="sk-date"></div></div><div class="sk-wx"></div>`;
  [timeEl, dateEl, tagEl, wxEl] = [".sk-time", ".sk-date", ".sk-tag", ".sk-wx"].map(q => infoEl.querySelector(q));
  chipEl = document.createElement("div"); chipEl.className = "sk-info st-info";
  chipEl.innerHTML = `<details><summary aria-label="Giờ và thời tiết, bấm để xem chi tiết"><b class="sk-time">--:--</b><span class="sk-chip"></span></summary><div class="sk-pop"><div class="sk-tag"></div><div class="sk-date"></div><div class="sk-wx"></div></div></details>`;
  [infoEl, chipEl].forEach(el => el.addEventListener("click", e => { const b = e.target.closest("[data-sk]"); if (!b) return; if (b.dataset.sk === "retry") svc.retry(); else openLocationModal(); }));
  svc = createWeather(m => { wx = m; paintWeather(); applyScene(); }, { isActive: () => live() && !document.hidden });
  svc.start();
}
function tick(n) {
  if (!live()) { stopClock = null; return false; } // không ở Dashboard hay PRESENT → dừng đồng hồ, tiết kiệm
  lastNow = n; paintTime(n);
  if (n.minutes !== lastMin) { lastMin = n.minutes; applyScene(); }
}

// Gọi sau mỗi lần app vẽ lại. Chỉ làm việc khi trang có ô giữ chỗ: nền trời ở Dashboard, khu phố ở Finance PRESENT.
export function mountSky() {
  const a = document.getElementById("sky-bg-slot"), b = document.getElementById("sky-info-slot"), st = document.getElementById("street-slot"); if (!(a && b) && !st) return;
  if (!bgEl) build();
  if (st) { mountStreet(st); st.appendChild(chipEl); } else { a.appendChild(bgEl); b.appendChild(infoEl); syncAnim(bgEl); }
  if (!stopClock) { lastMin = -1; stopClock = startClock(tick); }
  else if (lastNow) paintTime(lastNow);
  paintWeather(); applyScene(); svc.wake(); // chỉ gọi mạng nếu dữ liệu đã quá 15 phút
}

// Hộp thoại đổi địa điểm (độc lập, không đi qua bộ xử lý data-a của app)
function openLocationModal() {
  const el = document.createElement("div"); el.className = "sk-modal";
  el.innerHTML = `<div class="sk-mbox" role="dialog" aria-label="Địa điểm thời tiết"><h3>📍 Địa điểm thời tiết</h3><div class="mute">Đang dùng: <b>${esc(getLocation().name)}</b></div>
    <div class="sk-row"><input class="in" id="sk-q" placeholder="Nhập tên thành phố, vd Đà Nẵng" autocomplete="off"/><button class="btn pri" type="button" data-k="s">Tìm</button></div>
    <div class="sk-res" id="sk-res"></div><div class="sk-row">${navigator.geolocation ? `<button class="btn" type="button" data-k="me">Dùng vị trí của tôi</button>` : ""}<button class="btn" type="button" data-k="d">Dùng ${esc(DEFAULT_LOC.name)} (mặc định)</button><button class="btn" type="button" data-k="x">Đóng</button></div></div>`;
  const close = () => { el.remove(); document.removeEventListener("keydown", key); }, key = e => { if (e.key === "Escape") close(); };
  const res = el.querySelector("#sk-res"), q = el.querySelector("#sk-q"); let found = [];
  const pick = loc => { svc.changeLocation(loc); close(); };
  async function search() {
    res.textContent = "Đang tìm…";
    try { found = await searchPlaces(q.value); res.innerHTML = found.length ? found.map((p, i) => `<button type="button" class="sk-pick" data-i="${i}">${esc(p.name)}</button>`).join("") : "Không tìm thấy địa điểm phù hợp."; }
    catch { res.textContent = "Không tìm được lúc này (lỗi mạng). Thử lại sau."; }
  }
  // Chỉ hỏi quyền vị trí khi bấm nút này. Làm tròn khoảng 1 km trước khi gửi cho dịch vụ thời tiết.
  const locate = () => { res.textContent = "Đang lấy vị trí…"; navigator.geolocation.getCurrentPosition(p => pick({ name: "Vị trí của tôi", lat: +p.coords.latitude.toFixed(2), lon: +p.coords.longitude.toFixed(2) }), () => { res.textContent = "Không lấy được vị trí. Bạn có thể tìm theo tên thành phố."; }, { timeout: 10000, maximumAge: 6e5 }); };
  el.addEventListener("click", e => { const t = e.target; if (t === el) return close(); const k = t.dataset?.k; if (k === "x") close(); else if (k === "me") locate(); else if (k === "s") search(); else if (k === "d") pick(DEFAULT_LOC); else if (t.dataset?.i !== undefined && found[+t.dataset.i]) pick(found[+t.dataset.i]); });
  q.addEventListener("keydown", e => { if (e.key === "Enter") search(); });
  document.addEventListener("keydown", key); document.body.appendChild(el); q.focus();
}
