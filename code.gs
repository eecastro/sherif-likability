/**
 * Perceived Likability: Apps Script backend (minimum viable version).
 * Developed by Eric E Castro, Psychology Department, St Ignatius College Prep, San Francisco, CA.
 *
 * Setup (once, or after editing this file):
 *  1. Create a Google Sheet. Extensions > Apps Script. Paste this file. Save.
 *  2. Run setup() once and authorize it. This creates the "Responses" tab.
 *  3. Deploy > New deployment > type: Web app
 *       Execute as: Me
 *       Who has access: Anyone   (not "Anyone within your school", which blocks students)
 *  4. Copy the Web app URL (ends in /exec) into config.js.
 *
 * After editing this code: Deploy > Manage deployments > edit > Version: New version > Deploy.
 * The URL stays the same.
 */

const SHEET_NAME = 'Responses';
// Column layout is unchanged from the earlier version so existing sheets keep working.
// The points and tower columns are no longer filled in; they are left blank.
const HEADERS = [
  'Timestamp', 'Session', 'Group', 'Seat', 'Task',
  'TicTacToe_Points', 'Tower_Success', 'Partner_Likeability', 'Key'
];
const TASKS = ['Competition', 'Cooperation']; // Step 1 and Step 2

function setup() {
  const sh = getSheet_();
  if (sh.getLastRow() === 0) sh.appendRow(HEADERS);
  sh.setFrozenRows(1);
  sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  try {
    if (p.action === 'submit') return json_(submit_(p));
    if (p.view === 'dashboard') return json_(dashboard_());
    return json_({ ok: false, error: 'Unknown action.' });
  } catch (err) {
    return json_({ ok: false, error: String((err && err.message) || err) });
  }
}

/** Appends one row per submission. Pairing of Step 1 and Step 2 happens on the dashboard. */
function submit_(p) {
  const group = Number(p.group);
  const seat = String(p.seat || '');
  const task = String(p.task || '');
  const likeability = Number(p.likeability);

  if (!Number.isInteger(group) || group < 1 || group > 999) {
    return { ok: false, error: 'Group number must be a whole number from 1 to 999.' };
  }
  if (seat !== '1' && seat !== '2') {
    return { ok: false, error: 'Choose tallest partner or least-tall partner.' };
  }
  if (TASKS.indexOf(task) < 0) {
    return { ok: false, error: 'Choose which step you just finished.' };
  }
  if (!Number.isInteger(likeability) || likeability < 1 || likeability > 5) {
    return { ok: false, error: 'Rate your partner from 1 to 5.' };
  }

  const row = [new Date(), '', group, Number(seat), task, '', '', likeability, ''];

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sh = getSheet_();
    if (sh.getLastRow() === 0) setup();
    sh.appendRow(row);
    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}

/** Returns every response row. The script URL is the only access control. */
function dashboard_() {
  const values = getSheet_().getDataRange().getValues();
  const rows = values.slice(1)
    .filter(function (r) { return r[0] !== ''; })
    .map(function (r) {
      return {
        Timestamp: r[0] instanceof Date ? r[0].toISOString() : String(r[0]),
        Group: Number(r[2]),
        Seat: Number(r[3]),
        Task: String(r[4]),
        Likeability: Number(r[7])
      };
    });
  return { ok: true, rows: rows };
}
