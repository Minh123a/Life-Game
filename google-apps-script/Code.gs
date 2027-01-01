/**
 * FINANCE MANAGEMENT SYSTEM – HIẾU & VI
 * Google Apps Script Backend (Single Source of Truth)
 * Spreadsheet ID: 1H1A9-3QONGHHmOcB7ajDYkO43fCqqLVyz37mb68FTdI
 *
 * HƯỚNG DẪN TRIỂN KHAI:
 * 1. Mở Google Sheet -> Tiện ích mở rộng -> Apps Script.
 * 2. Dán toàn bộ code này vào Code.gs.
 * 3. Trong Project Settings -> Script Properties, thêm 2 thuộc tính bảo mật (không hardcode trong code):
 *    - ACCESS_HASH_HIEU : mã SHA-256 hex của mật khẩu Hiếu
 *    - ACCESS_HASH_VI   : mã SHA-256 hex của mật khẩu Vi
 *    (Nếu chưa cấu hình, bạn có thể tạm chạy ở chế độ Deploy "Only myself" hoặc đặt mã hash ngay.)
 * 4. Deploy -> New deployment -> Web app -> Execute as: Me -> Who has access: Anyone (nhờ xác thực token).
 *    CẬP NHẬT SCRIPT ĐÃ CÓ: dán đè code mới, Save, rồi Deploy -> Manage deployments -> Edit (bút chì) -> Version: New version -> Deploy.
 *    Làm cách này thì địa chỉ Web App giữ nguyên.
 * 5. Sao chép URL Web App và dán vào phần Cài đặt Đồng bộ trong ứng dụng Finance.
 */

const SPREADSHEET_ID = "1H1A9-3QONGHHmOcB7ajDYkO43fCqqLVyz37mb68FTdI";
const SCRIPT_VERSION = 2; // app dựa vào số này để biết script đã có tab APP_FUNDS
const SHEETS = {
  CONFIG: "CONFIG",
  PLAN: "PLAN",
  PRESENT: "PRESENT",
  HISTORY: "HISTORY",
  FORECAST: "FORECAST",
  FUNDS: "FUNDS",
  APP_FUNDS: "APP_FUNDS",
  FUND_LOGS: "FUND_LOGS",
  WISHLIST: "WISHLIST",
  OVERVIEW: "OVERVIEW"
};

// Hai tab do app quản lý, tự tạo khi chưa có. Tab FUNDS là bảng tự kẻ của người dùng: script không đọc và không ghi vào đó.
const AUTO_TABS = {
  APP_FUNDS: ["id", "name", "ratio", "ratioHieu", "ratioVi", "target", "saved", "opening", "fixHieu", "fixVi", "dueDay", "archived", "hieuAlloc", "viAlloc", "details", "updatedAt"],
  FUND_LOGS: ["id", "date", "month", "person", "fundId", "amount", "note", "accountId", "toAccountId", "createdAt", "updatedAt"]
};

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getSheet(name) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sh = ss.getSheetByName(name);
  if (!sh && AUTO_TABS[name]) {
    sh = ss.insertSheet(name);
    sh.appendRow(AUTO_TABS[name]);
  }
  if (!sh) throw new Error("Không tìm thấy sheet: " + name);
  return sh;
}

function sheetToObjects(name) {
  const sh = getSheet(name);
  const values = sh.getDataRange().getValues();
  if (values.length <= 1) return [];
  const headers = values[0].map(h => String(h).trim());
  return values.slice(1)
    .filter(row => row.some(cell => cell !== "" && cell !== null && cell !== undefined))
    .map(row => {
      const obj = {};
      headers.forEach((h, i) => {
        const v = row[i];
        obj[h] = (Object.prototype.toString.call(v) === "[object Date]") ? Utilities.formatDate(v, "Asia/Ho_Chi_Minh", "yyyy-MM-dd") : v;
      });
      return obj;
    });
}

