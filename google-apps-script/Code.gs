/**
 * Secret Santa — wie heeft gekeken.
 *
 * Plak deze code in Extensies > Apps Script van de spreadsheet
 * "Secret Santa - wie heeft gekeken" en publiceer als web-app (zie README).
 * De website stuurt alleen naam, tijdstip en een korte toestel/browser-aanduiding.
 * Kind noch code komen hier binnen.
 */

const SPREADSHEET_ID = "1ASMDkev7ukxOK8cAZUdbfkaktruYwIfePe9riYT03FY";
const SHEET_NAME = "Bekeken";
const TIMEZONE = "Europe/Brussels";
const HEADERS = ["Tijdstip", "Naam", "Toestel/browser"];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const sheet = getSheet_();
    const when = data.ts ? new Date(Number(data.ts)) : new Date();
    const tijdstip = Utilities.formatDate(
      isNaN(when.getTime()) ? new Date() : when,
      TIMEZONE,
      "dd/MM/yyyy HH:mm:ss"
    );
    sheet.appendRow([
      tijdstip,
      safe_(data.naam),
      safe_(data.toestel),
    ]);
    return text_("ok");
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return text_("Secret Santa logger werkt.");
}

function getSheet_() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Voorkom dat tekst als formule gelezen wordt.
function safe_(value) {
  const s = String(value == null ? "" : value).slice(0, 200);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function text_(s) {
  return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.TEXT);
}
