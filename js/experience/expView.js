import { state } from "../store.js";
import { esc, renderModule } from "../views.js";
import { BA_ASPECTS, CATS, EXP_VERSION, FIELDS, FILTERS, TYPES, albumCounts, catName, ensureExp, entryItems, fmtD, isDate, listAlbums, listEntries, meta, onThisDay, stats, summaryOf, todayStr, typeInfo, yearList } from "./expData.js";
import { cachedUrl, hydrate } from "./expMedia.js";
import { badgeHtml, chipText, cloudInfo, quotaHtml, refreshQuota } from "./expCloud.js";
import { LIMITS } from "./expMedia.js";
import { ensureExpStyle } from "./expStyle.js";

const MONTHS = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));
const TABS = [["album", "Album"], ["news", "Tin vui · Tin buồn"], ["timeline", "Dấu mốc"], ["lessons", "Bài học"], ["ba", "Before & After"], ["year", "Tổng kết năm"]];
const opt = (v, l, sel) => `<option value="${esc(v)}" ${String(sel) === String(v) ? "selected" : ""}>${esc(l)}</option>`;
const nl = s => esc(s).replace(/\n/g, "<br>");
const badge = t => `<span class="xp-badge" style="--c:${typeInfo(t).color}">${typeInfo(t).label}</span>`;
const pill = t => `<span class="xp-pill">${esc(t)}</span>`;
export const mimg = (id, v = "thumb", cls = "") => { const u = cachedUrl(id, v); return `<img class="${cls}" alt="" draggable="false" data-mid="${esc(id)}" data-v="${v}" ${u ? `src="${u}" data-ok="1"` : ""}/>`; };
const empty = (icon, title, sub, cta) => `<div class="xp-empty"><div class="xp-ei">${icon}</div><b>${title}</b><p>${sub}</p>${cta || ""}</div>`;

/* ---------- khối chung ---------- */
function statsStrip(x) {
  const s = stats(x), mx = Math.max(1, ...s.per.map(p => p[1].total));
  const card = (l, n, c, sub) => `<div class="xp-stat"><small>${l}</small><b ${c ? `style="color:${c}"` : ""}>${n}</b>${sub ? `<em>${sub}</em>` : ""}</div>`;
  return `<div class="xp-stats">${card("Sự kiện", s.total)}${card("Tin vui", s.positive, TYPES.positive.color)}${card("Tin buồn", s.negative, TYPES.negative.color)}${card("Album", s.albums, "", `${s.photos} ảnh · ${s.videos} video`)}
    <div class="xp-stat xp-chart"><small>Sự kiện theo năm</small>${s.per.length ? `<div class="xp-bars">${s.per.map(([y, r]) => `<div title="${y}: ${r.total} sự kiện (${r.positive || 0} vui · ${r.negative || 0} buồn)"><i style="height:${Math.max(8, Math.round((r.total / mx) * 100))}%"></i><span>${r.total}</span><em>${y}</em></div>`).join("")}</div>` : `<em class="xp-mu">Chưa có dữ liệu</em>`}</div></div>`;
}
function banner(x) {
  const o = onThisDay(x, todayStr()), n = o.entries.length + o.albums.length; if (!n) return "";
  return `<div class="xp-otd"><div class="xp-otd-h"><b>Ngày này năm xưa</b><span class="xp-mu">${fmtD(todayStr()).slice(0, 5)} · ${n} kỷ niệm</span></div><div class="xp-otd-l">${o.entries.map(e => `<button class="xp-otd-i" data-a="xpOpenEntry" data-id="${esc(e.id)}"><i style="background:${typeInfo(e.type).color}"></i><span>${e.date.slice(0, 4)}</span>${esc(e.title)}</button>`).join("")}${o.albums.map(a => `<button class="xp-otd-i" data-a="xpOpenAlbum" data-id="${esc(a.id)}"><i style="background:#8ab4ff"></i><span>${a.date.slice(0, 4)}</span>📷 ${esc(a.title)}</button>`).join("")}</div></div>`;
}
function toolbar(x, o) {
  const u = x.ui, years = yearList(x);
  return `<div class="xp-tool"><input class="xp-in xp-search" id="xp-search" data-xp-q placeholder="🔍 Tìm theo tên hoặc nội dung…" value="${esc(u.q)}"/>
    <select class="xp-in" data-xp-f="year" aria-label="Năm">${opt("all", "Mọi năm", u.year)}${years.map(y => opt(y, y, u.year)).join("")}</select>
    ${o.month ? `<select class="xp-in" data-xp-f="month" aria-label="Tháng">${opt("all", "Mọi tháng", u.month)}${MONTHS.map(m => opt(m, "Tháng " + m, u.month)).join("")}</select>` : ""}
    ${o.order ? `<button class="xp-btn sm" data-a="xpSet" data-k="order" data-v="${u.order === "asc" ? "desc" : "asc"}" title="Đổi thứ tự">${u.order === "asc" ? "Cũ nhất ↑" : "Mới nhất ↓"}</button>` : ""}
    ${(u.q || u.year !== "all" || u.month !== "all" || u.filter !== "all") ? `<button class="xp-btn sm" data-a="xpClear">Xóa lọc</button>` : ""}</div>
    ${o.chips ? `<div class="xp-chips">${FILTERS.map(([k, l]) => `<button class="xp-chip ${u.filter === k ? "on" : ""}" ${TYPES[k] ? `style="--c:${TYPES[k].color}"` : ""} data-a="xpSet" data-k="filter" data-v="${k}">${l}</button>`).join("")}</div>` : ""}`;
}
const filtered = x => x.ui.q || x.ui.year !== "all" || x.ui.month !== "all" || x.ui.filter !== "all";

