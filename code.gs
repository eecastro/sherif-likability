/**
 * Perceived Likability: Apps Script backend.
 * Developed by Eric E Castro, Psychology Department, St Ignatius College Prep, San Francisco, CA.
 *
 * Setup (once):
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
const HEADERS = [
  'Timestamp', 'Session', 'Group', 'Seat', 'Task',
  'TicTacToe_Points', 'Tower_Success', 'Partner_Likeability', 'Key'
];
const TASKS = ['Competition', 'Cooperation'];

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

/**
 * One row per session + group + partner seat + task.
 * Submitting again for the same combination replaces the earlier answer.
 */
function submit_(p) {
  const session = String(p.session || '').trim();
  const group = Number(p.group);
  const seat = String(p.seat || '');
  const task = String(p.task || '');
  const likeability = Number(p.likeability);

  if (!/^[A-Za-z0-9 _.\-]{1,40}$/.test(session)) {
    return { ok: false, error: 'The session code is missing or has unusual characters.' };
  }
  if (!Number.isInteger(group) || group < 1 || group > 999) {
    return { ok: false, error: 'Group number must be a whole number from 1 to 999.' };
  }
  if (seat !== '1' && seat !== '2') {
    return { ok: false, error: 'Choose Partner 1 or Partner 2.' };
  }
  if (TASKS.indexOf(task) < 0) {
    return { ok: false, error: 'Choose which task you just finished.' };
  }
  if (!Number.isInteger(likeability) || likeability < 1 || likeability > 5) {
    return { ok: false, error: 'Rate your partner from 1 to 5.' };
  }

  let points = '';
  let tower = '';
  if (task === 'Competition') {
    points = Number(p.points);
    if (!Number.isInteger(points) || points < 0 || points > 999) {
      return { ok: false, error: 'Enter the extra credit points you won (0 or more).' };
    }
  } else {
    tower = (p.tower === 'Yes' || p.tower === 'No') ? p.tower : '';
    if (!tower) return { ok: false, error: 'Say whether the tower was successful.' };
  }

  const key = [session, group, seat, task].join('|');
  const row = [new Date(), session, group, Number(seat), task, points, tower, likeability, key];
  const keyCol = HEADERS.indexOf('Key');

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sh = getSheet_();
    if (sh.getLastRow() === 0) setup();
    const values = sh.getDataRange().getValues();
    let updated = false;
    for (let i = 1; i < values.length; i++) {
      if (String(values[i][keyCol]) === key) {
        sh.getRange(i + 1, 1, 1, HEADERS.length).setValues([row]);
        updated = true;
        break;
      }
    }
    if (!updated) sh.appendRow(row);
    return { ok: true, updated: updated };
  } finally {
    lock.releaseLock();
  }
}

/** Returns every response row. No key is required; the script URL is the only access control. */
function dashboard_() {
  const values = getSheet_().getDataRange().getValues();
  const rows = values.slice(1)
    .filter(function (r) { return r[0] !== ''; })
    .map(function (r) {
      const o = {};
      HEADERS.forEach(function (h, i) { o[h] = r[i]; });
      return o;
    });
  return { ok: true, rows: rows };
}
