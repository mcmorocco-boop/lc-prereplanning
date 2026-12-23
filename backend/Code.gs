/**
 * LC Workspace backend — AIESEC in Morocco (MC HAKI)
 *
 * Paste this whole file into Extensions → Apps Script of the Google Sheet,
 * run setup() once, then Deploy → New deployment → Web app
 * (Execute as: Me · Who has access: Anyone). See backend/SETUP.md.
 *
 * Tabs this script creates and uses:
 *   Config      key / value     MC password, deadline, secret
 *   Passwords   LC / password   one row per LC
 *   Sections    one row per tool + LC + role (status, timestamps, data as JSON)
 *   Feedback    MC feedback per tool + LC + role
 *   Funnels     every funnel number as a plain row, for filtering and pivots
 */

const LCS = ['Agadir','Ben Guerir','Casablanca','El Jadida','Marrakech','Meknes','Oujda','Rabat','Tangier'];
const MONTHS = ['Feb 26','Mar 26','Apr 26','May 26','Jun 26','Jul 26','Aug 26','Sep 26','Oct 26','Nov 26','Dec 26','Jan 27'];
const CHUNK = 45000;          // a Sheets cell holds 50,000 characters; data is split across cells
const DATA_COLS = 8;          // up to 8 chunks ≈ 360,000 characters per section
const SECTION_HEAD = ['Key','Tool','LC','Role','Status','Updated','Submitted','Updated by'];

/* ================= setup (run once) ================= */
function setup(){
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = (name, head) => {
    let sh = ss.getSheetByName(name);
    if(!sh){ sh = ss.insertSheet(name); sh.getRange(1,1,1,head.length).setValues([head]).setFontWeight('bold'); sh.setFrozenRows(1); }
    return sh;
  };
  const cfg = sheet('Config', ['Key','Value','What it does']);
  if(cfg.getLastRow() < 2){
    cfg.getRange(2,1,3,3).setValues([
      ['mc_password', 'change-me-mc', 'Password the MC uses on the front page'],
      ['deadline', '', 'Leave empty for no deadline. Otherwise a date, e.g. 2027-01-15 23:59. After it, LCs can no longer edit.'],
      ['secret', Utilities.getUuid(), 'Signs login sessions. Changing it logs everyone out.'],
    ]);
  }
  const pw = sheet('Passwords', ['LC','Password']);
  if(pw.getLastRow() < 2){
    pw.getRange(2,1,LCS.length,2).setValues(LCS.map(lc=>[lc, lc.toLowerCase().replace(/\s+/g,'')+'2728']));
  }
  const head = SECTION_HEAD.concat(Array.from({length:DATA_COLS},(_,i)=>'Data '+(i+1)));
  sheet('Sections', head);
  sheet('Feedback', ['Key','Tool','LC','Role','Feedback','Updated']);
  sheet('Funnels', ['LC','Role','Product','Stage','Month','Value','Updated']);
  const def = ss.getSheetByName('Sheet1'); if(def && ss.getSheets().length > 1 && def.getLastRow()===0) ss.deleteSheet(def);
  return 'Setup done. Now change the MC password and the LC passwords, then deploy as a web app.';
}

