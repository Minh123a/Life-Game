// ĐỒNG BỘ HAI CHIỀU VỚI KHO CHUNG: hàm thuần, không gọi mạng. So ba bản: bản trên máy, bản lúc khớp lần cuối (base), bản trên kho.
import { LISTS, keyOf, sameRow } from "./finCloudPlan.js";
import { merge3 } from "../utils/merge.js";

const clone = x => JSON.parse(JSON.stringify(x));
/** Gộp từng ô. Hai bên cùng sửa một ô thành hai giá trị khác nhau thì trả về null. */
export function mergeRow(base, mine, theirs) {
  const a = merge3(base, mine, theirs), b = merge3(base, theirs, mine);
  return sameRow(a, b) ? clone(a) : null;
}
/** rows: các dòng trên máy · base: { "col/id": { rev, row } } · remote: Map "col/id" → { col, id, row, rev, deleted }.
 *  push: gửi lên (rev là bản đang có trên kho) · apply: đổi trên máy, row null là gỡ · base: sổ mới · conflicts: phải hỏi. */
export function reconcile(rows, base, remote) {
  const local = new Map(rows.map(r => [keyOf(r), r])), out = { push: [], apply: [], base: {}, conflicts: [], dels: 0, edits: 0 };
  new Set([...local.keys(), ...Object.keys(base), ...remote.keys()]).forEach(k => {
    const l = local.get(k), b = base[k], r = remote.get(k), at = k.indexOf("/"), col = k.slice(0, at), id = k.slice(at + 1), live = r && !r.deleted, keep = () => { if (b) out.base[k] = b; };
    const send = (row, deleted = false) => out.push.push({ key: k, col, id, row, rev: r ? r.rev : 0, deleted }), take = () => { out.base[k] = { rev: r.rev, row: clone(r.row) }; };
    if (!b) {
      if (l && live) { if (sameRow(l.row, r.row)) take(); else out.conflicts.push({ key: k, col, id, local: l.row, cloud: r }); }
      else if (l) send(l.row);
      else if (live) { out.apply.push({ col, id, row: clone(r.row) }); take(); }
      return;
    }
    if (!r || r.rev < b.rev) { keep(); return; } // tab này chưa nhận được bản mới nhất: đợi, không lùi về bản cũ
    const moved = r.rev !== b.rev, edited = l && !sameRow(l.row, b.row);
    if (!l) {
      if (!live) return;
      if (moved && !sameRow(r.row, b.row)) { out.apply.push({ col, id, row: clone(r.row) }); take(); } // máy này xóa nhưng người kia vừa sửa: lấy lại dòng
      else { send(r.row, true); out.dels++; keep(); }
      return;
    }
    if (!live) { if (edited) { out.conflicts.push({ key: k, col, id, local: l.row, cloud: r }); keep(); } else out.apply.push({ col, id, row: null }); return; }
    if (!moved) { keep(); if (edited) { send(l.row); out.edits++; } return; }
    if (!edited) { if (!sameRow(l.row, r.row)) out.apply.push({ col, id, row: clone(r.row) }); take(); return; }
    if (sameRow(l.row, r.row)) { take(); return; }
    const m = mergeRow(b.row, l.row, r.row);
    if (!m) { out.conflicts.push({ key: k, col, id, local: l.row, cloud: r }); keep(); return; }
    if (!sameRow(m, l.row)) out.apply.push({ col, id, row: m });
    take(); if (!sameRow(m, r.row)) { send(m); out.edits++; }
  });
  // Máy bị xóa trắng hoặc vừa nhập lại tệp cũ: dừng và hỏi, không lan sang máy kia.
  out.big = (out.dels > 5 && out.dels * 2 > Object.keys(base).length) || out.dels > 40 || out.edits > 40;
  return out;
}
/** Đổi các dòng trong f tại chỗ, giữ thứ tự đang có. */
export function applyRows(f, apply) {
  apply.forEach(({ col, id, row }) => {
    if (col === "settings") { if (!row) return; if (id === "config") f.config = { ...f.config, ...clone(row) }; if (id === "plan") f.plan = clone(row); if (id === "flags") { f.debtNone = !!row.debtNone; f.catFund = clone(row.catFund || {}); } return; }
    if (!LISTS.includes(col)) return;
    const a = f[col], i = a.findIndex(x => String(x.id) === id);
    if (!row) { if (i >= 0) a.splice(i, 1); } else if (i >= 0) a[i] = clone(row); else a.push(clone(row));
  });
}
/** Một bên chỉ thiếu ô so với bên kia (dòng đi qua Google Sheet hay mất ô): tự lấy bản đủ hơn vì không mất gì. */
export function fuller(local, cloud) {
  const full = x => Object.entries(x || {}).filter(([k, v]) => v !== "" && v !== null && v !== undefined && !["synced", "updatedAt", "saved"].includes(k)), inside = (a, b) => full(a).every(([k, v]) => JSON.stringify(v) === JSON.stringify(b?.[k]));
  return inside(local, cloud) ? "cloud" : inside(cloud, local) ? "local" : "";
}