/* ---------- ALBUM ---------- */
function albumsTab(x) {
  const list = listAlbums(x);
  const head = `<div class="xp-sec-h"><h3>Khoảnh khắc trong năm</h3><button class="xp-btn pri" data-a="xpNewAlbum">＋ Album mới</button></div>`;
  if (!x.albums.length) return head + empty("📷", "Chưa có album nào", "Tạo album cho một chuyến đi, một dịp đặc biệt hay một năm để lưu ảnh và video.", `<button class="xp-btn pri" data-a="xpNewAlbum">＋ Tạo album đầu tiên</button>`);
  if (!list.length) return head + toolbar(x, {}) + empty("🔍", "Không có album khớp", "Thử đổi từ khóa hoặc năm.", `<button class="xp-btn" data-a="xpClear">Xóa lọc</button>`);
  const byY = {}; list.forEach(a => (byY[(a.date || "").slice(0, 4) || "—"] = byY[(a.date || "").slice(0, 4) || "—"] || []).push(a));
  return head + toolbar(x, {}) + Object.keys(byY).sort().reverse().map(y => `<div class="xp-yh"><b>${y}</b><span>${byY[y].length} album</span></div><div class="xp-albums">${byY[y].map(a => albumCard(x, a)).join("")}</div>`).join("");
}
function albumCard(x, a) {
  const c = albumCounts(x, a), cover = a.cover && a.items.includes(a.cover) ? a.cover : a.items[0];
  return `<article class="xp-acard" data-a="xpOpenAlbum" data-id="${esc(a.id)}" tabindex="0" role="button" aria-label="${esc(a.title)}"><div class="xp-thumb">${cover ? mimg(cover, "thumb") : `<div class="xp-ph">📷</div>`}<span class="xp-cnt">${c.im} ảnh${c.vi ? ` · ${c.vi} video` : ""}</span></div>
    <div class="xp-ab"><b>${esc(a.title)}</b><div class="xp-mu">${fmtD(a.date)}${a.category ? " · " + esc(catName(a.category)) : ""}</div></div></article>`;
}
function albumDetail(x, a) {
  const c = albumCounts(x, a);
  return `<div class="xp-sec-h"><button class="xp-btn" data-a="xpBack">‹ Tất cả album</button><div class="xp-row"><label class="xp-btn pri" for="xp-file-album">＋ Thêm ảnh/video</label><input type="file" id="xp-file-album" data-xp-file="album" accept="image/*,video/*" multiple hidden/>
    <button class="xp-btn" data-a="xpEditAlbum" data-id="${esc(a.id)}">✎ Sửa</button><button class="xp-btn dng" data-a="xpDelAlbum" data-id="${esc(a.id)}">Xóa album</button></div></div>
    <div class="xp-ahead"><h2>${esc(a.title)}</h2><div class="xp-mu">${fmtD(a.date)}${a.category ? " · " + esc(catName(a.category)) : ""} · ${c.im} ảnh${c.vi ? ` · ${c.vi} video` : ""}</div>${a.description ? `<p>${nl(a.description)}</p>` : ""}</div>
    ${a.items.length ? `<div class="xp-grid">${a.items.map((id, i) => { const m = meta(x, id) || {}; return `<div class="xp-tile" data-a="xpOpenMedia" data-ctx="album" data-o="${esc(a.id)}" data-i="${i}" tabindex="0" role="button">${mimg(id, "thumb")}${m.kind === "video" ? `<span class="xp-play">▶</span>` : ""}${a.cover === id ? `<span class="xp-covb">Bìa</span>` : ""}${badgeHtml({ id, ...m })}
      <div class="xp-tact"><button data-a="xpMediaCover" data-o="${esc(a.id)}" data-id="${esc(id)}" title="Đặt làm ảnh bìa">★</button><button data-a="xpMediaDel" data-ctx="album" data-o="${esc(a.id)}" data-id="${esc(id)}" title="Xóa">✕</button></div></div>`; }).join("")}</div>`
      : empty("🖼️", "Album còn trống", "Thêm ảnh hoặc video để bắt đầu.", `<label class="xp-btn pri" for="xp-file-album">＋ Thêm ảnh/video</label>`)}`;
}

