// Google Drive (API v3) cho trình duyệt — KHÔNG dùng secret nào. Chỉ cần OAuth Client ID (công khai) + scope drive.file
// (app chỉ thấy/chạm vào file do chính nó tạo). Token truy cập sống ~1 giờ, giữ trong sessionStorage.
const CFG_KEY = "LIFE_GAME_CLOUD_V1", TOK_KEY = "LIFE_GAME_CLOUD_TOKEN";
const API = "https://www.googleapis.com/drive/v3", UP = "https://www.googleapis.com/upload/drive/v3";
export const SCOPE = "https://www.googleapis.com/auth/drive.file";
const FOLDER = "application/vnd.google-apps.folder";

export class NeedAuth extends Error { constructor(m = "Cần kết nối lại Google Drive") { super(m); this.needAuth = true; } }

/* ---------- cấu hình & token ---------- */
const DEF = { clientId: "", auto: true, connected: false, folders: {} };
export const getCfg = () => { try { return { ...DEF, ...JSON.parse(localStorage.getItem(CFG_KEY) || "{}") }; } catch { return { ...DEF }; } };
export const setCfg = p => { const c = { ...getCfg(), ...p }; try { localStorage.setItem(CFG_KEY, JSON.stringify(c)); } catch { /* đầy bộ nhớ */ } return c; };
let tok = null;
const loadTok = () => { if (!tok) { try { tok = JSON.parse(sessionStorage.getItem(TOK_KEY) || "null"); } catch { tok = null; } } return tok; };
export const hasToken = () => { const t = loadTok(); return !!(t && t.t && t.exp > Date.now() + 30000); };
const clearTok = () => { tok = null; try { sessionStorage.removeItem(TOK_KEY); } catch { /* bỏ qua */ } };

export function loadGis() {
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  return new Promise((res, rej) => {
    const s = document.createElement("script"); s.src = "https://accounts.google.com/gsi/client"; s.async = true;
    s.onload = () => res(); s.onerror = () => rej(new Error("Không tải được Google Identity — kiểm tra kết nối mạng")); document.head.appendChild(s);
  });
}
/** Phải gọi từ thao tác của người dùng (bấm nút) để popup không bị chặn. */
export async function connect() {
  const cfg = getCfg(); if (!cfg.clientId) throw new Error("Chưa nhập Client ID");
  await loadGis();
  return new Promise((res, rej) => {
    const c = window.google.accounts.oauth2.initTokenClient({
      client_id: cfg.clientId, scope: SCOPE,
      callback: r => { if (r.error) return rej(new Error(r.error_description || r.error)); tok = { t: r.access_token, exp: Date.now() + (+r.expires_in || 3600) * 1000 }; try { sessionStorage.setItem(TOK_KEY, JSON.stringify(tok)); } catch { /* bỏ qua */ } setCfg({ connected: true }); res(); },
      error_callback: e => rej(new Error(e?.type === "popup_closed" ? "Bạn đã đóng cửa sổ đăng nhập" : (e?.message || e?.type || "Không kết nối được")))
    });
    c.requestAccessToken({ prompt: cfg.connected ? "" : "consent" });
  });
}
export function disconnect() {
  const t = loadTok(); try { if (t?.t && window.google?.accounts?.oauth2?.revoke) window.google.accounts.oauth2.revoke(t.t, () => {}); } catch { /* bỏ qua */ }
  clearTok(); setCfg({ connected: false, folders: {} });
}

/* ---------- gọi API ---------- */
async function raise(res) {
  let msg = `Drive lỗi ${res.status}`; try { const j = await res.json(); msg = j?.error?.message || msg; } catch { /* không có JSON */ }
  const e = new Error(msg); e.status = res.status; if (res.status === 401) { clearTok(); return new NeedAuth(); } return e;
}
async function af(url, opts = {}) {
  if (!hasToken()) throw new NeedAuth();
  const res = await fetch(url, { ...opts, headers: { ...(opts.headers || {}), Authorization: `Bearer ${loadTok().t}` } });
  if (!res.ok) throw await raise(res); return res;
}
const jf = async (url, opts) => (await af(url, opts)).json();
const JSONH = { "Content-Type": "application/json; charset=UTF-8" };

