// Semester Track backend: one sheet serves every class. Users never open it.
const INVITE_CODE = 'change-me';   // CRs need this to create a class
const HEAD = ['Day','1st\n8:00 - 8:50','2nd\n9:00 - 9:50','3rd\n10:00 - 10:50','4th\n11:00 - 11:50','5th\n12:00 - 12:50',
  '6th\n13:00 - 13:30','Break\n1:30 - 2:00','7th\n2:00 - 2:50','8th\n3:00 - 3:50','9th\n4:00 - 4:50'];

function template_() {
  const s = (text, span) => ({ text: text, span: span || 1 });
  const hum = room => 'HUM 201 | R#ME 404, 405\nHUM 203 | R#ME 406, ' + room;
  return {
    Sa: {1: s('ME 351 | MAR'), 2: s('ME 323 | MA'), 3: s('IPE 381'), 4: s('ME 323 | TH'), 5: s('ME 307 | MAHM')},
    Su: {1: s(hum(219)), 3: s('ME 351 | MAM'), 5: s('IPE 381'), 7: s('ME 326 | FM Lab, Ref. Lab | MM/MIK/SA/MHS', 3)},
    Mo: {3: s('ME 323 | MA'), 5: s('ME 307 | MZH'), 7: s('G1: ME 310 | Grp 1 | R#ME 404 | AJ\nG2: ME 352 | Grp 2 | R#ME 405 | ARMA/AM', 3)},
    Tu: {2: s(hum(512)), 5: s('ME 351 | MAM'), 7: s('IPE 382 | Metrology Lab (IPE 604)', 3)},
    We: {1: s('ME 351 | MAR'), 2: s(hum(219)), 3: s('ME 307 | MZH'), 4: s('IPE 381'), 7: s('G1: ME 352 | Grp 1 | R#ME 405 | ARMA/DJR\nG2: ME 310 | Grp 2 | R#ME 404 | MSA', 3)}
  };
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.page === 'cr') {
    return HtmlService.createHtmlOutputFromFile('CR').setTitle('CR Sync')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  }
  let out;
  try { out = find_(p.code).data; } catch (err) { out = { error: err.message }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function tab_() {
  const ss = SpreadsheetApp.getActive();
  return ss.getSheetByName('Classes') || ss.insertSheet('Classes');
}
function find_(code) {
  const c = String(code || '').trim().toUpperCase();
  const rows = tab_().getDataRange().getValues();
  const i = rows.findIndex(r => c && r[0] === c);
  if (i < 0) throw new Error('No class with that code');
  return { code: c, hash: rows[i][2], data: JSON.parse(rows[i][3]), cell: tab_().getRange(i + 1, 4) };
}
function hash_(code, pass) {
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, code + ':' + pass));
}
function auth_(code, pass) {
  const k = find_(code);
  if (hash_(k.code, pass) !== k.hash) { Utilities.sleep(1500); throw new Error('Wrong password'); }
  return k;
}
function week_(week) {
  const n = Math.floor(Number(week));
  if (!(n >= 1 && n <= 20)) throw new Error('Pick a week from 1 to 20');
  return n;
}

function crCreate(name, pass, invite, useTemplate) {
  if (INVITE_CODE === 'change-me') throw new Error('The owner must set INVITE_CODE first');
  if (invite !== INVITE_CODE) { Utilities.sleep(1500); throw new Error('Wrong invite code'); }
  const title = String(name).trim().replace(/^[=+]+/, '');
  if (!title || String(pass).length < 6) throw new Error('Enter a class name and a password of 6 or more characters');
  const code = 'ME-' + Utilities.getUuid().slice(0, 5).toUpperCase();
  const base = useTemplate ? template_() : { Sa: {}, Su: {}, Mo: {}, Tu: {}, We: {} };
  tab_().appendRow([code, title, hash_(code, pass), JSON.stringify({ base: base, from: {}, week: {} })]);
  return code;
}

function crLoad(code, pass, scope, week) {
  const d = auth_(code, pass).data;
  let grid = d.base, exists = true;
  if (scope !== 'all') {
    const n = week_(week);
    grid = d[scope][n];
    exists = !!grid;
    for (let i = n; !grid && i >= 1; i--) grid = d.from[i];
    grid = grid || d.base;
  }
  const special = Object.keys(d.week).map(n => 'Week ' + n).concat(Object.keys(d.from).map(n => 'From week ' + n));
  return { grid: grid, head: HEAD, exists: exists, special: special };
}

function change_(code, pass, edit) {
  auth_(code, pass);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const k = find_(code);
    edit(k.data);
    k.cell.setValue(JSON.stringify(k.data));
  } finally { lock.releaseLock(); }
}
function crSave(code, pass, scope, week, grid) {
  change_(code, pass, d => { if (scope === 'all') d.base = grid; else d[scope][week_(week)] = grid; });
}
function crRemove(code, pass, scope, week) {
  change_(code, pass, d => { if (scope !== 'all') delete d[scope][week_(week)]; });
}
function crTemplate(code, pass) { auth_(code, pass); return template_(); }
