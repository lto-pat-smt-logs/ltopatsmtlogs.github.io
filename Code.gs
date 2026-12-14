/**
- LTO CPAO PAT-SMT Logs System — Google Apps Script Backend (Code.gs)
- - Fast single-read getValues() (5x-10x faster than getDisplayValues())
- - Fallback to Spreadsheet ID if script is standalone/unbound
- - Exact 14-column header alignment (#, ADMIN NO., PLATFORM, ..., EXTRA DATA)
- - Full-detail duplicate entry check on single & batch insert (prevents duplicate rows)
- - ScriptLock concurrency protection for safe multi-admin writes
- - Email OTP Password Reset (requestPasswordOtp / verifyOtpResetPassword)
 */

const SPREADSHEET_ID = "1iZRRQhjPTGnXxBp9DsvEzB5BCkCLtBEMV3O2cuwy2ZU";
const SHEET_TZ = "Asia/Manila";

// Optional code-level yearly spreadsheet overrides (also configurable via Settings -> Integrations)
// Example: { "2027": "1abcDEF...", "2028": "1xyz..." }
const YEAR_SPREADSHEETS = {};
const _SS_MEM_CACHE = {};

const LOGS_HEADERS = [
  "#",
  "ADMIN NO.",
  "PLATFORM",
  "REFERRAL / TICKET NO.",
  "DATE RECEIVED",
  "CATEGORY",
  "TYPE OF TICKET",
  "NAME OF COMPLAINANT",
  "DETAILS OF TICKET",
  "DETAILS OF RESPONSE",
  "ACTION TAKEN",
  "STATUS",
  "REMARKS",
  "EXTRA DATA"
];

function getTargetSpreadsheet() {
  if (_SS_MEM_CACHE["__primary"]) return _SS_MEM_CACHE["__primary"];
  const ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(SPREADSHEET_ID);
  _SS_MEM_CACHE["__primary"] = ss;
  try { _SS_MEM_CACHE[ss.getId()] = ss; } catch (e) {}
  return ss;
}

function extractSpreadsheetId_(valOrUrl) {
  const s = String(valOrUrl || "").trim();
  if (!s) return "";
  const m = s.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (m) return m[1];
  if (/^[a-zA-Z0-9-_]{20,}$/.test(s)) return s;
  return "";
}

function getYearlySpreadsheetMap_() {
  const out = {};
  Object.keys(YEAR_SPREADSHEETS).forEach(y => {
    const id = extractSpreadsheetId_(YEAR_SPREADSHEETS[y]);
    if (/^\d{4}$/.test(String(y).trim()) && id) out[String(y).trim()] = id;
  });
  try {
    const cache = CacheService.getScriptCache();
    const cachedRaw = cache.get("YEARLY_SS_MAP_V1");
    if (cachedRaw) {
      const parsed = JSON.parse(cachedRaw);
      Object.keys(parsed || {}).forEach(y => {
        const id = extractSpreadsheetId_(parsed[y]);
        if (/^\d{4}$/.test(y) && id) out[y] = id;
      });
      return out;
    }
    const settingsObj = getSettingsHandler("Settings");
    const ym = (settingsObj && settingsObj.integrations && settingsObj.integrations.yearlySpreadsheets) || {};
    const cleanSettingsMap = {};
    Object.keys(ym).forEach(y => {
      const yr = String(y || "").trim();
      const id = extractSpreadsheetId_(ym[y]);
      if (/^\d{4}$/.test(yr) && id) {
        cleanSettingsMap[yr] = id;
        out[yr] = id;
      }
    });
    cache.put("YEARLY_SS_MAP_V1", JSON.stringify(cleanSettingsMap), 300);
  } catch (e) {}
  return out;
}

function openSpreadsheetByIdCached_(ssId) {
  const cleanId = extractSpreadsheetId_(ssId);
  if (!cleanId) return getTargetSpreadsheet();
  if (_SS_MEM_CACHE[cleanId]) return _SS_MEM_CACHE[cleanId];
  try {
    const ss = SpreadsheetApp.openById(cleanId);
    _SS_MEM_CACHE[cleanId] = ss;
    return ss;
  } catch (e) {
    return getTargetSpreadsheet();
  }
}

function getSpreadsheetForSheetName_(sheetName) {
  const clean = String(sheetName || "").trim();
  const ymMatch = clean.match(/^(\d{4})(?:-\d{2})?$/);
  if (ymMatch) {
    const yr = ymMatch[1];
    const map = getYearlySpreadsheetMap_();
    if (map[yr]) {
      return openSpreadsheetByIdCached_(map[yr]);
    }
  }
  return getTargetSpreadsheet();
}

function getAllUniqueLogSpreadsheets_(fromYear, toYear) {
  const primary = getTargetSpreadsheet();
  const primaryId = primary.getId();
  const seenIds = {};
  seenIds[primaryId] = true;
  const list = [{ ss: primary, id: primaryId, isPrimary: true, years: [] }];
  const idToEntry = {};
  idToEntry[primaryId] = list[0];

  const fYr = String(fromYear || "").trim();
  const tYr = String(toYear || "").trim();
  const map = getYearlySpreadsheetMap_();
  Object.keys(map).sort().forEach(yr => {
    const id = map[yr];
    if (!id) return;
    if (fYr && yr < fYr) return;
    if (tYr && yr > tYr) return;
    if (seenIds[id]) {
      idToEntry[id].years.push(yr);
      return;
    }
    const ss = openSpreadsheetByIdCached_(id);
    const actualId = ss.getId();
    if (seenIds[actualId]) {
      idToEntry[actualId].years.push(yr);
      return;
    }
    seenIds[actualId] = true;
    const entry = { ss: ss, id: actualId, isPrimary: false, years: [yr] };
    idToEntry[actualId] = entry;
    list.push(entry);
  });
  return list;
}

