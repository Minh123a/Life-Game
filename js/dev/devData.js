// DEVELOPMENT CENTER — dữ liệu, hằng số, đồng bộ bản phát hành và thống kê. Không phụ thuộc store (tránh import vòng).
import { RELEASES } from "../version.js";
import { SEED_ROADMAP, SEED_TASKS } from "./devSeed.js";

export const VSTATUS = { stable: "Stable", beta: "Beta", development: "Development" };
export const ST = { completed: "Completed", progress: "In Progress", planned: "Planned", backlog: "Backlog" };
export const ST_VN = { completed: "Đã hoàn thành", progress: "Đang phát triển", planned: "Đã lên kế hoạch", backlog: "Ý tưởng (Backlog)" };
export const PRI = { critical: "Critical", high: "High", medium: "Medium", low: "Low" };
export const TS = { todo: "Chưa làm", doing: "Đang làm", done: "Hoàn thành", paused: "Tạm dừng" };
export const HORIZON = { next: "Next Up", upcoming: "Upcoming", future: "Future Vision" };
export const GROUPS = ["Framework", "Character", "Dashboard", "Finance", "Relationships", "Health", "Career", "Knowledge", "Goals", "Experience", "Assets", "Journal", "Achievement", "Hệ thống"];

export const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" }); // YYYY-MM-DD giờ VN
export const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s + "T00:00:00Z")) && new Date(s + "T00:00:00Z").toISOString().slice(0, 10) === s;
export const isVer = s => /^\d+\.\d+\.\d+$/.test(s);
export const cmpVer = (a, b) => { const x = a.split(".").map(Number), y = b.split(".").map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };
export const sortedVersions = d => [...d.versions].sort((a, b) => cmpVer(b.v, a.v)); // mới nhất trước

// Loại bản cập nhật suy ra từ số version so với bản liền trước: Major / Minor / Patch (bản đầu tiên = Khởi tạo)
export function verType(d, v) {
  const prev = d.versions.map(x => x.v).filter(x => cmpVer(x, v) < 0).sort(cmpVer).pop();
  if (!prev) return "init";
  const a = v.split(".").map(Number), b = prev.split(".").map(Number);
  return a[0] !== b[0] ? "major" : a[1] !== b[1] ? "minor" : "patch";
}

export const defaultDev = () => ({ meta: { name: "LifeOS · LIFE GAME", status: "development", updatedAt: "" }, versions: [], roadmap: [], tasks: [], seeded: [] });

// Nạp bản phát hành / mục mẫu CHƯA từng nạp. Không ghi đè chỉnh sửa; mục đã xóa không bị nạp lại. Trả về true nếu có thay đổi.
export function syncDev(d) {
  ["versions", "roadmap", "tasks", "seeded"].forEach(k => { if (!Array.isArray(d[k])) d[k] = []; });
  const seen = new Set(d.seeded); let changed = false;
  const mark = k => { d.seeded.push(k); seen.add(k); changed = true; };
  RELEASES.forEach(r => { const k = "v:" + r.v; if (seen.has(k)) return; mark(k);
    if (!d.versions.some(x => x.v === r.v)) d.versions.push({ id: "v" + r.v, v: r.v, date: r.date, title: r.title, summary: r.summary, added: [...r.added], improved: [...r.improved], fixed: [...r.fixed], milestone: r.milestone || "", updatedAt: r.date }); });
  SEED_ROADMAP.forEach(i => { const k = "r:" + i.key; if (seen.has(k)) return; mark(k); const { key, ...rest } = i; d.roadmap.push({ id: "r_" + key, ...rest, updatedAt: i.due || "" }); });
  SEED_TASKS.forEach(i => { const k = "k:" + i.key; if (seen.has(k)) return; mark(k); const { key, ...rest } = i; d.tasks.push({ id: "k_" + key, ...rest, updatedAt: "" }); });
  if (!d.meta || typeof d.meta !== "object") { d.meta = defaultDev().meta; changed = true; }
  return changed;
}

export function stats(d) {
  const rm = d.roadmap, by = s => rm.filter(x => x.status === s), active = rm.filter(x => x.status !== "backlog");
  const dates = d.versions.map(v => v.date).filter(Boolean).sort();
  const groups = [...new Set(rm.map(x => x.group))];
  const modulesDone = groups.filter(g => { const it = rm.filter(x => x.group === g && x.status !== "backlog"); return it.length && it.every(x => x.status === "completed"); });
  return {
    versions: d.versions.length, latestRelease: dates[dates.length - 1] || "", editedAt: d.meta.updatedAt || "",
    done: by("completed").length, progressN: by("progress").length, planned: by("planned").length, backlog: by("backlog").length, totalItems: rm.length,
    overall: active.length ? Math.round(active.reduce((n, x) => n + (+x.progress || 0), 0) / active.length) : 0,
    added: d.versions.reduce((n, v) => n + v.added.length, 0), improved: d.versions.reduce((n, v) => n + v.improved.length, 0), fixed: d.versions.reduce((n, v) => n + v.fixed.length, 0),
    milestones: sortedVersions(d).filter(v => v.milestone), modulesDone,
    tasksOpen: d.tasks.filter(t => t.status !== "done").length, tasksDone: d.tasks.filter(t => t.status === "done").length
  };
}

// Trạng thái giao diện tạm (không lưu)
export const ui = { open: {}, ver: {}, modal: null, fStatus: "", fGroup: "" };
