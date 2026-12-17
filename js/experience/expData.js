// EXPERIENCE — nhật ký cuộc đời. Metadata nằm ở state.experience (localStorage); file ảnh/video nằm ở IndexedDB (expMedia.js).
// Schema (mở rộng được, mọi trường nội dung đều tùy chọn):
//  entries[] {id,title,date,category,type:positive|negative|milestone,description,cause,events,results,damage,lucky,lessons,emotions,
//             facts:[{k,v}] (thông tin thêm: thu nhập, công việc…), images:[mediaId], videos:[mediaId], createdAt,updatedAt}
//  albums[]  {id,title,date,category,description,cover:mediaId,items:[mediaId],createdAt,updatedAt}
//  media[]   {id,kind:image|video,name,size,w,h,caption,addedAt, remote?:{p:'gdrive',id,thumbId,path,size,at}, sync?:pending|synced|error}
//            — metadata; blob ở IndexedDB (cache) và/hoặc Google Drive. pendingDeletes[]: id file Drive chờ chuyển vào thùng rác.
//  ba[]      {id,year,aspect,before,after,note,createdAt,updatedAt} — Before & After theo năm
export const EXP_VERSION = "1.1.0";
export const TYPES = {
  positive: { label: "Tin vui", color: "#5ccf8e" },
  negative: { label: "Tin buồn", color: "#ef6b7b" },
  milestone: { label: "Dấu mốc", color: "#8ab4ff" }
};
export const CATS = [
  { id: "work", name: "Công việc" }, { id: "family", name: "Gia đình" }, { id: "finance", name: "Tài chính" }, { id: "health", name: "Sức khỏe" },
  { id: "travel", name: "Du lịch" }, { id: "incident", name: "Biến cố" }, { id: "study", name: "Học tập" }, { id: "other", name: "Khác" }
];
export const FILTERS = [["all", "Tất cả"], ["positive", "Tin vui"], ["negative", "Tin buồn"], ["milestone", "Dấu mốc"], ["work", "Công việc"], ["family", "Gia đình"], ["finance", "Tài chính"], ["health", "Sức khỏe"], ["travel", "Du lịch"]];
export const FIELDS = [["description", "Mô tả"], ["cause", "Nguyên nhân"], ["events", "Diễn biến"], ["results", "Kết quả"], ["damage", "Thiệt hại / rủi ro"], ["lucky", "May mắn"], ["lessons", "Bài học kinh nghiệm"], ["emotions", "Cảm xúc lúc đó"]];
export const BA_ASPECTS = ["Công việc", "Thu nhập", "Tài chính", "Sức khỏe", "Gia đình", "Kỹ năng", "Tính cách", "Mối quan hệ"];

const p2 = n => String(n).padStart(2, "0");
export const isDate = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
export const fmtD = d => (isDate(d) ? `${d.slice(8)}/${d.slice(5, 7)}/${d.slice(0, 4)}` : "");
export const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
export const uid = p => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
export const catName = id => CATS.find(c => c.id === id)?.name || "Khác";
export const typeInfo = t => TYPES[t] || TYPES.milestone;
export const entryItems = e => [...(e.images || []), ...(e.videos || [])];

export function defaultExp() {
  return {
    ver: 1, albums: [], media: [], entries: [], ba: [], pendingDeletes: [],
    ui: { tab: "album", mode: "diary", albumId: null, q: "", filter: "all", year: "all", month: "all", order: "desc", sumYear: "", modal: null, light: null }
  };
}
let booted = false;
export function ensureExp(st) {
  const def = defaultExp();
  if (!st.experience || typeof st.experience !== "object") st.experience = def;
  const x = st.experience;
  ["albums", "media", "entries", "ba", "pendingDeletes"].forEach(k => { if (!Array.isArray(x[k])) x[k] = []; });
  x.albums.forEach(a => { if (!Array.isArray(a.items)) a.items = []; });
  x.entries.forEach(e => { if (!Array.isArray(e.images)) e.images = []; if (!Array.isArray(e.videos)) e.videos = []; if (!Array.isArray(e.facts)) e.facts = []; });
  x.ui = { ...def.ui, ...(x.ui && typeof x.ui === "object" ? x.ui : {}) };
  if (!booted) { booted = true; x.ui.modal = null; x.ui.light = null; }
  x.ver = 1;
  return x;
}

export const meta = (x, id) => x.media.find(m => m.id === id);
export function albumCounts(x, a) {
  let im = 0, vi = 0; a.items.forEach(id => { const m = meta(x, id); if (m) (m.kind === "video" ? vi++ : im++); }); return { im, vi };
}
export const entryText = e => [e.title, e.description, e.cause, e.events, e.results, e.damage, e.lucky, e.lessons, e.emotions, catName(e.category), ...(e.facts || []).map(f => `${f.k} ${f.v}`)].join(" ").toLowerCase();