/* ---------- TIN VUI / TIN BUỒN ---------- */
function newsCard(e) {
  const n = entryItems(e).length;
  return `<article class="xp-ncard" style="--c:${typeInfo(e.type).color}" data-a="xpOpenEntry" data-id="${esc(e.id)}" tabindex="0" role="button"><div class="xp-nd">${fmtD(e.date)}${e.category ? ` · ${esc(catName(e.category))}` : ""}${n ? ` · 📎 ${n}` : ""}</div><b>${esc(e.title)}</b>${e.description ? `<p>${esc(e.description)}</p>` : ""}<div class="xp-row">${badge(e.type)}</div></article>`;
}
function newsTab(x) {
  const col = t => { const l = listEntries(x, e => e.type === t), ti = TYPES[t];
    return `<section class="xp-col" style="--c:${ti.color}"><div class="xp-colh"><div><b>${ti.label}</b><span>${l.length}</span></div><button class="xp-btn sm" data-a="xpNewEntry" data-t="${t}">＋ Thêm</button></div>
      ${l.length ? l.map(newsCard).join("") : `<div class="xp-empty sm"><p>${x.entries.some(e => e.type === t) ? "Không có kết quả khớp bộ lọc." : t === "positive" ? "Chưa có tin vui nào. Ghi lại thành tựu, bước ngoặt tích cực của bạn." : "Chưa có tin buồn nào. Ghi lại biến cố để rút ra bài học."}</p></div>`}</section>`; };
  return `<div class="xp-sec-h"><h3>Tin vui · Tin buồn</h3></div>${toolbar(x, { chips: 1, month: 1, order: 1 })}<div class="xp-news">${col("positive")}${col("negative")}</div>`;
}

/* ---------- TIMELINE ---------- */
function timelineTab(x) {
  const l = listEntries(x), head = `<div class="xp-sec-h"><h3>Dấu mốc cuộc đời</h3><button class="xp-btn pri" data-a="xpNewEntry" data-t="milestone">＋ Thêm dấu mốc</button></div>`;
  if (!x.entries.length) return head + empty("🧭", "Chưa có dấu mốc nào", "Ghi lại những cột mốc: công việc mới, biến cố, đám cưới, chuyến đi lớn…", `<button class="xp-btn pri" data-a="xpNewEntry" data-t="milestone">＋ Thêm dấu mốc đầu tiên</button>`);
  const byY = []; l.forEach(e => { const y = (e.date || "").slice(0, 4) || "—", g = byY.find(b => b.y === y); g ? g.l.push(e) : byY.push({ y, l: [e] }); });
  return head + toolbar(x, { chips: 1, month: 1, order: 1 }) + (l.length ? `<div class="xp-tl">${byY.map(g => `<div class="xp-tly">${g.y}</div>${g.l.map(e => { const t = typeInfo(e.type), n = entryItems(e).length;
    return `<div class="xp-ti" style="--c:${t.color}"><i class="xp-dotl"></i><article class="xp-tcard" data-a="xpOpenEntry" data-id="${esc(e.id)}" tabindex="0" role="button"><div class="xp-row"><span class="xp-td">${fmtD(e.date)}</span>${badge(e.type)}${e.category ? pill(catName(e.category)) : ""}${n ? `<span class="xp-mu">📎 ${n}</span>` : ""}</div><b>${esc(e.title)}</b>${e.description ? `<p>${esc(e.description)}</p>` : ""}
      ${(e.facts || []).length ? `<div class="xp-facts">${e.facts.slice(0, 4).map(f => `<span><em>${esc(f.k)}</em> ${esc(f.v)}</span>`).join("")}</div>` : ""}</article></div>`; }).join("")}`).join("")}</div>` : empty("🔍", "Không có kết quả khớp", "Thử đổi bộ lọc.", `<button class="xp-btn" data-a="xpClear">Xóa lọc</button>`));
}