function doGet(e) {
  const params = (e && e.parameter) || {};
  const action = String(params.action || "getLogs").trim();
  const sheetName = String(params.sheet || "2027").trim();

  try {
    if (action === "getLogs") {
      return jsonResponse(getLogsHandler(sheetName));
    }
    if (action === "listLogSheets") {
      return jsonResponse(listLogSheetsHandler());
    }
    if (action === "getLogsRange") {
      return jsonResponse(getLogsRangeHandler(params.from || "", params.to || ""));
    }
    if (action === "getConsolidatedReport") {
      return jsonResponse(getConsolidatedReportHandler(params.from || "", params.to || ""));
    }
    if (action === "rebuildMonthlySummaries") {
      return jsonResponse(rebuildMonthlySummariesHandler());
    }
    if (action === "searchLogs") {
      return jsonResponse(searchLogsHandler(params.q || "", params.limit || 100));
    }
    if (["getSettings", "loadSettings", "readSettings", "fetchSettings"].includes(action)) {
      return jsonResponse(getSettingsHandler(sheetName || "Settings"));
    }
    if (action === "getUsers") {
      return jsonResponse(getUsersHandler(sheetName || "Users"));
    }
    if (action === "getOffDates") {
      return jsonResponse(getJsonStoreHandler("OffDates", []));
    }
    if (action === "getDirectory") {
      return jsonResponse(getDirectoryHandler(sheetName === "2027" ? "Directory" : (sheetName || "Directory")));
    }
    return jsonResponse({ success: false, error: "Unknown action: " + action });
  } catch (err) {
    return jsonResponse({ success: false, error: err && err.message ? err.message : String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const rawBody = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    const body = JSON.parse(rawBody);
    const action = String(body.action || "").trim();
    const sheetName = String(body.sheet || "2027").trim();

    if (action === "batchAddLogs" || ["addLog", "addTicket", "createLog", "createTicket", "create", "add", "insert", "append"].includes(action)) {
      const reqRole = String(body.requesterRole || "").trim().toLowerCase();
      if (reqRole !== "superadmin") {
        const curSettings = getSettingsHandler("Settings");
        if (curSettings && (curSettings.pauseLogsLogging === true || String(curSettings.pauseLogsLogging).toLowerCase() === "true")) {
          return jsonResponse({ success: false, paused: true, error: "Logging is temporarily paused by Super Admin." });
        }
      }
      if (action === "batchAddLogs") {
        return jsonResponse(batchAddLogsHandler(sheetName, body.items || [], !!body.autoMonthlyTabs));
      }
      return jsonResponse(addLogHandler(sheetName, body, !!body.autoMonthlyTabs));
    }
    if (["updateLog", "updateTicket", "update", "editLog", "edit", "saveLog", "save"].includes(action)) {
      return jsonResponse(updateLogHandler(sheetName, body));
    }
    if (action === "deleteLog") {
      return jsonResponse(deleteLogHandler(sheetName, body));
    }
    if (["saveSettings", "updateSettings", "setSettings", "saveConfig", "writeSettings"].includes(action)) {
      const settingsObj = body.settings || (body.settingsJson ? JSON.parse(body.settingsJson) : body);
      try { CacheService.getScriptCache().remove("YEARLY_SS_MAP_V1"); } catch (e) {}
      return jsonResponse(saveSettingsHandler(sheetName || "Settings", settingsObj, true));
    }
    if (action === "saveUsers") {
      return jsonResponse(saveUsersHandler(sheetName || "Users", body.users || body.data || [], true));
    }
    if (action === "saveOffDates") {
      return jsonResponse(saveJsonStoreHandler("OffDates", body.offDates || body.dates || []));
    }
    if (action === "saveDirectory") {
      return jsonResponse(saveDirectoryHandler(sheetName === "2027" ? "Directory" : (sheetName || "Directory"), body.directory || body.data || [], true));
    }
    if (action === "requestPasswordOtp") {
      return jsonResponse(requestPasswordOtpHandler(sheetName === "2027" ? "Users" : (sheetName || "Users"), body));
    }
    if (action === "verifyOtpResetPassword") {
      return jsonResponse(verifyOtpResetPasswordHandler(sheetName === "2027" ? "Users" : (sheetName || "Users"), body));
    }

    return jsonResponse({ success: false, error: "Unknown action: " + action });
  } catch (err) {
    return jsonResponse({ success: false, error: err && err.message ? err.message : String(err) });
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function getOrCreateSheet(sheetName, defaultHeaders, targetSs) {
  const ss = targetSs || (defaultHeaders === LOGS_HEADERS ? getSpreadsheetForSheetName_(sheetName) : getTargetSpreadsheet());
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    if (defaultHeaders && defaultHeaders.length) {
      sheet.getRange(1, 1, 1, defaultHeaders.length).setValues([defaultHeaders]).setFontWeight("bold");
    }
  }
  return sheet;
}

function ensureLogsHeadersAligned(sheet, row1Values) {
  if (!sheet) return;
  const row1 = row1Values || sheet.getRange(1, 1, 1, LOGS_HEADERS.length).getValues()[0];
  const colA = String(row1[0] || "").trim().toUpperCase();
  const colB = String(row1[1] || "").trim().toUpperCase();
  if (colA !== "#" || colB !== "ADMIN NO.") {
    sheet.getRange(1, 1, 1, LOGS_HEADERS.length).setValues([LOGS_HEADERS]).setFontWeight("bold");
  }
}

function fixLogsHeaderAlignment() {
  const ss = getTargetSpreadsheet();
  const sheet = ss.getSheetByName("2027") || ss.getSheetByName("Logs") || ss.getSheets()[0];
  ensureLogsHeadersAligned(sheet);
}

function formatCellValue(val, isDateCol) {
  if (val === null || val === undefined) return "";
  if (val instanceof Date && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, SHEET_TZ, "MM/dd/yyyy");
  }
  const s = String(val).replace(/^'+/, "").trim();
  if (isDateCol && s) {
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m) return m[2] + "/" + m[3] + "/" + m[1];
  }
  return s;
}

function normalizeField(val, isDateCol) {
  return formatCellValue(val, isDateCol).replace(/\s+/g, " ").trim().toLowerCase();
}

function extractTicketFields(body) {
  const d = (body && body.data && typeof body.data === "object") ? body.data : body;
  const cleanDate = formatCellValue(d.dateReceived || body.dateReceived || d["DATE RECEIVED"] || "", true);
  return {
    adminNo: String(d.adminNo || body.adminNo || d["ADMIN NO."] || "").trim(),
    platform: String(d.platform || body.platform || d["PLATFORM"] || "").trim(),
    referralNo: String(d.referralNo || body.referralNo || body.ticketNo || d["REFERRAL / TICKET NO."] || d["REFERRAL / TICKET NUMBER"] || "").trim(),
    dateReceived: cleanDate,
    category: String(d.category || body.category || d["CATEGORY"] || "").trim(),
    ticketType: String(d.ticketType || body.ticketType || d["TYPE OF TICKET"] || "").trim(),
    complainantName: String(d.complainantName || body.complainantName || body.complainant || d["NAME OF COMPLAINANT"] || "").trim(),
    ticketDetails: String(d.ticketDetails || body.ticketDetails || body.details || d["DETAILS OF TICKET"] || "").trim(),
    responseDetails: String(d.responseDetails || body.responseDetails || body.response || d["DETAILS OF RESPONSE"] || "").trim(),
    actionTaken: String(d.actionTaken || body.actionTaken || d["ACTION TAKEN"] || "").trim(),
    status: String(d.status || body.status || d["STATUS"] || "").trim(),
    remarks: String(d.remarks || body.remarks || d["REMARKS"] || "").trim(),
    extraData: typeof (d.extraData || body.extraData) === "string"
      ? (d.extraData || body.extraData)
      : JSON.stringify(d.extraData || body.extraData || {})
  };
}

function buildTicketSignature(rowValues) {
  return [
    normalizeField(rowValues[1], false),
    normalizeField(rowValues[2], false),
    normalizeField(rowValues[3], false),
    normalizeField(rowValues[4], true),
    normalizeField(rowValues[5], false),
    normalizeField(rowValues[6], false),
    normalizeField(rowValues[7], false),
    normalizeField(rowValues[8], false),
    normalizeField(rowValues[9], false),
    normalizeField(rowValues[10], false),
    normalizeField(rowValues[11], false),
    normalizeField(rowValues[12], false)
  ].join("|");
}

function buildInputSignature(t) {
  return [
    normalizeField(t.adminNo, false),
    normalizeField(t.platform, false),
    normalizeField(t.referralNo, false),
    normalizeField(t.dateReceived, true),
    normalizeField(t.category, false),
    normalizeField(t.ticketType, false),
    normalizeField(t.complainantName, false),
    normalizeField(t.ticketDetails, false),
    normalizeField(t.responseDetails, false),
    normalizeField(t.actionTaken, false),
    normalizeField(t.status, false),
    normalizeField(t.remarks, false)
  ].join("|");
}

function getLogsHandler(sheetName, targetSs) {
  const sheet = getOrCreateSheet(sheetName, LOGS_HEADERS, targetSs);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  const numCols = Math.max(sheet.getLastColumn(), LOGS_HEADERS.length);
  const values = sheet.getRange(2, 1, lastRow - 1, numCols).getValues();
  const out = [];

  for (let i = 0; i < values.length; i++) {
    const r = values[i];
    const colA = formatCellValue(r[0], false);
    if (colA.toUpperCase().startsWith("DATE:")) continue;
    if (!colA && !r[1] && !r[3] && !r[7]) continue;

    out.push({
      rowIndex: i + 2,
      "#": colA || (i + 2),
      adminNo: formatCellValue(r[1], false),
      platform: formatCellValue(r[2], false),
      referralNo: formatCellValue(r[3], false),
      dateReceived: formatCellValue(r[4], true),
      category: formatCellValue(r[5], false),
      ticketType: formatCellValue(r[6], false),
      complainantName: formatCellValue(r[7], false),
      ticketDetails: formatCellValue(r[8], false),
      responseDetails: formatCellValue(r[9], false),
      actionTaken: formatCellValue(r[10], false),
      status: formatCellValue(r[11], false),
      remarks: formatCellValue(r[12], false),
      extraData: formatCellValue(r[13], false) || "{}"
    });
  }
  return out;
}

const SYSTEM_META_SHEETS = ["Settings", "Users", "OffDates", "Directory", "_MonthlySummary"];

function resolveMonthlySheetName_(dateStr, fallbackSheet) {
  const clean = formatCellValue(dateStr, true);
  let m = clean.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (m) return m[3] + "-" + m[1];
  m = clean.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return m[1] + "-" + m[2];
  const now = new Date();
  const ym = Utilities.formatDate(now, SHEET_TZ, "yyyy-MM");
  return ym || fallbackSheet;
}

function dateToComparableISO_(dateStr) {
  const clean = formatCellValue(dateStr, true);
  let m = clean.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (m) return m[3] + "-" + m[1] + "-" + m[2];
  m = clean.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return m[1] + "-" + m[2] + "-" + m[3];
  return "";
}

function listLogSheetsHandler() {
  const allSs = getAllUniqueLogSpreadsheets_();
  const seen = {};
  const sheets = [];
  for (let i = 0; i < allSs.length; i++) {
    const shList = allSs[i].ss.getSheets();
    for (let j = 0; j < shList.length; j++) {
      const sh = shList[j];
      const name = sh.getName();
      if (SYSTEM_META_SHEETS.indexOf(name) !== -1 || seen[name]) continue;
      if (name === "Sheet1" && sh.getLastRow() < 2) continue;
      seen[name] = true;
      sheets.push(name);
    }
  }
  return { success: true, sheets: sheets };
}

function getLogsRangeHandler(fromDateRaw, toDateRaw) {
  const fromISO = dateToComparableISO_(fromDateRaw);
  const toISO = dateToComparableISO_(toDateRaw);
  const fromMonth = fromISO ? fromISO.slice(0, 7) : "";
  const toMonth = toISO ? toISO.slice(0, 7) : "";
  const fromYear = fromISO ? fromISO.slice(0, 4) : "";
  const toYear = toISO ? toISO.slice(0, 4) : "";
  const todayISO = Utilities.formatDate(new Date(), SHEET_TZ, "yyyy-MM-dd");
  const currentYM = todayISO.slice(0, 7);
  const allSs = getAllUniqueLogSpreadsheets_(fromYear, toYear);
  const combined = [];

  for (let w = 0; w < allSs.length; w++) {
    const entry = allSs[w];
    if (!entry.isPrimary && entry.years.length > 0) {
      const anyInRange = entry.years.some(y => (!fromYear || y >= fromYear) && (!toYear || y <= toYear));
      if (!anyInRange) continue;
    }
    const allSheets = entry.ss.getSheets();
    for (let sIdx = 0; sIdx < allSheets.length; sIdx++) {
      const sName = allSheets[sIdx].getName();
      if (SYSTEM_META_SHEETS.indexOf(sName) !== -1) continue;
      if (/^\d{4}-\d{2}$/.test(sName)) {
        if (fromMonth && sName < fromMonth) continue;
        if (toMonth && sName > toMonth) continue;
      }
      const rows = getLogsHandler(sName, entry.ss);
      for (let rIdx = 0; rIdx < rows.length; rIdx++) {
        const row = rows[rIdx];
        const rowISO = dateToComparableISO_(row.dateReceived);
        if (fromISO && (!rowISO || rowISO < fromISO)) continue;
        if (toISO && (!rowISO || rowISO > toISO)) continue;
        row._sheetName = sName;
        combined.push(row);
      }
    }
  }
  return combined;
}

const SUMMARY_SHEET_NAME = "_MonthlySummary";
const SUMMARY_HEADERS = ["MONTH", "CATEGORY", "PLATFORM", "TOTAL", "CLOSED", "PENDING", "UPDATED_AT", "ACTION_TAKEN"];

function bumpReportCacheVersion_() {
  try {
    const cache = CacheService.getScriptCache();
    cache.put("REPORT_CACHE_VER", String(Date.now()), 21600);
  } catch (e) {}
}

function getReportCacheVersion_() {
  try {
    return CacheService.getScriptCache().get("REPORT_CACHE_VER") || "0";
  } catch (e) {
    return "0";
  }
}

function isClosedStatus_(statusStr) {
  const s = String(statusStr || "").trim().toLowerCase();
  return s === "closed" || s === "resolved";
}

function getLastDayOfMonthISO_(ym) {
  const m = String(ym || "").match(/^(\d{4})-(\d{2})$/);
  if (!m) return "";
  const y = parseInt(m[1], 10);
  const mo = parseInt(m[2], 10);
  const lastD = new Date(y, mo, 0).getDate();
  return m[1] + "-" + m[2] + "-" + String(lastD).padStart(2, "0");
}

function aggregateRowsToBuckets_(rows) {
  const map = {};
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const cat = String(r.category || "").trim();
    const plat = String(r.platform || "").trim() || "UNSPECIFIED";
    const act = String(r.actionTaken || "").trim();
    const key = cat + "\u0001" + plat + "\u0001" + act;
    if (!map[key]) {
      map[key] = { category: cat, platform: plat, actionTaken: act, total: 0, closed: 0, pending: 0 };
    }
    map[key].total += 1;
    if (isClosedStatus_(r.status)) map[key].closed += 1;
    else map[key].pending += 1;
  }
  return Object.keys(map).map(k => map[k]);
}

function writeMonthBucketsToSummarySheet_(monthName, buckets) {
  const sumSheet = getOrCreateSheet(SUMMARY_SHEET_NAME, SUMMARY_HEADERS);
  const headerRow = sumSheet.getRange(1, 1, 1, SUMMARY_HEADERS.length).getValues()[0];
  if (String(headerRow[7] || "").trim().toUpperCase() !== "ACTION_TAKEN") {
    sumSheet.getRange(1, 1, 1, SUMMARY_HEADERS.length).setValues([SUMMARY_HEADERS]).setFontWeight("bold");
  }
  const lastRow = sumSheet.getLastRow();
  const keptRows = [];
  if (lastRow >= 2) {
    const numCols = Math.max(SUMMARY_HEADERS.length, sumSheet.getLastColumn());
    const existing = sumSheet.getRange(2, 1, lastRow - 1, numCols).getValues();
    for (let i = 0; i < existing.length; i++) {
      if (String(existing[i][0] || "").trim() !== monthName) {
        keptRows.push([
          existing[i][0] || "",
          existing[i][1] || "",
          existing[i][2] || "",
          existing[i][3] || 0,
          existing[i][4] || 0,
          existing[i][5] || 0,
          existing[i][6] || "",
          existing[i][7] || ""
        ]);
      }
    }
  }
  const nowIso = new Date().toISOString();
  for (let b = 0; b < buckets.length; b++) {
    const bk = buckets[b];
    keptRows.push([monthName, bk.category, bk.platform, bk.total, bk.closed, bk.pending, nowIso, bk.actionTaken || ""]);
  }
  if (lastRow >= 2) {
    sumSheet.getRange(2, 1, lastRow - 1, Math.max(SUMMARY_HEADERS.length, sumSheet.getLastColumn())).clearContent();
  }
  if (keptRows.length > 0) {
    sumSheet.getRange(2, 1, keptRows.length, SUMMARY_HEADERS.length).setValues(keptRows);
  }
  bumpReportCacheVersion_();
}

function readAllSummaryRowsByMonth_() {
  const ss = getTargetSpreadsheet();
  const sumSheet = ss.getSheetByName(SUMMARY_SHEET_NAME);
  const byMonth = {};
  if (!sumSheet || sumSheet.getLastRow() < 2) return byMonth;
  if (sumSheet.getLastColumn() < SUMMARY_HEADERS.length) return byMonth;
  const header8 = String(sumSheet.getRange(1, 8).getValue() || "").trim().toUpperCase();
  if (header8 !== "ACTION_TAKEN") return byMonth;
  const vals = sumSheet.getRange(2, 1, sumSheet.getLastRow() - 1, SUMMARY_HEADERS.length).getValues();
  for (let i = 0; i < vals.length; i++) {
    const m = String(vals[i][0] || "").trim();
    if (!m) continue;
    if (!byMonth[m]) byMonth[m] = [];
    byMonth[m].push({
      category: String(vals[i][1] || "").trim(),
      platform: String(vals[i][2] || "").trim() || "UNSPECIFIED",
      actionTaken: String(vals[i][7] || "").trim(),
      total: Number(vals[i][3] || 0),
      closed: Number(vals[i][4] || 0),
      pending: Number(vals[i][5] || 0)
    });
  }
  return byMonth;
}

function rebuildSingleMonthSummary_(monthName) {
  if (!/^\d{4}-\d{2}$/.test(monthName)) return [];
  const rows = getLogsHandler(monthName);
  const buckets = aggregateRowsToBuckets_(rows);
  writeMonthBucketsToSummarySheet_(monthName, buckets);
  return buckets;
}

function incrementMonthlySummary_(monthName, insertedTickets) {
  if (!/^\d{4}-\d{2}$/.test(monthName) || !insertedTickets || !insertedTickets.length) return;
  try {
    const byMonth = readAllSummaryRowsByMonth_();
    if (!byMonth[monthName]) {
      rebuildSingleMonthSummary_(monthName);
      return;
    }
    const existingBuckets = byMonth[monthName];
    const map = {};
    for (let i = 0; i < existingBuckets.length; i++) {
      const b = existingBuckets[i];
      map[b.category + "\u0001" + b.platform + "\u0001" + (b.actionTaken || "")] = b;
    }
    for (let j = 0; j < insertedTickets.length; j++) {
      const t = insertedTickets[j];
      const cat = String(t.category || "").trim();
      const plat = String(t.platform || "").trim() || "UNSPECIFIED";
      const act = String(t.actionTaken || "").trim();
      const k = cat + "\u0001" + plat + "\u0001" + act;
      if (!map[k]) {
        map[k] = { category: cat, platform: plat, actionTaken: act, total: 0, closed: 0, pending: 0 };
      }
      map[k].total += 1;
      if (isClosedStatus_(t.status)) map[k].closed += 1;
      else map[k].pending += 1;
    }
    writeMonthBucketsToSummarySheet_(monthName, Object.keys(map).map(k => map[k]));
  } catch (e) {}
}

function rebuildMonthlySummariesHandler() {
  const allSs = getAllUniqueLogSpreadsheets_();
  const seen = {};
  let count = 0;
  for (let w = 0; w < allSs.length; w++) {
    const sheets = allSs[w].ss.getSheets();
    for (let i = 0; i < sheets.length; i++) {
      const name = sheets[i].getName();
      if (/^\d{4}-\d{2}$/.test(name) && !seen[name]) {
        seen[name] = true;
        rebuildSingleMonthSummary_(name);
        count++;
      }
    }
  }
  return { success: true, monthsRebuilt: count };
}

function getConsolidatedReportHandler(fromDateRaw, toDateRaw) {
  const fromISO = dateToComparableISO_(fromDateRaw);
  const toISO = dateToComparableISO_(toDateRaw);
  const cacheKey = "RPT_" + getReportCacheVersion_() + "_" + (fromISO || "ALL") + "_" + (toISO || "ALL");
  try {
    const cached = CacheService.getScriptCache().get(cacheKey);
    if (cached) return JSON.parse(cached);
  } catch (e) {}

  const fromMonth = fromISO ? fromISO.slice(0, 7) : "";
  const toMonth = toISO ? toISO.slice(0, 7) : "";
  const fromYear = fromISO ? fromISO.slice(0, 4) : "";
  const toYear = toISO ? toISO.slice(0, 4) : "";
  const allSs = getAllUniqueLogSpreadsheets_();
  const summaryByMonth = readAllSummaryRowsByMonth_();
  const merged = {};
  const seenMonths = {};

  const addBucket = (b) => {
    const cat = String(b.category || "").trim();
    const plat = String(b.platform || "").trim() || "UNSPECIFIED";
    const act = String(b.actionTaken || "").trim();
    const key = cat + "\u0001" + plat + "\u0001" + act;
    if (!merged[key]) {
      merged[key] = { category: cat, platform: plat, actionTaken: act, total: 0, closed: 0, pending: 0 };
    }
    merged[key].total += Number(b.total || 0);
    merged[key].closed += Number(b.closed || 0);
    merged[key].pending += Number(b.pending || 0);
  };

  for (let w = 0; w < allSs.length; w++) {
    const entry = allSs[w];
    if (!entry.isPrimary && entry.years.length > 0) {
      const anyInRange = entry.years.some(y => (!fromYear || y >= fromYear) && (!toYear || y <= toYear));
      if (!anyInRange) continue;
    }
    const allSheets = entry.ss.getSheets();
    for (let sIdx = 0; sIdx < allSheets.length; sIdx++) {
      const sName = allSheets[sIdx].getName();
      if (SYSTEM_META_SHEETS.indexOf(sName) !== -1) continue;

      if (/^\d{4}-\d{2}$/.test(sName)) {
        if (fromMonth && sName < fromMonth) continue;
        if (toMonth && sName > toMonth) continue;
        if (seenMonths[sName]) continue;
        seenMonths[sName] = true;
        const monthStart = sName + "-01";
        const monthEnd = getLastDayOfMonthISO_(sName);
        const effectiveEnd = (sName === currentYM) ? todayISO : monthEnd;
        const isFullMonth = (!fromISO || fromISO <= monthStart) && (!toISO || toISO >= effectiveEnd);

        if (isFullMonth) {
          const cachedBuckets = summaryByMonth[sName] || rebuildSingleMonthSummary_(sName);
          for (let b = 0; b < cachedBuckets.length; b++) addBucket(cachedBuckets[b]);
          continue;
        }
      }

      const rows = getLogsHandler(sName, entry.ss);
      const filteredRows = [];
      for (let rIdx = 0; rIdx < rows.length; rIdx++) {
        const row = rows[rIdx];
        const rowISO = dateToComparableISO_(row.dateReceived);
        if (fromISO && (!rowISO || rowISO < fromISO)) continue;
        if (toISO && (!rowISO || rowISO > toISO)) continue;
        filteredRows.push(row);
      }
      const partialBuckets = aggregateRowsToBuckets_(filteredRows);
      for (let b = 0; b < partialBuckets.length; b++) addBucket(partialBuckets[b]);
    }
  }

  const responseObj = {
    success: true,
    mode: "summary_hybrid",
    buckets: Object.keys(merged).map(k => merged[k])
  };
  try {
    const payloadStr = JSON.stringify(responseObj);
    if (payloadStr.length < 95000) {
      CacheService.getScriptCache().put(cacheKey, payloadStr, 45);
    }
  } catch (e) {}
  return responseObj;
}

function searchLogsHandler(queryRaw, limitRaw) {
  const qRaw = String(queryRaw || "").trim();
  const limit = Math.max(1, Math.min(150, parseInt(limitRaw, 10) || 80));
  if (!qRaw || qRaw.length < 3) return { success: true, results: [] };

  const allSs = getAllUniqueLogSpreadsheets_();
  allSs.sort((a, b) => {
    const aMax = a.years.length ? Math.max.apply(null, a.years.map(Number)) : 0;
    const bMax = b.years.length ? Math.max.apply(null, b.years.map(Number)) : 0;
    return bMax - aMax;
  });

  const bySheet = {};
  const sheetObjMap = {};
  for (let w = 0; w < allSs.length; w++) {
    const foundRanges = allSs[w].ss.createTextFinder(qRaw).matchCase(false).findAll();
    if (!foundRanges || !foundRanges.length) continue;
    for (let i = 0; i < foundRanges.length; i++) {
      const rng = foundRanges[i];
      const rNum = rng.getRow();
      const cNum = rng.getColumn();
      if (rNum < 2 || cNum > 13) continue;
      const sh = rng.getSheet();
      const sName = sh.getName();
      if (SYSTEM_META_SHEETS.indexOf(sName) !== -1) continue;
      if (!sheetObjMap[sName]) sheetObjMap[sName] = sh;
      if (!bySheet[sName]) bySheet[sName] = {};
      bySheet[sName][rNum] = true;
    }
  }

  const names = Object.keys(bySheet);
  if (!names.length) return { success: true, results: [], truncated: false };

  names.sort((a, b) => {
    const aM = /^\d{4}-\d{2}$/.test(a);
    const bM = /^\d{4}-\d{2}$/.test(b);
    if (aM && bM) return b.localeCompare(a);
    if (aM) return -1;
    if (bM) return 1;
    return a.localeCompare(b);
  });

  const matches = [];
  for (let s = 0; s < names.length; s++) {
    const sName = names[s];
    const sheet = sheetObjMap[sName];
    const rowNums = Object.keys(bySheet[sName]).map(Number).sort((a, b) => b - a);
    const numCols = Math.min(LOGS_HEADERS.length, Math.max(sheet.getLastColumn(), LOGS_HEADERS.length));

    // Batch read rows if multiple hits in a tight range to minimize RPC round-trips
    const minRow = rowNums[rowNums.length - 1];
    const maxRow = rowNums[0];
    let blockRows = null;
    if (rowNums.length > 3 && (maxRow - minRow) <= 2000) {
      blockRows = sheet.getRange(minRow, 1, maxRow - minRow + 1, numCols).getValues();
    }

    for (let k = 0; k < rowNums.length; k++) {
      const rNum = rowNums[k];
      const r = blockRows ? blockRows[rNum - minRow] : sheet.getRange(rNum, 1, 1, numCols).getValues()[0];
      const colA = formatCellValue(r[0], false);
      if (colA.toUpperCase().startsWith("DATE:")) continue;
      if (!colA && !r[1] && !r[3] && !r[7]) continue;

      matches.push({
        rowIndex: rNum,
        "#": colA || rNum,
        _sheetName: sName,
        adminNo: formatCellValue(r[1], false),
        platform: formatCellValue(r[2], false),
        referralNo: formatCellValue(r[3], false),
        dateReceived: formatCellValue(r[4], true),
        category: formatCellValue(r[5], false),
        ticketType: formatCellValue(r[6], false),
        complainantName: formatCellValue(r[7], false),
        ticketDetails: formatCellValue(r[8], false),
        responseDetails: formatCellValue(r[9], false),
        actionTaken: formatCellValue(r[10], false),
        status: formatCellValue(r[11], false),
        remarks: formatCellValue(r[12], false),
        extraData: formatCellValue(r[13], false) || "{}"
      });

      if (matches.length >= limit) {
        return { success: true, results: matches, truncated: true };
      }
    }
  }
  return { success: true, results: matches, truncated: false };
}

function addLogHandler(sheetName, body, autoMonthlyTabs) {
  return batchAddLogsHandler(sheetName, [body], !!autoMonthlyTabs).results[0];
}

function batchAddLogsHandler(sheetName, items, autoMonthlyTabs) {
  const list = Array.isArray(items) ? items : [];
  if (!list.length) return { success: true, results: [] };

  if (autoMonthlyTabs || sheetName === "AUTO_MONTHLY") {
    const groups = {};
    const groupOrder = [];
    for (let i = 0; i < list.length; i++) {
      const t = extractTicketFields(list[i]);
      const targetTab = resolveMonthlySheetName_(t.dateReceived, sheetName);
      if (!groups[targetTab]) {
        groups[targetTab] = [];
        groupOrder.push(targetTab);
      }
      groups[targetTab].push({ origIdx: i, item: list[i] });
    }
    const mergedResults = new Array(list.length);
    for (let g = 0; g < groupOrder.length; g++) {
      const tab = groupOrder[g];
      const subItems = groups[tab].map(x => x.item);
      const subRes = batchAddLogsSingleSheet_(tab, subItems);
      for (let k = 0; k < groups[tab].length; k++) {
        const rObj = (subRes.results && subRes.results[k]) ? subRes.results[k] : { success: true };
        rObj.sheetName = tab;
        mergedResults[groups[tab][k].origIdx] = rObj;
      }
    }
    return { success: true, results: mergedResults };
  }
  return batchAddLogsSingleSheet_(sheetName, list);
}

function batchAddLogsSingleSheet_(sheetName, list) {
  const sheet = getOrCreateSheet(sheetName, LOGS_HEADERS);
  if (!list.length) return { success: true, results: [] };

  const lastRow = sheet.getLastRow();
  const numCols = Math.max(sheet.getLastColumn(), LOGS_HEADERS.length);
  if (lastRow >= 1) {
    const headerRow = sheet.getRange(1, 1, 1, LOGS_HEADERS.length).getValues()[0];
    ensureLogsHeadersAligned(sheet, headerRow);
  }

  // Tail-only scan (last 1,500 rows) keeps writes <1s even with 50,000+ rows
  const TAIL_WINDOW = 2500;
  const startScanRow = lastRow > TAIL_WINDOW + 1 ? (lastRow - TAIL_WINDOW + 1) : 2;
  const tailRows = (lastRow >= 2) ? sheet.getRange(startScanRow, 1, lastRow - startScanRow + 1, numCols).getValues() : [];

  const existingSignatures = {};
  let maxSeq = 0;
  let lastDateBanner = "";

  for (let i = 0; i < tailRows.length; i++) {
    const row = tailRows[i];
    const colA = formatCellValue(row[0], false);
    if (colA.toUpperCase().startsWith("DATE:")) {
      lastDateBanner = colA.replace(/^DATE:\s*/i, "").trim();
      continue;
    }
    const seqNum = parseInt(colA, 10);
    if (!isNaN(seqNum) && seqNum > maxSeq) maxSeq = seqNum;
    const sig = buildTicketSignature(row);
    if (sig.replace(/\|/g, "")) {
      existingSignatures[sig] = startScanRow + i;
    }
  }

  if (maxSeq === 0 && lastRow >= 2 && startScanRow > 2) {
    const colAVals = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (let j = colAVals.length - 1; j >= 0; j--) {
      const seqNum = parseInt(formatCellValue(colAVals[j][0], false), 10);
      if (!isNaN(seqNum) && seqNum > maxSeq) { maxSeq = seqNum; break; }
    }
  }

  const rowsToAppend = [];
  const bannerRowOffsets = [];
  const insertedTicketsForSummary = [];
  const results = [];
  let currentEndRow = Math.max(lastRow, 1);

  for (let k = 0; k < list.length; k++) {
    const t = extractTicketFields(list[k]);
    const sig = buildInputSignature(t);

    if (existingSignatures[sig]) {
      results.push({
        success: true,
        duplicate: true,
        rowIndex: existingSignatures[sig],
        message: "Existing ticket entry with identical details found; duplicate prevented."
      });
      continue;
    }

    if (t.dateReceived && t.dateReceived !== lastDateBanner) {
      lastDateBanner = t.dateReceived;
      bannerRowOffsets.push(rowsToAppend.length);
      rowsToAppend.push(["DATE: " + t.dateReceived, "", "", "", "", "", "", "", "", "", "", "", "", ""]);
      currentEndRow++;
    }

    maxSeq++;
    currentEndRow++;
    const assignedRowIdx = currentEndRow;
    existingSignatures[sig] = assignedRowIdx;

    rowsToAppend.push([
      maxSeq,
      t.adminNo,
      t.platform,
      t.referralNo,
      "'" + t.dateReceived,
      t.category,
      t.ticketType,
      t.complainantName,
      t.ticketDetails,
      t.responseDetails,
      t.actionTaken,
      t.status,
      t.remarks,
      t.extraData
    ]);

    insertedTicketsForSummary.push(t);
    results.push({
      success: true,
      duplicate: false,
      rowIndex: assignedRowIdx,
      seq: maxSeq
    });
  }

  if (rowsToAppend.length > 0) {
    const startWriteRow = Math.max(lastRow, 1) + 1;
    sheet.getRange(startWriteRow, 1, rowsToAppend.length, LOGS_HEADERS.length).setValues(rowsToAppend);
    for (let b = 0; b < bannerRowOffsets.length; b++) {
      const bRow = startWriteRow + bannerRowOffsets[b];
      sheet.getRange(bRow, 1, 1, LOGS_HEADERS.length)
        .setBackground("#000000")
        .setFontColor("#ffffff")
        .setFontWeight("bold");
    }
  }

  if (insertedTicketsForSummary.length > 0) bumpReportCacheVersion_();
  if (insertedTicketsForSummary.length > 0 && /^\d{4}-\d{2}$/.test(sheetName)) {
    incrementMonthlySummary_(sheetName, insertedTicketsForSummary);
  }

  return { success: true, results: results };
}

function updateLogHandler(sheetName, body) {
  const sheet = getOrCreateSheet(sheetName, LOGS_HEADERS);
  const t = extractTicketFields(body);
  const lastRow = sheet.getLastRow();
  let targetRow = parseInt(body.rowIndex || body.row || body.id, 10);

  if (lastRow >= 1) {
    const row1 = sheet.getRange(1, 1, 1, LOGS_HEADERS.length).getValues()[0];
    ensureLogsHeadersAligned(sheet, row1);
  }

  const origRefNorm = normalizeField(body.origReferralNo || "", false);
  const newRefNorm = normalizeField(t.referralNo, false);
  const isExplicitEdit = (body.isEditing === true || String(body.isEditing || "").toLowerCase() === "true" || ["updateLog", "updateTicket", "update", "editLog", "edit"].indexOf(String(body.action || "")) !== -1);

  // If targetRow is given, verify it matches origReferralNo (or t.referralNo) when rows may have shifted
  if (!isNaN(targetRow) && targetRow >= 2 && targetRow <= lastRow && (origRefNorm || newRefNorm)) {
    const rowRefVal = normalizeField(sheet.getRange(targetRow, 4).getValue(), false);
    const expectedRef = origRefNorm || newRefNorm;
    if (rowRefVal !== expectedRef && lastRow >= 2) {
      const refCol = sheet.getRange(2, 4, lastRow - 1, 1).getValues();
      let foundRow = -1;
      for (let i = 0; i < refCol.length; i++) {
        const curRef = normalizeField(refCol[i][0], false);
        if (curRef === expectedRef || (newRefNorm && curRef === newRefNorm)) {
          foundRow = i + 2;
          break;
        }
      }
      if (foundRow >= 2) targetRow = foundRow;
    }
  }

  if (isNaN(targetRow) || targetRow < 2 || targetRow > lastRow) {
    if (lastRow >= 2 && (origRefNorm || newRefNorm)) {
      const refCol = sheet.getRange(2, 4, lastRow - 1, 1).getValues();
      const searchRef = origRefNorm || newRefNorm;
      for (let i = 0; i < refCol.length; i++) {
        const curRef = normalizeField(refCol[i][0], false);
        if (curRef === searchRef || (newRefNorm && curRef === newRefNorm)) {
          targetRow = i + 2;
          break;
        }
      }
    }
  }

  if (isNaN(targetRow) || targetRow < 2 || targetRow > lastRow) {
    if (isExplicitEdit) {
      return { success: false, error: "Original ticket row not found on sheet '" + sheetName + "'. No duplicate was created." };
    }
    return addLogHandler(sheetName, body);
  }

  const existingSeq = formatCellValue(sheet.getRange(targetRow, 1).getValue(), false) || (targetRow - 1);
  sheet.getRange(targetRow, 1, 1, LOGS_HEADERS.length).setValues([[
    existingSeq,
    t.adminNo,
    t.platform,
    t.referralNo,
    "'" + t.dateReceived,
    t.category,
    t.ticketType,
    t.complainantName,
    t.ticketDetails,
    t.responseDetails,
    t.actionTaken,
    t.status,
    t.remarks,
    t.extraData
  ]]);

  if (/^\d{4}-\d{2}$/.test(sheetName)) {
    rebuildSingleMonthSummary_(sheetName);
  }
  return { success: true, rowIndex: targetRow };
}

function deleteLogHandler(sheetName, body) {
  const sheet = getOrCreateSheet(sheetName, LOGS_HEADERS);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return { success: false, error: "Sheet has no log rows." };

  let targetRow = parseInt(body.rowIndex || body.row || body.id, 10);
  const targetRef = normalizeField(body.referralNo || body.ticketNo || "", false);
  const targetComp = normalizeField(body.complainantName || "", false);
  const targetDate = normalizeField(body.dateReceived || "", true);
  const targetAdmin = normalizeField(body.adminNo || "", false);

  const numCols = Math.max(sheet.getLastColumn(), LOGS_HEADERS.length);
  const rows = sheet.getRange(2, 1, lastRow - 1, numCols).getValues();

  const rowMatchesTicket = (row) => {
    const colA = formatCellValue(row[0], false);
    if (colA.toUpperCase().startsWith("DATE:")) return false;
    const rRef = normalizeField(row[3], false);
    const rComp = normalizeField(row[7], false);
    const rDate = normalizeField(row[4], true);
    const rAdmin = normalizeField(row[1], false);
    if (targetRef && rRef !== targetRef) return false;
    if (targetComp && rComp !== targetComp) return false;
    if (targetDate && rDate && rDate !== targetDate) return false;
    if (targetAdmin && rAdmin && rAdmin !== targetAdmin) return false;
    return !!(targetRef || targetComp);
  };

  let verifiedRow = -1;
  if (!isNaN(targetRow) && targetRow >= 2 && targetRow <= lastRow) {
    const candidate = rows[targetRow - 2];
    const colA = candidate ? formatCellValue(candidate[0], false) : "";
    if (candidate && !colA.toUpperCase().startsWith("DATE:")) {
      if ((!targetRef && !targetComp) || rowMatchesTicket(candidate)) {
        verifiedRow = targetRow;
      }
    }
  }

  if (verifiedRow === -1) {
    for (let i = rows.length - 1; i >= 0; i--) {
      if (rowMatchesTicket(rows[i])) {
        verifiedRow = i + 2;
        break;
      }
    }
  }

  if (verifiedRow === -1 && targetRef) {
    for (let i = rows.length - 1; i >= 0; i--) {
      const colA = formatCellValue(rows[i][0], false);
      if (colA.toUpperCase().startsWith("DATE:")) continue;
      if (normalizeField(rows[i][3], false) === targetRef) {
        verifiedRow = i + 2;
        break;
      }
    }
  }

  if (verifiedRow >= 2 && verifiedRow <= lastRow) {
    sheet.deleteRow(verifiedRow);
    if (/^\d{4}-\d{2}$/.test(sheetName)) {
      rebuildSingleMonthSummary_(sheetName);
    }
    return { success: true, deletedRow: verifiedRow };
  }
  return { success: false, error: "Row not found for deletion." };
}

function getJsonStoreHandler(sheetName, fallbackValue) {
  const sheet = getOrCreateSheet(sheetName, ["JSON_DATA"]);
  const lastRow = sheet.getLastRow();
  if (lastRow < 1) return fallbackValue;
  if (lastRow >= 2) {
    const vals = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    const joined = vals.map(r => String(r[0] || "")).join("").trim();
    if (joined && (joined.startsWith("{") || joined.startsWith("["))) {
      try { return JSON.parse(joined); } catch (e) {}
    }
  }
  const a1 = String(sheet.getRange(1, 1).getValue() || "").trim();
  if (a1 && (a1.startsWith("{") || a1.startsWith("["))) {
    try { return JSON.parse(a1); } catch (e) {}
  }
  return fallbackValue;
}

function saveJsonStoreHandler(sheetName, payload) {
  const sheet = getOrCreateSheet(sheetName, ["JSON_DATA"]);
  const jsonStr = JSON.stringify(payload);
  const CHUNK_SIZE = 40000;
  const chunks = [];
  for (let i = 0; i < jsonStr.length; i += CHUNK_SIZE) {
    chunks.push([jsonStr.slice(i, i + CHUNK_SIZE)]);
  }
  if (chunks.length === 0) chunks.push([""]);
  const oldLastRow = Math.max(2, sheet.getLastRow());
  if (oldLastRow > 1) {
    sheet.getRange(2, 1, oldLastRow - 1, 1).clearContent();
  }
  sheet.getRange(1, 1, 1, 1).setValue("JSON_DATA");
  sheet.getRange(2, 1, chunks.length, 1).setValues(chunks);
  return { success: true };
}

const SETTINGS_TABLE_HEADERS = ["key", "value", "updatedAt"];

function parseSettingCellValue_(rawVal) {
  if (rawVal === true || rawVal === false) return rawVal;
  if (typeof rawVal === "number") return rawVal;
  const s = (rawVal === null || rawVal === undefined) ? "" : String(rawVal);
  const trimmed = s.trim();
  if (!trimmed) return "";
  if (trimmed === "true") return true;
  if (trimmed === "false") return false;
  if ((trimmed.startsWith("{") && trimmed.endsWith("}")) || (trimmed.startsWith("[") && trimmed.endsWith("]"))) {
    try { return JSON.parse(trimmed); } catch (e) {}
  }
  if (/^-?\d+(\.\d+)?$/.test(trimmed) && trimmed.length <= 15) {
    const n = Number(trimmed);
    if (!isNaN(n)) return n;
  }
  return s;
}


function recoverPartialSettingsJson_(rawStr) {
  if (!rawStr || typeof rawStr !== "string") return null;
  const out = {};
  const keys = [
    "enableResponderClipboard", "enableFollowupsTab", "pauseLogsLogging",
    "categoryGroups", "categories", "ticketTypes", "actionsTaken", "statuses",
    "platforms", "customFields", "reportColumns", "preferences", "notifications",
    "security", "integrations", "userPortalSchedules", "_settingsUpdatedAt", "_latestBuildVersion"
  ];
  let foundAny = false;
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const token = '"' + k + '":';
    const idx = rawStr.indexOf(token);
    if (idx === -1) continue;
    let pos = idx + token.length;
    while (pos < rawStr.length && /\s/.test(rawStr.charAt(pos))) pos++;
    const ch = rawStr.charAt(pos);
    if (ch === "{" || ch === "[") {
      const openCh = ch;
      const closeCh = (ch === "{") ? "}" : "]";
      let depth = 0;
      let inStr = false;
      let esc = false;
      let endPos = -1;
      for (let p = pos; p < rawStr.length; p++) {
        const c = rawStr.charAt(p);
        if (esc) { esc = false; continue; }
        if (c === "\\") { esc = true; continue; }
        if (c === '"') { inStr = !inStr; continue; }
        if (inStr) continue;
        if (c === openCh) depth++;
        else if (c === closeCh) {
          depth--;
          if (depth === 0) { endPos = p + 1; break; }
        }
      }
      if (endPos > pos) {
        try {
          out[k] = JSON.parse(rawStr.slice(pos, endPos));
          foundAny = true;
        } catch (e) {}
      }
    } else if (ch === '"') {
      let esc = false;
      let endPos = -1;
      for (let p = pos + 1; p < rawStr.length; p++) {
        const c = rawStr.charAt(p);
        if (esc) { esc = false; continue; }
        if (c === "\\") { esc = true; continue; }
        if (c === '"') { endPos = p + 1; break; }
      }
      if (endPos > pos) {
        try {
          out[k] = JSON.parse(rawStr.slice(pos, endPos));
          foundAny = true;
        } catch (e) {}
      }
    } else {
      const m = rawStr.slice(pos).match(/^(true|false|null|-?\d+(?:\.\d+)?)/);
      if (m) {
        try {
          out[k] = JSON.parse(m[1]);
          foundAny = true;
        } catch (e) {}
      }
    }
  }
  return foundAny ? out : null;
}

