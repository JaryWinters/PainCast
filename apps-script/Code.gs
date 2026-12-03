/**
 * PainCast diary backend for Google Sheets.
 *
 * Setup: see apps-script/README.md. In short: create a Sheet -> Extensions > Apps Script -> paste this file
 * -> Project Settings > Script properties: add TOKEN (optional but recommended) ->
 * Deploy > New deployment > Web app > Execute as: Me, Who has access: Anyone -> copy the /exec URL
 * into PainCast Settings.
 */
var SHEET_NAME = 'Diary';
var COLUMNS = ['Date','Pain','Fatigue','Migraine','Tags','Notes','Sleep','Activity','Medication',
  'MedicationHelped','OwalBottles', // column name kept for backwards compatibility: number of bottles
  'Electrolytes','SodaOnly','PressureAvg','PressureMin','Humidity','Rain','TempMin','TempMax','Wind',
  'PainScore','MigraineScore'];

function json_(obj){
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function authorized_(token){
  var expected = PropertiesService.getScriptProperties().getProperty('TOKEN');
  return !expected || token === expected;
}
function sheet_(){
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(COLUMNS);
    sh.setFrozenRows(1);
    // Keep dates as plain text so Sheets never turns them into Date objects / time-zone shifts.
    sh.getRange(1, 1, sh.getMaxRows(), 1).setNumberFormat('@');
  }
  return sh;
}
function dateKey_(v){
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  return String(v).split('T')[0];
}

function doGet(e){
  var p = e.parameter || {};
  if (!authorized_(p.token)) return json_({error: 'Unauthorized'});
  if (p.action !== 'get') return json_({error: 'Unknown action'});
  var rows = sheet_().getDataRange().getValues();
  var head = rows.shift();
  var entries = rows.map(function(r){
    var o = {};
    head.forEach(function(h, i){ o[h] = (h === 'Date') ? dateKey_(r[i]) : r[i]; });
    return o;
  }).filter(function(o){ return o.Date; });
  entries.sort(function(a, b){ return a.Date < b.Date ? 1 : -1; }); // newest first
  return json_({entries: entries});
}

function doPost(e){
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var body = JSON.parse(e.postData.contents);
    if (!authorized_(body.token)) return json_({error: 'Unauthorized'});
    var sh = sheet_();
    var data = sh.getDataRange().getValues();
    var head = data[0];
    var dateCol = head.indexOf('Date');
    var findRow = function(date){
      for (var i = 1; i < data.length; i++) if (dateKey_(data[i][dateCol]) === date) return i + 1;
      return -1;
    };
    if (body.action === 'add') {
      var entry = body.entry || {};
      if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.Date || '')) return json_({error: 'Invalid date'});
      var row = head.map(function(h){ return entry[h] === undefined ? '' : entry[h]; });
      var at = findRow(entry.Date);              // saving the same day again replaces it
      if (at > 0) sh.getRange(at, 1, 1, row.length).setValues([row]);
      else sh.appendRow(row);
      return json_({ok: true});
    }
    if (body.action === 'delete') {
      var r = findRow(body.date);
      if (r > 0) sh.deleteRow(r);
      return json_({ok: true});
    }
    return json_({error: 'Unknown action'});
  } finally {
    lock.releaseLock();
  }
}
