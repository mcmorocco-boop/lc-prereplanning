/* EB to EB transition — last term's strategies, reflection, checkout photo + Done,
 * the waiting screen and the analysis infographic.
 * Talks to the LC Semester Planning web app (tr_* actions). The analysis itself is
 * written by an hourly Claude run into the TransitionOutputs tab of that Sheet. */
(function(){
  const TR_API = 'https://script.google.com/macros/s/AKfycbwtxG4Ot7q6QlEq2wcSr-JliOQ1R8itiKzTIyONJ8OAqMAevead6nyZM_GFg-GxGwzc/exec';
  const WAIT_MIN = 60;          // the analysis run is hourly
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
        if(out.ok && out.output){ H.server = out; clearInterval(H.pollTimer); rerender(); }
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
    if(H.locked()) return H.server.output ? outputHTML(role) : waitingCard();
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

  /* ---------- waiting ---------- */
  function minutesLeft(){
    const t = H.server && H.server.doneAt ? new Date(H.server.doneAt).getTime() : Date.now();
    return Math.max(5, Math.ceil(WAIT_MIN - (Date.now()-t)/60000));
  }
  function waitingCard(){
    const left = minutesLeft(); const pct = Math.min(95, Math.round(100*(WAIT_MIN-left)/WAIT_MIN));
    return `<div class="ho-card ho-wait-card">
      <div class="ho-chip">✓ Transition submitted</div>
      <h3>Your analysis is being prepared</h3>
      <p class="ho-lead">Ready in about <b>${left} minutes</b>. It will appear right here; this page checks every minute.</p>
      <div class="ho-bar"><i style="width:${pct}%"></i></div></div>`;
  }
  H.showWaitOverlay = function(role){
    const fn = FN_LABEL[role]; const lc = window.__EB_LC;
    const el = document.createElement('div'); el.className = 'ho-overlay';
    el.innerHTML = `<div class="ho-ov-card">
      <img src="../haki-logo.svg" alt="HAKI" class="ho-ov-logo">
      <div class="ho-chip">✓ Transition submitted</div>
      <h2>Your transition analysis is on its way</h2>
      <p>We're reading your answers, checking LC ${esc(lc)}'s numbers on EXPA and Essence, and comparing them nationally, regionally and globally.</p>
      <div class="ho-ov-time"><b>~${WAIT_MIN}</b><span>minutes</span></div>
      <div class="ho-bar"><i style="width:8%"></i></div>
      <div class="ho-steps"><div class="ok">✓ Answers &amp; checkout photo received</div><div class="on">● Checking EXPA &amp; Essence</div><div>○ Building your infographic</div></div>
      <p class="ho-ov-note">You can close this page. Your ${esc(fn)} infographic will appear right here, in the EB to EB transition, as soon as it's ready.</p>
      <button class="btn btn-ghost" id="hoOvClose">Got it</button></div>`;
    document.body.appendChild(el);
    el.querySelector('#hoOvClose').addEventListener('click', ()=>el.remove());
  };

  /* ---------- output infographic ---------- */
  function outputHTML(role){
    const o = H.server.output || {};
    const isOps = OPS.indexOf(role) >= 0;
    const title = isOps ? `${FN_LABEL[role]} transition analysis` : `LC overall analysis · ${FN_LABEL[role]} lens`;
    const comps = (o.comparisons||[]).map(compHTML).join('');
    const kpis = (o.kpis||[]).map(k=>`<div class="io-kpi"><div class="io-kv">${esc(k.value)}</div><div class="io-kl">${esc(k.label)}</div>${k.note?`<div class="io-kn">${esc(k.note)}</div>`:''}</div>`).join('');
    const list = (arr,cls)=> (arr||[]).length ? `<ul class="io-list ${cls}">${arr.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>` : '';
    const focus = (o.focus||[]).map((f,i)=>`<div class="io-focus"><div class="io-fn">${i+1}</div><div><div class="io-ft">${esc(f.title)}</div>
      ${f.why?`<p>${esc(f.why)}</p>`:''}${f.firstStep?`<p class="io-step"><b>First step:</b> ${esc(f.firstStep)}</p>`:''}${f.kpi?`<span class="io-tag">KPI · ${esc(f.kpi)}</span>`:''}</div></div>`).join('');
    const strat = (o.strategies||[]).map(s=>`<div class="io-sv"><span class="io-badge ${esc(s.verdict)}">${esc(s.verdict||'')}</span><div><b>${esc(s.name)}</b>${s.note?`<p>${esc(s.note)}</p>`:''}</div></div>`).join('');
    const src = (o.sources||[]).map(s=>`<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join(' · ');
    return `<section class="io" id="ho-output">
      <div class="io-hero">
        <div><div class="io-eyebrow">LC ${esc(window.__EB_LC)} · ${esc(title)}</div>
        <h2 class="io-headline">${esc(o.headline||'Your transition analysis')}</h2>
        ${o.summary?`<p class="io-summary">${esc(o.summary)}</p>`:''}</div>
        <img src="../haki-logo.svg" alt="" class="io-mark">
      </div>
      ${kpis?`<div class="io-kpis">${kpis}</div>`:''}
      ${comps?`<div class="io-block"><div class="io-h">Where the LC stands</div><div class="io-comps">${comps}</div></div>`:''}
      ${focus?`<div class="io-block"><div class="io-h">What to focus on</div>${focus}</div>`:''}
      ${(o.strengths||o.gaps)?`<div class="io-two"><div class="io-block"><div class="io-h good">Build on</div>${list(o.strengths,'good')}</div><div class="io-block"><div class="io-h bad">Fix first</div>${list(o.gaps,'bad')}</div></div>`:''}
      ${strat?`<div class="io-block"><div class="io-h">Last term's strategies</div>${strat}</div>`:''}
      <div class="io-foot">Prepared ${H.server.outputAt?new Date(H.server.outputAt).toLocaleString():''}${src?` · Sources: ${src}`:''}</div>
    </section>`;
  }
  // one comparison = a metric with the LC and its reference points (national / regional / global)
  function compHTML(c){
    const rows = [{scope:'LC '+(window.__EB_LC||''), value:c.lc, me:true}].concat(c.rows||[]);
    const max = Math.max.apply(null, rows.map(r=>+r.value||0).concat([1]));
    return `<div class="io-comp"><div class="io-ct">${esc(c.label)}${c.period?` <small>${esc(c.period)}</small>`:''}</div>
      ${rows.map(r=>`<div class="io-row ${r.me?'me':''}"><span class="io-rs">${esc(r.scope)}</span>
        <span class="io-track"><i style="width:${Math.max(2,100*(+r.value||0)/max)}%"></i></span>
        <span class="io-rv">${esc(r.display||r.value)}${r.rank?` <small>#${esc(r.rank)}${r.of?'/'+esc(r.of):''}</small>`:''}</span></div>`).join('')}
      ${c.note?`<div class="io-cn">${esc(c.note)}</div>`:''}</div>`;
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
        rerender(); window.scrollTo({top:0}); H.showWaitOverlay(role); startPolling(role, state, rerender);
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