/* ---------- BÀI HỌC ---------- */
function lessonsTab(x) {
  const l = listEntries(x, e => (e.lessons || "").trim());
  return `<div class="xp-sec-h"><h3>Bài học cuộc sống</h3></div>${toolbar(x, { chips: 1, order: 1 })}` + (l.length ? `<div class="xp-lessons">${l.map(e => `<article class="xp-lcard" style="--c:${typeInfo(e.type).color}" data-a="xpOpenEntry" data-id="${esc(e.id)}" tabindex="0" role="button"><blockquote>${nl(e.lessons)}</blockquote><div class="xp-row"><span class="xp-dotc"></span><b>${esc(e.title)}</b><span class="xp-mu">${fmtD(e.date)}</span>${badge(e.type)}</div></article>`).join("")}</div>`
    : empty("💡", filtered(x) ? "Không có bài học khớp" : "Chưa có bài học nào", "Điền ô “Bài học kinh nghiệm” trong một sự kiện — đặc biệt các biến cố — để chúng xuất hiện ở đây.", filtered(x) ? `<button class="xp-btn" data-a="xpClear">Xóa lọc</button>` : ""));
}

/* ---------- BEFORE & AFTER ---------- */
function baTab(x) {
  const head = `<div class="xp-sec-h"><h3>Before &amp; After — thay đổi qua từng năm</h3><button class="xp-btn pri" data-a="xpNewBA">＋ Thêm thay đổi</button></div>`;
  if (!x.ba.length) return head + empty("🔄", "Chưa có ghi nhận nào", "So sánh bạn của đầu năm và cuối năm: công việc, thu nhập, sức khỏe, kỹ năng…", `<button class="xp-btn pri" data-a="xpNewBA">＋ Thêm ghi nhận đầu tiên</button>`);
  const ys = [...new Set(x.ba.map(b => String(b.year)))].sort().reverse();
  return head + ys.map(y => `<section class="xp-bacard"><div class="xp-bah"><b>${y}</b><span class="xp-mu">Đầu năm → Cuối năm</span></div>${x.ba.filter(b => String(b.year) === y).map(b => `<div class="xp-bar"><div class="xp-bas">${esc(b.aspect)}</div><div class="xp-bab">${esc(b.before || "—")}</div><div class="xp-baa">→</div><div class="xp-baf">${esc(b.after || "—")}</div><div class="xp-bn">${b.note ? esc(b.note) : ""}</div>
    <div class="xp-acts"><button class="xp-ico" data-a="xpEditBA" data-id="${esc(b.id)}" title="Sửa">✎</button><button class="xp-ico x" data-a="xpDelBA" data-id="${esc(b.id)}" title="Xóa">✕</button></div></div>`).join("")}</section>`).join("");
}

/* ---------- TỔNG KẾT NĂM ---------- */
function yearTab(x) {
  const ys = yearList(x), cur = String(new Date().getFullYear()), y = x.ui.sumYear || ys[0] || cur, all = [...new Set([...ys, cur])].sort().reverse();
  const s = summaryOf(x, y), sec = (title, c, list, f) => list.length ? `<section class="xp-ysec"><h4 style="color:${c}">${title} <span>${list.length}</span></h4>${list.map(f).join("")}</section>` : "";
  const it = e => `<div class="xp-yi" data-a="xpOpenEntry" data-id="${esc(e.id)}" tabindex="0" role="button"><span>${fmtD(e.date).slice(0, 5)}</span>${esc(e.title)}${e.damage ? ` <em class="xp-mu">· thiệt hại ${esc(e.damage)}</em>` : ""}</div>`;
  const none = !s.entries.length && !s.albums.length && !s.ba.length;
  return `<div class="xp-sec-h"><h3>Tổng kết cuối năm</h3><div class="xp-row"><select class="xp-in" data-xp-f="sumYear" aria-label="Năm">${all.map(v => opt(v, "Năm " + v, y)).join("")}</select>${none ? "" : `<button class="xp-btn" data-a="xpCopySummary" data-y="${y}">⧉ Sao chép tổng kết</button>`}</div></div>`
    + (none ? empty("🎆", `Chưa có dữ liệu cho năm ${y}`, "Thêm sự kiện, album hoặc ghi nhận Before & After của năm này, tổng kết sẽ tự được tạo.") :
      `<div class="xp-ystats"><div><b>${s.entries.length}</b><small>sự kiện</small></div><div style="color:${TYPES.positive.color}"><b>${s.positive.length}</b><small>tin vui</small></div><div style="color:${TYPES.negative.color}"><b>${s.negative.length}</b><small>tin buồn</small></div><div><b>${s.albums.length}</b><small>album</small></div><div><b>${s.photos}</b><small>ảnh/video</small></div></div>
      ${sec("Dấu mốc", TYPES.milestone.color, s.milestones, it)}${sec("Tin vui · Thành tựu", TYPES.positive.color, s.positive, it)}${sec("Biến cố · Tin buồn", TYPES.negative.color, s.negative, it)}
      ${sec("Bài học rút ra", "#e9d28a", s.lessons, e => `<div class="xp-yi" data-a="xpOpenEntry" data-id="${esc(e.id)}"><b>${esc(e.title)}</b> — ${esc(e.lessons.trim())}</div>`)}
      ${s.albums.length ? `<section class="xp-ysec"><h4>Album <span>${s.albums.length}</span></h4><div class="xp-albums">${s.albums.map(a => albumCard(x, a)).join("")}</div></section>` : ""}
      ${s.ba.length ? `<section class="xp-ysec"><h4>Before → After <span>${s.ba.length}</span></h4>${s.ba.map(b => `<div class="xp-yi"><b>${esc(b.aspect)}</b>: ${esc(b.before || "—")} → ${esc(b.after || "—")}</div>`).join("")}</section>` : ""}`);
}

