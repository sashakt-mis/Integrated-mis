// ===== AFHC READINESS =====
const BAND={'High readiness':'#287F53','Moderate readiness':'#E0A33A','Low readiness':'#C2502A'},BANDS=['High readiness','Moderate readiness','Low readiness'];
const band=x=>x==null?null:x>=.8?'High readiness':x>=.6?'Moderate readiness':'Low readiness';
const scol=d3.scaleLinear([0,.5,.6,.8,1],['#B5432A','#E2774A','#E8B04B','#8DBF8F','#287F53']).clamp(true);
const P100=x=>x==null?'–':Math.round(x*100)+'%';
let AFV='ov',AF;
function afPrep(){if(AF)return AF;const F=D.afhc,V=F.visits.map(v=>({...v}));const byF=d3.group(V,v=>v.facility);
 const fac=[...byF].map(([f,vs])=>{vs.sort((a,b)=>a.date.localeCompare(b.date));const b=vs[0],l=vs[vs.length-1];return {facility:f,state:l.state,district:l.district,block:l.block,ftype:l.ftype,visits:vs,base:b,latest:l,n:vs.length,chg:vs.length>1&&l.overall!=null&&b.overall!=null?l.overall-b.overall:null}});
 return AF={F,V,fac}}
function renderAFHC(el){const {F}=afPrep();
 el.innerHTML=`<div class="filters"><div class="f"><label>View</label><div id="afv" style="display:flex;gap:4px;flex-wrap:wrap">${[['ov','State overview'],['dd','District deep-dive'],['fs','Facility fact sheet'],['pg','Progress over time']].map(([k,l])=>`<button class="btn ${AFV===k?'pri':'ghost'}" data-v="${k}">${l}</button>`).join('')}</div></div>
 <div class="f"><label>State</label><select id="af_s"><option value="">All states</option>${[...new Set(F.visits.map(v=>v.state))].sort().map(d=>`<option>${esc(d)}</option>`).join('')}</select></div>
 <div class="f"><label>District</label><select id="af_d"><option value="">All districts</option>${[...new Set(F.visits.filter(v=>!(window._afsel||{}).s||v.state===(window._afsel||{}).s).map(v=>v.district))].sort().map(d=>`<option>${esc(d)}</option>`).join('')}</select></div>
 <div class="f"><label>Facility type</label><select id="af_t"><option value="">All</option>${[...new Set(F.visits.map(v=>v.ftype))].filter(Boolean).sort().map(d=>`<option>${esc(d)}</option>`).join('')}</select></div>
 <div class="f" id="af_ff" style="display:none"><label>Facility</label><select id="af_f"></select></div></div>
 <div id="afbody"></div><div class="note">Earlier rounds come from the AFHC monitoring sheet (${F.n_sheet} visits, now frozen). New checklists filled in the Kobo Daily Activity Log flow in automatically${F.n_kobo?` (${F.n_kobo} so far)`:''} and are scored the same way: 3-point items score 1 / 0.5 / 0, yes-no items 1 / 0, HR = trained staff present; readiness = average of the 9 areas · ≥80% high, 60–79% moderate, &lt;60% low readiness. No staff names are shown.</div>`;
 el.querySelectorAll('#afv button').forEach(b=>b.onclick=()=>{AFV=b.dataset.v;renderAFHC(el)});
 const keep=window._afsel||{};$('af_s').value=keep.s||'';$('af_d').value=keep.d||'';$('af_t').value=keep.t||'';
 $('af_s').onchange=()=>{window._afsel={s:$('af_s').value,d:'',t:$('af_t').value,f:''};renderAFHC(el)};
 ['af_d','af_t'].forEach(id=>$(id).onchange=()=>{window._afsel={s:$('af_s').value,d:$('af_d').value,t:$('af_t').value,f:''};renderAFHC(el)});
 afBody()}
