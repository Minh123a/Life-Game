// WEATHER SERVICE — Open-Meteo (không cần API key). Chỉ dùng dữ liệu thật; không có số liệu giả lập.
// Cache trong localStorage (khóa riêng LIFE_GAME_WEATHER_V1, không đụng dữ liệu chính). Mất mạng → dùng cache cũ, có cờ "stale".
export const KEY = "LIFE_GAME_WEATHER_V1";
export const DEFAULT_LOC = { name: "Hải Phòng", lat: 20.8449, lon: 106.6881 };
export const TTL = 15 * 60e3;        // dữ liệu còn "mới" trong 15 phút → không gọi lại
export const STALE_AFTER = 60 * 60e3; // quá 60 phút coi là cũ
const TIMEOUT = 8000;

const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const write = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch { /* đầy bộ nhớ/ẩn danh: bỏ qua */ } };
const okLoc = l => l && typeof l.name === "string" && Number.isFinite(l.lat) && Number.isFinite(l.lon) && Math.abs(l.lat) <= 90 && Math.abs(l.lon) <= 180;
const same = (a, b) => Math.abs(a.lat - b.lat) < 1e-4 && Math.abs(a.lon - b.lon) < 1e-4;

export const getLocation = () => { const l = read().loc; return okLoc(l) ? l : DEFAULT_LOC; };
export const setLocation = loc => { if (okLoc(loc)) write({ loc: { name: loc.name, lat: loc.lat, lon: loc.lon }, cache: null }); };
export function getCache(loc) { const c = read().cache; return c && c.data && Number.isFinite(c.ts) && c.loc && same(c.loc, loc) ? c : null; }

// Mã thời tiết WMO → tiếng Việt + nhóm dùng cho hình nền
export function describe(code, isDay = 1) {
  const day = !!isDay, c = +code;
  if (c === 0) return { text: "Trời quang", icon: day ? "☀️" : "🌙", kind: "clear" };
  if (c === 1) return { text: "Gần như quang", icon: day ? "🌤️" : "🌙", kind: "clear" };
  if (c === 2) return { text: "Có mây rải rác", icon: day ? "⛅" : "☁️", kind: "clear" };
  if (c === 3) return { text: "Nhiều mây", icon: "☁️", kind: "cloud" };
  if (c === 45 || c === 48) return { text: "Sương mù", icon: "🌫️", kind: "cloud" };
  if (c >= 51 && c <= 57) return { text: "Mưa phùn", icon: "🌦️", kind: "rain" };
  if (c === 61 || c === 66) return { text: "Mưa nhỏ", icon: "🌧️", kind: "rain" };
  if (c === 63 || c === 67) return { text: "Mưa vừa", icon: "🌧️", kind: "rain" };
  if (c === 65) return { text: "Mưa to", icon: "🌧️", kind: "rain" };
  if (c >= 71 && c <= 77 || c === 85 || c === 86) return { text: "Tuyết", icon: "❄️", kind: "cloud" };
  if (c >= 80 && c <= 82) return { text: c === 82 ? "Mưa rào lớn" : "Mưa rào", icon: "🌦️", kind: "rain" };
  if (c === 95) return { text: "Dông", icon: "⛈️", kind: "rain" };
  if (c === 96 || c === 99) return { text: "Dông kèm mưa đá", icon: "⛈️", kind: "rain" };
  return { text: "Không rõ", icon: "🌡️", kind: "clear" };
}

const mins = s => { const m = /T(\d{2}):(\d{2})/.exec(s || ""); return m ? +m[1] * 60 + +m[2] : null; };
// Chuẩn hóa + kiểm tra phản hồi Open-Meteo; ném lỗi nếu thiếu dữ liệu
export function normalize(j) {
  const c = j && j.current; const num = x => typeof x === "number" && Number.isFinite(x);
  if (!c || !num(c.temperature_2m) || !num(c.weather_code)) throw new Error("Phản hồi thời tiết không hợp lệ");
  const d = describe(c.weather_code, c.is_day), cloud = num(c.cloud_cover) ? c.cloud_cover : null;
  const kind = d.kind === "clear" && cloud !== null && cloud >= 80 ? "cloud" : d.kind;
  return { temp: c.temperature_2m, feels: num(c.apparent_temperature) ? c.apparent_temperature : null, humidity: num(c.relative_humidity_2m) ? c.relative_humidity_2m : null,
    wind: num(c.wind_speed_10m) ? c.wind_speed_10m : null, code: c.weather_code, isDay: c.is_day ? 1 : 0, cloud, text: d.text, icon: d.icon, kind,
    sunrise: mins(j.daily?.sunrise?.[0]), sunset: mins(j.daily?.sunset?.[0]) };
}

