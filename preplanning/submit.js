/* Pre-Planning: saving to the MC sheet, the EB group photo + Done, the waiting card and
 * the analysis infographic. LCVPs get their own analysis after Done; the LCP gets the
 * LC-wide one once every seat (minus seats the LCP marks vacant) has clicked Done. */
(function(){
  const API = 'https://script.google.com/macros/s/AKfycbwtxG4Ot7q6QlEq2wcSr-JliOQ1R8itiKzTIyONJ8OAqMAevead6nyZM_GFg-GxGwzc/exec';
  const SEATS = [['lcp','LCP'],['ogv','oGV'],['ogt','oGT'],['icx','iCX'],['mkt','MKT'],['tm','TM'],['fnl','F&L'],['bd','BD & EwA']];
  const OPS = ['ogv','ogt','icx','mkt'];
  const esc = s => (s==null?'':String(s)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const P = window.PPSubmit = {server:null, online:false, needPw:false, timers:{}, poll:null};
  function auth(){ try{ return JSON.parse(localStorage.getItem('ebGateAuth')||'null')||{}; }catch(e){ return {}; } }
  async function call(action, payload){
    const res = await fetch(API, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'},
      body: JSON.stringify(Object.assign({action, lc: window.__EB_LC, pw: auth().pw||''}, payload||{}))});
    return res.json();
  }
  P.locked = () => !!(P.server && P.server.status && P.server.status !== 'draft');
  const seatName = id => (SEATS.find(s=>s[0]===id)||[id,id])[1];

  P.boot = async function(role){
    P.server = null; P.online = false; P.needPw = false; clearInterval(P.poll);
    if(!auth().pw){ P.needPw = true; return null; }
    try{
      const out = await call('pp_load', {role});
      if(!out.ok){ if(out.error==='not_logged_in') P.needPw = true; return null; }
      P.server = out; P.online = true; return out;
    }catch(e){ return null; }
  };
  P.startPolling = function(role, rerender){
    clearInterval(P.poll);
    if(!P.locked() || (P.server && P.server.output)) return;
    P.poll = setInterval(async ()=>{
      try{ const out = await call('pp_load', {role}); if(!out.ok) return;
        P.server = out; if(out.output) clearInterval(P.poll); rerender(); }catch(e){}
    }, 60000);
  };
  P.queue = function(r, data){
    if(!P.online) return;
    if(r !== 'eb_identity' && P.locked()) return;
    clearTimeout(P.timers[r]);
    P.timers[r] = setTimeout(()=> call('pp_save', {role:r, data}).catch(()=>{}), 1500);
  };

  function blockedBy(state){
    const seats = (P.server && P.server.seats) || {};
    const vacant = (state && state.vacant) || [];
    return SEATS.filter(([id])=> vacant.indexOf(id)<0 && !(seats[id] && (seats[id].status==='done'||seats[id].status==='analysed')))
      .map(([id,n])=>n);
  }

  // top of every step
  P.top = function(role, state, step){
    if(P.needPw) return pwBox();
    if(!P.locked()) return '';
    const o = P.server.output;
    if(step !== 'recap'){
      return `<div class="ho-card pp-banner"><div class="ho-chip">✓ Submitted</div>
        <span>${o ? 'Your analysis is ready.' : 'Your answers are locked.'}</span>
        <button type="button" class="btn btn-ghost" data-pp-go-recap>${o ? 'See the analysis →' : 'See status →'}</button></div>`;
    }
    if(o) return HakiOutput.render(o, {title: role==='lcp' ? 'LC-wide pre-planning analysis' : seatName(role)+' pre-planning analysis', outputAt:P.server.outputAt, id:'pp-output'});
    if(role==='lcp'){ const b = blockedBy(state); if(b.length) return HakiOutput.waiting({blockedBy:b}); }
    return HakiOutput.waiting({doneAt: role==='lcp' ? lastDone() : P.server.doneAt});
  };
  function lastDone(){ // LC-wide analysis starts when the last seat is done
    const s = (P.server && P.server.seats) || {}; let t = P.server.doneAt;
    Object.values(s).forEach(x=>{ if(x.doneAt && (!t || x.doneAt > t)) t = x.doneAt; });
    return t;
  }
  function pwBox(){
    return `<div class="ho-card ho-pw"><h3>Confirm your LC password</h3>
      <p class="ho-lead">Needed once on this device so your pre-planning is saved to the MC sheet and can be submitted.</p>
      <div class="ho-row"><input type="password" id="ppPw" placeholder="LC password"><button type="button" class="btn btn-primary" id="ppPwBtn">Confirm</button></div>
      <div class="ho-err" id="ppPwErr"></div></div>`;
  }

  // bottom of the Recap step
  P.submitHTML = function(role, state){
    if(P.locked()) return '';
    const photo = P.server && P.server.photo;
    const hasPlan = (state.plan && state.plan.strategies || []).some(s=>s && String(s.name||'').trim());
    const seats = (P.server && P.server.seats) || {};
    const vacant = state.vacant || [];
    const seatList = role==='lcp' ? `<div class="pp-seats"><div class="ho-label">Your EB's progress</div>
      ${SEATS.map(([id,n])=>{ const st = seats[id] ? seats[id].status : null; const done = st==='done'||st==='analysed', vac = vacant.indexOf(id)>=0;
        return `<div class="pp-seat ${done?'done':''} ${vac?'vac':''}"><span class="pp-dot"></span><b>${esc(n)}</b>
          <span class="pp-st">${done?'Done':vac?'No one in this seat':st==='draft'?'In progress':'Not started'}</span>
          ${id!=='lcp' && !done ? `<label class="pp-vac"><input type="checkbox" data-pp-vacant="${id}" ${vac?'checked':''}> vacant</label>` : ''}</div>`; }).join('')}
      <p class="ho-hint">Your LC-wide analysis is prepared once every seat is Done. Tick "vacant" for a seat no one holds.</p></div>` : '';
    return `<div class="ho-card ho-checkout" id="pp-checkout">
      <div class="topic-num">Submit</div>
      <h3>Submit your pre-planning</h3>
      <p class="ho-lead">Pre-planning is done together. Upload <b>one photo of the whole EB together</b> (one person uploads it for the LC), then each of you clicks Done for your own part. Your answers are then locked and your analysis is prepared${role==='lcp'?'; yours covers the whole LC once everyone is done':''}.</p>
      ${seatList}
      <label class="ho-drop ${photo?'has':''}">
        <input type="file" accept="image/*" id="ppFile" hidden>
        <img id="ppPreview" alt="" hidden>
        <span class="ho-drop-text">${photo?'✓ EB photo uploaded for LC '+esc(window.__EB_LC)+' · click to replace':'📷 Upload a photo of the whole EB together'}</span>
      </label>
      <div class="ho-err" id="ppErr">${!P.online?'Not connected to the MC sheet: check your connection, then reload.':''}</div>
      <div class="export-row">
        <button type="button" class="btn btn-primary ho-done" id="ppDone" ${(photo && hasPlan && P.online)?'':'disabled'}>Done</button>
        <span class="ho-hint">${!photo?'Upload the EB photo to unlock Done.':!hasPlan?'Write at least one strategy to unlock Done.':'Ready.'}</span>
      </div></div>`;
  };

  P.bind = function(panel, role, state, saveFn, rerender, goRecap){
    const go = panel.querySelector('[data-pp-go-recap]'); if(go) go.addEventListener('click', goRecap);
    const pwBtn = panel.querySelector('#ppPwBtn');
    if(pwBtn) pwBtn.addEventListener('click', async ()=>{
      const a = auth(); a.pw = panel.querySelector('#ppPw').value.trim().toLowerCase();
      localStorage.setItem('ebGateAuth', JSON.stringify(a));
      const out = await P.boot(role);
      if(P.needPw){ a.pw=''; localStorage.setItem('ebGateAuth', JSON.stringify(a)); panel.querySelector('#ppPwErr').textContent = "That password doesn't match LC "+window.__EB_LC+'.'; }
      else { if(out && out.data && (out.data.__savedAt||0) > (state.__savedAt||0)) Object.assign(state, out.data); else P.queue(role, state); rerender(); }
    });
    panel.querySelectorAll('[data-pp-vacant]').forEach(cb=> cb.addEventListener('change', ()=>{
      state.vacant = state.vacant || []; const id = cb.dataset.ppVacant;
      state.vacant = cb.checked ? state.vacant.concat([id]).filter((x,i,a)=>a.indexOf(x)===i) : state.vacant.filter(x=>x!==id);
      saveFn(); rerender();
    }));
    const file = panel.querySelector('#ppFile');
    if(file) file.addEventListener('change', async ()=>{
      const f = file.files[0]; if(!f) return; const err = panel.querySelector('#ppErr'); err.textContent = 'Uploading…';
      try{
        const img = await shrink(f);
        const out = await call('pp_photo', {role, image:img}); if(!out.ok) throw new Error(out.error);
        P.server.photo = {uploaded: out.uploaded}; rerender();
      }catch(e){ err.textContent = "Couldn't upload the photo ("+(e.message||'network')+'). Try again.'; }
    });
    const done = panel.querySelector('#ppDone');
    if(done) done.addEventListener('click', async ()=>{
      if(!confirm('Submit your pre-planning? Your answers will be locked.')) return;
      done.disabled = true; const err = panel.querySelector('#ppErr'); err.textContent = 'Submitting…';
      try{
        state.__savedAt = Date.now();
        const out = await call('pp_done', {role, data:state});
        if(!out.ok) throw new Error(out.error==='photo_required' ? 'upload the EB photo first' : out.error);
        P.server.status = out.status; P.server.doneAt = out.doneAt; if(out.seats) P.server.seats = out.seats;
        rerender(); window.scrollTo({top:0});
        const b = role==='lcp' ? blockedBy(state) : [];
        HakiOutput.overlay({what:'pre-planning', fn: role==='lcp' ? 'LC-wide' : seatName(role), blockedBy:b});
        P.startPolling(role, rerender);
      }catch(e){ err.textContent = "Couldn't submit: "+(e.message||'network')+'.'; done.disabled = false; }
    });
    // once submitted, the role's own fields are read-only (EB Identity stays shared and editable)
    if(P.locked()) panel.querySelectorAll('input:not(#ppPw), textarea, select, [data-path] button, .add-row, .del-row').forEach(el=>{
      if(el.closest('[data-eb-shared]') || el.hasAttribute('data-ebpath')) return;
      el.disabled = true;
    });
  };
  function shrink(f){
    return new Promise((res, rej)=>{
      const r = new FileReader();
      r.onload = ()=>{ const im = new Image(); im.onload = ()=>{
        const k = Math.min(1, 1100/Math.max(im.width, im.height));
        const c = document.createElement('canvas'); c.width = Math.round(im.width*k); c.height = Math.round(im.height*k);
        c.getContext('2d').drawImage(im,0,0,c.width,c.height);
        let q = 0.72, out = c.toDataURL('image/jpeg', q);
        while(out.length > 400000 && q > 0.35){ q -= 0.1; out = c.toDataURL('image/jpeg', q); }
        res(out);
      }; im.onerror = rej; im.src = r.result; };
      r.onerror = rej; r.readAsDataURL(f);
    });
  }
})();