function getSettingsHandler(sheetName) {
  const name = sheetName || "Settings";
  const sheet = getOrCreateSheet(name, SETTINGS_TABLE_HEADERS);
  const lastRow = sheet.getLastRow();
  if (lastRow < 1) return {};

  const lastCol = Math.max(1, sheet.getLastColumn());
  const data = sheet.getRange(1, 1, lastRow, lastCol).getValues();
  const a1 = String(data[0][0] || "").trim().toUpperCase();
  const a2 = (lastRow >= 2) ? String(data[1][0] || "").trim() : "";

  // Auto-migrate legacy JSON_DATA blob into structured key | value | updatedAt table
  if (a1 === "JSON_DATA" || a2.startsWith("{")) {
    let legacyObj = null;
    if (lastRow >= 2) {
      const joined = data.slice(1).map(r => String(r[0] || "")).join("").trim();
      if (joined && joined.startsWith("{")) {
        try { legacyObj = JSON.parse(joined); } catch (e) {}
      }
    }
    if (!legacyObj && a1.startsWith("{")) {
      try { legacyObj = JSON.parse(String(data[0][0] || "").trim()); } catch (e) {}
    }
    if (!legacyObj && lastRow >= 2) {
      const joined = data.slice(1).map(r => String(r[0] || "")).join("").trim();
      if (joined && joined.startsWith("{")) {
        legacyObj = recoverPartialSettingsJson_(joined);
      }
    }
    if (legacyObj && typeof legacyObj === "object" && !Array.isArray(legacyObj)) {
      try { saveSettingsHandler(name, legacyObj, false); } catch (e) {}
      return legacyObj;
    }
    return {};
  }

  if (lastRow < 2) return {};
  const headers = data[0].map(h => String(h || "").trim().toLowerCase());
  const keyCol = Math.max(0, headers.indexOf("key"));
  const valCol = headers.indexOf("value") >= 0 ? headers.indexOf("value") : 1;

  const out = {};
  const chunkBuckets = {};
  for (let r = 1; r < data.length; r++) {
    const rawKey = String(data[r][keyCol] || "").trim();
    if (!rawKey) continue;
    const rawVal = data[r][valCol];
    const partMatch = rawKey.match(/^(.+)__part(\d+)$/);
    if (partMatch) {
      const baseKey = partMatch[1];
      const partIdx = parseInt(partMatch[2], 10);
      if (!chunkBuckets[baseKey]) chunkBuckets[baseKey] = [];
      chunkBuckets[baseKey].push({ idx: partIdx, val: (rawVal === null || rawVal === undefined) ? "" : String(rawVal) });
    } else {
      out[rawKey] = parseSettingCellValue_(rawVal);
    }
  }

  Object.keys(chunkBuckets).forEach(baseKey => {
    chunkBuckets[baseKey].sort((a, b) => a.idx - b.idx);
    const joined = chunkBuckets[baseKey].map(p => p.val).join("");
    out[baseKey] = parseSettingCellValue_(joined);
  });

  return out;
}