function afFac(){const {fac}=afPrep(),s=$('af_s').value,d=$('af_d').value,t=$('af_t').value;return fac.filter(f=>(!s||f.state===s)&&(!d||f.district===d)&&(!t||f.ftype===t))}
function afBody(){const b=$('afbody');b.innerHTML='';({ov:afOV,dd:afDD,fs:afFS,pg:afPG})[AFV](b)}
function afKpis(el,fs){const L=fs.map(f=>f.latest),avg=d3.mean(L,v=>v.overall),fu=fs.filter(f=>f.n>1),ch=d3.mean(fu,f=>f.chg);
 const c=k=>L.filter(v=>v.band===k).length;
 const div=document.createElement('div');div.className='kpis';el.appendChild(div);
 div.innerHTML=[{l:'Facilities assessed',v:fs.length,s:`${fu.length} with a follow-up visit`},{l:'Average readiness',v:P100(avg),s:'latest visit'},
  {l:'High readiness',v:c('High readiness'),p:pct(c('High readiness'),fs.length),s:'≥ 80%'},{l:'Moderate readiness',v:c('Moderate readiness'),p:pct(c('Moderate readiness'),fs.length),s:'60–79%'},
  {l:'Low readiness',v:c('Low readiness'),p:pct(c('Low readiness'),fs.length),s:'< 60%'},{l:'Change since baseline',v:ch==null?'–':(ch>=0?'+':'')+Math.round(ch*100)+' pts',s:'facilities followed up'}]
  .map(k=>`<div class="kpi">${k.p?`<div class="p">${k.p}</div>`:''}<div class="l">${k.l}</div><div class="v">${k.v}</div><div class="s">${k.s}</div></div>`).join('')}
function card(el,cls,title,cap){const c=document.createElement('div');c.className='card '+cls;c.innerHTML=`<h2>${title}</h2><div class="cap">${cap}</div><div class="cb"></div>`;el.appendChild(c);return c.querySelector('.cb')}
function grid(el){const g=document.createElement('div');g.className='grid';el.appendChild(g);return g}
// band stacked bars by group
function bandBars(el,groups){const w=W(el),L=120,bh=22,h=groups.length*(bh+8)+26,x=d3.scaleLinear([0,1],[L,w-60]);
 const s=d3.select(el).html('').append('svg').attr('width',w).attr('height',h);
 groups.forEach((g,i)=>{const y=i*(bh+8);let acc=0;s.append('text').attr('x',L-6).attr('y',y+bh/2+4).attr('text-anchor','end').text(g.k);
  BANDS.forEach(b=>{const n=g.fs.filter(f=>f.latest.band===b).length,sh=n/g.fs.length;if(!n)return;s.append('rect').attr('x',x(acc)).attr('y',y).attr('width',x(acc+sh)-x(acc)-1).attr('height',bh).attr('fill',BAND[b]).on('mousemove',e=>sT(e,`${esc(g.k)} · ${b}: ${n} of ${g.fs.length}`)).on('mouseleave',hT);
   if(x(acc+sh)-x(acc)>18)s.append('text').attr('x',(x(acc)+x(acc+sh))/2).attr('y',y+bh/2+4).attr('text-anchor','middle').style('fill','#fff').style('font-weight','700').text(n);acc+=sh});
  s.append('text').attr('class','vl').attr('x',w-55).attr('y',y+bh/2+4).text(P100(d3.mean(g.fs,f=>f.latest.overall)))});
 const lg=s.append('g').attr('transform',`translate(${L},${h-8})`);BANDS.forEach((b,i)=>{lg.append('rect').attr('x',i*110).attr('y',-9).attr('width',10).attr('height',10).attr('fill',BAND[b]);lg.append('text').attr('x',i*110+14).text(b)})}
