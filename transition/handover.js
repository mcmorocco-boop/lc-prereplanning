/* EB to EB transition — last term's strategies, reflection, checkout photo + Done,
 * the waiting screen and the analysis infographic.
 * Talks to the LC Semester Planning web app (tr_* actions). The analysis itself is
 * written by an hourly Claude run into the TransitionOutputs tab of that Sheet. */
(function(){
  const TR_API = 'https://script.google.com/macros/s/AKfycbwtxG4Ot7q6QlEq2wcSr-JliOQ1R8itiKzTIyONJ8OAqMAevead6nyZM_GFg-GxGwzc/exec';
  const OPS = ['ogv','ogt','igv','mkt'];
  const FN_LABEL = {ogv:'oGV', ogt:'oGT', igv:'iCX', mkt:'Marketing', tm:'TM', fnl:'F&L'};

  const H = window.Handover = {
    server: null,         // last tr_load result
    online: false,
    saveTimer: null,
    pollTimer: null,
  };
  const esc = s => (s==null?'':String(s)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  function auth(){ try{ return JSON.parse(localStorage.getItem('ebGateAuth')||'null')||{}; }catch(e){ return {}; } }
  function pw(){ return auth().pw || ''; }
  async function call(action, payload){
    const res = await fetch(TR_API, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'},
      body: JSON.stringify(Object.assign({action, lc: window.__EB_LC, pw: pw()}, payload||{}))});
    return res.json();
  }
  H.call = call;

  /* ---------- state helpers ---------- */
  function hs(state){
    state.handover = state.handover || {pos:'', neg:'', changes:'', fromMemory:'', verdicts:{}, notes:{}};
    const h = state.handover; h.verdicts = h.verdicts||{}; h.notes = h.notes||{};
    return h;
  }
  H.locked = () => !!(H.server && H.server.status && H.server.status !== 'draft');

  /* ---------- boot: pull the server copy for this role ---------- */
  H.boot = async function(role, state, rerender){
    H.server = null; H.online = false; clearInterval(H.pollTimer);
    if(!pw()) { H.needPw = true; return; }
    H.needPw = false;
    try{
      const out = await call('tr_load', {role});
      if(!out.ok){ if(out.error==='not_logged_in') H.needPw = true; return; }
      H.server = out; H.online = true;
      const srv = out.data;
      if(srv && (srv.__savedAt||0) >= (state.__savedAt||0)) Object.assign(state, srv);
      if(H.locked() && !out.output) startPolling(role, state, rerender);
    }catch(e){ /* offline: local only */ }
  };
  function startPolling(role, state, rerender){
    clearInterval(H.pollTimer);
    H.pollTimer = setInterval(async ()=>{
      try{
        const out = await call('tr_load', {role});
        if(!out.ok) return;
        H.server = out; if(out.output) clearInterval(H.pollTimer);
        rerender();   // refreshes the countdown, or shows the infographic
      }catch(e){}
    }, 60000);
  }
  H.queue = function(role, state){
    if(!H.online || H.locked()) return;
    clearTimeout(H.saveTimer);
    H.saveTimer = setTimeout(()=> call('tr_save', {role, data:state}).catch(()=>{}), 1500);
  };

  /* ---------- section: last term's strategies + reflection ---------- */
  H.topHTML = function(role){
    if(H.needPw) return pwBox();
    if(H.locked()) return H.server.output ? HakiOutput.render(H.server.output, {title: OPS.indexOf(role)>=0 ? FN_LABEL[role]+' transition analysis' : 'LC overall analysis · '+FN_LABEL[role]+' lens', outputAt:H.server.outputAt, id:'ho-output'}) : HakiOutput.waiting({doneAt:H.server.doneAt});
    return '';
  };
  H.html = function(role, state){
    const h = hs(state); const lc = window.__EB_LC;
    const strategies = ((window.LAST_STRATEGIES||{})[lc]||{})[role] || [];
    const lock = H.locked(); const ro = lock ? 'readonly' : '';
    let out = '';
    out += `<div class="ho-card" id="ho-strategies">
      <div class="topic-num">Handover</div>
      <h3>Last term's strategies</h3>`;
    if(strategies.length){
      out += `<p class="ho-lead">Taken from LC ${esc(lc)}'s Management Tool 26.27 (Strategy consolidation). Go through each one with your predecessor: what did it deliver, and should it stay?</p>
      <div class="ho-strats">${strategies.map((s,i)=>stratCard(s,i,h,lock)).join('')}</div>`;
    } else {
      out += `<p class="ho-lead">No filled Strategy consolidation tab was found for this function in LC ${esc(lc)}'s Management Tool 26.27. Write last term's strategies with your predecessor: name, objective and what was actually done.</p>
      <textarea class="ho-ta" data-ho="fromMemory" ${ro} placeholder="Strategy 1: … · Objective … · What was done …">${esc(h.fromMemory)}</textarea>`;
    }
    out += `</div>
    <div class="ho-card">
      <div class="topic-num">Handover</div>
      <h3>What last term taught you</h3>
      <label class="ho-label">Main positive inferences (previous strategies) <span class="req">required</span></label>
      <textarea class="ho-ta" data-ho="pos" ${ro} placeholder="What worked, with numbers where you have them…">${esc(h.pos)}</textarea>
      <label class="ho-label">Main negative inferences (previous strategies) <span class="req">required</span></label>
      <textarea class="ho-ta" data-ho="neg" ${ro} placeholder="What didn't work, and why…">${esc(h.neg)}</textarea>
      <label class="ho-label">Main changes to make next term</label>
      <textarea class="ho-ta" data-ho="changes" ${ro} placeholder="One change per line…">${esc(h.changes)}</textarea>
    </div>`;
    out += lock ? '' : checkoutHTML(h);
    return out;
  };
  function stratCard(s,i,h,lock){
    const v = h.verdicts[i]||'';
    const btn = (k,l)=>`<button class="ho-v ${v===k?'on '+k:''}" data-verdict="${i}|${k}" ${lock?'disabled':''}>${l}</button>`;
    const done = s.tactics.filter(t=>t.done).length;
    return `<div class="ho-strat">
      <div class="ho-strat-head"><div class="ho-strat-name">${esc(s.name)}</div>
        <div class="ho-verdicts">${btn('keep','Keep')}${btn('fix','Fix')}${btn('drop','Drop')}</div></div>
      ${s.objective?`<p class="ho-obj">${esc(s.objective)}</p>`:''}
      <div class="ho-meta">
        ${s.mos?`<div><span>Measure of success</span>${esc(s.mos).replace(/\n/g,'<br>')}</div>`:''}
        ${s.kpis?`<div><span>KPIs</span>${esc(s.kpis).replace(/\n/g,'<br>')}</div>`:''}
      </div>
      ${s.tactics.length?`<details class="ho-tactics"><summary>${s.tactics.length} tactics${done?` · ${done} ticked done`:''}</summary><ul>
        ${s.tactics.map(t=>`<li class="${t.done?'done':''}"><span class="ho-tick">${t.done?'✓':''}</span><div>${esc(t.t)}<small>${[t.pic,t.ddl,t.kpi].filter(Boolean).map(esc).join(' · ')}</small></div></li>`).join('')}
      </ul></details>`:''}
      <textarea class="ho-ta ho-small" data-honote="${i}" ${lock?'readonly':''} placeholder="What did it deliver? Keep / fix / drop, and why…">${esc(h.notes[i]||'')}</textarea>
    </div>`;
  }
  function pwBox(){
    return `<div class="ho-card ho-pw"><h3>Confirm your LC password</h3>
      <p class="ho-lead">Needed once on this device so your transition, checkout photo and analysis are saved to the MC sheet.</p>
      <div class="ho-row"><input type="password" id="hoPw" placeholder="LC password"><button class="btn btn-primary" id="hoPwBtn">Confirm</button></div>
      <div class="ho-err" id="hoPwErr"></div></div>`;
  }
  function checkoutHTML(h){
    const photo = H.server && H.server.photo;
    const ready = h.pos.trim() && h.neg.trim();
    return `<div class="ho-card ho-checkout" id="ho-checkout">
      <div class="topic-num">Checkout</div>
      <h3>Close the transition</h3>
      <p class="ho-lead">Upload a photo of your handover session (you and your predecessor), then click Done. After that your answers are locked and your analysis is prepared.</p>
      <label class="ho-drop ${photo?'has':''}" id="hoDrop">
        <input type="file" accept="image/*" id="hoFile" hidden>
        <img id="hoPreview" alt="" ${photo?'':'hidden'}>
        <span class="ho-drop-text">${photo?'✓ Checkout photo uploaded · click to replace':'📷 Upload the handover session photo'}</span>
      </label>
      <div class="ho-err" id="hoErr">${!H.online?'Not connected to the MC sheet: check your connection, then reload.':''}</div>
      <div class="export-row">
        <button class="btn btn-primary ho-done" id="hoDone" ${(photo && ready && H.online)?'':'disabled'}>Done</button>
        <span class="ho-hint">${!photo?'Upload the photo to unlock Done.':!ready?'Fill both inference boxes to unlock Done.':'Ready.'}</span>
      </div></div>`;
  }

  /* ---------- binding ---------- */
  H.bind = function(role, state, save, rerender){
    const h = hs(state);
    document.querySelectorAll('[data-ho]').forEach(el=> el.addEventListener('input', ()=>{
      h[el.dataset.ho] = el.value; save(); refreshDone(h);
    }));
    document.querySelectorAll('[data-honote]').forEach(el=> el.addEventListener('input', ()=>{ h.notes[el.dataset.honote] = el.value; save(); }));
    document.querySelectorAll('[data-verdict]').forEach(b=> b.addEventListener('click', ()=>{
      const [i,k] = b.dataset.verdict.split('|'); h.verdicts[i] = h.verdicts[i]===k ? '' : k; save(); rerender('ho-strategies');
    }));
    const pwBtn = document.getElementById('hoPwBtn');
    if(pwBtn) pwBtn.addEventListener('click', async ()=>{
      const a = auth(); a.pw = document.getElementById('hoPw').value.trim().toLowerCase();
      localStorage.setItem('ebGateAuth', JSON.stringify(a));
      await H.boot(role, state, rerender);
      if(H.needPw){ localStorage.setItem('ebGateAuth', JSON.stringify(Object.assign(a,{pw:''}))); document.getElementById('hoPwErr').textContent = "That password doesn't match LC "+window.__EB_LC+'.'; }
      else rerender();
    });
    const file = document.getElementById('hoFile');
    if(file){
      file.addEventListener('change', async ()=>{
        const f = file.files[0]; if(!f) return;
        const err = document.getElementById('hoErr'); err.textContent = 'Uploading…';
        try{
          const img = await shrink(f);
          const prev = document.getElementById('hoPreview'); prev.src = img; prev.hidden = false;
          const out = await call('tr_photo', {role, image:img});
          if(!out.ok) throw new Error(out.error);
          H.server.photo = {uploaded: out.uploaded};
          err.textContent = ''; rerender('ho-checkout');
        }catch(e){ err.textContent = "Couldn't upload the photo ("+(e.message||'network')+'). Try again.'; }
      });
    }
    const done = document.getElementById('hoDone');
    if(done) done.addEventListener('click', async ()=>{
      if(!confirm('Mark your transition as done? Your answers will be locked.')) return;
      done.disabled = true; const err = document.getElementById('hoErr'); err.textContent = 'Submitting…';
      try{
        state.__savedAt = Date.now();
        const out = await call('tr_done', {role, data:state});
        if(!out.ok) throw new Error(out.error==='photo_required' ? 'upload the checkout photo first' : out.error);
        H.server.status = out.status; H.server.doneAt = out.doneAt;
        rerender(); window.scrollTo({top:0}); HakiOutput.overlay({what:'transition', fn:FN_LABEL[role]}); startPolling(role, state, rerender);
      }catch(e){ err.textContent = "Couldn't submit: "+(e.message||'network')+'.'; done.disabled = false; }
    });
  };
  function refreshDone(h){
    const b = document.getElementById('hoDone'); if(!b) return;
    const photo = H.server && H.server.photo, ready = h.pos.trim() && h.neg.trim();
    b.disabled = !(photo && ready && H.online);
    const hint = document.querySelector('.ho-hint');
    if(hint) hint.textContent = !photo?'Upload the photo to unlock Done.':!ready?'Fill both inference boxes to unlock Done.':'Ready.';
  }
  // resize to max 1100px JPEG so the photo fits in the Sheet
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