function saveSettingsHandler(sheetName, payload, callerHoldsLock) {
  const name = sheetName || "Settings";
  const obj = (payload && typeof payload === "object" && !Array.isArray(payload)) ? payload : {};
  const lock = callerHoldsLock ? null : LockService.getScriptLock();
  const gotLock = lock ? lock.tryLock(5000) : false;
  try {
    const sheet = getOrCreateSheet(name, SETTINGS_TABLE_HEADERS);
    const numCols = SETTINGS_TABLE_HEADERS.length;
    const oldLastRow = sheet.getLastRow();
    const oldLastCol = Math.max(1, sheet.getLastColumn());

    let headersMatch = false;
    if (oldLastRow >= 1 && oldLastCol >= numCols) {
      const curHdr = sheet.getRange(1, 1, 1, numCols).getValues()[0].map(h => String(h || "").trim());
      headersMatch = SETTINGS_TABLE_HEADERS.every((h, idx) => curHdr[idx] === h);
    }
    if (!headersMatch) {
      sheet.clearContents();
      sheet.getRange(1, 1, 1, numCols).setValues([SETTINGS_TABLE_HEADERS]);
      sheet.getRange(1, 1, 1, numCols).setFontWeight("bold");
      try { sheet.setFrozenRows(1); } catch (e) {}
    } else if (oldLastCol > numCols) {
      sheet.getRange(1, numCols + 1, Math.max(1, oldLastRow), oldLastCol - numCols).clearContent();
    }

    const nowIso = Utilities.formatDate(new Date(), SHEET_TZ, "yyyy-MM-dd HH:mm:ss");
    const CHUNK_SIZE = 45000;
    const rows = [];
    const keys = Object.keys(obj);
    for (let i = 0; i < keys.length; i++) {
      const k = String(keys[i] || "").trim();
      if (!k) continue;
      const v = obj[k];
      if (v === undefined) continue;
      let cellVal;
      if (typeof v === "boolean" || typeof v === "number") {
        cellVal = v;
      } else if (typeof v === "string") {
        cellVal = v;
      } else {
        cellVal = JSON.stringify(v);
      }

      if (typeof cellVal === "string" && cellVal.length > CHUNK_SIZE) {
        let part = 1;
        for (let pos = 0; pos < cellVal.length; pos += CHUNK_SIZE) {
          rows.push([k + "__part" + part, cellVal.slice(pos, pos + CHUNK_SIZE), nowIso]);
          part++;
        }
      } else {
        rows.push([k, cellVal, nowIso]);
      }
    }

    if (rows.length > 0) {
      sheet.getRange(2, 1, rows.length, numCols).setNumberFormat("@");
      // Preserve boolean/number types where appropriate after setting text format on key/updatedAt
      sheet.getRange(2, 1, rows.length, numCols).setValues(rows);
      if (oldLastRow > rows.length + 1) {
        sheet.getRange(rows.length + 2, 1, oldLastRow - (rows.length + 1), numCols).clearContent();
      }
    } else if (oldLastRow > 1) {
      sheet.getRange(2, 1, oldLastRow - 1, numCols).clearContent();
    }
    return { success: true };
  } finally {
    if (gotLock && lock) {
      try { lock.releaseLock(); } catch (e) {}
    }
  }
}

