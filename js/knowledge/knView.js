// GIAO DIỆN KHO KNOWLEDGE. Nút dùng data-kn (bộ xử lý riêng ở đây); quest và ghi chú vẫn dùng data-a của app.
// Hộp chi tiết nằm ngoài #main để video đang xem không bị tải lại khi app vẽ lại.
import { state, commit, modLevel } from "../store.js";
import { storeFile, delMedia, hydrate } from "../experience/expMedia.js";
import { toast } from "../ui/ambient.js";
import { TYPES, parseInput, listItems, COURSE_KINDS, stepPct, titleOf, youtubeId, isFacebook, safeUrl, host } from "./knData.js";

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const mod = () => state.modules.knowledge;
const ui = { filter: "all", search: "", more: false, open: "", page: 1 };
const PER_PAGE = 12;
const newId = () => `k_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
const find = key => listItems(mod()).find(x => x.key === key);

function thumb(x) {
  const yt = youtubeId(x.url || "");
  if (x.type === "quote") return `<blockquote>${esc(x.text)}</blockquote>`;
  const img = x.mediaId ? `<img data-mid="${esc(x.mediaId)}" data-v="thumb" alt="">`
    : yt ? `<img src="https://i.ytimg.com/vi/${yt}/hqdefault.jpg" alt="" loading="lazy">`
    : x.type === "image" ? `<img src="${esc(safeUrl(x.url))}" alt="" loading="lazy" referrerpolicy="no-referrer">`
    : `<span class="kn-ph ${isFacebook(x.url) ? "fb" : ""}">${isFacebook(x.url) ? "f" : esc((host(x.url)[0] || "?").toUpperCase())}</span>`;
  return `<span class="kn-thumb">${img}${x.type === "video" ? `<b class="kn-play">▶</b>` : ""}</span>`;
}

function card({ key, item: x }) {
  const label = x.type === "quote" ? (x.author || "") : titleOf(x);
  const find = [x.title, x.text, x.author, x.note, x.url].join(" ").toLowerCase();
  return `<button type="button" class="kn-card ${x.type} ${x.seen ? "seen" : ""}" data-kn="open" data-key="${esc(key)}" data-find="${esc(find)}">${thumb(x)}${label ? `<span class="kn-name">${esc(label)}</span>` : ""}${x.seen ? `<i class="kn-seen" title="Đã xem">✓</i>` : ""}</button>`;
}

function extras() {
  const d = mod();
  const quests = d.quests.map((q, i) => `<div class="kn-li"><label><input type="checkbox" ${q.done ? "checked" : ""} data-a="toggle" data-m="knowledge" data-i="${i}"> <span class="${q.done ? "done" : ""}">${esc(q.title)}</span></label><span>+${q.exp} EXP <button type="button" class="kn-x" data-a="del" data-k="quests" data-i="${i}" data-m="knowledge" aria-label="Xóa">✕</button></span></div>`).join("");
  const notes = d.notes.map((n, i) => `<div class="kn-li"><span><small>${esc(n.date)}</small> ${String(n.text).length > 140 ? `<details class="arc-more"><summary>${esc(String(n.text).slice(0, 120))}… <u>Xem thêm</u></summary>${esc(n.text)}</details>` : esc(n.text)}</span><button type="button" class="kn-x" data-a="del" data-k="notes" data-i="${i}" data-m="knowledge" aria-label="Xóa">✕</button></div>`).join("");
  return `<details class="kn-more" ${ui.more ? "open" : ""}><summary data-kn="more">Nhiệm vụ và ghi chú <small>Level ${modLevel("knowledge")} · ${d.quests.filter(q => !q.done).length} việc chờ · ${d.notes.length} ghi chú</small></summary>
    <h3>Nhiệm vụ</h3>${quests}<div class="kn-row"><input id="q-t" placeholder="Nhiệm vụ mới"><input id="q-e" type="number" min="1" value="10" aria-label="EXP"><button type="button" data-a="addQuest" data-m="knowledge">Thêm</button></div>
    <h3>Ghi chú</h3>${notes}<div class="kn-row"><input id="n-t" placeholder="Bài học, ý tưởng"><button type="button" data-a="addNote" data-m="knowledge">Thêm</button></div></details>`;
}

function courses() {
  const list = [...(mod().courses || [])].sort((a, b) => (a.pct >= 100) - (b.pct >= 100));
  return `<section class="kn-courses"><h3>📖 Đang học</h3>
    ${list.map(c => `<div class="kn-course"><div class="kn-li"><span><small>${esc(c.kind)}</small> ${esc(c.title)}</span><span class="kn-steps"><b>${c.pct >= 100 ? "Xong" : c.pct + "%"}</b><button type="button" data-kn="course" data-id="${esc(c.id)}" data-d="-10" aria-label="Giảm 10%">−</button><button type="button" data-kn="course" data-id="${esc(c.id)}" data-d="10" aria-label="Tăng 10%">+</button><button type="button" class="kn-x" data-kn="courseDel" data-id="${esc(c.id)}" aria-label="Xóa">✕</button></span></div><div class="arc-progress"><i style="width:${c.pct}%"></i></div></div>`).join("")}
    <div class="kn-row"><select id="kn-ckind" aria-label="Loại">${COURSE_KINDS.map(k => `<option>${k}</option>`).join("")}</select><input id="kn-course" maxlength="120" placeholder="Tên sách, khóa học"><button type="button" data-kn="courseAdd">Thêm</button></div></section>`;
}

export function renderKnowledge() {
  const all = listItems(mod());
  const has = t => t === "all" || all.some(x => x.item.type === t);
  if (!has(ui.filter)) ui.filter = "all";
  const list = all.filter(x => ui.filter === "all" || x.item.type === ui.filter);
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  ui.page = Math.min(ui.page, pages);
  queueMicrotask(() => { hydrate(document.getElementById("main")); applySearch(); });
  return `<div class="kn">
    <div class="kn-add">
      <textarea id="kn-in" rows="1" placeholder="Dán link hoặc gõ một câu hay" aria-label="Dán link hoặc gõ quote"></textarea>
      <button type="button" class="pri" data-kn="save">Lưu</button>
    </div>
    <label class="arc-drop" tabindex="0"><b>🖼️ Kéo ảnh vào đây</b><small>hoặc bấm để chọn (JPG, PNG, WEBP, GIF)</small><input type="file" id="kn-file" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden></label>
    ${all.length ? `<div class="kn-bar"><div class="kn-tabs">${TYPES.filter(([t]) => has(t)).map(([t, n]) => `<button type="button" class="${ui.filter === t ? "on" : ""}" data-kn="filter" data-t="${t}">${n}</button>`).join("")}</div>
      ${all.length > 6 ? `<input id="kn-search" type="search" placeholder="Tìm" value="${esc(ui.search)}" aria-label="Tìm trong kho">` : ""}</div>` : ""}
    ${all.length ? `<div class="kn-grid">${list.map(card).join("")}</div>${pages > 1 ? `<nav class="arc-pages" aria-label="Phân trang">${Array.from({ length: pages }, (_, i) => `<button type="button" class="${ui.page === i + 1 ? "on" : ""}" data-kn="page" data-p="${i + 1}" aria-label="Trang ${i + 1}">${i + 1}</button>`).join("")}</nav>` : ""}` : `<p class="kn-empty">Chưa có gì. Lưu link, video, ảnh hay câu nói để xem sau.</p>`}
    ${courses()}${extras()}</div>`;
}

// Đang tìm thì xét mọi mục, không tìm thì chỉ hiện trang đang chọn.
function applySearch() {
  const q = document.getElementById("kn-search") ? ui.search.trim().toLowerCase() : "";
  document.querySelectorAll(".kn-card").forEach((c, i) => { c.hidden = q ? !c.dataset.find.includes(q) : Math.floor(i / PER_PAGE) + 1 !== ui.page; });
  const nav = document.querySelector(".arc-pages"); if (nav) nav.hidden = !!q;
}

/* ---------- Thêm ---------- */
function add(item) { (mod().items ||= []).unshift({ id: newId(), date: new Date().toLocaleDateString("sv-SE"), ...item }); }
function saveText() {
  const box = document.getElementById("kn-in"), item = parseInput(box?.value);
  if (!item) { box?.focus(); return; }
  box.value = ""; add(item); ui.filter = "all"; ui.search = ""; commit();
  toast("Đã lưu", "ok");
}
async function savePhotos(files) {
  let n = 0;
  for (const f of files) {
    try { const m = await storeFile(f); add({ type: "image", mediaId: m.id, title: "" }); n++; }
    catch (e) { toast(e?.message || "Không lưu được ảnh", "err", 5000); }
  }
  if (n) { ui.filter = "all"; commit(); toast(`Đã lưu ${n} ảnh`, "ok"); }
}

/* ---------- Chi tiết ---------- */
function media(x) {
  const yt = youtubeId(x.url || "");
  if (yt) return `<div class="kn-frame"><iframe src="https://www.youtube-nocookie.com/embed/${yt}" title="Video" allow="fullscreen; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
  if (x.type === "video" && isFacebook(x.url)) return `<div class="kn-frame"><iframe src="https://www.facebook.com/plugins/video.php?show_text=false&href=${encodeURIComponent(safeUrl(x.url))}" title="Video" allow="fullscreen; encrypted-media; picture-in-picture"></iframe></div>`;
  if (x.mediaId) return `<img class="kn-full" data-mid="${esc(x.mediaId)}" data-v="blob" alt="">`;
  if (x.type === "image") return `<img class="kn-full" src="${esc(safeUrl(x.url))}" alt="" referrerpolicy="no-referrer">`;
  return "";
}
function close() { document.getElementById("kn-modal")?.remove(); ui.open = ""; }
function open(key) {
  const hit = find(key); if (!hit) return;
  close(); ui.open = key;
  const x = hit.item, url = safeUrl(x.url || "");
  const el = document.createElement("div"); el.id = "kn-modal";
  el.innerHTML = `<div class="kn-box" role="dialog" aria-modal="true" aria-label="Chi tiết">
    <button type="button" class="kn-close" data-kn="close" aria-label="Đóng">✕</button>
    ${media(x)}
    ${x.type === "quote" ? `<textarea data-field="text" rows="4" aria-label="Câu trích dẫn">${esc(x.text)}</textarea><input data-field="author" value="${esc(x.author)}" placeholder="Tác giả">`
      : `<input data-field="title" value="${esc(x.title)}" placeholder="Đặt tên" aria-label="Tên">`}
    <textarea data-field="note" rows="2" placeholder="Ghi chú">${esc(x.note)}</textarea>
    <div class="kn-acts">
      ${url ? `<a class="pri" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Mở link ↗</a>` : ""}
      <button type="button" data-kn="seen" class="${x.seen ? "on" : ""}">${x.seen ? "✓ Đã xem" : "Đánh dấu đã xem"}</button>
      <button type="button" class="bad" data-kn="del">Xóa</button>
    </div></div>`;
  document.body.appendChild(el);
  hydrate(el);
}
function remove() {
  const hit = find(ui.open); if (!hit || !confirm("Xóa mục này?")) return;
  const d = mod();
  if (ui.open.startsWith("old:")) d.links.splice(d.links.indexOf(hit.ref), 1);
  else { d.items.splice(d.items.indexOf(hit.ref), 1); if (hit.ref.mediaId) delMedia(hit.ref.mediaId); }
  close(); commit();
}

