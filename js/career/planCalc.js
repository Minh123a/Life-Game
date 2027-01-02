// Phần tính toán thuần cho kế hoạch trong Career: ngày, việc lặp, lịch âm. Không đụng DOM hay store.
export const iso = (d = new Date()) => d.toLocaleDateString("sv-SE");
const utc = s => { const [y, m, d] = s.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d)); };
export const addDays = (s, n) => { const d = utc(s); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
/** 0 = thứ Hai … 6 = Chủ nhật. */
export const weekday = s => (utc(s).getUTCDay() + 6) % 7;
export const weekStart = s => addDays(s, -weekday(s));
export const daysBetween = (a, b) => Math.round((utc(b) - utc(a)) / 864e5);

/** Việc có mặt trong ngày: đúng ngày, hoặc lặp theo thứ kể từ ngày bắt đầu. */
export const occurs = (t, day) => t.repeat?.length ? day >= t.date && t.repeat.includes(weekday(day)) : t.date === day;
export const isDone = (t, day) => !!t.done?.[day];
export const tasksOn = (tasks, day) => tasks.filter(t => occurs(t, day))
  .sort((a, b) => isDone(a, day) - isDone(b, day) || (b.prio || 0) - (a.prio || 0) || String(a.time || "99").localeCompare(String(b.time || "99")));
/** Việc một lần đã quá ngày mà chưa xong. */
export const missed = (tasks, today) => tasks.filter(t => !t.repeat?.length && t.date < today && !isDone(t, t.date)).sort((a, b) => a.date.localeCompare(b.date));

/* ---- Lịch âm Việt Nam (UTC+7), theo thuật toán thiên văn phổ biến của Hồ Ngọc Đức ---- */
const PI = Math.PI, TZ = 7, INT = Math.floor;
const jdn = (d, m, y) => { const a = INT((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3; return d + INT((153 * mm + 2) / 5) + 365 * yy + INT(yy / 4) - INT(yy / 100) + INT(yy / 400) - 32045; };
function newMoon(k) {
  const T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
  let jd = 2415020.75933 + 29.53058868 * k + .0001178 * T2 - .000000155 * T3 + .00033 * Math.sin((166.56 + 132.87 * T - .009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - .0000333 * T2 - .00000347 * T3, Mp = 306.0253 + 385.81691806 * k + .0107306 * T2 + .00001236 * T3, F = 21.2964 + 390.67050646 * k - .0016528 * T2 - .00000239 * T3;
  const C = (.1734 - .000393 * T) * Math.sin(M * dr) + .0021 * Math.sin(2 * dr * M) - .4068 * Math.sin(Mp * dr) + .0161 * Math.sin(2 * dr * Mp) - .0004 * Math.sin(3 * dr * Mp)
    + .0104 * Math.sin(2 * dr * F) - .0051 * Math.sin(dr * (M + Mp)) - .0074 * Math.sin(dr * (M - Mp)) + .0004 * Math.sin(dr * (2 * F + M)) - .0004 * Math.sin(dr * (2 * F - M))
    - .0006 * Math.sin(dr * (2 * F + Mp)) + .001 * Math.sin(dr * (2 * F - Mp)) + .0005 * Math.sin(dr * (2 * Mp + M));
  const delta = T < -11 ? .001 + .000839 * T + .0002261 * T2 - .00000845 * T3 - .000000081 * T * T3 : -.000278 + .000265 * T + .000262 * T2;
  return INT(jd + C - delta + .5 + TZ / 24);
}
function sunSector(day) {
  const T = (day - 2451545.5 - TZ / 24) / 36525, T2 = T * T, dr = PI / 180;
  const M = 357.5291 + 35999.0503 * T - .0001559 * T2 - .00000048 * T * T2, L0 = 280.46645 + 36000.76983 * T + .0003032 * T2;
  let L = (L0 + (1.9146 - .004817 * T - .000014 * T2) * Math.sin(dr * M) + (.019993 - .000101 * T) * Math.sin(2 * dr * M) + .00029 * Math.sin(3 * dr * M)) * dr;
  L -= PI * 2 * INT(L / (PI * 2));
  return INT(L / PI * 6);
}
const month11 = y => { const k = INT((jdn(31, 12, y) - 2415021) / 29.530588853); const nm = newMoon(k); return sunSector(nm) >= 9 ? newMoon(k - 1) : nm; };
function leapOffset(a11) {
  const k = INT((a11 - 2415021.076998695) / 29.530588853 + .5); let last, i = 1, arc = sunSector(newMoon(k + i));
  do { last = arc; arc = sunSector(newMoon(k + ++i)); } while (arc !== last && i < 14);
  return i - 1;
}
export function lunar(s) {
  const [yy, mm, dd] = s.split("-").map(Number), day = jdn(dd, mm, yy);
  const k = INT((day - 2415021.076998695) / 29.530588853);
  let start = newMoon(k + 1); if (start > day) start = newMoon(k);
  let a11 = month11(yy), b11 = a11, year;
  if (a11 >= start) { year = yy; a11 = month11(yy - 1); } else { year = yy + 1; b11 = month11(yy + 1); }
  const diff = INT((start - a11) / 29); let month = diff + 11, leap = false;
  if (b11 - a11 > 365) { const off = leapOffset(a11); if (diff >= off) { month = diff + 10; leap = diff === off; } }
  if (month > 12) month -= 12;
  if (month >= 11 && diff < 4) year -= 1;
  return { day: day - start + 1, month, year, leap };
}

const SOLAR = { "01-01": "Tết Dương lịch", "02-14": "Valentine", "03-08": "Quốc tế Phụ nữ", "04-30": "Giải phóng miền Nam", "05-01": "Quốc tế Lao động", "06-01": "Quốc tế Thiếu nhi", "09-02": "Quốc khánh", "10-20": "Phụ nữ Việt Nam", "11-20": "Nhà giáo Việt Nam", "12-25": "Giáng sinh" };
const LUNAR = { "1/1": "Tết Nguyên đán", "15/1": "Rằm tháng Giêng", "10/3": "Giỗ Tổ Hùng Vương", "15/4": "Phật đản", "5/5": "Tết Đoan ngọ", "15/7": "Vu Lan", "15/8": "Tết Trung thu", "23/12": "Ông Công ông Táo" };
export function holidays(s) {
  const l = lunar(s), md = s.slice(5);
  return [SOLAR[md], !l.leap && LUNAR[`${l.day}/${l.month}`]].filter(Boolean);
}
/** Ngày lễ và sinh nhật trong `span` ngày tới. */
export function upcoming(today, people = [], span = 120) {
  const out = [];
  for (let i = 0; i <= span; i++) {
    const d = addDays(today, i);
    holidays(d).forEach(name => out.push({ date: d, in: i, name }));
    people.filter(p => p.birth?.slice(5) === d.slice(5)).forEach(p => out.push({ date: d, in: i, name: `Sinh nhật ${p.name}` }));
  }
  return out;
}
