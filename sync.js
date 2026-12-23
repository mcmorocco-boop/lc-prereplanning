/* LC Workspace — sync with the MC Google Sheet.
 * Paste the web app URL from Apps Script (Deploy → Manage deployments) between the quotes.
 * While it is empty, the site works exactly as before: passwords are checked in the page and
 * everything is saved only in this browser. */
(function(){
  const API_URL = '';

  const AUTH_KEY = 'ebGateAuth';
  const listeners = [];
  let pill = null, pending = {}, timer = null, inflight = false;

  function auth(){ try{ return JSON.parse(localStorage.getItem(AUTH_KEY)||'null'); }catch(e){ return null; } }
  function setAuth(a){ try{ localStorage.setItem(AUTH_KEY, JSON.stringify(Object.assign({ts:Date.now()}, a))); }catch(e){} }
  function clearAuth(){ try{ localStorage.removeItem(AUTH_KEY); }catch(e){} }

  async function call(action, payload){
    // text/plain keeps this a "simple" request, so the browser skips the CORS preflight Apps Script can't answer
    const res = await fetch(API_URL, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'},
      body: JSON.stringify(Object.assign({action}, payload||{}))});
    const out = await res.json();
    if(!out.ok && out.error==='not_logged_in'){ clearAuth(); location.href = rootHref(); }
    return out;
  }
  function rootHref(){ return location.pathname.replace(/\/(preplanning|transition)\/.*$/,'/').replace(/[^/]*$/,'') + 'index.html'; }

  function ensurePill(){
    if(pill || !document.body) return pill;
    pill = document.createElement('div');
    pill.className = 'eb-sync';
    pill.setAttribute('role','status');
    pill.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:50;font:600 12px/1.2 "Plus Jakarta Sans",system-ui,sans-serif;'+
      'padding:8px 12px;border-radius:999px;background:rgba(20,14,14,0.92);border:1px solid rgba(255,255,255,0.12);color:#cfc6c6;'+
      'box-shadow:0 6px 20px rgba(0,0,0,0.4);pointer-events:none;transition:opacity .3s;';
    document.body.appendChild(pill);
    return pill;
  }
  function status(text, tone){
    const p = ensurePill(); if(!p) return;
    p.textContent = text;
    p.style.borderColor = tone==='bad' ? 'rgba(255,60,60,0.6)' : tone==='good' ? 'rgba(46,230,166,0.45)' : 'rgba(255,255,255,0.12)';
    p.style.color = tone==='bad' ? '#ffb0ab' : tone==='good' ? '#bdf5e3' : '#cfc6c6';
    p.style.opacity = '1';
  }
  function hhmm(d){ return d.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}); }

  async function flush(){
    if(inflight) return;
    const jobs = Object.values(pending); pending = {};
    if(!jobs.length) return;
    inflight = true; status('Saving…');
    let failed = false;
    for(const j of jobs){
      try{
        const a = auth();
        const out = await call('save', {token:a && a.token, lc:a && a.lc, tool:j.tool, role:j.role, data:j.data});
        if(!out.ok){
          failed = true;
          if(out.error==='deadline_passed'){ status('The deadline has passed. Changes are no longer saved.', 'bad'); listeners.forEach(f=>f({type:'locked'})); }
          else status('Couldn\'t save to the MC sheet. Saved on this device only.', 'bad');
        } else listeners.forEach(f=>f({type:'saved', tool:j.tool, role:j.role, updated:out.updated}));
      }catch(e){
        failed = true; pending[j.tool+'|'+j.role] = pending[j.tool+'|'+j.role] || j;   // retry later
        status('Offline. Saved on this device, will retry.', 'bad');
      }
    }
    inflight = false;
    if(!failed) status('Saved · ' + hhmm(new Date()), 'good');
    if(Object.keys(pending).length) timer = setTimeout(flush, 8000);
  }

  window.EB = {
    enabled: !!API_URL,
    auth, setAuth, clearAuth, call,
    login: password => call('login', {password}),
    // every section of this LC for one tool (own role to edit, others to read)
    loadLC: tool => { const a = auth(); return call('load', {token:a && a.token, lc:a && a.lc, tool}); },
    queueSave(tool, role, data){
      if(!API_URL) return;
      pending[tool+'|'+role] = {tool, role, data: JSON.parse(JSON.stringify(data))};
      clearTimeout(timer); timer = setTimeout(flush, 1500);
      status('Unsaved changes…');
    },
    flush,
    submit: (tool, role) => { const a = auth(); return call('submit', {token:a && a.token, lc:a && a.lc, tool, role}); },
    on: f => listeners.push(f),
  };
  window.addEventListener('beforeunload', e=>{
    if(Object.keys(pending).length){ flush(); e.preventDefault(); e.returnValue = ''; }
  });
})();