/* ================= HTTP entry points ================= */
function doGet(){ return json({ok:true, service:'LC Workspace backend'}); }
function doPost(e){
  let req = {};
  try{ req = JSON.parse(e.postData.contents || '{}'); }catch(err){ return json({ok:false, error:'bad_request'}); }
  try{
    const handlers = {login, load, save, submit, feedback, overview};
    const h = handlers[req.action];
    if(!h) return json({ok:false, error:'unknown_action'});
    return json(h(req));
  }catch(err){
    return json({ok:false, error:String(err && err.message || err)});
  }
}
function json(o){ return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ================= config & auth ================= */
function config(){
  const rows = SpreadsheetApp.getActive().getSheetByName('Config').getDataRange().getValues().slice(1);
  const c = {}; rows.forEach(r=>{ if(r[0]) c[String(r[0]).trim()] = r[1]; }); return c;
}
function deadlinePassed(c){
  const d = c.deadline; if(d==='' || d==null) return false;
  const t = (d instanceof Date) ? d : new Date(String(d).replace(' ','T'));
  return !isNaN(t) && Date.now() > t.getTime();
}
function deadlineIso(c){
  const d = c.deadline; if(d==='' || d==null) return null;
  const t = (d instanceof Date) ? d : new Date(String(d).replace(' ','T'));
  return isNaN(t) ? null : t.toISOString();
}
function sign(payload, secret){
  const raw = Utilities.computeHmacSha256Signature(payload, String(secret));
  return Utilities.base64EncodeWebSafe(raw).replace(/=+$/,'');
}
function makeToken(kind, lc, c){
  const payload = kind + '|' + (lc||'');
  return Utilities.base64EncodeWebSafe(payload).replace(/=+$/,'') + '.' + sign(payload, c.secret);
}
function readToken(token, c){
  if(!token || token.indexOf('.')<0) throw new Error('not_logged_in');
  const [p, sig] = token.split('.');
  const payload = Utilities.newBlob(Utilities.base64DecodeWebSafe(p + '==='.slice((p.length+3)%4))).getDataAsString();
  if(sign(payload, c.secret) !== sig) throw new Error('not_logged_in');
  const [kind, lc] = payload.split('|');
  return {kind, lc};
}

function login(req){
  const c = config();
  const pw = String(req.password||'').trim().toLowerCase();
  if(!pw) return {ok:false, error:'wrong_password'};
  if(String(c.mc_password||'').trim().toLowerCase() === pw) return {ok:true, kind:'mc', lc:null, token:makeToken('mc','',c), deadline:deadlineIso(c)};
  const rows = SpreadsheetApp.getActive().getSheetByName('Passwords').getDataRange().getValues().slice(1);
  for(const [lc, p] of rows){
    if(lc && String(p).trim().toLowerCase() === pw) return {ok:true, kind:'lc', lc:String(lc), token:makeToken('lc',String(lc),c), deadline:deadlineIso(c)};
  }
  return {ok:false, error:'wrong_password'};
}

/* ================= sections ================= */
function sectionsSheet(){ return SpreadsheetApp.getActive().getSheetByName('Sections'); }
function keyOf(tool, lc, role){ return [tool, lc, role].join('|'); }
function findRow(sh, key){
  const n = sh.getLastRow(); if(n < 2) return -1;
  const keys = sh.getRange(2,1,n-1,1).getValues();
  for(let i=0;i<keys.length;i++) if(keys[i][0]===key) return i+2;
  return -1;
}
function rowToSection(r){
  const chunks = r.slice(SECTION_HEAD.length).join('');
  let data = null; try{ data = chunks ? JSON.parse(chunks) : null; }catch(e){}
  return {tool:r[1], lc:r[2], role:r[3], status:r[4]||'in_progress',
          updated: r[5] instanceof Date ? r[5].toISOString() : (r[5]||null),
          submitted: r[6] instanceof Date ? r[6].toISOString() : (r[6]||null), data};
}
function allSections(){
  const sh = sectionsSheet(); const n = sh.getLastRow(); if(n<2) return [];
  return sh.getRange(2,1,n-1,SECTION_HEAD.length+DATA_COLS).getValues().filter(r=>r[0]).map(rowToSection);
}
function allFeedback(){
  const sh = SpreadsheetApp.getActive().getSheetByName('Feedback'); const n = sh.getLastRow(); if(n<2) return [];
  return sh.getRange(2,1,n-1,6).getValues().filter(r=>r[0]).map(r=>({tool:r[1], lc:r[2], role:r[3], text:r[4],
    updated: r[5] instanceof Date ? r[5].toISOString() : r[5]}));
}

// LC: every section of its own LC (to edit its own role, and read the others). MC: pass lc, or omit for everything.
function load(req){
  const c = config(); const who = readToken(req.token, c);
  const lc = who.kind==='mc' ? (req.lc||null) : who.lc;
  const want = s => (!lc || s.lc===lc) && (!req.tool || s.tool===req.tool);
  return {ok:true, kind:who.kind, deadline:deadlineIso(c), locked: who.kind==='lc' && deadlinePassed(c),
          sections: allSections().filter(want), feedback: allFeedback().filter(want)};
}

function save(req){
  const c = config(); const who = readToken(req.token, c);
  const lc = who.kind==='mc' ? req.lc : who.lc;
  if(!lc || !req.tool || !req.role) return {ok:false, error:'missing_fields'};
  if(who.kind==='lc' && deadlinePassed(c)) return {ok:false, error:'deadline_passed'};
  const text = JSON.stringify(req.data==null ? {} : req.data);
  if(text.length > CHUNK*DATA_COLS) return {ok:false, error:'too_large'};
  const chunks = Array.from({length:DATA_COLS},(_,i)=>text.slice(i*CHUNK,(i+1)*CHUNK));
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try{
    const sh = sectionsSheet(); const key = keyOf(req.tool, lc, req.role);
    const now = new Date(); let row = findRow(sh, key);
    let status = 'in_progress', submitted = '';
    if(row > 0){ const prev = sh.getRange(row,5,1,2).getValues()[0]; status = prev[0]||status; submitted = prev[1]||''; }
    else row = sh.getLastRow()+1;
    sh.getRange(row,1,1,SECTION_HEAD.length+DATA_COLS).setValues([[key, req.tool, lc, req.role, status, now, submitted, who.kind].concat(chunks)]);
    if(req.tool==='preplanning' && req.data && req.data.funnel) writeFunnels(lc, req.role, req.data.funnel, now);
    return {ok:true, updated: now.toISOString(), status};
  } finally { lock.releaseLock(); }
}

// Mark a section final (or reopen it, MC only).
function submit(req){
  const c = config(); const who = readToken(req.token, c);
  const lc = who.kind==='mc' ? req.lc : who.lc;
  if(who.kind==='lc' && deadlinePassed(c)) return {ok:false, error:'deadline_passed'};
  if(req.reopen && who.kind!=='mc') return {ok:false, error:'mc_only'};
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try{
    const sh = sectionsSheet(); const row = findRow(sh, keyOf(req.tool, lc, req.role));
    if(row < 0) return {ok:false, error:'nothing_saved_yet'};
    const now = new Date();
    sh.getRange(row,5,1,2).setValues([[req.reopen ? 'in_progress' : 'final', req.reopen ? '' : now]]);
    return {ok:true, status: req.reopen ? 'in_progress' : 'final'};
  } finally { lock.releaseLock(); }
}

function feedback(req){
  const c = config(); const who = readToken(req.token, c);
  if(who.kind!=='mc') return {ok:false, error:'mc_only'};
  const sh = SpreadsheetApp.getActive().getSheetByName('Feedback');
  const key = keyOf(req.tool, req.lc, req.role);
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try{
    let row = findRow(sh, key); if(row<0) row = sh.getLastRow()+1;
    sh.getRange(row,1,1,6).setValues([[key, req.tool, req.lc, req.role, String(req.text||''), new Date()]]);
    return {ok:true};
  } finally { lock.releaseLock(); }
}

// MC tracker: status of every LC × tool × role, without the heavy data.
function overview(req){
  const c = config(); const who = readToken(req.token, c);
  if(who.kind!=='mc') return {ok:false, error:'mc_only'};
  return {ok:true, deadline:deadlineIso(c), lcs:LCS,
    sections: allSections().map(s=>({tool:s.tool, lc:s.lc, role:s.role, status:s.status, updated:s.updated, submitted:s.submitted}))};
}

/* ================= readable funnel rows ================= */
function writeFunnels(lc, role, funnel, now){
  const sh = SpreadsheetApp.getActive().getSheetByName('Funnels');
  const n = sh.getLastRow();
  const keep = n > 1 ? sh.getRange(2,1,n-1,7).getValues().filter(r=>r[0] && !(r[0]===lc && r[1]===role)) : [];
  const fresh = [];
  Object.keys(funnel).forEach(prod=>Object.keys(funnel[prod]).forEach(stage=>{
    (funnel[prod][stage]||[]).forEach((v,m)=>{ if(v!=='' && v!=null) fresh.push([lc, role, prod, stage, MONTHS[m]||m, Number(v), now]); });
  }));
  const rows = keep.concat(fresh);
  if(n > 1) sh.getRange(2,1,n-1,7).clearContent();
  if(rows.length) sh.getRange(2,1,rows.length,7).setValues(rows);
}
