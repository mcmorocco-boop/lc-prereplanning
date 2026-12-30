/* Shared by the EB to EB transition and Pre-Planning: the "on its way" overlay,
 * the waiting card and the MC HAKI analysis infographic (styles: transition/handover.css). */
(function(){
  const WAIT_MIN = 60;   // the analysis run is hourly
  const esc = s => (s==null?'':String(s)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const lcName = () => window.__EB_LC || '';
  const root = (document.currentScript && document.currentScript.src || '').replace(/haki-output\.js.*$/,'');

  function minutesSince(iso){ const t = iso ? new Date(iso).getTime() : Date.now(); return (Date.now()-t)/60000; }

  // opts: {doneAt, title, lead, blockedBy:[names]}  — blockedBy = LCP waiting on other seats
  function waiting(opts){
    opts = opts||{};
    if(opts.blockedBy && opts.blockedBy.length){
      return `<div class="ho-card ho-wait-card">
        <div class="ho-chip">✓ Your part is submitted</div>
        <h3>${esc(opts.title||'Your LC analysis unlocks when the whole EB is done')}</h3>
        <p class="ho-lead">Still waiting for: <b>${opts.blockedBy.map(esc).join(', ')}</b>. As soon as the last one clicks Done, the LC analysis is prepared (about an hour) and appears right here.</p></div>`;
    }
    const gone = minutesSince(opts.doneAt);
    if(gone > WAIT_MIN){
      return `<div class="ho-card ho-wait-card">
        <div class="ho-chip">✓ Submitted</div>
        <h3>Taking longer than usual</h3>
        <p class="ho-lead">Your analysis will appear here as soon as it's processed. You don't need to resubmit; this page checks every minute, and you can close it and come back later.</p>
        <div class="ho-bar"><i style="width:96%"></i></div></div>`;
    }
    const left = Math.max(1, Math.ceil(WAIT_MIN - gone)); const pct = Math.min(95, Math.round(100*gone/WAIT_MIN));
    return `<div class="ho-card ho-wait-card">
      <div class="ho-chip">✓ Submitted</div>
      <h3>${esc(opts.title||'Your analysis is being prepared')}</h3>
      <p class="ho-lead">Ready in about <b>${left} minute${left>1?'s':''}</b>. It will appear right here; this page checks every minute.</p>
      <div class="ho-bar"><i style="width:${pct}%"></i></div></div>`;
  }

  // opts: {what:'transition'|'pre-planning', fn:'oGV', blockedBy:[...]}
  function overlay(opts){
    opts = opts||{};
    const blocked = opts.blockedBy && opts.blockedBy.length;
    const el = document.createElement('div'); el.className = 'ho-overlay';
    el.innerHTML = `<div class="ho-ov-card">
      <img src="${root}haki-logo.svg" alt="HAKI" class="ho-ov-logo">
      <div class="ho-chip">✓ ${esc(opts.what==='pre-planning'?'Pre-planning':'Transition')} submitted</div>
      ${blocked ? `
      <h2>Your LC analysis unlocks when the whole EB is done</h2>
      <p>Still waiting for: <b>${opts.blockedBy.map(esc).join(', ')}</b>. Once the last seat clicks Done, the LC-wide analysis takes about an hour and appears right here.</p>` : `
      <h2>Your ${esc(opts.what||'transition')} analysis is on its way</h2>
      <p>We're reading your answers, checking LC ${esc(lcName())}'s numbers on EXPA and Essence, and comparing them nationally, regionally and globally.</p>
      <div class="ho-ov-time"><b>~${WAIT_MIN}</b><span>minutes</span></div>
      <div class="ho-bar"><i style="width:8%"></i></div>
      <div class="ho-steps"><div class="ok">✓ Answers &amp; photo received</div><div class="on">● Checking EXPA &amp; Essence</div><div>○ Building your infographic</div></div>`}
      <p class="ho-ov-note">You can close this page. Your ${esc(opts.fn||'')} infographic will appear right here as soon as it's ready.</p>
      <button class="btn btn-ghost" type="button">Got it</button></div>`;
    document.body.appendChild(el);
    el.querySelector('button').addEventListener('click', ()=>el.remove());
  }

  // o = output JSON written by the analysis run; opts: {title, outputAt, id}
  function render(o, opts){
    o = o||{}; opts = opts||{};
    const comps = (o.comparisons||[]).map(compHTML).join('');
    const kpis = (o.kpis||[]).map(k=>`<div class="io-kpi"><div class="io-kv">${esc(k.value)}</div><div class="io-kl">${esc(k.label)}</div>${k.note?`<div class="io-kn">${esc(k.note)}</div>`:''}</div>`).join('');
    const list = arr => (arr||[]).length ? `<ul class="io-list">${arr.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>` : '';
    const focus = (o.focus||[]).map((f,i)=>`<div class="io-focus"><div class="io-fn">${i+1}</div><div><div class="io-ft">${esc(f.title)}</div>
      ${f.why?`<p>${esc(f.why)}</p>`:''}${f.firstStep?`<p class="io-step"><b>First step:</b> ${esc(f.firstStep)}</p>`:''}${f.kpi?`<span class="io-tag">KPI · ${esc(f.kpi)}</span>`:''}</div></div>`).join('');
    const strat = (o.strategies||[]).map(s=>`<div class="io-sv"><span class="io-badge ${esc(s.verdict)}">${esc(s.verdict||'')}</span><div><b>${esc(s.name)}</b>${s.note?`<p>${esc(s.note)}</p>`:''}</div></div>`).join('');
    const seats = (o.seats||[]).map(s=>`<div class="io-sv"><span class="io-badge ${esc(s.verdict)}">${esc(s.verdict||'')}</span><div><b>${esc(s.seat)}</b>${s.note?`<p>${esc(s.note)}</p>`:''}</div></div>`).join('');
    const src = (o.sources||[]).map(s=>`<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join(' · ');
    return `<section class="io" id="${esc(opts.id||'haki-output')}">
      <div class="io-hero">
        <div><div class="io-eyebrow">${opts.scope?esc(opts.scope):'LC '+esc(lcName())} · ${esc(opts.title||'Analysis')}</div>
        <h2 class="io-headline">${esc(o.headline||'Your analysis')}</h2>
        ${o.summary?`<p class="io-summary">${esc(o.summary)}</p>`:''}</div>
        <img src="${root}haki-logo.svg" alt="" class="io-mark">
      </div>
      ${kpis?`<div class="io-kpis">${kpis}</div>`:''}
      ${comps?`<div class="io-block"><div class="io-h">Where the LC stands</div><div class="io-comps">${comps}</div></div>`:''}
      ${focus?`<div class="io-block"><div class="io-h">What to focus on</div>${focus}</div>`:''}
      ${(o.strengths||o.gaps)?`<div class="io-two"><div class="io-block"><div class="io-h good">Build on</div>${list(o.strengths)}</div><div class="io-block"><div class="io-h bad">Fix first</div>${list(o.gaps)}</div></div>`:''}
      ${seats?`<div class="io-block"><div class="io-h">${esc(opts.seatsTitle||'Seat by seat')}</div>${seats}</div>`:''}
      ${strat?`<div class="io-block"><div class="io-h">Strategies</div>${strat}</div>`:''}
      <div class="io-foot">Prepared ${opts.outputAt?new Date(opts.outputAt).toLocaleString():''}${src?` · Sources: ${src}`:''}</div>
    </section>`;
  }
  function compHTML(c){
    const rows = [{scope:c.lcLabel||('LC '+lcName()), value:c.lc, display:c.lcDisplay, me:true}].concat(c.rows||[]);
    const max = Math.max.apply(null, rows.map(r=>+r.value||0).concat([1]));
    return `<div class="io-comp"><div class="io-ct">${esc(c.label)}${c.period?` <small>${esc(c.period)}</small>`:''}</div>
      ${rows.map(r=>`<div class="io-row ${r.me?'me':''}"><span class="io-rs">${esc(r.scope)}</span>
        <span class="io-track"><i style="width:${Math.max(2,100*(+r.value||0)/max)}%"></i></span>
        <span class="io-rv">${esc(r.display||r.value)}${r.rank?` <small>#${esc(r.rank)}${r.of?'/'+esc(r.of):''}</small>`:''}</span></div>`).join('')}
      ${c.note?`<div class="io-cn">${esc(c.note)}</div>`:''}</div>`;
  }
  window.HakiOutput = {render, waiting, overlay, WAIT_MIN};
})();
