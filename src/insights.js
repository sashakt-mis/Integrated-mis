// ===== INSIGHTS: government forums × AFHC readiness × follow-up items =====
const BAL={karra:'karrah',khuntisadar:'khunti',bangirposi:'bangriposi',gbnagar:'gopabandhunagar',jashipur:'jashipurjoshipur',khunta1:'khunta',muruda:'morada',rasgobindpur:'rasgovindpur',
 saraskna:'saraskana',shamakhunta:'samakhunta',jugsalaicumgolmuri:'golmuricumjugsalai',birsanagar:'golmuricumjugsalai',verno:'bharno',gumla:'gumlasadar',sadareastsinghbhum:'district',sadares:'district'};
const bkey=(d,b)=>{const n=String(b||'').toLowerCase().replace(/[^a-z0-9]/g,'');return d+'|'+(BAL[n]||n)};
const BF=['BLTF','BMR','FAC'],DF=['DHS','DCAH'];
const RESP=r=>{r=String(r||'');if(/MOIC|BPM|BDM|BAM|block|CHO|facility|counsell|ANM|MO\b/i.test(r))return 'BLTF / Block review';if(/CS|DPM|DPC|DC|district|DRCHO|ACMO|civil/i.test(r))return 'DHS / DCAH';if(/state|TSU|NHM|RKSK|MD/i.test(r))return 'State review';return 'Facility / AFHC review'};
const monthsUpTo=to=>{const out=[];let d=new Date('2026-08-01');const e=new Date(to.slice(0,7)+'-01');while(d<=e){out.push(d.toISOString().slice(0,7));d.setMonth(d.getMonth()+1)}return out};
const mlab=m=>new Date(m+'-01').toLocaleString('en-GB',{month:'short'});
const stOf=d=>d==='Mayurbhanj'?'Odisha':'Jharkhand';
function ins(){const el=$('t_in'),ssel=$('n_state')?$('n_state').value:'',dsel=$('n_dist')?$('n_dist').value:'',lsel=$('n_low')?$('n_low').value:'low';
 const dists=[...new Set(A.map(a=>a.dist))].filter(x=>x&&x!=='Not given'&&!/State/.test(x)&&(!ssel||stOf(x)===ssel)).sort();
 el.innerHTML=`<div class="filters"><div class="f"><label>State</label><select id="n_state"><option value="">All states</option><option>Jharkhand</option><option>Odisha</option></select></div><div class="f"><label>District</label><select id="n_dist"><option value="">All districts</option>${dists.map(d=>`<option>${esc(d)}</option>`).join('')}</select></div>
 <div style="flex:1;font-size:12.5px;color:var(--mut);min-width:240px">Are we present, prepared and following through in the government meetings that decide adolescent health: <b>BLTF, block health review, facility / AFHC review, DHS review (DC) and DCAH</b>? AFHC readiness shows where it matters most.</div></div>
 <div id="n_head" class="kpis" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))"></div><div class="grid" id="n_grid"></div>`;
 $('n_state').value=ssel;$('n_dist').value=dists.includes(dsel)?dsel:'';$('n_state').onchange=()=>{$('n_dist').value='';ins()};$('n_dist').onchange=ins;
 const d=$('n_dist').value,s=$('n_state').value,inD=x=>(!d||x===d)&&(!s||(/State/.test(x||'')?false:stOf(x)===s)),MO=monthsUpTo(D.meta.to),X=A.filter(a=>inD(a.dist)),FX=X.map(a=>({...a,fk:forumOf(a)})).filter(a=>a.fk),Mx=M.filter(m=>inD(m.district)),It=I.filter(i=>inD(i.district));
 const g=$('n_grid'),H=[];
 insVivid(g,{X,It,inD,FX,Mx,H});
 // ---------- A. rooms that matter ----------
 const fac=D.afhc?afPrep().fac.filter(f=>inD(f.district)):[];
 const blocks=[...d3.group(fac,f=>bkey(f.district,f.block))].map(([k,fs])=>({k,dist:fs[0].district,block:fs[0].block,worst:d3.min(fs,f=>f.latest.overall),fs}));
 const att=new Map();FX.filter(a=>BF.includes(a.fk)&&a.block).forEach(a=>{const k=bkey(a.dist,a.block)+'|'+a.date.slice(0,7)+'|'+a.fk;att.set(k,(att.get(k)||0)+1)});
 blocks.forEach(b=>{b.mon=MO.map(m=>BF.map(f=>att.get(b.k+'|'+m+'|'+f)||0));b.any=b.mon.filter(x=>d3.sum(x)).length;b.recent=b.mon.slice(-2).some(x=>d3.sum(x))});
 const low=blocks.filter(b=>b.worst<.6),rows=(lsel==='low'?low:blocks).sort((a,b)=>a.worst-b.worst);
 const cA=card(g,'w12','5 · Are we in the block meetings where AFHCs are weakest?',`Each row = a block with an assessed AFHC, weakest first (lowest facility score in the block) · squares = <span style="color:${FCOL.BLTF}">■</span> BLTF <span style="color:${FCOL.BMR}">■</span> block health review <span style="color:${FCOL.FAC}">■</span> facility / AFHC review attended that month · <b style="color:#B5432A">red name</b> = low readiness and no block meeting in the last 2 months`);
 const sel=document.createElement('div');sel.innerHTML=`<select id="n_low" style="margin-bottom:6px"><option value="low">Low-readiness blocks only (${low.length})</option><option value="all">All blocks with an assessed AFHC (${blocks.length})</option></select>`;cA.appendChild(sel);$('n_low').value=lsel;$('n_low').onchange=ins;
 if(rows.length){const w=Math.max(W(cA),520),L=Math.min(230,w*.34),R=70,cw=(w-L-R)/MO.length,rh=22,T=22,h=T+rows.length*rh+4,sq=Math.min(13,(cw-10)/3);
  const s=d3.select(cA).append('div').style('max-height','560px').style('overflow','auto').append('svg').attr('width',w).attr('height',h);
  MO.forEach((m,j)=>s.append('text').attr('x',L+j*cw+cw/2).attr('y',14).attr('text-anchor','middle').style('font-weight','700').text(mlab(m)+(m===MO[MO.length-1]?' (so far)':'')));
  s.append('text').attr('x',w-R/2).attr('y',14).attr('text-anchor','middle').style('font-weight','700').text('months');
  rows.forEach((b,i)=>{const y=T+i*rh,warn=b.worst<.6&&!b.recent;
   s.append('rect').attr('x',L-46).attr('y',y+3).attr('width',40).attr('height',rh-6).attr('rx',3).attr('fill',BAND[band(b.worst)]);
   s.append('text').attr('x',L-26).attr('y',y+rh/2+4).attr('text-anchor','middle').style('fill','#fff').style('font-weight','700').style('font-size','11px').text(P100(b.worst));
   s.append('text').attr('x',L-52).attr('y',y+rh/2+4).attr('text-anchor','end').style('fill',warn?'#B5432A':'#2B2B2B').style('font-weight',warn?'700':'400').text(`${b.block}, ${b.dist.replace(' Singhbhum',' S.')}`).append('title').text(b.fs.map(f=>`${f.facility}: ${P100(f.latest.overall)}`).join('\n'));
   b.mon.forEach((v,j)=>{const x0=L+j*cw+(cw-3*sq-6)/2;s.append('rect').attr('x',L+j*cw+2).attr('y',y+2).attr('width',cw-4).attr('height',rh-4).attr('rx',3).attr('fill',d3.sum(v)?'#F7F5F2':(b.worst<.6?'#FDF1E8':'#fff')).attr('stroke','#EEE');
    v.forEach((n,q)=>s.append('rect').attr('x',x0+q*(sq+3)).attr('y',y+(rh-sq)/2).attr('width',sq).attr('height',sq).attr('rx',2).attr('fill',n?FCOL[BF[q]]:'#fff').attr('stroke',n?'none':'#DDD6CC')
     .on('mousemove',e=>sT(e,`${esc(b.block)} · ${mlab(MO[j])}<br>${FORUM[BF[q]].lab}: ${n?n+' entr'+(n>1?'ies':'y'):'not attended / not logged'}`)).on('mouseleave',hT))});
   s.append('text').attr('x',w-R/2).attr('y',y+rh/2+4).attr('text-anchor','middle').style('font-weight','700').style('fill',b.any?'#2B2B2B':'#B5432A').text(`${b.any}/${MO.length}`)});
 }else cA.innerHTML+='<div class="empty">No blocks in this selection</div>';
 const lowNo=low.filter(b=>!b.recent);if(low.length)H.push({l:'Weak-AFHC blocks with no recent block meeting',v:`${lowNo.length} of ${low.length}`,s:`low-readiness blocks where we logged no BLTF, block review or facility review in the last 2 months${lowNo.length?': '+lowNo.slice(0,3).map(b=>esc(b.block)).join(', ')+(lowNo.length>3?'…':''):''}`});
 // ---------- B. district forum tracker ----------
 const cB=card(g,'w12','6 · District meetings: present, prepared, minuted, followed up?',`DHS review (monthly, chaired by the DC) and DCAH / DTF (quarterly) · <b>●</b> attended · <b>◯</b> prepared (brief, PPT or data put together in the 7 days before) · <b>✓</b> minuted · number = follow-up items raised · minutes and items are recorded from 1 Dec`);
 const DL=(d?[d]:dists),prep=X.filter(a=>a.subs.some(s=>/Meeting preparation/.test(s)));
 const cell=(dn,fk,m)=>{const at=FX.filter(a=>a.dist===dn&&a.fk===fk&&a.date.slice(0,7)===m),mr=Mx.filter(x=>x.district===dn&&FORUM[fk].plat.test(x.platform||'')&&x.date.slice(0,7)===m);
  const pr=at.some(a=>prep.some(p=>p.dist===dn&&p.date<=a.date&&(new Date(a.date)-new Date(p.date))/864e5<=7));return {n:at.length,prep:pr,min:mr.some(x=>x.mom&&!/Not prepared/i.test(x.mom)),items:d3.sum(mr,x=>x.items.length)}};
 {const w=Math.max(W(cB),560),L=230,R=90,cw=(w-L-R)/MO.length,rh=26,T=22,h=T+DL.length*2*rh+DL.length*6,s=d3.select(cB).append('div').style('overflow-x','auto').append('svg').attr('width',w).attr('height',h);
  MO.forEach((m,j)=>s.append('text').attr('x',L+j*cw+cw/2).attr('y',14).attr('text-anchor','middle').style('font-weight','700').text(mlab(m)));s.append('text').attr('x',w-R/2).attr('y',14).attr('text-anchor','middle').style('font-weight','700').text('regularity');
  let y=T,regD=[],regC=[];
  DL.forEach(dn=>{[['DHS','DHS / DC review'],['DCAH','DCAH / DTF']].forEach(([fk,lab],li)=>{
    s.append('text').attr('x',L-8).attr('y',y+rh/2+4).attr('text-anchor','end').style('font-weight',li?'400':'700').text(li?lab:`${dn.replace('East Singhbhum','E. Singhbhum').replace('West Singhbhum','W. Singhbhum')} · ${lab}`);
    const cs=MO.map(m=>cell(dn,fk,m));
    cs.forEach((c,j)=>{const cx=L+j*cw+cw/2,cy=y+rh/2;s.append('rect').attr('x',L+j*cw+2).attr('y',y+2).attr('width',cw-4).attr('height',rh-4).attr('rx',3).attr('fill',li?'#FAF7F3':'#fff').attr('stroke','#EEE');
     if(c.prep)s.append('circle').attr('cx',cx-12).attr('cy',cy).attr('r',8).attr('fill','none').attr('stroke',FCOL[fk]).attr('stroke-width',1.6);
     s.append('circle').attr('cx',cx-12).attr('cy',cy).attr('r',5).attr('fill',c.n?FCOL[fk]:'#fff').attr('stroke',c.n?'none':'#DDD6CC');
     if(c.min)s.append('text').attr('x',cx+2).attr('y',cy+4).style('fill','#287F53').style('font-weight','700').text('✓');
     if(c.items)s.append('text').attr('x',cx+14).attr('y',cy+4).style('font-weight','700').style('fill','#DD6E2C').text(c.items);
     s.append('rect').attr('x',L+j*cw+2).attr('y',y+2).attr('width',cw-4).attr('height',rh-4).attr('fill','transparent').on('mousemove',e=>sT(e,`<b>${esc(dn)} · ${lab} · ${mlab(MO[j])}</b><br>${c.n?'Attended':'Not attended / not logged'}${c.prep?' · prepared':''}${c.min?' · minuted':''}${c.items?' · '+c.items+' items':''}`)).on('mouseleave',hT)});
    const exp=fk==='DHS'?MO.length:Math.ceil(MO.length/3),got=fk==='DHS'?cs.filter(c=>c.n).length:new Set(MO.filter((m,j)=>cs[j].n).map(m=>Math.floor((+m.slice(5)-1)/3))).size;
    (fk==='DHS'?regD:regC).push({dn,got,exp});
    s.append('text').attr('x',w-R/2).attr('y',y+rh/2+4).attr('text-anchor','middle').style('font-weight','700').style('fill',got/exp>=.75?'#287F53':got?'#B07A1B':'#B5432A').text(`${got}/${exp} ${fk==='DHS'?'months':'qtrs'}`);
    y+=rh});y+=6});
  const dz=regD.filter(r=>!r.got);H.push({l:'DHS reviews (DC-chaired) attended',v:`${d3.sum(regD,r=>r.got)} of ${d3.sum(regD,r=>r.exp)}`,s:`district-months since August${dz.length?' · never logged in '+dz.map(r=>esc(r.dn)).join(', '):''}`})}
 // ---------- C. meeting to action chain ----------
 const cC=card(g,'w6','7 · From meeting to action (since 1 Dec)','How far each forum meeting travels: attended → minuted → items raised → tagged to the next meeting → reviewed there → closed');
 const fsel=document.createElement('div');fsel.innerHTML=`<select id="n_ff" style="margin-bottom:6px"><option value="">All five forums</option>${[...BF,...DF].map(k=>`<option value="${k}">${FORUM[k].lab}</option>`).join('')}</select>`;cC.appendChild(fsel);
 const drawC=()=>{const fk=$('n_ff').value,ks=fk?[fk]:[...BF,...DF],since=FX.filter(a=>a.date>=CUT&&ks.includes(a.fk)),mr=Mx.filter(m=>ks.some(k=>FORUM[k].plat.test(m.platform||''))),iids=new Set(mr.flatMap(m=>m.items)),its=It.filter(i=>iids.has(i.id));
  const steps=[['Attended (activity entries)',since.length],['Meeting record filled',mr.length],['Minutes drafted or issued',mr.filter(m=>m.mom&&!/Not prepared/i.test(m.mom)).length],['Follow-up items raised',its.length],['Items tagged to a next meeting',its.filter(i=>(i.forums||[]).some(f=>!/No follow-up/i.test(f))).length],['Earlier items reviewed at a meeting',d3.sum(mr,m=>m.prev)],['Items closed',its.filter(i=>i.status==='Closed').length+d3.sum(mr,m=>m.prev_done)]];
  const box=cC.querySelector('.chain')||cC.appendChild(Object.assign(document.createElement('div'),{className:'chain'}));
  hbar(box,steps.map(([k,v],i)=>({k,v,c:d3.interpolateRgb('#26364D','#DD6E2C')(i/6)})),{L:210,bh:20});
  const brk=steps.findIndex((s,i)=>i>0&&s[1]===0);d3.select(box).append('div').attr('class','note').html(brk>0?`Chain breaks at <b>${steps[brk][0].toLowerCase()}</b>.`:'Every step has at least one entry; watch the drop between steps.')};
 $('n_ff').onchange=drawC;drawC();
 {const mr=Mx.filter(m=>[...BF,...DF].some(k=>FORUM[k].plat.test(m.platform||''))),wi=mr.filter(m=>m.items.length);H.push({l:'Forum meetings that produced follow-up items',v:`${wi.length} of ${mr.length}`,s:'recorded forum meetings since 1 Dec with at least one item logged for the next meeting'})}
 // ---------- F. old items not on any agenda ----------
 const stuck=It.filter(i=>i.status!=='Closed'&&days(i)>=60&&!forumsOf(i).length),fl=['BLTF / Block review','Facility / AFHC review','DHS / DCAH','State review'];
 const cF=card(g,'w6','8 · Old items waiting for a meeting',`${stuck.length} items open 60+ days and not tagged to any forum · where each should go, from who is responsible · generate that forum's PDF pack to table them`);
 const sd=[...new Set(stuck.map(i=>i.district))].filter(Boolean).sort();
 cF.innerHTML+=stuck.length?`<table><thead><tr><th>District</th>${fl.map(f=>`<th style="text-align:center">${f}</th>`).join('')}</tr></thead><tbody>${sd.map(x=>{const r=stuck.filter(i=>i.district===x);return `<tr><td>${esc(x.replace('State-Level (All Districts)','State level'))}</td>${fl.map(f=>{const n=r.filter(i=>RESP(i.role)===f).length;return `<td style="text-align:center;font-weight:700;background:${n?d3.interpolateRgb('#FFF','#F2B48E')(Math.min(1,n/30)):'#fff'}">${n||''}</td>`}).join('')}</tr>`}).join('')}</tbody></table>`:'<div class="empty">None</div>';
 if(stuck.length){const top=d3.rollups(stuck,v=>v.length,i=>RESP(i.role)).sort((a,b)=>b[1]-a[1])[0];H.push({l:'Old items not on any agenda',v:stuck.length,s:`open 60+ days, no forum tag · most belong at ${top[0]} (${top[1]})`})}
 // ---------- D. escalation ladder ----------
 const lf=fac.filter(f=>f.latest.band==='Low readiness').sort((a,b)=>a.latest.overall-b.latest.overall);
 const cD=card(g,'w12','9 · Low-readiness AFHCs: has the gap climbed the ladder?','Each step must happen for a stuck facility gap to reach someone who can fix it · ● done ○ not yet · steps 1–2 use the block, steps 3–4 the district, all since the facility\'s latest checklist');
 if(lf.length){const st=['Block / facility meeting attended','Issue logged for the block','Item tagged to DHS / DCAH','DHS / DCAH attended'];
  const R=lf.map(f=>{const k=bkey(f.district,f.block),since=f.latest.date,bi=It.filter(i=>bkey(i.district,i.block)===k);
   return {f,s:[FX.some(a=>BF.includes(a.fk)&&a.block&&bkey(a.dist,a.block)===k&&a.date>=since),bi.some(i=>(i.raised||'')>=since),bi.some(i=>(i.forums||[]).some(x=>/DCAH|DHS|CS \/ DC/.test(x))),FX.some(a=>DF.includes(a.fk)&&a.dist===f.district&&a.date>=since)]}});
  const done=R.map(r=>r.s.filter(Boolean).length);
  cD.innerHTML+=`<div class="tw" style="max-height:420px"><table><thead><tr><th>Facility</th><th>Readiness</th><th>Last checklist</th>${st.map((x,i)=>`<th style="text-align:center">${i+1}. ${x}</th>`).join('')}</tr></thead><tbody>${R.map(r=>`<tr><td><b>${esc(r.f.facility)}</b><br><span style="color:var(--mut)">${esc(r.f.block)}, ${esc(r.f.district)}</span></td><td style="color:${BAND['Low readiness']};font-weight:700">${P100(r.f.latest.overall)}</td><td>${fmt(r.f.latest.date)}</td>${r.s.map(v=>`<td style="text-align:center;font-size:18px;color:${v?'#287F53':'#C9C3BB'}">${v?'●':'○'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  H.push({l:'Low-readiness AFHCs with no step taken',v:`${done.filter(x=>x===0).length} of ${lf.length}`,s:`no block meeting, item, tag or district meeting since their last checklist · ${done.filter(x=>x===4).length} have all four steps`})}
 else cD.innerHTML+='<div class="empty">No low-readiness AFHCs in this selection</div>';
 // ---------- E. district scorecard ----------
 const SD=dists.filter(x=>inD(x));
 const rows2=SD.map(x=>{const a=A.filter(v=>v.dist===x),fx=FX.filter(v=>v.dist===x),it=I.filter(i=>i.district===x),cl=it.filter(i=>i.status==='Closed'),ff=fac.filter(f=>f.district===x),fu=ff.filter(f=>f.n>1);
  const bm=new Set(fx.filter(v=>BF.includes(v.fk)).map(v=>v.block+'|'+v.date.slice(0,7))).size;
  return {x,dhs:new Set(fx.filter(v=>v.fk==='DHS').map(v=>v.date.slice(0,7))).size,dcah:new Set(fx.filter(v=>v.fk==='DCAH').map(v=>Math.floor((+v.date.slice(5,7)-1)/3))).size,bm,
   mt:M.filter(m=>m.district===x).length,open:it.length-cl.length,rate:it.length?cl.length/it.length:null,rd:ff.length?d3.mean(ff,f=>f.latest.overall):null,ch:fu.length?d3.mean(fu,f=>f.chg):null,lo:ff.filter(f=>f.latest.band==='Low readiness').length,nfac:ff.length}});
 const cE=card(g,'w12','10 · District scorecard: meetings, follow-through and AFHC readiness side by side','Since August · colour shows where each district stands relative to the others');
 const col=(v,arr,hi=true)=>{if(v==null)return '';const a=arr.filter(x=>x!=null),mn=d3.min(a),mx=d3.max(a);if(mx===mn)return '';const t=(v-mn)/(mx-mn);return `background:${d3.interpolateRgb('#FBE3D6','#E3F2EA')(hi?t:1-t)}`},cl=k=>rows2.map(r=>r[k]);
 cE.innerHTML+=`<div class="tw"><table><thead><tr><th>District</th><th>DHS review months</th><th>DCAH quarters</th><th>Block meeting block-months</th><th>Meeting records</th><th>Open items</th><th>Closed %</th><th>AFHC readiness</th><th>Change since baseline</th><th>Low-readiness AFHCs</th></tr></thead><tbody>${rows2.map(r=>`<tr>
 <td><b>${esc(r.x)}</b></td><td style="${col(r.dhs,cl('dhs'))}">${r.dhs} of ${MO.length}</td><td style="${col(r.dcah,cl('dcah'))}">${r.dcah} of ${Math.ceil(MO.length/3)}</td><td style="${col(r.bm,cl('bm'))}">${r.bm}</td><td>${r.mt}</td><td style="${col(r.open,cl('open'),false)}">${r.open}</td>
 <td style="${col(r.rate,cl('rate'))}">${P100(r.rate)}</td><td style="${col(r.rd,cl('rd'))}">${P100(r.rd)}</td><td style="${col(r.ch,cl('ch'))}">${r.ch==null?'–':(r.ch>=0?'+':'')+Math.round(r.ch*100)+' pts'}</td><td style="${col(r.lo,cl('lo'),false)}">${r.nfac?r.lo+' of '+r.nfac:'–'}</td></tr>`).join('')}</tbody></table></div>
 <div class="note">Meetings are counted from activity entries (BLTF, block review, facility review, DHS / DC review, DCAH / DTF sub-activities). A meeting attended but not logged shows as missed.</div>`;
 $('n_head').innerHTML=H.slice(0,8).map(h=>`<div class="kpi" style="border-left-color:var(--navy)"><div class="l">${h.l}</div><div class="v" style="font-size:22px">${h.v}</div><div class="s" style="font-size:12.5px;color:var(--txt)">${h.s}</div></div>`).join('')}
// ===== vivid system views (top of Insights) =====
const CGRP=[['Government forums','#2F6DB5',/Fora Participation|DTF\/DCAH\/BLTF/],['Government one-to-one','#3A9DA8',/Govt Engagement|Advocacy|School-System/],
 ['AFHC & facilities','#DD6E2C',/AFHC/],['Training & events','#8E5EA2',/Capacity building|Workshops/],['Data & HMIS','#287F53',/Data /],
 ['Partners & community','#E0A33A',/Partner|Community|HPSR|HPSLE/],['Internal, planning & other','#9A948E',/./]];
const cgrp=c=>CGRP.findIndex(g=>g[2].test(c||''));
const wkOf=s=>{const d=new Date(s+'T00:00:00'),k=(d.getDay()+6)%7;d.setDate(d.getDate()-k);return d.toISOString().slice(0,10)};
function insVivid(g,ctx){const {X,It,inD,FX,Mx}=ctx,H=ctx.H;
 // ---- 1. where our time goes: streamgraph ----
 {const c=card(g,'w12','1 · Where does the team\'s time go, week by week?','Share of logged activities by type of work, per week since August. A thick blue band = time in the rooms where government decides; a thick grey band = time on internal work. Hover for the week.');
  const lg=document.createElement('div');lg.className='legend';lg.innerHTML=CGRP.map(x=>`<span><span style="display:inline-block;width:11px;height:11px;border-radius:2px;background:${x[1]};margin-right:4px"></span>${x[0]}</span>`).join('');c.appendChild(lg);
  const wks=[...new Set(X.map(a=>wkOf(a.date)))].sort().filter(w=>w>='2026-08-01'),rows=wks.map(w=>{const r={w};CGRP.forEach((_,i)=>r[i]=0);X.filter(a=>wkOf(a.date)===w).forEach(a=>r[cgrp(a.cat)]++);r.t=d3.sum(CGRP,(_,i)=>r[i]);return r}).filter(r=>r.t>=3);
  if(rows.length>2){const w=Math.max(W(c),560),h=300,m={l:42,r:12,t:10,b:26},keys=CGRP.map((_,i)=>i),st=d3.stack().keys(keys).offset(d3.stackOffsetExpand).order(d3.stackOrderNone)(rows);
   const x=d3.scaleTime(d3.extent(rows,r=>new Date(r.w)),[m.l,w-m.r]),y=d3.scaleLinear([0,1],[h-m.b,m.t]),ar=d3.area().curve(d3.curveCatmullRom.alpha(.5)).x(d=>x(new Date(d.data.w))).y0(d=>y(d[0])).y1(d=>y(d[1]));
   const s=d3.select(c).append('svg').attr('width',w).attr('height',h);
   s.selectAll('path').data(st).join('path').attr('d',ar).attr('fill',d=>CGRP[d.key][1]).attr('opacity',.92).attr('stroke','#fff').attr('stroke-width',.6);
   s.append('g').attr('transform',`translate(0,${h-m.b})`).call(d3.axisBottom(x).ticks(d3.timeMonth.every(1)).tickFormat(d3.timeFormat('%b'))).call(a=>a.select('.domain').remove());
   s.append('g').attr('transform',`translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickFormat(d3.format('.0%'))).call(a=>a.select('.domain').remove());
   const cut=x(new Date(CUT));if(cut>m.l&&cut<w-m.r){s.append('line').attr('x1',cut).attr('x2',cut).attr('y1',m.t).attr('y2',h-m.b).attr('stroke','#26364D').attr('stroke-dasharray','4,3');s.append('text').attr('x',cut+4).attr('y',m.t+12).style('font-weight','700').style('fill','#26364D').style('font-size','11px').text('integrated form')}
   const hv=s.append('line').attr('y1',m.t).attr('y2',h-m.b).attr('stroke','#fff').attr('stroke-width',2).style('display','none');
   s.append('rect').attr('x',m.l).attr('y',m.t).attr('width',w-m.l-m.r).attr('height',h-m.t-m.b).attr('fill','transparent').on('mousemove',e=>{const [px]=d3.pointer(e),t=x.invert(px),r=rows.reduce((a,b)=>Math.abs(new Date(b.w)-t)<Math.abs(new Date(a.w)-t)?b:a);hv.attr('x1',x(new Date(r.w))).attr('x2',x(new Date(r.w))).style('display',null);
    sT(e,`<b>Week of ${fmt(r.w)}</b> · ${r.t} activities<br>`+CGRP.map((g,i)=>r[i]?`<span style="color:${g[1]}">■</span> ${g[0]}: ${r[i]} (${pct(r[i],r.t)})`:'').filter(Boolean).join('<br>'))}).on('mouseleave',()=>{hT();hv.style('display','none')});
   const tot=d3.sum(rows,r=>r.t),gov=d3.sum(rows,r=>r[0]),intl=d3.sum(rows,r=>r[6]),last4=rows.slice(-4),gov4=d3.sum(last4,r=>r[0])/Math.max(1,d3.sum(last4,r=>r.t));
   H.push({l:'Time in government forums',v:pct(gov,tot),s:`of logged activities since August; last 4 weeks ${Math.round(gov4*100)}% · internal, planning & other ${pct(intl,tot)}`})
  }else c.innerHTML+='<div class="empty">Not enough weeks in this selection</div>'}
 // ---- 2. effort vs need ----
 {const c=card(g,'w6','2 · Is our presence where the need is?','Each bubble = a block with an assessed AFHC. Left = weaker AFHC readiness; up = more officer-days in the block (last 90 days). Bubble size = AFHCs assessed. The shaded corner is high need, little presence.');
  const fac=D.afhc?afPrep().fac.filter(f=>inD(f.district)):[],to=new Date(D.meta.to),from=new Date(to-90*864e5).toISOString().slice(0,10);
  const od=new Map();X.filter(a=>a.date>=from&&a.block&&!/State|District/.test(a.level)).forEach(a=>{const k=bkey(a.dist,a.block);(od.get(k)||od.set(k,new Set()).get(k)).add(a.off+a.date)});
  const bl=[...d3.group(fac,f=>bkey(f.district,f.block))].map(([k,fs])=>({k,dist:fs[0].district,block:fs[0].block,r:d3.mean(fs,f=>f.latest.overall),n:fs.length,e:(od.get(k)||new Set()).size}));
  if(bl.length){const w=Math.max(W(c),300),h=330,m={l:40,r:14,t:14,b:34},dl=[...new Set(bl.map(b=>b.dist))].sort(),dc=d3.scaleOrdinal(dl,PAL);
   const x=d3.scaleLinear([Math.min(.3,d3.min(bl,b=>b.r)-.05),1],[m.l,w-m.r]),ymax=Math.max(4,d3.max(bl,b=>b.e)),y=d3.scaleSqrt([0,ymax*1.08],[h-m.b-12,m.t]),med=d3.median(bl,b=>b.e)||1,rr=d3.scaleSqrt([1,d3.max(bl,b=>b.n)],[6,16]);
   const s=d3.select(c).append('svg').attr('width',w).attr('height',h);
   s.append('rect').attr('x',m.l).attr('y',y(med)).attr('width',x(.6)-m.l).attr('height',h-m.b-y(med)).attr('fill','#FBE3D6');
   s.append('text').attr('x',m.l+6).attr('y',y(med)+14).style('fill','#93401A').style('font-weight','700').style('font-size','11.5px').text('high need · little presence');
   s.append('rect').attr('x',x(.8)).attr('y',m.t).attr('width',w-m.r-x(.8)).attr('height',y(med)-m.t).attr('fill','#EEF3F8');
   s.append('text').attr('x',x(.8)+5).attr('y',m.t+12).attr('text-anchor','start').style('fill','#26364D').style('font-size','11px').text('ready · much presence');
   s.append('line').attr('x1',x(.6)).attr('x2',x(.6)).attr('y1',m.t).attr('y2',h-m.b).attr('stroke','#C2502A').attr('stroke-dasharray','3,3');
   s.append('line').attr('x1',m.l).attr('x2',w-m.r).attr('y1',y(med)).attr('y2',y(med)).attr('stroke','#9A948E').attr('stroke-dasharray','3,3');
   s.append('g').attr('transform',`translate(0,${h-m.b})`).call(d3.axisBottom(x).ticks(5).tickFormat(d3.format('.0%')));s.append('g').attr('transform',`translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5));
   s.append('text').attr('x',(m.l+w-m.r)/2).attr('y',h-2).attr('text-anchor','middle').style('fill','var(--mut)').style('font-size','11px').text('AFHC readiness (average, latest checklist)');
   s.append('text').attr('transform',`translate(11,${(m.t+h-m.b)/2}) rotate(-90)`).attr('text-anchor','middle').style('fill','var(--mut)').style('font-size','11px').text('officer-days in block');
   const nodes=bl.map(b=>({...b,x:x(b.r),y:y(b.e),tx:x(b.r),ty:y(b.e)}));d3.forceSimulation(nodes).force('x',d3.forceX(d=>d.tx).strength(.6)).force('y',d3.forceY(d=>d.ty).strength(.6)).force('c',d3.forceCollide(d=>rr(d.n)+1.5)).stop().tick(120);
   s.selectAll('circle.b').data(nodes).join('circle').attr('class','b').attr('cx',d=>d.x).attr('cy',d=>d.y).attr('r',d=>rr(d.n)).attr('fill',d=>dc(d.dist)).attr('fill-opacity',.85).attr('stroke','#fff').attr('stroke-width',1.5)
    .on('mousemove',(e,d)=>sT(e,`<b>${esc(d.block)}</b>, ${esc(d.dist)}<br>AFHC readiness ${P100(d.r)} (${d.n} assessed)<br>${d.e} officer-days in the last 90 days`)).on('mouseleave',hT);
   const hot=nodes.filter(d=>d.r<.6&&d.e<med),lab=[];[...hot].sort((a,b)=>a.r-b.r).forEach(d=>{if(lab.length<6&&!lab.some(l=>Math.abs(l.y-d.y)<13&&Math.abs(l.x-d.x)<80))lab.push(d)});s.selectAll('text.hl').data(lab).join('text').attr('class','hl').attr('x',d=>d.x+rr(d.n)+3).attr('y',d=>d.y+4).style('font-size','11px').style('font-weight','700').style('fill','#93401A').text(d=>d.block);
   const lg=document.createElement('div');lg.className='legend';lg.innerHTML=dl.map(d=>`<span><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${dc(d)};margin-right:4px"></span>${esc(d)}</span>`).join('');c.appendChild(lg);
   H.push({l:'Weak-AFHC blocks with little presence',v:`${hot.length} of ${bl.filter(b=>b.r<.6).length}`,s:`low-readiness blocks with fewer officer-days than the median block${hot.length?': '+hot.slice(0,3).map(b=>esc(b.block)).join(', '):''}`})
  }else c.innerHTML+='<div class="empty">No assessed AFHCs in this selection</div>'}
 // ---- 3. follow-through river ----
 {const c=card(g,'w6','3 · How much of what we hear becomes action?','Since 1 Dec, from meeting records to follow-up items. Each band narrows where something is lost: a meeting with no minutes, a meeting that produced no item, an item not yet moving. (Items include those from trainings and AFHC checklists.)');
  const at=FX.filter(a=>a.date>=CUT&&[...BF,...DF].includes(a.fk)).length,mr=Mx.filter(m=>m.date>=CUT),mm=mr.filter(m=>m.mom&&!/Not prepared/i.test(m.mom)).length,its=It.filter(i=>i.src==='new'),mv=its.filter(i=>i.status!=='Open').length,cl=its.filter(i=>i.status==='Closed').length;
  const wi=mr.filter(m=>m.items.length).length,st=[{l:'Meetings recorded',u:'meetings',v:mr.length,c:'#2F6DB5'},{l:'Minutes drafted or issued',u:'meetings',v:mm,c:'#3A9DA8'},{l:'Produced follow-up items',u:'meetings',v:wi,c:'#287F53'},{l:'Follow-up items raised',u:'items',v:its.length,c:'#E0A33A'},{l:'Items moving (in process)',u:'items',v:mv,c:'#DD6E2C'},{l:'Items closed',u:'items',v:cl,c:'#C2502A'}];
  const w=Math.max(W(c),300),h=330,P=28,bw=Math.min(50,(w-2*P)/st.length*.42),gap=(w-2*P-bw*st.length)/(st.length-1),mx=Math.max(1,...st.map(s=>s.v)),hy=d3.scaleLinear([0,mx],[4,h-110]),mid=150;
  const s=d3.select(c).append('svg').attr('width',w).attr('height',h);
  st.forEach((d,i)=>{const x0=P+i*(bw+gap),hh=hy(d.v);if(i===3){s.append('line').attr('x1',x0-gap/2).attr('x2',x0-gap/2).attr('y1',20).attr('y2',h-70).attr('stroke','#C9C1B6').attr('stroke-dasharray','3,3')}
   if(i<st.length-1){const n=st[i+1],x1=x0+bw+gap,h1=hy(n.v);s.append('path').attr('d',`M${x0+bw},${mid-hh/2} C${x0+bw+gap/2},${mid-hh/2} ${x1-gap/2},${mid-h1/2} ${x1},${mid-h1/2} L${x1},${mid+h1/2} C${x1-gap/2},${mid+h1/2} ${x0+bw+gap/2},${mid+hh/2} ${x0+bw},${mid+hh/2}Z`).attr('fill',d.c).attr('opacity',.28);}
   s.append('rect').attr('x',x0).attr('y',mid-hh/2).attr('width',bw).attr('height',hh).attr('rx',4).attr('fill',d.c);
   s.append('text').attr('x',x0+bw/2).attr('y',mid-hh/2-6).attr('text-anchor','middle').style('font-weight','700').style('font-size','15px').style('fill',d.c).text(d.v);
   const t=s.append('text').attr('x',x0+bw/2).attr('y',h-62).attr('text-anchor','middle').style('font-size','11px');d.l.split(' ').reduce((a,wd)=>{const l=a[a.length-1];(l+' '+wd).length>12&&l?a.push(wd):a[a.length-1]=(l?l+' ':'')+wd;return a},['']).forEach((ln,k)=>t.append('tspan').attr('x',x0+bw/2).attr('dy',k?13:0).style('font-weight','600').text(ln));
   s.append('text').attr('x',x0+bw/2).attr('y',h-8).attr('text-anchor','middle').style('font-size','10px').style('fill','var(--dim)').text(d.u)});
  H.push({l:'Follow-up items moving (since 1 Dec)',v:`${mv} of ${its.length}`,s:`${cl} closed · of ${mr.length} meetings recorded, ${mm} have minutes and ${wi} produced items`})}
 // ---- 4. the long tail: open items ageing ----
 {const c=card(g,'w12','4 · The long tail: how long have open items waited?','Every dot is an open or in-process follow-up item, placed by days since it was raised. Colour = the meeting where it should be pushed next (tagged, or judged from who is responsible); a larger dot = high priority. The further right, the more an item needs a decision, not another reminder.');
  const to=new Date(D.meta.to),op=It.filter(i=>i.status!=='Closed'&&i.raised).map(i=>{const k=forumsOf(i)[0],grp=k?({BLTF:'BLTF / Block review',BMR:'BLTF / Block review',DHS:'DHS / DCAH',DCAH:'DHS / DCAH',FAC:'Facility / AFHC review',STATE:'State review'})[k]:RESP(i.role);return {...i,age:Math.max(0,Math.round((to-new Date(i.raised))/864e5)),grp}});
  if(op.length){const grps=[...new Set(op.map(o=>o.grp))].sort(),gc=k=>({'BLTF / Block review':'#287F53','DHS / DCAH':'#2F6DB5','Facility / AFHC review':'#DD6E2C','State review':'#8E5EA2'})[k]||'#9A948E';
   const w=Math.max(W(c),560),h=260,m={l:14,r:14,t:16,b:30},x=d3.scaleLinear([0,Math.max(30,d3.max(op,o=>o.age))],[m.l,w-m.r]),cy=(h-m.b+m.t)/2;
   const s=d3.select(c).append('svg').attr('width',w).attr('height',h);
   [[30,'#FFF3D6','1–2 months'],[60,'#FBE3D6','over 2 months']].forEach(([d,f,l],k)=>{const x0=x(d),x1=k?w-m.r:x(60);if(x0<w-m.r){s.append('rect').attr('x',x0).attr('y',m.t).attr('width',Math.max(0,x1-x0)).attr('height',h-m.b-m.t).attr('fill',f);s.append('text').attr('x',x0+5).attr('y',m.t+12).style('font-size','11px').style('fill','var(--mut)').text(l)}});
   s.append('g').attr('transform',`translate(0,${h-m.b})`).call(d3.axisBottom(x).ticks(8).tickFormat(d=>d+' d'));
   const nodes=op.map(o=>({...o,x:x(o.age),y:cy,r:o.priority==='High'?5.5:3.4}));d3.forceSimulation(nodes).force('x',d3.forceX(d=>x(d.age)).strength(1)).force('y',d3.forceY(cy).strength(.06)).force('c',d3.forceCollide(d=>d.r+.7)).stop().tick(160);
   nodes.forEach(n=>n.y=Math.max(m.t+n.r,Math.min(h-m.b-n.r,n.y)));
   s.selectAll('circle').data(nodes).join('circle').attr('cx',d=>d.x).attr('cy',d=>d.y).attr('r',d=>d.r).attr('fill',d=>gc(d.grp)).attr('fill-opacity',.85).attr('stroke',d=>d.priority==='High'?'#26364D':'none')
    .on('mousemove',(e,d)=>sT(e,`<b>${esc(d.id)}</b> · ${esc(d.district||'')} ${esc(d.block||'')}<br>${esc(d.issue||'')}<br><span style="color:#9A948E">${d.age} days · ${esc(d.status)} · ${esc(d.grp)}</span>`)).on('mouseleave',hT);
   const md=d3.median(op,o=>o.age);s.append('line').attr('x1',x(md)).attr('x2',x(md)).attr('y1',m.t).attr('y2',h-m.b).attr('stroke','#26364D').attr('stroke-width',1.5);s.append('text').attr('x',x(md)+4).attr('y',h-m.b-6).style('font-weight','700').style('font-size','11px').style('fill','#26364D').text(`half wait over ${Math.round(md)} days`);
   const lg=document.createElement('div');lg.className='legend';lg.innerHTML=grps.map(gk=>`<span><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${gc(gk)};margin-right:4px"></span>${esc(gk)}</span>`).join('')+'<span>○ larger, outlined = high priority</span>';c.appendChild(lg);
   H.push({l:'Open items waiting over 2 months',v:`${op.filter(o=>o.age>60).length} of ${op.length}`,s:`half of all open items have waited over ${Math.round(md)} days`})
  }else c.innerHTML+='<div class="empty">No open items in this selection</div>'}
}
