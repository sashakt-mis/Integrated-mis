// ===== DAILY UPDATES: each officer shares their own day's update to the WhatsApp group; state team shares one combined update =====
const DU_ORDER=['East Singhbhum','Gumla','Khunti','Pakur','West Singhbhum','Mayurbhanj','State team'];
const duToD=s=>new Date(s+'T00:00:00Z'),duFmt=d=>d.toISOString().slice(0,10);
const duWk=s=>{const w=duToD(s).getUTCDay();return w===0||w===6};
const duAdd=(s,n)=>{const d=duToD(s);d.setUTCDate(d.getUTCDate()+n);return duFmt(d)};
const duStep=(s,n)=>{let x=duAdd(s,n);while(duWk(x))x=duAdd(x,n);return x};
const duNice=s=>duToD(s).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const duShort=s=>duToD(s).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
const duClean=s=>String(s||'').replace(/[.\s]+$/,'');
let DU=null;
function duInit(){
  const home={};(D.roster||[]).forEach(r=>home[r.name]=r.district==='State'?'State team':r.district);
  const first={};A.forEach(a=>{if(!first[a.off]||a.date<first[a.off])first[a.off]=a.date});
  const mt={},tr={};M.forEach(m=>mt[m.a]=m);T.forEach(t=>tr[t.a]=t);
  const today=new Date(Date.now()+5.5*3600e3).toISOString().slice(0,10);
  const latest=[...new Set(A.map(a=>a.date))].filter(d=>d<=today).sort().pop()||today;
  DU={home,first,mt,tr,today,latest};
  $('du_day').value=latest;$('du_day').max=today;
  $('du_dist').innerHTML='<option value="">All districts</option>'+DU_ORDER.map(g=>`<option>${g}</option>`).join('');
  $('du_prev').onclick=()=>{$('du_day').value=duStep($('du_day').value,-1);du()};
  $('du_next').onclick=()=>{const n=duStep($('du_day').value,1);if(n<=today){$('du_day').value=n;du()}};
  $('du_latest').onclick=()=>{$('du_day').value=DU.latest;du()};
  ['du_day','du_dist','du_pl','du_sp'].forEach(id=>$(id).onchange=du);
}
function duLines(rs,optSp,optPl){const L=[];
  rs.forEach((a,i)=>{const t=duClean(a.narr)||a.subs[0]||a.cat,pl=optPl&&a.block&&!/^District|^State/i.test(a.block)?` (${a.block})`:'';
    L.push(`${i+1}. ${t}${pl}`);
    const m=DU.mt[a.i],tr=DU.tr[a.i];
    if(tr){const n=d3.sum(Object.values(tr.cadres||{}));L.push(`   ↳ Training: ${[tr.type,tr.capsule].filter(Boolean).join(', ')}${n?`, ${n} attended`:''}`)}
    else if(m&&m.outcome)L.push(`   ↳ Outcome: ${duClean(m.outcome)}`);
    if(optSp&&a.support)L.push(`   ↳ Support needed: ${duClean(a.support)}`);});
  return L}
function duText(day,g,o,rs,optSp,optPl){return [`*${g} · ${duNice(day)}*`,...duLines(rs,optSp,optPl),'','Regards',o].join('\n')}
function duStateText(day,by,optSp,optPl){const L=[`*State team · ${duNice(day)}*`];
  Object.keys(by).forEach(o=>{L.push('');L.push(`_${o}_`);L.push(...duLines(by[o],optSp,optPl))});
  L.push('');L.push('Regards');L.push('Sashakt state team');return L.join('\n')}