// dumbbell of sections
function dumbbell(el,rows,labA,labB){const w=W(el),L=110,rh=26,h=rows.length*rh+30,x=d3.scaleLinear([0,1],[L,w-40]);const s=d3.select(el).html('').append('svg').attr('width',w).attr('height',h);
 s.append('g').attr('class','gl').attr('transform',`translate(0,${h-22})`).call(d3.axisBottom(x).ticks(5).tickFormat('').tickSize(-(h-30)));s.append('g').attr('class','ax').attr('transform',`translate(0,${h-22})`).call(d3.axisBottom(x).ticks(5).tickFormat(d3.format('.0%')));
 rows.forEach((r,i)=>{const y=i*rh+12;s.append('text').attr('x',L-8).attr('y',y+4).attr('text-anchor','end').text(r.k);
  if(r.a!=null&&r.b!=null)s.append('line').attr('x1',x(r.a)).attr('x2',x(r.b)).attr('y1',y).attr('y2',y).attr('stroke',r.b>=r.a?'#9CC5A1':'#E9A98F').attr('stroke-width',5).attr('stroke-linecap','round');
  if(r.a!=null)s.append('circle').attr('cx',x(r.a)).attr('cy',y).attr('r',6).attr('fill','#fff').attr('stroke','#9A948E').attr('stroke-width',2).on('mousemove',e=>sT(e,`${r.k} · ${labA}: ${P100(r.a)}`)).on('mouseleave',hT);
  if(r.b!=null){s.append('circle').attr('cx',x(r.b)).attr('cy',y).attr('r',6.5).attr('fill',scol(r.b)).on('mousemove',e=>sT(e,`${r.k} · ${labB}: ${P100(r.b)}`)).on('mouseleave',hT);
   s.append('text').attr('class','vl').attr('x',x(r.b)+(r.a!=null&&r.b<r.a?-10:10)).attr('text-anchor',r.a!=null&&r.b<r.a?'end':'start').attr('y',y+4).text(P100(r.b))}});
 return s}
// facility x section heatmap
function afHeat(el,fs){const S=D.afhc.secs.concat(['Readiness']),w=Math.max(W(el),560),L=Math.min(210,w*.3),cw=(w-L-6)/S.length,ch=19,T=34,h=T+fs.length*ch+4;
 const s=d3.select(el).html('').append('svg').attr('width',w).attr('height',h);
 S.forEach((n,j)=>s.append('text').attr('x',L+j*cw+cw/2).attr('y',T-8).attr('text-anchor','middle').style('font-weight',j===S.length-1?'700':'400').text(cw<62?n.slice(0,6)+(n.length>6?'.':''):n));
 fs.forEach((f,i)=>{const y=T+i*ch,v=f.latest;s.append('text').attr('x',L-6).attr('y',y+ch/2+4).attr('text-anchor','end').style('cursor','pointer').text(`${f.facility.length>26?f.facility.slice(0,25)+'…':f.facility}`).on('click',()=>{window._afsel={...(window._afsel||{}),f:f.facility};AFV='fs';renderAFHC($('afhc'))}).append('title').text(f.facility+', '+f.district);
  v.sec.concat([v.overall]).forEach((x,j)=>{s.append('rect').attr('x',L+j*cw+1).attr('y',y+1).attr('width',cw-2).attr('height',ch-2).attr('rx',2).attr('fill',x==null?'#F0ECE6':scol(x)).attr('stroke',j===S.length-1?'#26364D':null).attr('stroke-width',j===S.length-1?1:0)
   .on('mousemove',e=>sT(e,`<b>${esc(f.facility)}</b> · ${S[j]}<br>${P100(x)} (visit ${fmtY(v.date)})`)).on('mouseleave',hT);
   s.append('text').attr('x',L+j*cw+cw/2).attr('y',y+ch/2+4).attr('text-anchor','middle').style('font-size','10.5px').style('fill',x!=null&&(x<.5||x>.85)?'#fff':'#2B2B2B').text(x==null?'':Math.round(x*100))})})}