/* ---------- popup ---------- */
export const attHtml = (d) => [...d.images, ...d.videos].map(id => `<div class="xp-att">${mimg(id, "thumb")}${d.videos.includes(id) ? `<span class="xp-play sm">▶</span>` : ""}<button type="button" data-a="xpDropAtt" data-mid="${esc(id)}" title="Gỡ">✕</button></div>`).join("");
const fld = (l, inner, w) => `<label class="xp-fl ${w ? "w" : ""}">${l}${inner}</label>`;
function entryForm(x, m) {
  const e = m.id ? x.entries.find(v => v.id === m.id) : null; if (m.id && !e) return "";
  const v = e || { type: m.type || "positive", date: todayStr(), category: m.type === "negative" ? "incident" : "other", title: "", facts: [] }, d = m.draft || { images: [], videos: [] };
  const hasDetail = FIELDS.slice(1).some(([k]) => (v[k] || "").trim()) || (v.facts || []).length;
  return `<div class="xp-modal" role="dialog" aria-modal="true"><div class="xp-mh"><h3>${e ? "Sửa sự kiện" : "Sự kiện mới"}</h3><button class="xp-ico" data-a="xpClose" aria-label="Đóng">✕</button></div>
    <div class="xp-fg">${fld("Loại", `<select class="xp-in" id="xp-e-type">${Object.entries(TYPES).map(([k, t]) => opt(k, t.label, v.type)).join("")}</select>`)}${fld("Danh mục", `<select class="xp-in" id="xp-e-cat">${CATS.map(c => opt(c.id, c.name, v.category || "other")).join("")}</select>`)}
      ${fld("Tiêu đề *", `<input class="xp-in" id="xp-e-title" data-xp-enter="xpSaveEntry" value="${esc(v.title)}" placeholder="Chuyện gì đã xảy ra?" autofocus/>`, 1)}${fld("Ngày *", `<input class="xp-in" id="xp-e-date" type="date" value="${esc(v.date)}"/>`)}<div></div>
      ${fld("Mô tả ngắn", `<textarea class="xp-in" id="xp-e-description" rows="2">${esc(v.description || "")}</textarea>`, 1)}</div>
    <details class="xp-more" ${hasDetail ? "open" : ""}><summary>Chi tiết (không bắt buộc)</summary><div class="xp-fg">${FIELDS.slice(1).map(([k, l]) => fld(l, `<textarea class="xp-in" id="xp-e-${k}" rows="2">${esc(v[k] || "")}</textarea>`, 1)).join("")}
      <div class="w"><div class="xp-fl">Thông tin thêm (vd: Công việc, Thu nhập trước/sau…)</div><div id="xp-facts">${(v.facts || []).map(f => factRow(f.k, f.v)).join("")}</div><button type="button" class="xp-btn sm" data-a="xpAddFact">＋ Thêm dòng</button></div></div></details>
    <div><div class="xp-fl">Ảnh / video đính kèm</div><div class="xp-attl" id="xp-att">${attHtml(d)}</div><label class="xp-btn sm" for="xp-file-att">＋ Thêm ảnh/video</label><input type="file" id="xp-file-att" data-xp-file="att" accept="image/*,video/*" multiple hidden/></div>
    <div class="xp-mf"><span></span><div class="xp-row"><button class="xp-btn" data-a="xpClose">Hủy</button><button class="xp-btn pri" data-a="xpSaveEntry">Lưu</button></div></div></div>`;
}
export const factRow = (k = "", v = "") => `<div class="xp-fact"><input class="xp-in" data-fk placeholder="Tên (vd: Thu nhập sau)" value="${esc(k)}"/><input class="xp-in" data-fv placeholder="Giá trị" value="${esc(v)}"/><button type="button" class="xp-ico x" data-a="xpDropFact" aria-label="Xóa dòng">✕</button></div>`;
function entryDetail(x, m) {
  const e = x.entries.find(v => v.id === m.id); if (!e) return "";
  const items = entryItems(e), t = typeInfo(e.type);
  return `<div class="xp-modal wide" role="dialog" aria-modal="true" style="--c:${t.color}"><div class="xp-mh"><div class="xp-row">${badge(e.type)}${e.category ? pill(catName(e.category)) : ""}<span class="xp-mu">${fmtD(e.date)}</span></div><button class="xp-ico" data-a="xpClose" aria-label="Đóng">✕</button></div><h2 class="xp-dt">${esc(e.title)}</h2>
    ${FIELDS.filter(([k]) => (e[k] || "").trim()).map(([k, l]) => `<div class="xp-ds"><h4>${l}</h4><p>${nl(e[k])}</p></div>`).join("") || `<p class="xp-mu">Chưa có mô tả chi tiết. Bấm “Sửa” để bổ sung.</p>`}
    ${(e.facts || []).length ? `<div class="xp-ds"><h4>Thông tin thêm</h4><div class="xp-dfacts">${e.facts.map(f => `<div><em>${esc(f.k)}</em><b>${esc(f.v)}</b></div>`).join("")}</div></div>` : ""}
    ${items.length ? `<div class="xp-ds"><h4>Ảnh / video (${items.length})</h4><div class="xp-gal">${items.map((id, i) => `<div class="xp-tile sm" data-a="xpOpenMedia" data-ctx="entry" data-o="${esc(e.id)}" data-i="${i}" tabindex="0" role="button">${mimg(id, "thumb")}${(e.videos || []).includes(id) ? `<span class="xp-play sm">▶</span>` : ""}</div>`).join("")}</div></div>` : ""}
    <div class="xp-mf"><button class="xp-btn dng" data-a="xpDelEntry" data-id="${esc(e.id)}">Xóa</button><div class="xp-row"><button class="xp-btn" data-a="xpClose">Đóng</button><button class="xp-btn pri" data-a="xpEditEntry" data-id="${esc(e.id)}">✎ Sửa</button></div></div></div>`;
}
function albumForm(x, m) {
  const a = m.id ? x.albums.find(v => v.id === m.id) : null; if (m.id && !a) return "";
  const v = a || { title: "", date: todayStr(), category: "other", description: "" };
  return `<div class="xp-modal" role="dialog" aria-modal="true"><div class="xp-mh"><h3>${a ? "Sửa album" : "Album mới"}</h3><button class="xp-ico" data-a="xpClose" aria-label="Đóng">✕</button></div>
    <div class="xp-fg">${fld("Tên sự kiện / album *", `<input class="xp-in" id="xp-a-title" data-xp-enter="xpSaveAlbum" value="${esc(v.title)}" placeholder="vd: Đám hỏi, Du lịch Đà Nẵng…" autofocus/>`, 1)}${fld("Ngày diễn ra *", `<input class="xp-in" id="xp-a-date" type="date" value="${esc(v.date)}"/>`)}${fld("Loại sự kiện", `<select class="xp-in" id="xp-a-cat">${CATS.map(c => opt(c.id, c.name, v.category || "other")).join("")}</select>`)}
      ${fld("Mô tả", `<textarea class="xp-in" id="xp-a-desc" rows="3">${esc(v.description || "")}</textarea>`, 1)}</div>
    <div class="xp-mf"><span></span><div class="xp-row"><button class="xp-btn" data-a="xpClose">Hủy</button><button class="xp-btn pri" data-a="xpSaveAlbum">Lưu</button></div></div></div>`;
}
function baForm(x, m) {
  const b = m.id ? x.ba.find(v => v.id === m.id) : null; if (m.id && !b) return "";
  const v = b || { year: new Date().getFullYear(), aspect: "", before: "", after: "", note: "" };
  return `<div class="xp-modal" role="dialog" aria-modal="true"><div class="xp-mh"><h3>${b ? "Sửa Before & After" : "Thêm Before & After"}</h3><button class="xp-ico" data-a="xpClose" aria-label="Đóng">✕</button></div>
    <div class="xp-fg">${fld("Năm *", `<input class="xp-in" id="xp-b-year" type="number" min="1950" max="2100" value="${esc(v.year)}"/>`)}${fld("Khía cạnh *", `<input class="xp-in" id="xp-b-aspect" list="xp-aspects" value="${esc(v.aspect)}" placeholder="Công việc, Thu nhập…"/><datalist id="xp-aspects">${BA_ASPECTS.map(a => `<option value="${a}">`).join("")}</datalist>`)}
      ${fld("Before (đầu năm)", `<textarea class="xp-in" id="xp-b-before" rows="2">${esc(v.before)}</textarea>`, 1)}${fld("After (cuối năm)", `<textarea class="xp-in" id="xp-b-after" rows="2">${esc(v.after)}</textarea>`, 1)}${fld("Ghi chú", `<textarea class="xp-in" id="xp-b-note" rows="2">${esc(v.note || "")}</textarea>`, 1)}</div>
    <div class="xp-mf"><span></span><div class="xp-row"><button class="xp-btn" data-a="xpClose">Hủy</button><button class="xp-btn pri" data-a="xpSaveBA">Lưu</button></div></div></div>`;
}
function cloudModal() {
  const i = cloudInfo(), st = !i.flag ? ["off", "Chưa kết nối"] : i.token ? ["on", "Đã kết nối"] : ["warn", "Phiên đã hết hạn — bấm “Kết nối lại”"];
  setTimeout(refreshQuota, 0);
  return `<div class="xp-modal" role="dialog" aria-modal="true"><div class="xp-mh"><h3>Lưu trữ Google Drive</h3><button class="xp-ico" data-a="xpClose" aria-label="Đóng">✕</button></div>
    <p class="xp-mu" style="margin:0;line-height:1.55">Ảnh/video luôn được lưu <b>trên máy trước</b> (dùng được khi offline), rồi sao chép lên Drive của bạn. App chỉ <b>sao chép</b>, không xóa bản trên máy. Gmail ở đây <b>chỉ để chép ảnh, video</b>, không mang dữ liệu Finance hay mục khác sang máy khác.</p>
    <div class="xp-cst"><i class="xp-sdot ${st[0]}"></i><b>${st[1]}</b></div>
    <label class="xp-fl">Google OAuth Client ID <span class="xp-mu">(công khai, không phải mật khẩu — xem HUONG_DAN_GOOGLE_DRIVE.md)</span><div class="xp-row" style="flex-wrap:nowrap"><input class="xp-in" id="xp-c-id" style="flex:1" value="${esc(i.clientId)}" placeholder="xxxxxxxx.apps.googleusercontent.com" autocomplete="off" spellcheck="false"/><button class="xp-btn sm" data-a="xpCloudSaveId">Lưu</button></div></label>
    <div class="xp-row">${i.configured ? `<button class="xp-btn pri" data-a="xpCloudConnect">${i.flag ? "Kết nối lại" : "Kết nối Google Drive"}</button>` : `<span class="xp-mu">Nhập và lưu Client ID để bắt đầu.</span>`}${i.flag ? `<button class="xp-btn" data-a="xpCloudDisconnect">Ngắt kết nối</button>` : ""}</div>
    <div id="xp-quota">${quotaHtml()}</div>
    <label class="xp-chk"><input type="checkbox" data-a="xpCloudAuto" ${i.auto ? "checked" : ""}/> Tự động tải lên Drive khi thêm ảnh/video</label>
    <div class="xp-csum"><div><b>${i.synced}</b><small>đã trên Drive</small></div><div><b>${i.pending}</b><small>đang chờ</small></div><div><b style="color:${i.error ? "#f0b4bc" : "inherit"}">${i.error}</b><small>lỗi</small></div><div><b>${i.local}</b><small>chỉ trên máy</small></div></div>
    <div class="xp-row">${i.local ? `<button class="xp-btn" data-a="xpCloudSyncAll" ${i.configured && i.flag ? "" : "disabled"}>⤒ Đẩy ${i.local} tệp trên máy lên Drive</button>` : ""}${i.error ? `<button class="xp-btn" data-a="xpCloudRetry">↻ Thử lại ${i.error} lỗi</button>` : ""}</div>
    <div class="xp-mu" style="line-height:1.6">Thư mục trên Drive: <code>Life Game/experiences/2026/…</code> và <code>Life Game/albums/2026/…</code> (thumbnail trong <code>_thumbs</code>).<br>Giới hạn: ảnh ≤ ${LIMITS.imageMax / 1e6}MB (tự nén cạnh dài 2200px), video ≤ ${LIMITS.videoMax / 1e6}MB; JPG/PNG/WebP/GIF, MP4/WebM/MOV. Xóa trong app sẽ chuyển file vào thùng rác Drive (khôi phục được 30 ngày).</div>
    <div class="xp-mf"><span></span><button class="xp-btn" data-a="xpClose">Đóng</button></div></div>`;
}
function modalHtml(x) {
  const m = x.ui.modal; if (!m) return "";
  const inner = m.t === "entry-form" ? entryForm(x, m) : m.t === "entry" ? entryDetail(x, m) : m.t === "album" ? albumForm(x, m) : m.t === "ba" ? baForm(x, m) : m.t === "cloud" ? cloudModal() : "";
  return inner ? `<div class="xp-backdrop">${inner}</div>` : "";
}
export const lightIds = (x, L) => (L.ctx === "album" ? (x.albums.find(a => a.id === L.o)?.items || []) : entryItems(x.entries.find(e => e.id === L.o) || {}));
export function lightHtml(x) {
  const L = x.ui.light; if (!L) return "";
  const ids = lightIds(x, L); if (!ids.length) return "";
  const i = Math.min(Math.max(0, L.i | 0), ids.length - 1), id = ids[i], m = meta(x, id) || {};
  const media = m.kind === "video" ? `<video controls autoplay playsinline data-mid="${esc(id)}" data-v="full"></video>` : mimg(id, "full");
  return `<div class="xp-light" id="xp-light"><button class="xp-lbx" data-a="xpLbClose" aria-label="Đóng">✕</button>${ids.length > 1 ? `<button class="xp-lbn prev" data-a="xpLbNav" data-d="-1" aria-label="Trước">‹</button><button class="xp-lbn next" data-a="xpLbNav" data-d="1" aria-label="Sau">›</button>` : ""}
    <div class="xp-stage">${media}</div><div class="xp-lbf"><input class="xp-cap" data-xp-cap="${esc(id)}" value="${esc(m.caption || "")}" placeholder="Thêm chú thích…" aria-label="Chú thích"/><span class="xp-mu">${i + 1} / ${ids.length}</span>
      ${L.ctx === "album" ? `<button class="xp-btn sm" data-a="xpMediaCover" data-o="${esc(L.o)}" data-id="${esc(id)}">★ Đặt làm bìa</button>` : ""}<button class="xp-btn sm dng" data-a="xpMediaDel" data-ctx="${esc(L.ctx)}" data-o="${esc(L.o)}" data-id="${esc(id)}">Xóa</button></div></div>`;
}