function verifyUser(payload) {
  const props = PropertiesService.getScriptProperties();
  const hHieu = props.getProperty("ACCESS_HASH_HIEU");
  const hVi = props.getProperty("ACCESS_HASH_VI");
  // Nếu chưa cấu hình hash, cho phép ở chế độ dev nội bộ
  if (!hHieu && !hVi) {
    return { ok: true, user: payload.user || "Hiếu", mode: "unconfigured_auth" };
  }
  const user = String(payload.user || "").trim();
  const hash = String(payload.passHash || "").trim().toLowerCase();
  if (user === "Hiếu" && hHieu && hash === hHieu.toLowerCase()) return { ok: true, user: "Hiếu" };
  if (user === "Vi" && hVi && hash === hVi.toLowerCase()) return { ok: true, user: "Vi" };
  return { ok: false, error: "Sai tài khoản hoặc mật khẩu truy cập Google Sheets." };
}

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || "ping";
    if (action === "ping") {
      return jsonResponse({
        ok: true,
        version: SCRIPT_VERSION,
        spreadsheetId: SPREADSHEET_ID,
        serverTime: new Date().toISOString(),
        tabs: Object.values(SHEETS)
      });
    }
    return jsonResponse({ ok: false, error: "Action không hợp lệ. Dùng POST cho đồng bộ bảo mật." });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err.message || err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const payload = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const auth = verifyUser(payload);
    if (!auth.ok) return jsonResponse(auth);

    const action = payload.action || "pull";
    lock.waitLock(15000);
    if (action === "pull") {
      return jsonResponse({
        ok: true,
        syncedAt: new Date().toISOString(),
        user: auth.user,
        version: SCRIPT_VERSION,
        data: {
          config: sheetToObjects(SHEETS.CONFIG),
          plan: sheetToObjects(SHEETS.PLAN),
          history: sheetToObjects(SHEETS.HISTORY),
          forecast: sheetToObjects(SHEETS.FORECAST),
          appFunds: sheetToObjects(SHEETS.APP_FUNDS),
          fundLogs: sheetToObjects(SHEETS.FUND_LOGS),
          wishlist: sheetToObjects(SHEETS.WISHLIST)
        }
      });
    }

    if (action === "upsert_row") {
      const sheetName = SHEETS[String(payload.sheet || "").toUpperCase()];
      if (!sheetName || sheetName === SHEETS.OVERVIEW || sheetName === SHEETS.FUNDS || sheetName === SHEETS.PRESENT) {
        return jsonResponse({ ok: false, error: "Sheet không hợp lệ để ghi dữ liệu." });
      }
      const rowObj = payload.row || {};
      const keyField = sheetName === SHEETS.CONFIG ? "key" : "id";
      const keyVal = String(rowObj[keyField] || "").trim();
      if (!keyVal) return jsonResponse({ ok: false, error: "Thiếu mã định danh (" + keyField + ")." });

      const sh = getSheet(sheetName);
      const values = sh.getDataRange().getValues();
      const headers = values[0].map(h => String(h).trim());
      const keyCol = headers.indexOf(keyField);
      if (keyCol < 0) return jsonResponse({ ok: false, error: "Không tìm thấy cột " + keyField });

      // Kiểm tra chống trùng khi thêm mới
      let foundRow = -1;
      for (let i = 1; i < values.length; i++) {
        if (String(values[i][keyCol]).trim() === keyVal) {
          foundRow = i + 1;
          break;
        }
      }
      if (foundRow === -1 && payload.preventDuplicate === true) {
        // Đã kiểm tra không trùng ID
      }

      const cellFor = h => (h === "updatedAt" ? new Date().toISOString() : rowObj[h]);
      const rowArr = headers.map(h => {
        const v = h ? cellFor(h) : undefined;
        return v !== undefined && v !== null ? v : "";
      });

      if (foundRow > 0) {
        // Chỉ ghi vào cột app có dữ liệu; cột không tiêu đề hoặc cột lạ (ghi chú viết tay) được giữ nguyên.
        headers.forEach((h, i) => {
          if (h && (h === "updatedAt" || rowObj[h] !== undefined)) sh.getRange(foundRow, i + 1).setValue(rowArr[i]);
        });
      } else {
        sh.appendRow(rowArr);
      }
      return jsonResponse({ ok: true, id: keyVal, mode: foundRow > 0 ? "updated" : "inserted", updatedAt: new Date().toISOString() });
    }

    if (action === "delete_row") {
      const sheetName = SHEETS[String(payload.sheet || "").toUpperCase()];
      const keyVal = String(payload.id || "").trim();
      if (!sheetName || !keyVal) return jsonResponse({ ok: false, error: "Thiếu sheet hoặc id." });
      const sh = getSheet(sheetName);
      const values = sh.getDataRange().getValues();
      const headers = values[0].map(h => String(h).trim());
      const keyCol = headers.indexOf("id");
      if (keyCol < 0) return jsonResponse({ ok: false, error: "Không tìm thấy cột id." });

      for (let i = 1; i < values.length; i++) {
        if (String(values[i][keyCol]).trim() === keyVal) {
          sh.deleteRow(i + 1);
          return jsonResponse({ ok: true, deletedId: keyVal });
        }
      }
      return jsonResponse({ ok: false, error: "Không tìm thấy dòng để xóa: " + keyVal });
    }

    return jsonResponse({ ok: false, error: "Action không được hỗ trợ: " + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}
