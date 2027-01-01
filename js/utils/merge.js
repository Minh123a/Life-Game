// GỘP BA BẢN: base là bản cả hai cùng xuất phát, mine là bản của tab này, theirs là bản tab khác vừa lưu. Hàm thuần.
// Dòng nào chỉ một bên thêm, sửa hoặc xóa thì theo bên đó. Hai bên cùng sửa một ô thì giữ bản của tab này.
const str = x => JSON.stringify(x), eq = (a, b) => str(a) === str(b), isObj = x => !!x && typeof x === "object" && !Array.isArray(x);
const keyOf = x => { const id = x?.id ?? x?.row?.id; return id === undefined || id === "" ? str(x) : `${x.sheet || ""}|${id}`; };
export function merge3(base, mine, theirs) {
  if (eq(mine, theirs) || eq(theirs, base)) return mine;
  if (eq(mine, base)) return theirs;
  if (Array.isArray(mine) && Array.isArray(theirs)) {
    const index = a => new Map((Array.isArray(a) ? a : []).map(x => [keyOf(x), x])), B = index(base), M = index(mine), T = index(theirs), out = [];
    theirs.forEach(x => { const k = keyOf(x); if (!M.has(k) && !(B.has(k) && eq(B.get(k), x))) out.push(x); }); // tab kia thêm, hoặc tab này xóa nhưng tab kia vừa sửa
    mine.forEach(x => { const k = keyOf(x); if (T.has(k)) out.push(merge3(B.get(k), x, T.get(k))); else if (!(B.has(k) && eq(B.get(k), x))) out.push(x); });
    return out;
  }
  if (isObj(mine) && isObj(theirs)) {
    const b = isObj(base) ? base : {}, out = {};
    new Set([...Object.keys(mine), ...Object.keys(theirs)]).forEach(k => { const v = merge3(b[k], mine[k], theirs[k]); if (v !== undefined) out[k] = v; });
    return out;
  }
  return mine;
}