document.addEventListener("click", e => {
  if (e.target.id === "kn-modal") return close();
  const t = e.target.closest("[data-kn]"); if (!t) return;
  const a = t.dataset.kn;
  if (a === "save") saveText();
  else if (a === "courseAdd") {
    const title = document.getElementById("kn-course").value.trim(); if (!title) return;
    (mod().courses ||= []).push({ id: newId(), title, kind: document.getElementById("kn-ckind").value, pct: 0 }); document.getElementById("kn-course").value = ""; commit();
  } else if (a === "course") { const c = (mod().courses || []).find(x => x.id === t.dataset.id); if (c) { c.pct = stepPct(c.pct, +t.dataset.d); commit(); } }
  else if (a === "courseDel") { if (confirm("Xóa mục này?")) { mod().courses = mod().courses.filter(x => x.id !== t.dataset.id); commit(); } }
  else if (a === "filter") { ui.filter = t.dataset.t; ui.page = 1; commit(); }
  else if (a === "page") { ui.page = Number(t.dataset.p); commit(); }
  else if (a === "more") ui.more = !t.parentElement.open; // <details> tự đóng mở, chỉ nhớ lại cho lần vẽ sau
  else if (a === "open") open(t.dataset.key);
  else if (a === "close") close();
  else if (a === "del") remove();
  else if (a === "seen") { const hit = find(ui.open); if (!hit) return; hit.ref.seen = !hit.ref.seen; t.classList.toggle("on", hit.ref.seen); t.textContent = hit.ref.seen ? "✓ Đã xem" : "Đánh dấu đã xem"; commit(); }
});
document.addEventListener("input", e => {
  if (e.target.id === "kn-search") { ui.search = e.target.value; applySearch(); return; }
  const field = e.target.closest("#kn-modal") && e.target.dataset.field; if (!field) return;
  const hit = find(ui.open); if (!hit) return;
  hit.ref[field] = e.target.value;
  commit();
});
document.addEventListener("change", e => { if (e.target.id === "kn-file") { const files = [...e.target.files]; e.target.value = ""; savePhotos(files); } });
document.addEventListener("keydown", e => {
  if (e.key === "Escape") close();
  else if (e.target.id === "kn-in" && e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); saveText(); }
});
// Dán ảnh đã chụp màn hình thẳng vào trang
document.addEventListener("paste", e => {
  if (state.nav !== "knowledge" || ui.open) return;
  const files = [...(e.clipboardData?.files || [])].filter(f => f.type.startsWith("image/"));
  if (files.length) { e.preventDefault(); savePhotos(files); }
});
window.addEventListener("hashchange", close);
// Ảnh thu nhỏ không tải được (mất mạng, video đã gỡ): bỏ ảnh hỏng, giữ ô trống
document.addEventListener("error", e => { if (e.target.matches?.(".kn-thumb img")) e.target.remove(); }, true);
// Kéo thả ảnh vào ô thả
for (const type of ["dragover", "dragleave", "drop"]) document.addEventListener(type, e => {
  const zone = e.target.closest?.(".arc-drop"); if (!zone) return;
  e.preventDefault();
  zone.classList.toggle("over", type === "dragover");
  if (type === "drop") savePhotos([...e.dataTransfer.files].filter(f => f.type.startsWith("image/")));
});
