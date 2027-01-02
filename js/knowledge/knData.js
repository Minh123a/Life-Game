// KHO KNOWLEDGE: nhận dạng nội dung dán vào và gom danh sách. Mục mới nằm ở state.modules.knowledge.items;
// link lưu từ bản cũ (modules.knowledge.links) vẫn ở nguyên chỗ, chỉ được hiển thị chung.
export const TYPES = [["all", "Tất cả"], ["video", "Video"], ["link", "Link"], ["image", "Ảnh"], ["quote", "Quote"]];

export const COURSE_KINDS = ["Sách", "Khóa học", "Ngoại ngữ"];
export const stepPct = (pct, d) => Math.min(100, Math.max(0, (pct || 0) + d));

/** Chỉ chấp nhận http/https. */
export function safeUrl(u) {
  try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ""; } catch { return ""; }
}

export function youtubeId(url) {
  let u; try { u = new URL(url); } catch { return ""; }
  const h = u.hostname.replace(/^(www|m|music)\./, "");
  let id = "";
  if (h === "youtu.be") id = u.pathname.split("/")[1];
  else if (h === "youtube.com") id = u.pathname === "/watch" ? u.searchParams.get("v") : (u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/) || [])[1];
  return /^[\w-]{11}$/.test(id || "") ? id : "";
}

export function isFacebook(url) {
  try { return /(^|\.)(facebook\.com|fb\.watch|fb\.com)$/.test(new URL(url).hostname); } catch { return false; }
}
const fbVideo = url => isFacebook(url) && /fb\.watch|\/videos?\/|\/watch\b|\/reel\/|\/share\/[vr]\/|video\.php/.test(url);

export const host = url => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; } };

export function kindOfUrl(url) {
  if (youtubeId(url) || fbVideo(url)) return "video";
  if (/\.(jpe?g|png|webp|gif)$/i.test(url.split(/[?#]/)[0])) return "image";
  return "link";
}

/** Có link thì là link/video/ảnh (chữ còn lại là tên); không có link thì là quote ("câu nói — tác giả"). */
export function parseInput(text) {
  const t = String(text || "").trim();
  if (!t) return null;
  const m = t.match(/https?:\/\/\S+/i) || t.match(/^(?:www\.|youtu\.be\/|fb\.watch\/|(?:m\.)?(?:youtube|facebook)\.com\/)\S+$/i);
  const url = m ? safeUrl(/^https?:/i.test(m[0]) ? m[0] : "https://" + m[0]) : "";
  if (url) return { type: kindOfUrl(url), url, title: t.replace(m[0], "").replace(/\s+/g, " ").trim() };
  const q = t.match(/^([\s\S]+?)\s+[—–-]\s+([^—–\n-]{2,40})$/);
  return q ? { type: "quote", text: q[1].trim(), author: q[2].trim() } : { type: "quote", text: t };
}

/** Danh sách hiển thị: mục mới trước, sau đó tới link cũ. */
export function listItems(mod) {
  const items = (mod.items || []).map(x => ({ key: x.id, ref: x, item: x }));
  const old = (mod.links || []).map((l, i) => ({ key: `old:${i}`, ref: l, item: { ...l, type: kindOfUrl(safeUrl(l.url)) } })).reverse();
  return [...items, ...old];
}

export function titleOf(x) {
  if (x.title) return x.title;
  if (x.type === "quote") return x.text || "";
  if (youtubeId(x.url || "")) return "Video YouTube";
  if (isFacebook(x.url || "")) return x.type === "video" ? "Video Facebook" : "Bài trên Facebook";
  return host(x.url || "") || "Ảnh";
}