function duCopy(t){const done=()=>{const x=$('du_toast');x.style.display='block';setTimeout(()=>x.style.display='none',2200)};
  if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(done,()=>fb());else fb();
  function fb(){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');done()}catch(e){}a.remove()}}
function du(){
  if(!DU)duInit();
  const day=$('du_day').value||DU.latest,ds=$('du_dist').value,optPl=$('du_pl').checked,optSp=$('du_sp').checked;
  // freshness line
  const bi=D.meta.built_iso,mins=bi?Math.round((Date.now()-new Date(bi))/60000):null;
  const rel=mins==null?D.meta.built:mins<1?'just now':mins<60?`${mins} min ago`:mins<1440?`${Math.round(mins/60)} h ago`:`${Math.round(mins/1440)} days ago`;
  $('du_fresh').innerHTML=`Updated <b>${rel}</b> (${esc(D.meta.built)}) · refreshes a few minutes after each Kobo submission`;
  const groups=DU_ORDER.filter(g=>!ds||g===ds),T_=[];
  const V=groups.map(g=>{
    const offs=Object.keys(DU.home).filter(o=>DU.home[o]===g);
    const rows=A.filter(a=>a.date===day&&DU.home[a.off]===g).sort((a,b)=>a.i-b.i);
    const by={};rows.forEach(a=>(by[a.off]=by[a.off]||[]).push(a));
    const missing=duWk(day)?[]:offs.filter(o=>!by[o]&&DU.first[o]&&DU.first[o]<=day);
    return {g,by,missing,n:rows.length,offs}});
  const all=V.flatMap(v=>Object.values(v.by).flat()),logged=V.reduce((s,v)=>s+Object.keys(v.by).length,0),
    expected=V.reduce((s,v)=>s+v.offs.filter(o=>DU.first[o]&&DU.first[o]<=day).length,0);
  kpis('k_du',[{l:'Activities logged',v:all.length,s:duNice(day)},{l:'Officers with an entry',v:duWk(day)?logged:`${logged} / ${expected}`,s:duWk(day)?'weekend: logging optional':'working day'},
    {l:'Districts with activity',v:V.filter(v=>v.n&&v.g!=='State team').length,s:''},{l:'Follow-up items raised',v:d3.sum(all,a=>a.issue+a.nfi),s:''},{l:'Logged 2+ days later',v:all.filter(a=>a.lag>=2).length,s:'entries for this day'}]);
  $('du_ban').innerHTML=duWk(day)?'<div class="du-note">Weekend: logging is optional, so no "No entry yet" list is shown.</div>':day===DU.today?'<div class="du-note">This is today. Log your entries and share your update by 7:30 pm.</div>':'';
  let h='';
  V.forEach(v=>{
    const names=Object.keys(v.by),isS=v.g==='State team';
    if(!names.length&&!v.missing.length&&v.g!==ds)return;
    let acts='';
    if(isS){if(names.length){const t=duStateText(day,v.by,optSp,optPl),k=T_.push(t)-1;
      acts=`<span class="du-acts"><a class="btn du-wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(t)}">Share state update</a><button class="btn" data-ducp="${k}">Copy</button><button class="btn ghost" data-dupv="${k}">Preview</button></span>`}
      else acts='<span class="chip">Nothing to share yet</span>'}
    h+=`<section class="du-dist"><h3>${esc(v.g)}<span class="du-c">${v.n} ${v.n===1?'activity':'activities'}</span>${acts}</h3>`;
    if(isS&&names.length)h+=`<pre class="du-prev" id="dupv${T_.length-1}">${esc(T_[T_.length-1])}</pre>`;
    names.forEach(o=>{const rs=v.by[o];let oa='',pv='';
      if(!isS){const t=duText(day,v.g,o,rs,optSp,optPl),k=T_.push(t)-1;
        oa=`<span class="du-oacts"><a class="btn du-wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(t)}">Share my update</a><button class="btn" data-ducp="${k}">Copy</button><button class="btn ghost" data-dupv="${k}">Preview</button></span>`;
        pv=`<pre class="du-prev" id="dupv${k}">${esc(t)}</pre>`}
      h+=`<div class="du-off"><div class="du-nm">${esc(o)}<span>${rs.length} ${rs.length===1?'entry':'entries'}</span>${oa}</div>${pv}<ol>`;
      rs.forEach(a=>{const tg=[],m=DU.mt[a.i],tr=DU.tr[a.i];
        if(a.block&&!/^District|^State/i.test(a.block))tg.push(`<span class="du-tg pl">${esc(a.block)}</span>`);
        if(a.dist!==v.g&&!isS&&!/State|Not given/.test(a.dist))tg.push(`<span class="du-tg pl">${esc(a.dist)}</span>`);
        tg.push(`<span class="du-tg">${esc(LLAB[a.level]||a.level)}</span>`);
        if(a.subs[0])tg.push(`<span class="du-tg">${esc(a.subs[0])}</span>`);
        if(a.status&&a.status!=='Not given')tg.push(`<span class="du-tg">${esc(a.status)}</span>`);
        if(a.issue||a.nfi)tg.push(`<span class="du-tg fu">Follow-up ${a.nfi?`(${a.nfi} item${a.nfi>1?'s':''})`:'flagged'}</span>`);
        if(a.lag>=2)tg.push(`<span class="du-tg late">logged ${a.lag} days later</span>`);
        let ex='';
        if(tr){const n=d3.sum(Object.values(tr.cadres||{}));ex+=`<div class="du-sub"><b>Training:</b> ${esc([tr.type,tr.capsule].filter(Boolean).join(', '))}${n?`, ${n} attended`:''}</div>`}
        else if(m&&m.outcome)ex+=`<div class="du-sub"><b>Outcome:</b> ${esc(m.outcome)}</div>`;
        if(a.support)ex+=`<div class="du-sub"><b>Support needed:</b> ${esc(a.support)}</div>`;
        h+=`<li>${esc(duClean(a.narr)||a.subs[0]||a.cat)}<div class="du-tags">${tg.join('')}</div>${ex}</li>`});
      h+='</ol></div>'});
    if(v.missing.length)h+=`<div class="du-none">No entry yet: ${v.missing.map(o=>`<span class="chip">${esc(o)}</span>`).join('')}</div>`;
    h+='</section>'});
  $('du_cards').innerHTML=h||`<div class="empty">No entries for ${duNice(day)}.</div>`;
  document.querySelectorAll('[data-ducp]').forEach(b=>b.onclick=()=>duCopy(T_[+b.dataset.ducp]));
  document.querySelectorAll('[data-dupv]').forEach(b=>b.onclick=()=>{const p=$('dupv'+b.dataset.dupv);p.classList.toggle('on');b.textContent=p.classList.contains('on')?'Hide':'Preview'});
}
