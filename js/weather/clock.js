// CLOCK — giờ thực theo múi giờ Asia/Ho_Chi_Minh, tiếng Việt. Không phụ thuộc module nào khác.
export const TZ = "Asia/Ho_Chi_Minh";
const fmt = new Intl.DateTimeFormat("vi-VN", { timeZone: TZ, hourCycle: "h23", hour: "2-digit", minute: "2-digit", second: "2-digit", weekday: "long", day: "numeric", month: "numeric", year: "numeric" });

export function vnNow(d = new Date()) {
  const p = Object.fromEntries(fmt.formatToParts(d).map(x => [x.type, x.value]));
  const hh = p.hour.padStart(2, "0"), mm = p.minute.padStart(2, "0"), ss = p.second.padStart(2, "0");
  const wd = p.weekday.charAt(0).toUpperCase() + p.weekday.slice(1);
  return { hh, mm, ss, time: `${hh}:${mm}:${ss}`, weekday: wd, date: `${wd}, ngày ${p.day} tháng ${p.month} năm ${p.year}`, minutes: (+hh) * 60 + (+mm) };
}

// Gọi cb mỗi giây (căn theo đầu giây). cb trả về false để dừng. Trả về hàm dừng.
export function startClock(cb) {
  let t = 0, stopped = false;
  const loop = () => { if (stopped) return; if (cb(vnNow()) === false) return; t = setTimeout(loop, 1000 - (Date.now() % 1000) + 5); };
  loop();
  return () => { stopped = true; clearTimeout(t); };
}