export function matchEntry(x, e) {
  const u = x.ui, q = (u.q || "").trim().toLowerCase();
  if (u.filter !== "all") { if (TYPES[u.filter]) { if (e.type !== u.filter) return false; } else if (e.category !== u.filter) return false; }
  if (u.year !== "all" && !(e.date || "").startsWith(u.year)) return false;
  if (u.month !== "all" && (e.date || "").slice(5, 7) !== u.month) return false;
  return !q || entryText(e).includes(q);
}
export function listEntries(x, extra) {
  const dir = x.ui.order === "asc" ? 1 : -1;
  return x.entries.filter(e => matchEntry(x, e) && (!extra || extra(e))).sort((a, b) => ((a.date || "") < (b.date || "") ? -1 : (a.date || "") > (b.date || "") ? 1 : (a.createdAt || "") < (b.createdAt || "") ? -1 : 1) * dir);
}
export function listAlbums(x) {
  const u = x.ui, q = (u.q || "").trim().toLowerCase();
  return x.albums.filter(a => (u.year === "all" || (a.date || "").startsWith(u.year)) && (!q || `${a.title} ${a.description || ""} ${catName(a.category)}`.toLowerCase().includes(q)))
    .sort((a, b) => ((b.date || "") < (a.date || "") ? -1 : 1));
}
export function yearList(x) {
  const s = new Set();
  x.entries.forEach(e => isDate(e.date) && s.add(e.date.slice(0, 4))); x.albums.forEach(a => isDate(a.date) && s.add(a.date.slice(0, 4))); x.ba.forEach(b => b.year && s.add(String(b.year)));
  return [...s].sort().reverse();
}
export function stats(x) {
  const per = {}; x.entries.forEach(e => { const y = (e.date || "").slice(0, 4) || "?"; const r = per[y] || (per[y] = { total: 0, positive: 0, negative: 0, milestone: 0 }); r.total++; r[e.type] = (r[e.type] || 0) + 1; });
  return {
    total: x.entries.length, positive: x.entries.filter(e => e.type === "positive").length, negative: x.entries.filter(e => e.type === "negative").length,
    albums: x.albums.length, photos: x.media.filter(m => m.kind === "image").length, videos: x.media.filter(m => m.kind === "video").length,
    per: Object.entries(per).sort((a, b) => (a[0] < b[0] ? -1 : 1)).slice(-6)
  };
}
/** Ngày này năm xưa: cùng ngày-tháng với hôm nay nhưng năm trước. */
export function onThisDay(x, today) {
  const md = today.slice(5), y = today.slice(0, 4), pick = d => isDate(d) && d.slice(5) === md && d.slice(0, 4) < y;
  return { entries: x.entries.filter(e => pick(e.date)).sort((a, b) => (a.date < b.date ? 1 : -1)), albums: x.albums.filter(a => pick(a.date)) };
}
export function summaryOf(x, year) {
  const es = x.entries.filter(e => (e.date || "").startsWith(year)).sort((a, b) => (a.date < b.date ? -1 : 1));
  return {
    entries: es, milestones: es.filter(e => e.type === "milestone"), positive: es.filter(e => e.type === "positive"), negative: es.filter(e => e.type === "negative"),
    lessons: es.filter(e => (e.lessons || "").trim()), albums: x.albums.filter(a => (a.date || "").startsWith(year)), ba: x.ba.filter(b => String(b.year) === String(year)),
    photos: es.reduce((n, e) => n + entryItems(e).length, 0) + x.albums.filter(a => (a.date || "").startsWith(year)).reduce((n, a) => n + a.items.length, 0)
  };
}
export function summaryText(x, year) {
  const s = summaryOf(x, year), L = [`TỔNG KẾT NĂM ${year}`, `${s.entries.length} sự kiện · ${s.positive.length} tin vui · ${s.negative.length} tin buồn · ${s.albums.length} album`, ""];
  const sec = (t, a, f) => { if (a.length) { L.push(t); a.forEach(e => L.push("- " + f(e))); L.push(""); } };
  sec("DẤU MỐC", s.milestones, e => `${fmtD(e.date)} — ${e.title}`); sec("TIN VUI / THÀNH TỰU", s.positive, e => `${fmtD(e.date)} — ${e.title}`);
  sec("BIẾN CỐ / TIN BUỒN", s.negative, e => `${fmtD(e.date)} — ${e.title}${e.damage ? ` (thiệt hại: ${e.damage})` : ""}`);
  sec("BÀI HỌC", s.lessons, e => `${e.title}: ${e.lessons.trim()}`); sec("BEFORE → AFTER", s.ba, b => `${b.aspect}: ${b.before || "—"} → ${b.after || "—"}`);
  return L.join("\n").trim();
}