function gapItems(fs,which){const F=D.afhc,res=F.codes.map(c=>{const v=fs.map(f=>f[which].items[c]).filter(x=>x);const g=v.filter(x=>F.scale[c.split('.')[0]]==='s'?x!==1:x===3).length;return {c,k:c+' '+(F.labels[c]||''),n:v.length,g,sh:v.length?g/v.length:0}});return res}
function afOV(b){const fs=afFac();afKpis(b,fs);const g=grid(b);
 const byD=d3.groups(fs,f=>f.district).map(([k,fs])=>({k,fs})).sort((a,b)=>d3.mean(b.fs,f=>f.latest.overall)-d3.mean(a.fs,f=>f.latest.overall));
 bandBars(card(g,'w6','Readiness by district','Facilities in each band at their latest visit · % = average readiness'),byD);
 const fu=fs.filter(f=>f.n>1),S=D.afhc.secs;
 dumbbell(card(g,'w6','Where facilities improved, by area',`○ baseline → ● latest visit · ${fu.length} facilities with a follow-up`),S.map((k,j)=>({k,a:d3.mean(fu,f=>f.base.sec[j]),b:d3.mean(fu,f=>f.latest.sec[j])})).concat([{k:'Readiness',a:d3.mean(fu,f=>f.base.overall),b:d3.mean(fu,f=>f.latest.overall)}]),'baseline','latest');
 const hc=card(g,'w8','Every facility at a glance','Latest visit · score by area (%) · sorted weakest first · tap a facility for its fact sheet');hc.style.maxHeight='620px';hc.style.overflow='auto';afHeat(hc,[...fs].sort((a,b)=>a.latest.overall-b.latest.overall));
 const gi=gapItems(fs,'latest'),gb=gapItems(fs.filter(f=>f.n>1),'base');gi.forEach((x,i)=>x.b=gb[i].sh);
 const top=gi.filter(x=>x.n).sort((a,b)=>b.sh-a.sh).slice(0,15),tc=card(g,'w4','Most common gaps','Share of facilities where the item is missing / not working at the latest visit');
 hbar(tc,top.map(x=>({k:x.k,v:Math.round(x.sh*100),c:scol(1-x.sh)})),{L:190,fmt:v=>v+'%',bh:16})}