const USER_TABLE_HEADERS = [
  "username", "name", "email", "role", "pass",
  "defaultPortal", "scheduledPortal", "portalStartDate", "portalEndDate",
  "portalStartTime", "portalEndTime", "logColor",
  "canReports", "canDeleteLogs", "canManageUsers", "canAccessSettings", "canFollowups"
];

const USER_BOOL_FIELDS = {
  canReports: true,
  canDeleteLogs: true,
  canManageUsers: true,
  canAccessSettings: true,
  canFollowups: true
};

function parseUserSheetRow_(headers, row) {
  const obj = {};
  headers.forEach((h, cIdx) => {
    if (!h) return;
    const fieldName = (cIdx === 0 && h.toUpperCase() === "JSON_DATA") ? "username" : h;
    let val = row[cIdx];
    if (val instanceof Date && !isNaN(val.getTime())) {
      if (fieldName === "portalStartDate" || fieldName === "portalEndDate") {
        val = Utilities.formatDate(val, SHEET_TZ, "yyyy-MM-dd");
      } else {
        val = Utilities.formatDate(val, SHEET_TZ, "HH:mm");
      }
    } else if (USER_BOOL_FIELDS[fieldName]) {
      if (fieldName === "canFollowups" && (val === "" || val === null || val === undefined)) {
        val = true;
      } else {
        val = (val === true || String(val).trim().toUpperCase() === "TRUE");
      }
    } else if (fieldName === "pass" || fieldName === "password") {
      val = (val === null || val === undefined) ? "" : String(val);
    } else if (fieldName === "username" || fieldName === "email" || fieldName === "role" || fieldName === "defaultPortal" || fieldName === "scheduledPortal" || fieldName === "logColor" || fieldName === "name" || fieldName === "portalStartDate" || fieldName === "portalEndDate" || fieldName === "portalStartTime" || fieldName === "portalEndTime") {
      val = (val === null || val === undefined) ? "" : String(val).trim();
    } else if (typeof val === "string" && (val.trim().startsWith("{") || val.trim().startsWith("["))) {
      try { val = JSON.parse(val); } catch (e) {}
    }
    obj[fieldName] = val;
  });
  return obj;
}