async function getJson(url, fetchImpl) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), TIMEOUT);
  try { const r = await fetchImpl(url, { signal: ac.signal }); if (!r.ok) throw new Error("HTTP " + r.status); return await r.json(); } finally { clearTimeout(t); }
}
export const fetchWeather = async (loc, fetchImpl = globalThis.fetch) => normalize(await getJson(
  `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,cloud_cover,wind_speed_10m&daily=sunrise,sunset&timezone=Asia%2FHo_Chi_Minh&forecast_days=1&wind_speed_unit=kmh`, fetchImpl));

export async function searchPlaces(q, fetchImpl = globalThis.fetch) {
  q = String(q || "").trim(); if (q.length < 2) return [];
  const j = await getJson(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=vi&format=json`, fetchImpl);
  return (j.results || []).filter(r => Number.isFinite(r.latitude) && Number.isFinite(r.longitude)).map(r => ({ name: [r.name, r.admin1, r.country].filter((x, i, a) => x && a.indexOf(x) === i).join(", "), lat: r.latitude, lon: r.longitude }));
}

// Bộ điều khiển: tải khi cần, làm mới mỗi 15 phút (chỉ khi tab đang hiện và Dashboard đang hiển thị), thử lại có giãn cách khi lỗi.
export function createWeather(onChange, { fetchImpl = globalThis.fetch, isActive = () => true, now = () => Date.now() } = {}) {
  let m = { status: "loading", data: null, ts: 0, loc: getLocation(), error: "" }, busy = null, timer = 0, retry = 2 * 60e3;
  const emit = () => onChange({ ...m });
  const fresh = () => m.data && now() - m.ts < TTL;
  async function refresh(force = false) {
    const loc = m.loc; if (busy === loc || (!force && fresh())) return; busy = loc;
    try {
      const data = await fetchWeather(loc, fetchImpl); if (loc !== m.loc) return; // đã đổi địa điểm trong lúc chờ
      const ts = now(); write({ ...read(), loc, cache: { loc, ts, data } }); m = { status: "ok", data, ts, loc, error: "" }; retry = 2 * 60e3;
    } catch (e) {
      if (loc !== m.loc) return;
      m = m.data ? { ...m, status: "stale", error: "Không cập nhật được, đang dùng dữ liệu đã lưu" } : { ...m, status: "error", error: "Không tải được thời tiết" };
      schedule(retry); retry = Math.min(retry * 2, TTL);
    } finally { if (busy === loc) busy = null; }
    emit();
  }
  function schedule(ms = TTL) { clearTimeout(timer); timer = setTimeout(() => { if (isActive()) refresh(true); schedule(); }, ms); }
  const onWake = () => { if (isActive() && (!document.hidden) && !fresh()) refresh(); };
  return {
    start() {
      const c = getCache(m.loc);
      if (c) m = { ...m, data: c.data, ts: c.ts, status: now() - c.ts > STALE_AFTER ? "stale" : "ok", error: now() - c.ts > STALE_AFTER ? "Dữ liệu đã lưu, chưa cập nhật được" : "" };
      emit(); refresh(); schedule();
      if (typeof window !== "undefined") { window.addEventListener("online", onWake); document.addEventListener("visibilitychange", onWake); }
    },
    retry: () => refresh(true),
    wake: () => refresh(false),
    changeLocation(loc) { setLocation(loc); m = { status: "loading", data: null, ts: 0, loc: getLocation(), error: "" }; emit(); refresh(true); },
    get model() { return { ...m }; }
  };
}