/* ---------- thư mục: Life Game / experiences / 2026 / … ---------- */
export const cleanName = s => String(s || "").replace(/[\\/:*?"<>|]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80) || "Không tên";
async function findFolder(name, parent) {
  const q = `name='${name.replace(/'/g, "\\'")}' and mimeType='${FOLDER}' and trashed=false${parent ? ` and '${parent}' in parents` : ""}`;
  return (await jf(`${API}/files?q=${encodeURIComponent(q)}&fields=files(id,name)&pageSize=1&spaces=drive`)).files?.[0]?.id || "";
}
const makeFolder = async (name, parent) => (await jf(`${API}/files?fields=id`, { method: "POST", headers: JSONH, body: JSON.stringify({ name, mimeType: FOLDER, ...(parent ? { parents: [parent] } : {}) }) })).id;
export async function ensurePath(parts) {
  const cfg = getCfg(), cache = { ...cfg.folders }; let parent = "", key = "";
  for (const raw of parts) {
    const name = cleanName(raw); key += "/" + name;
    if (!cache[key]) cache[key] = (await findFolder(name, parent)) || (await makeFolder(name, parent));
    parent = cache[key];
  }
  setCfg({ folders: cache }); return parent;
}
/** Chạy fn(folderId); nếu thư mục đã bị xóa/di chuyển (404) thì xóa cache, dựng lại và thử 1 lần nữa. */
export async function withFolder(parts, fn) {
  try { return await fn(await ensurePath(parts)); }
  catch (e) { if (e.status !== 404) throw e; setCfg({ folders: {} }); return await fn(await ensurePath(parts)); }
}

/* ---------- upload (có tiến trình) ---------- */
function xhrSend(method, url, body, headers, onProgress) {
  return new Promise((res, rej) => {
    const x = new XMLHttpRequest(); x.open(method, url);
    Object.entries(headers || {}).forEach(([k, v]) => x.setRequestHeader(k, v));
    if (x.upload && onProgress) x.upload.onprogress = e => { if (e.lengthComputable) onProgress(e.loaded / e.total); };
    x.onload = () => { if (x.status >= 200 && x.status < 300) { try { res(JSON.parse(x.responseText || "{}")); } catch { res({}); } } else { const e = new Error(`Upload lỗi ${x.status}`); e.status = x.status; try { e.message = JSON.parse(x.responseText).error.message || e.message; } catch { /* giữ mặc định */ } rej(x.status === 401 ? (clearTok(), new NeedAuth()) : e); } };
    x.onerror = () => rej(new Error("Mất kết nối khi upload")); x.ontimeout = () => rej(new Error("Upload quá thời gian"));
    x.send(body);
  });
}
/** Upload 1 file vào thư mục `parent`. Ưu tiên resumable; nếu không đọc được Location thì dùng multipart. Trả {id,size,md5Checksum}. */
export async function uploadFile({ name, mime, blob, parent, props, onProgress }) {
  if (!hasToken()) throw new NeedAuth();
  const meta = { name, mimeType: mime, parents: [parent], appProperties: props || {} }, auth = { Authorization: `Bearer ${loadTok().t}` }, F = "id,size,md5Checksum";
  const start = await fetch(`${UP}/files?uploadType=resumable&fields=${F}`, { method: "POST", headers: { ...auth, ...JSONH, "X-Upload-Content-Type": mime, "X-Upload-Content-Length": String(blob.size) }, body: JSON.stringify(meta) });
  if (!start.ok) throw await raise(start);
  const loc = start.headers.get("Location");
  if (loc) return xhrSend("PUT", loc, blob, { "Content-Type": mime }, onProgress);
  const b = "lg" + Math.random().toString(36).slice(2), body = new Blob([`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${b}\r\nContent-Type: ${mime}\r\n\r\n`, blob, `\r\n--${b}--`]);
  return xhrSend("POST", `${UP}/files?uploadType=multipart&fields=${F}`, body, { ...auth, "Content-Type": `multipart/related; boundary=${b}` }, onProgress);
}
export const downloadBlob = async id => (await af(`${API}/files/${encodeURIComponent(id)}?alt=media`)).blob();
/** Chuyển vào thùng rác Drive (khôi phục được trong 30 ngày). 404 = đã không còn → coi là xong. */
export async function trashFile(id) { try { await af(`${API}/files/${encodeURIComponent(id)}`, { method: "PATCH", headers: JSONH, body: JSON.stringify({ trashed: true }) }); } catch (e) { if (e.status !== 404) throw e; } }
export const quota = async () => { const j = await jf(`${API}/about?fields=storageQuota,user(emailAddress,displayName)`); return { used: +j.storageQuota?.usage || 0, limit: +j.storageQuota?.limit || 0, email: j.user?.emailAddress || "" }; };

/* ---------- Google Sheet từ file .xlsx ---------- */
/** Tạo hoặc thay nội dung một Google Sheet do app tạo ra. Ghi xong đọc lại tab đầu, không thấy `check` thì báo lỗi. */
export async function saveSheet({ id, name, blob, check }) {
  const put = async old => {
    const meta = { mimeType: "application/vnd.google-apps.spreadsheet", ...(old ? {} : { name }) }, b = "lg" + Math.random().toString(36).slice(2);
    const body = new Blob([`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${b}\r\nContent-Type: ${blob.type}\r\n\r\n`, blob, `\r\n--${b}--`]);
    return jf(`${UP}/files${old ? `/${encodeURIComponent(old)}` : ""}?uploadType=multipart&fields=id,webViewLink`, { method: old ? "PATCH" : "POST", headers: { "Content-Type": `multipart/related; boundary=${b}` }, body });
  };
  let keep = id;
  if (id) try { if ((await jf(`${API}/files/${encodeURIComponent(id)}?fields=trashed`)).trashed) keep = ""; } catch (e) { if (e.status !== 404) throw e; keep = ""; }
  const r = await put(keep), text = await (await af(`${API}/files/${encodeURIComponent(r.id)}/export?mimeType=${encodeURIComponent("text/csv")}`)).text();
  if (!text.includes(check)) throw new Error("Đã gửi nhưng đọc lại chưa thấy bản mới, hãy bấm lại.");
  return { id: r.id, link: r.webViewLink || `https://docs.google.com/spreadsheets/d/${r.id}/edit`, created: !keep };
}