function getUsersHandler(sheetName) {
  const sheet = getOrCreateSheet(sheetName, USER_TABLE_HEADERS);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  const lastCol = Math.max(1, sheet.getLastColumn());
  const data = sheet.getRange(1, 1, lastRow, lastCol).getValues();
  const headers = data[0].map(h => String(h || "").trim());
  const a1 = String(headers[0] || "").trim().toUpperCase();
  const a2 = String(data[1][0] || "").trim();
  const needsMigration = (a1 === "JSON_DATA" || a2.startsWith("["));

  if (!needsMigration) {
    const users = [];
    const seen = {};
    for (let r = 1; r < data.length; r++) {
      const row = data[r];
      if (row.every(cell => cell === "" || cell === null)) continue;
      const obj = parseUserSheetRow_(headers, row);
      const uname = String(obj.username || "").trim();
      if (!uname) continue;
      const key = uname.toLowerCase();
      if (seen[key]) continue;
      seen[key] = true;
      obj.username = uname;
      users.push(obj);
    }
    return users;
  }

  // One-time auto-migration from legacy JSON_DATA (A2) + rows 3..N into clean table format
  const merged = [];
  const byUsername = {};
  const upsertUser = (uObj, overwriteExisting) => {
    if (!uObj || typeof uObj !== "object") return;
    const uname = String(uObj.username || "").trim();
    if (!uname) return;
    const key = uname.toLowerCase();
    if (byUsername[key]) {
      if (overwriteExisting) Object.assign(byUsername[key], uObj);
    } else {
      const copy = Object.assign({}, uObj, { username: uname });
      byUsername[key] = copy;
      merged.push(copy);
    }
  };

  if (a2.startsWith("[")) {
    try {
      const parsed = JSON.parse(a2);
      if (Array.isArray(parsed)) {
        for (let i = 0; i < parsed.length; i++) upsertUser(parsed[i], true);
      }
    } catch (e) {}
  }

  for (let r = 1; r < data.length; r++) {
    const row = data[r];
    if (row.every(cell => cell === "" || cell === null)) continue;
    const firstCell = String(row[0] || "").trim();
    if (r === 1 && (firstCell.startsWith("[") || firstCell.startsWith("{"))) continue;
    const obj = parseUserSheetRow_(headers, row);
    if (obj.username) upsertUser(obj, false);
  }

  if (merged.length > 0) {
    saveUsersHandler(sheetName, merged);
  }
  return merged;
}