/* ---------- trang chính ---------- */
export function renderExperience() {
  try {
    ensureExpStyle(); const x = ensureExp(state), u = x.ui;
    setTimeout(() => hydrate(), 0);
    const seg = `<div class="xp-seg"><button class="${u.mode !== "classic" ? "on" : ""}" data-a="xpMode" data-m="diary">Nhật ký</button><button class="${u.mode === "classic" ? "on" : ""}" data-a="xpMode" data-m="classic">Quests / Notes / Links cũ</button></div>`;
    if (u.mode === "classic") return `<div class="xp"><div class="xp-row" style="margin-top:12px">${seg}</div></div>${renderModule("experience")}`;
    const alb = u.tab === "album" && u.albumId ? x.albums.find(a => a.id === u.albumId) : null;
    const body = u.tab === "album" ? (alb ? albumDetail(x, alb) : albumsTab(x)) : u.tab === "news" ? newsTab(x) : u.tab === "timeline" ? timelineTab(x) : u.tab === "lessons" ? lessonsTab(x) : u.tab === "ba" ? baTab(x) : yearTab(x);
    return `<div class="xp" aria-label="Experience"><div class="xp-head"><div><div class="xp-eye">Experience · v${EXP_VERSION}</div><h2>Nhật ký cuộc đời</h2><div class="xp-mu">Lưu giữ khoảnh khắc, thành tựu, biến cố và những điều bạn đã học được.</div></div>
      <div class="xp-row">${seg}<button class="xp-btn sm" data-a="xpCloud" title="Lưu trữ ảnh/video trên Google Drive">${chipText()}</button><button class="xp-btn sm" data-a="xpBackup" title="Tải về bản sao lưu Experience (kèm ảnh/video)">⤓ Sao lưu</button><label class="xp-btn sm" for="xp-restore" title="Khôi phục từ bản sao lưu">⤒ Khôi phục</label><input type="file" id="xp-restore" data-xp-file="restore" accept=".json,application/json" hidden/></div></div>
      ${statsStrip(x)}${banner(x)}<div class="xp-tabs">${TABS.map(([k, l]) => `<button class="${u.tab === k ? "on" : ""}" data-a="xpTab" data-t="${k}">${l}</button>`).join("")}</div><div class="xp-body">${body}</div>${modalHtml(x)}${lightHtml(x)}</div>`;
  } catch (err) {
    return `<div class="panel" style="margin-top:12px"><b>Không tải được Experience:</b> <span class="mute">${esc(err?.message || String(err))}</span></div>`;
  }
}