function afDD(b){let d=$('af_d').value;const {fac}=afPrep();if(!d){d=d3.groups(fac,f=>f.district).sort((a,b)=>b[1].length-a[1].length)[0][0];$('af_d').value=d;window._afsel={...(window._afsel||{}),d}}
 const fs=afFac();afKpis(b,fs);const g=grid(b);
 // facility bars with baseline ghost
 const el=card(g,'w6',`Facilities in ${esc(d)}`,'Latest readiness · grey tick = baseline · colour = band'),w=W(el),L=170,bh=17,rows=[...fs].sort((a,b)=>b.latest.overall-a.latest.overall),h=rows.length*(bh+5)+24,x=d3.scaleLinear([0,1],[L,w-44]);
 const s=d3.select(el).html('').append('svg').attr('width',w).attr('height',h);[.6,.8].forEach(t=>s.append('line').attr('x1',x(t)).attr('x2',x(t)).attr('y1',0).attr('y2',h-20).attr('stroke','#D9D3CB').attr('stroke-dasharray','3 3'));
 s.append('g').attr('class','ax').attr('transform',`translate(0,${h-20})`).call(d3.axisBottom(x).tickValues([0,.6,.8,1]).tickFormat(d3.format('.0%')));
 rows.forEach((f,i)=>{const y=i*(bh+5);s.append('text').attr('x',L-6).attr('y',y+bh/2+4).attr('text-anchor','end').text(f.facility.length>26?f.facility.slice(0,25)+'…':f.facility);
  s.append('rect').attr('x',L).attr('y',y).attr('width',x(f.latest.overall)-L).attr('height',bh).attr('rx',2).attr('fill',BAND[f.latest.band]).on('mousemove',e=>sT(e,`${esc(f.facility)}: ${P100(f.latest.overall)}${f.n>1?` (baseline ${P100(f.base.overall)})`:''}`)).on('mouseleave',hT);
  if(f.n>1)s.append('line').attr('x1',x(f.base.overall)).attr('x2',x(f.base.overall)).attr('y1',y-2).attr('y2',y+bh+2).attr('stroke','#5E5853').attr('stroke-width',2.5);
  s.append('text').attr('class','vl').attr('x',x(f.latest.overall)+5).attr('y',y+bh/2+4).text(P100(f.latest.overall)+(f.chg!=null?` (${f.chg>=0?'+':''}${Math.round(f.chg*100)})`:''))});
 const fu=fs.filter(f=>f.n>1);dumbbell(card(g,'w6','Areas: baseline → latest','District average · facilities with a follow-up'),D.afhc.secs.map((k,j)=>({k,a:fu.length?d3.mean(fu,f=>f.base.sec[j]):null,b:d3.mean(fs,f=>f.latest.sec[j])})),'baseline','latest');
 const hc=card(g,'w12','Area scores by facility','Latest visit · tap a facility for its fact sheet');afHeat(hc,rows);
 const st=fs.flatMap(f=>f.latest.staff.map(x=>({...x,f:f.facility})));
 const hr=card(g,'w12','AFHC staffing at the latest visit','Designation, AFHS training and days at the AFHC (expected vs actual) · names not shown');
 hr.innerHTML=st.length?`<div class="tw"><table><thead><tr><th>Facility</th><th>Designation</th><th>AFHS trained</th><th>Days expected</th><th>Days at AFHC</th><th>Gap</th></tr></thead><tbody>${st.map(x=>`<tr><td>${esc(x.f)}</td><td>${esc(x.desig)}</td><td class="${x.afhs!=='Yes'?'flag':''}">${x.afhs}</td><td>${x.exp??''}</td><td>${x.done??''}</td><td class="${x.exp&&x.done!=null&&x.exp-x.done>0?'flag':''}">${x.exp!=null&&x.done!=null?x.exp-x.done:''}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">No staffing recorded</div>';
 const o=I.filter(i=>i.status!=='Closed'&&i.district===d&&/AFHC|facility/i.test((i.issue||'')+(i.action||'')+(i.theme||'')));const oc=card(g,'w12','Open follow-up items on AFHCs in this district',`${o.length} open · from the Follow-up items register`);
 oc.innerHTML=o.length?`<div class="tw" style="max-height:300px"><table><thead><tr><th>ID</th><th>Block</th><th>Issue → action</th><th>Status</th><th>Days</th></tr></thead><tbody>${o.sort((a,b)=>days(b)-days(a)).map(i=>`<tr><td style="white-space:nowrap">${esc(i.id)}</td><td>${esc(i.block||'')}</td><td>${esc(i.issue)}${i.action?`<br><span style="color:var(--mut)">→ ${esc(i.action)}</span>`:''}</td><td><span class="badge b-${i.status.replace(/\s/g,'')}">${esc(i.status)}</span></td><td>${days(i)}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">None</div>'}
function afFS(b){const fs=afFac().sort((a,b)=>a.facility.localeCompare(b.facility));$('af_ff').style.display='flex';$('af_f').innerHTML=fs.map(f=>`<option>${esc(f.facility)}</option>`).join('');
 const want=(window._afsel||{}).f;if(want&&fs.some(f=>f.facility===want))$('af_f').value=want;$('af_f').onchange=()=>{window._afsel={...(window._afsel||{}),f:$('af_f').value};afBody()};
 const f=fs.find(x=>x.facility===$('af_f').value);if(!f){b.innerHTML='<div class="empty">No facility</div>';return}const F=D.afhc,l=f.latest;
 const k=document.createElement('div');k.className='kpis';b.appendChild(k);
 k.innerHTML=[{l:'Facility',v:`<span style="font-size:18px">${esc(f.facility)}</span>`,s:`${esc(f.block)}, ${esc(f.district)} · ${esc(f.ftype||'')}`},{l:'Readiness (latest)',v:P100(l.overall),s:`<span style="color:${BAND[l.band]};font-weight:700">${l.band}</span> · ${fmtY(l.date)}`},
  {l:'Since baseline',v:f.chg==null?'–':(f.chg>=0?'+':'')+Math.round(f.chg*100)+' pts',s:f.n>1?`baseline ${P100(f.base.overall)} on ${fmtY(f.base.date)}`:'no follow-up yet'},{l:'Visits',v:f.n,s:f.visits.map(v=>fmt(v.date)).join(' · ')},
  {l:'Gaps now',v:gapItems([f],'latest').filter(x=>x.g).length,s:'of 55 items'}].map(k=>`<div class="kpi"><div class="l">${k.l}</div><div class="v">${k.v}</div><div class="s">${k.s}</div></div>`).join('');
 const g=grid(b);dumbbell(card(g,'w6','Score by area',f.n>1?'○ baseline → ● latest':'Latest visit'),F.secs.map((k,j)=>({k,a:f.n>1?f.base.sec[j]:null,b:l.sec[j]})),'baseline','latest');
 const gp=card(g,'w6','What is missing now','Items not available / not working / No at the latest visit · ✓ = fixed since baseline');
 const fixed=f.n>1?F.codes.filter(c=>{const sc=F.scale[c.split('.')[0]];const bad=x=>sc==='s'?x&&x!==1:x===3;return bad(f.base.items[c])&&!bad(l.items[c])}):[];
 const now=F.codes.filter(c=>{const x=l.items[c],sc=F.scale[c.split('.')[0]];return sc==='s'?x&&x!==1:x===3}),part=F.codes.filter(c=>F.scale[c.split('.')[0]]==='h'&&l.items[c]===2);
 gp.innerHTML=`${now.length?now.map(c=>`<div style="padding:3px 0;border-bottom:1px solid #F0ECE6"><span class="badge b-Open">${c}</span> ${esc(F.labels[c])}</div>`).join(''):'<div class="empty">No missing items</div>'}
 ${part.length?`<div style="margin-top:8px;font-weight:700;color:var(--mut);font-size:12px">AVAILABLE BUT NOT USABLE / NOT UPDATED</div>${part.map(c=>`<span class="chip">${c} ${esc((F.labels[c]||'').slice(0,40))}</span>`).join('')}`:''}
 ${fixed.length?`<div style="margin-top:8px;font-weight:700;color:var(--grn);font-size:12px">✓ FIXED SINCE BASELINE</div>${fixed.map(c=>`<span class="chip" style="background:var(--grnl)">${c} ${esc((F.labels[c]||'').slice(0,40))}</span>`).join('')}`:''}`;
 // item grid
 const ig=card(g,'w12','All 55 checklist items, visit by visit','Green = available & fine · amber = available but not usable / updated · red = not available / No'),SC={1:'#287F53',2:'#E0A33A',3:'#C2502A'};
 let h=`<div class="tw" style="max-height:520px"><table><thead><tr><th>Item</th>${f.visits.map((v,i)=>`<th style="text-align:center">${i?'Follow-up '+i:'Baseline'}<br><span style="font-weight:400">${fmt(v.date)}</span></th>`).join('')}</tr></thead><tbody>`;
 F.secs.slice(0,8).forEach((s,j)=>{const p=String(j+1);h+=`<tr><td colspan="${f.n+1}" style="background:#FAF7F3;font-weight:700;color:var(--navy)">${j+1}. ${s} ${f.visits.map(v=>`<span style="float:none;margin-left:8px;color:${scol(v.sec[j])}">${P100(v.sec[j])}</span>`).join('')}</td></tr>`;
  F.codes.filter(c=>c.split('.')[0]===p).forEach(c=>{h+=`<tr><td>${c} ${esc(F.labels[c])}</td>${f.visits.map(v=>{let x=v.items[c];if(F.scale[p]==='s'&&x===2)x=3;return `<td style="text-align:center"><span style="display:inline-block;width:14px;height:14px;border-radius:3px;background:${SC[x]||'#EEE'}"></span></td>`}).join('')}</tr>`})});
 ig.innerHTML=h+'</tbody></table></div>';
 const o=I.filter(i=>i.status!=='Closed'&&i.district===f.district&&(i.block===f.block||(i.issue||'').includes(f.facility)));const oc=card(g,'w12',`Open follow-up items in ${esc(f.block)} block`,`${o.length} open`);
 oc.innerHTML=o.length?`<div class="tw" style="max-height:300px"><table><thead><tr><th>ID</th><th>Issue → action</th><th>Responsible</th><th>Status</th><th>Days</th></tr></thead><tbody>${o.map(i=>`<tr><td style="white-space:nowrap">${esc(i.id)}</td><td>${esc(i.issue)}${i.action?`<br><span style="color:var(--mut)">→ ${esc(i.action)}</span>`:''}</td><td>${esc(i.role||'')}</td><td><span class="badge b-${i.status.replace(/\s/g,'')}">${esc(i.status)}</span></td><td>${days(i)}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">None open</div>'}
function afPG(b){const fs=afFac(),fu=fs.filter(f=>f.n>1);afKpis(b,fs);const g=grid(b);
 if(fu.length){const toH=fu.filter(f=>f.latest.band==='High readiness'&&f.base.band!=='High readiness'),fm=toH.filter(f=>f.base.band==='Moderate readiness').length,fl=toH.filter(f=>f.base.band==='Low readiness').length,lm=fu.filter(f=>f.base.band==='Low readiness'&&f.latest.band==='Moderate readiness').length,dn=fu.filter(f=>BANDS.indexOf(f.latest.band)>BANDS.indexOf(f.base.band)).length;
  const k=document.createElement('div');k.className='kpis';b.insertBefore(k,g);
  k.innerHTML=`<div class="kpi" style="border-left-color:#287F53;grid-column:span 2"><div class="l">Moved into high readiness since baseline</div><div class="v" style="color:#287F53">${toH.length} <span style="font-size:15px;color:var(--mut)">of ${fu.length} followed up</span></div><div class="s"><b>${fm}</b> from moderate · <b>${fl}</b> from low</div></div>
  <div class="kpi" style="border-left-color:#E0A33A"><div class="l">Low → moderate readiness</div><div class="v">${lm}</div><div class="s">climbing, not yet high</div></div>
  <div class="kpi" style="border-left-color:#C2502A"><div class="l">Dropped a band</div><div class="v">${dn}</div><div class="s">check what changed</div></div>`}
 if(!fu.length){const e=document.createElement('div');e.className='empty';e.textContent='No facility here has had a follow-up checklist yet, so there is no change to show. Baseline scores are on the State overview and District deep-dive.';b.appendChild(e);return}
 // slope chart
 const el=card(g,'w6','Baseline → latest, every facility followed up',`${fu.length} facilities · green = improved · red = dropped · dashed = band cut-offs`),w=W(el),h=380,m={l:44,r:44,t:14,b:26},y=d3.scaleLinear([0,1],[h-m.b,m.t]);
 const s=d3.select(el).html('').append('svg').attr('width',w).attr('height',h);[.6,.8].forEach(t=>s.append('line').attr('x1',m.l).attr('x2',w-m.r).attr('y1',y(t)).attr('y2',y(t)).attr('stroke','#D9D3CB').attr('stroke-dasharray','4 3'));
 s.append('g').attr('class','ax').attr('transform',`translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickFormat(d3.format('.0%')));
 s.append('text').attr('x',m.l).attr('y',h-6).style('font-weight','700').text('Baseline');s.append('text').attr('x',w-m.r).attr('y',h-6).attr('text-anchor','end').style('font-weight','700').text('Latest');
 fu.forEach(f=>{const c=f.chg>0.02?'#287F53':f.chg<-0.02?'#C2502A':'#9A948E';s.append('line').attr('x1',m.l+6).attr('x2',w-m.r-6).attr('y1',y(f.base.overall)).attr('y2',y(f.latest.overall)).attr('stroke',c).attr('stroke-width',1.6).attr('opacity',.7)
  .on('mousemove',e=>sT(e,`<b>${esc(f.facility)}</b><br>${P100(f.base.overall)} → ${P100(f.latest.overall)}`)).on('mouseleave',hT);
  [[m.l+6,f.base.overall],[w-m.r-6,f.latest.overall]].forEach(([x,v])=>s.append('circle').attr('cx',x).attr('cy',y(v)).attr('r',3).attr('fill',c))});
 [['High readiness',.9],['Moderate readiness',.7],['Low readiness',.3]].forEach(([k,v])=>s.append('text').attr('x',w-m.r+4).attr('y',y(v)).style('fill',BAND[k]).style('font-size','10.5px').text(k.split(' ')[0]));
 // transition matrix
 const tm=card(g,'w6','How facilities moved between bands','Rows = band at baseline · columns = band at latest visit');
 let t=`<table style="max-width:460px"><thead><tr><th>Baseline ↓ / Latest →</th>${BANDS.map(b=>`<th style="color:${BAND[b]}">${b}</th>`).join('')}<th>Total</th></tr></thead><tbody>`;
 BANDS.forEach(a=>{const r=fu.filter(f=>f.base.band===a);t+=`<tr><td style="font-weight:700;color:${BAND[a]}">${a}</td>${BANDS.map(b=>{const n=r.filter(f=>f.latest.band===b).length,up=BANDS.indexOf(b)<BANDS.indexOf(a),dn=BANDS.indexOf(b)>BANDS.indexOf(a);return `<td style="text-align:center;font:600 16px Poppins;background:${n?(up?'#E3F2EA':dn?'#FBE3D6':'#F7F5F2'):'#fff'}">${n||''}</td>`}).join('')}<td style="text-align:center">${r.length}</td></tr>`});
 const up=fu.filter(f=>BANDS.indexOf(f.latest.band)<BANDS.indexOf(f.base.band)).length,dn=fu.filter(f=>BANDS.indexOf(f.latest.band)>BANDS.indexOf(f.base.band)).length;
 tm.innerHTML=t+`</tbody></table><div class="note"><b style="color:var(--grn)">${up}</b> moved up a band · <b style="color:var(--red)">${dn}</b> moved down · ${fu.length-up-dn} stayed</div>`;
 const bd=card(g,'w6','Average change by district','Readiness points gained since baseline (facilities followed up)');
 hbar(bd,d3.groups(fu,f=>f.district).map(([k,v])=>({k,v:Math.round(d3.mean(v,f=>f.chg)*100)})).sort((a,b)=>b.v-a.v).map(d=>({...d,c:d.v>=0?'#287F53':'#C2502A'})),{L:120,fmt:v=>(v>=0?'+':'')+v+' pts'});
 const gi=gapItems(fu,'latest'),gb=gapItems(fu,'base'),ch=gi.map((x,i)=>({k:x.k,v:Math.round((gb[i].sh-x.sh)*100)})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v).slice(0,10);
 hbar(card(g,'w6','Gaps closed the most','Fall in share of facilities with the gap, baseline → latest (points)'),ch.map(d=>({...d,c:'#287F53'})),{L:200,fmt:v=>'−'+v+' pts'});
 const vt=card(g,'w12','Checklist visits by month','Earlier sheet and Kobo checklists together');const mo=d3.rollups(D.afhc.visits.filter(v=>fs.some(f=>f.facility===v.facility)),v=>v.length,v=>v.date.slice(0,7)).sort();
 vbars(vt,mo.map(([k,v])=>({k:new Date(k+'-01').toLocaleString('en-GB',{month:'short',year:'2-digit'}),v,c:k>=CUT.slice(0,7)?'#DD6E2C':'#287F53'})),{h:170})}