function migrateUsersTabToTable() {
  const users = getUsersHandler("Users");
  Logger.log("Migrated " + users.length + " users to clean table format.");
  return users.length;
}

function saveUsersHandler(sheetName, usersList, callerHoldsLock) {
  const cleanList = Array.isArray(usersList) ? usersList : [];
  const lock = callerHoldsLock ? null : LockService.getScriptLock();
  const gotLock = lock ? lock.tryLock(5000) : false;
  try {
    const sheet = getOrCreateSheet(sheetName, USER_TABLE_HEADERS);
    const numCols = USER_TABLE_HEADERS.length;
    const oldLastRow = sheet.getLastRow();
    const oldLastCol = Math.max(1, sheet.getLastColumn());

    // Only rewrite header/formatting if headers changed or sheet is new
    let headersMatch = false;
    if (oldLastRow >= 1 && oldLastCol >= numCols) {
      const curHdr = sheet.getRange(1, 1, 1, numCols).getValues()[0].map(h => String(h || "").trim());
      headersMatch = USER_TABLE_HEADERS.every((h, idx) => curHdr[idx] === h);
    }
    if (!headersMatch) {
      sheet.clearContents();
      sheet.getRange(1, 1, 1, numCols).setValues([USER_TABLE_HEADERS]);
      sheet.getRange(1, 1, 1, numCols).setFontWeight("bold");
      try { sheet.setFrozenRows(1); } catch (e) {}
    } else if (oldLastCol > numCols) {
      sheet.getRange(1, numCols + 1, Math.max(1, oldLastRow), oldLastCol - numCols).clearContent();
    }

    if (cleanList.length > 0) {
      const rows = cleanList.map(u => {
        const obj = u && typeof u === "object" ? u : {};
        return USER_TABLE_HEADERS.map(col => {
          if (col === "pass") return String(obj.pass !== undefined ? obj.pass : (obj.password !== undefined ? obj.password : ""));
          if (USER_BOOL_FIELDS[col]) return !!obj[col];
          const val = obj[col];
          return (val === null || val === undefined) ? "" : String(val).trim();
        });
      });

      const dataRange = sheet.getRange(2, 1, rows.length, numCols);
      if (!headersMatch || rows.length > Math.max(0, oldLastRow - 1)) {
        [1, 5, 8, 9, 10, 11].forEach(colIdx => {
          sheet.getRange(2, colIdx, rows.length, 1).setNumberFormat("@");
        });
      }
      dataRange.setValues(rows);
      if (oldLastRow > rows.length + 1) {
        sheet.getRange(rows.length + 2, 1, oldLastRow - (rows.length + 1), numCols).clearContent();
      }
    } else if (oldLastRow > 1) {
      sheet.getRange(2, 1, oldLastRow - 1, numCols).clearContent();
    }
    return { success: true };
  } finally {
    if (gotLock && lock) {
      try { lock.releaseLock(); } catch (e) {}
    }
  }
}

function maskEmailForDisplay_(email) {
  const parts = String(email || "").split("@");
  if (parts.length !== 2) return "***";
  const local = parts[0];
  const maskedLocal = local.length <= 2 ? local.charAt(0) + "***" : local.slice(0, 2) + "***";
  return maskedLocal + "@" + parts[1];
}

function requestPasswordOtpHandler(sheetName, body) {
  const username = String((body && body.username) || "").trim();
  if (!username) {
    return { ok: false, success: false, error: "Username is required." };
  }

  const users = getUsersHandler(sheetName || "Users");
  const idx = users.findIndex(u => String((u && u.username) || "").trim() === username);
  if (idx === -1) {
    return { ok: false, success: false, error: "Username not found." };
  }

  const targetEmail = String((users[idx] && users[idx].email) || "").trim();
  if (!targetEmail || targetEmail.indexOf("@") === -1) {
    return {
      ok: false,
      success: false,
      error: "No email address registered for this account. Please ask your Super Admin to add your email."
    };
  }

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  const cache = CacheService.getScriptCache();
  cache.put("OTP_RESET_" + username.toLowerCase(), otp, 600);

  MailApp.sendEmail({
    to: targetEmail,
    subject: "LTO Konek (CPAO) — Password Reset OTP",
    htmlBody:
      "<p>Your 6-digit One-Time Password (OTP) to reset your <strong>LTO Konek</strong> account (<code>" +
      username +
      "</code>) is:</p>" +
      '<h2 style="letter-spacing:4px;color:#1d4ed8;">' +
      otp +
      "</h2>" +
      "<p>This code is valid for <strong>10 minutes</strong>. If you did not request this, you may safely ignore this email.</p>"
  });

  return {
    ok: true,
    success: true,
    maskedEmail: maskEmailForDisplay_(targetEmail)
  };
}

function verifyOtpResetPasswordHandler(sheetName, body) {
  const username = String((body && body.username) || "").trim();
  const otp = String((body && body.otp) || "").trim();
  const newPassword = String((body && body.newPassword) || "");

  if (!username || !otp || !newPassword) {
    return { ok: false, success: false, error: "Missing required fields." };
  }

  const cache = CacheService.getScriptCache();
  const cacheKey = "OTP_RESET_" + username.toLowerCase();
  const expectedOtp = cache.get(cacheKey);
  if (!expectedOtp || expectedOtp !== otp) {
    return { ok: false, success: false, error: "Invalid or expired OTP." };
  }

  const users = getUsersHandler(sheetName || "Users");
  const idx = users.findIndex(u => String((u && u.username) || "").trim() === username);
  if (idx === -1) {
    return { ok: false, success: false, error: "User not found." };
  }

  users[idx].pass = newPassword;
  saveUsersHandler(sheetName || "Users", users);
  cache.remove(cacheKey);

  return { ok: true, success: true };
}


const DIRECTORY_TABLE_HEADERS = [
  "code", "office", "chief", "position", "address", "number", "email", "officialsJson"
];

function getDirectoryHandler(sheetName) {
  const name = sheetName || "Directory";
  const sheet = getOrCreateSheet(name, DIRECTORY_TABLE_HEADERS);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  const numCols = Math.max(DIRECTORY_TABLE_HEADERS.length, sheet.getLastColumn());
  const data = sheet.getRange(1, 1, lastRow, numCols).getValues();
  const a1 = String(data[0][0] || "").trim().toUpperCase();
  if (a1 === "JSON_DATA") {
    const joined = data.slice(1).map(r => String(r[0] || "")).join("").trim();
    if (joined && joined.startsWith("[")) {
      try {
        const legacyArr = JSON.parse(joined);
        if (Array.isArray(legacyArr)) {
          try { saveDirectoryHandler(name, legacyArr, false); } catch (e) {}
          return legacyArr;
        }
      } catch (e) {}
    }
    return [];
  }

  const headers = data[0].map(h => String(h || "").trim());
  const colIdx = {};
  headers.forEach((h, idx) => { if (h) colIdx[h] = idx; });

  const list = [];
  for (let r = 1; r < data.length; r++) {
    const row = data[r];
    const code = String(colIdx.code !== undefined ? row[colIdx.code] : row[0] || "").trim();
    const office = String(colIdx.office !== undefined ? row[colIdx.office] : row[1] || "").trim();
    if (!code && !office) continue;

    let officials = [];
    const rawOff = String(colIdx.officialsJson !== undefined ? row[colIdx.officialsJson] : (row[7] || "")).trim();
    if (rawOff && rawOff.startsWith("[")) {
      try { officials = JSON.parse(rawOff); } catch (e) { officials = []; }
    }

    list.push({
      code: code,
      office: office,
      chief: String(colIdx.chief !== undefined ? row[colIdx.chief] : row[2] || "").trim(),
      position: String(colIdx.position !== undefined ? row[colIdx.position] : row[3] || "").trim(),
      address: String(colIdx.address !== undefined ? row[colIdx.address] : row[4] || "").trim(),
      number: String(colIdx.number !== undefined ? row[colIdx.number] : row[5] || "").trim(),
      email: String(colIdx.email !== undefined ? row[colIdx.email] : row[6] || "").trim(),
      officials: Array.isArray(officials) ? officials : []
    });
  }
  return list;
}

function saveDirectoryHandler(sheetName, dirList, callerHoldsLock) {
  const name = sheetName || "Directory";
  const list = Array.isArray(dirList) ? dirList : [];
  const lock = callerHoldsLock ? null : LockService.getScriptLock();
  const gotLock = lock ? lock.tryLock(5000) : false;
  try {
    const sheet = getOrCreateSheet(name, DIRECTORY_TABLE_HEADERS);
    const numCols = DIRECTORY_TABLE_HEADERS.length;
    const oldLastRow = sheet.getLastRow();
    const oldLastCol = Math.max(1, sheet.getLastColumn());

    let headersMatch = false;
    if (oldLastRow >= 1 && oldLastCol >= numCols) {
      const curHdr = sheet.getRange(1, 1, 1, numCols).getValues()[0].map(h => String(h || "").trim());
      headersMatch = DIRECTORY_TABLE_HEADERS.every((h, idx) => curHdr[idx] === h);
    }
    if (!headersMatch) {
      sheet.clearContents();
      sheet.getRange(1, 1, 1, numCols).setValues([DIRECTORY_TABLE_HEADERS]);
      sheet.getRange(1, 1, 1, numCols).setFontWeight("bold");
      try { sheet.setFrozenRows(1); } catch (e) {}
    } else if (oldLastCol > numCols) {
      sheet.getRange(1, numCols + 1, Math.max(1, oldLastRow), oldLastCol - numCols).clearContent();
    }

    const rows = list.map(d => [
      String(d.code || "").trim(),
      String(d.office || "").trim(),
      String(d.chief || "").trim(),
      String(d.position || "").trim(),
      String(d.address || "").trim(),
      String(d.number || "").trim(),
      String(d.email || "").trim(),
      JSON.stringify(Array.isArray(d.officials) ? d.officials : [])
    ]);

    if (rows.length > 0) {
      sheet.getRange(2, 1, rows.length, numCols).setNumberFormat("@");
      sheet.getRange(2, 1, rows.length, numCols).setValues(rows);
      if (oldLastRow > rows.length + 1) {
        sheet.getRange(rows.length + 2, 1, oldLastRow - (rows.length + 1), numCols).clearContent();
      }
    } else if (oldLastRow > 1) {
      sheet.getRange(2, 1, oldLastRow - 1, numCols).clearContent();
    }
    return { success: true, count: rows.length };
  } finally {
    if (gotLock && lock) {
      try { lock.releaseLock(); } catch (e) {}
    }
  }
}
