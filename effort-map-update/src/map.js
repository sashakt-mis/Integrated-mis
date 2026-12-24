// ===== EFFORT MAP: one equal panel per district, geographic layout, share-of-own-effort =====
const PANELS=[['Gumla',1,1],['Ranchi',1,2],['Pakur',1,3],['__locator',2,1],['Khunti',2,2],['__legend',2,3],['West Singhbhum',3,1],['East Singhbhum',3,2],['__table',3,3],['Mayurbhanj',4,2]];
const LV=[['Block','Block office'],['Facility','Facility'],['AAM / HWC (sub-centre)','AAM / HWC'],['Community (village / school / AWC)','Community']];
const LVC={'Block':'#287F53','Facility':'#DD6E2C','AAM / HWC (sub-centre)':'#E0A33A','Community (village / school / AWC)':'#C2502A'};
const workdays=(f,t)=>{let n=0,d=new Date(f);const e=new Date(t);while(d<=e){if(d.getDay()!==0)n++;d.setDate(d.getDate()+1)}return Math.max(1,n)};
const STATE_STAFF=['Nausad Akhtar','Pranaw Kumar','Parikshit Munda'];
function homeDistricts(){const m={};d3.rollups(A.filter(a=>!/State|Not given/.test(a.dist)&&!STATE_STAFF.includes(a.off)),v=>d3.rollups(v,x=>x.length,a=>a.dist).sort((a,b)=>b[1]-a[1])[0][0],a=>a.off).forEach(([o,d])=>m[o]=d);return m}
function mp(){const t0=$('p_to').value||D.meta.to,d90=new Date(t0+'T00:00:00Z');d90.setUTCDate(d90.getUTCDate()-90);const f=$('p_from').value||[D.meta.from,d90.toISOString().slice(0,10)].sort()[1],t=$('p_to').value||D.meta.to,metric=$('p_metric').value,donut=($('p_donut')||{}).value||'type',X=A.filter(a=>a.date>=f&&a.date<=t);
 const home=homeDistricts(),offN=dn=>Object.values(home).filter(x=>x===dn).length||1,wd=workdays(f,t);
 const norm=x=>String(x||'').toLowerCase().replace(/[^a-z]/g,''),al={verno:'bharno',gumla:'gumlasadar',dumri:'dumari',pakaur:'pakursadar',litipara:'littipara',pakuria:'pakuriya',chakradharpur:'ckp',chaibasa:'sadarchaibasa',jhinkpani:'jhunkpani',goilkera:'goelkera',majhgaon:'manjhgaon',noamundi:'nouamundi',bandgaon:'bandhgaon',erkitamarii:'arki',karra:'karrah',baharagora:'baharagoda'};
 const scoped=D.scope&&D.scope!=='all',PN=scoped?[[D.scope,1,1],['__legend',1,2]]:PANELS;
 const DIST=PN.map(p=>p[0]).filter(x=>!x.startsWith('__')&&x!=='Ranchi');
 const stat={};DIST.forEach(dn=>{const v=X.filter(a=>a.dist===dn),blk=new Map(),hq={n:0,days:new Set()};
  v.forEach(a=>{if(!a.block||/^District/i.test(a.block)||a.level==='District'||a.level==='State'){hq.n++;hq.days.add(a.date);return}const k=norm(a.block);if(!blk.has(k))blk.set(k,{name:a.block,n:0,lv:{},rows:[],days:new Set()});const b=blk.get(k);b.n++;b.days.add(a.date);b.lv[a.level]=(b.lv[a.level]||0)+1;b.rows.push(a)});
  stat[dn]={n:v.length,blk,hq,off:offN(dn),field:v.filter(a=>/Facility|AAM|Community/.test(a.level)).length}});
 // who did the work: each district officer alone, both together (same block, same day), or someone else (state team / visitors)
 const DOFF={};DIST.forEach(dn=>DOFF[dn]=Object.keys(home).filter(o=>home[o]===dn).sort());
 const OC=['#2F6FD0','#E07B39'],JC='#7B52C7',XC='#B9B2A8';
 DIST.forEach(dn=>{const v=X.filter(a=>a.dist===dn),cnt=d3.rollup(v,x=>x.length,a=>a.off);DOFF[dn].sort((p,q)=>(cnt.get(q)||0)-(cnt.get(p)||0));const offs=DOFF[dn];
  const place=a=>(!a.block||/^District/i.test(a.block)||a.level==='District'||a.level==='State')?'HQ':norm(a.block);
  const S=stat[dn];S.who={joint:0,other:0};offs.forEach(o=>S.who[o]=0);S.jointDays=new Set();
  S.blk.forEach(b=>{b.who={joint:0,other:0};offs.forEach(o=>b.who[o]=0)});
  d3.group(v,a=>a.date+'|'+place(a)).forEach((rs,key)=>{const present=new Set(rs.map(a=>a.off).filter(o=>offs.includes(o))),together=offs.length>1&&present.size>1&&!key.endsWith('|HQ');if(together)S.jointDays.add(key);
   const ks=together?['joint']:[...present];if(rs.some(a=>!offs.includes(a.off)))ks.push('other');const p=key.slice(11);   // one count per person-type per day per place
   ks.forEach(k=>{S.who[k]++;if(p!=='HQ'&&S.blk.get(p))S.blk.get(p).who[k]++})})});
 const whoKeys=dn=>[...DOFF[dn],'joint','other'],whoCol=(dn,k)=>k==='joint'?JC:k==='other'?XC:OC[DOFF[dn].indexOf(k)]||OC[0],whoLab=k=>k==='joint'?'Same block, same day':k==='other'?'Others (state team, visits)':k;
 const months=Math.max(1,(new Date(t)-new Date(f))/864e5+1)/30.4;
 // effort is counted in days: a block gets one count per date, however many entries were logged there that day
 DIST.forEach(dn=>{const S=stat[dn];S.blk.forEach(b=>b.d=b.days.size);S.hq.d=S.hq.days.size;S.dd=S.hq.d+d3.sum([...S.blk.values()],b=>b.d)});
 const val=(n,dn)=>metric==='share'?n/Math.max(1,stat[dn].dd):metric==='rate'?n/(stat[dn].off*wd):n/months;
 // one colour scale for every district: in "Number of entries", 20 entries in a block in one district is always darker than 10 in another
 const allN=DIST.flatMap(dn=>[...stat[dn].blk.values()].map(b=>b.d)).sort(d3.ascending),NMAX=Math.max(1,d3.max(allN)||1),cval=val;
 const allv=DIST.flatMap(dn=>[...stat[dn].blk.values()].map(b=>val(b.d,dn))),vmax=Math.max(1e-9,d3.max(allv)||1);
 // "Number of entries" uses fixed steps of entries per month, so colours mean the same thing for any period, this year or in 2029
 const STEPS=[1,2,4,8],SC=['#F3F8F4','#C9E4D2','#8FC7A3','#4E9E6E','#1F6E43'];
 const shade=metric==='raw'?(v=>v<=0?'#fff':SC[d3.bisectRight(STEPS,v)]):d3.scaleSequentialSqrt([0,vmax],d3.interpolateRgb('#FFFFFF','#1F6E43')).clamp(true);
 const fmtv=v=>metric==='share'?Math.round(v*100)+'%':metric==='rate'?v.toFixed(2):(v<10?v.toFixed(1):Math.round(v));
 const ticks=metric==='raw'?null:[0,vmax/4,vmax/2,vmax];
 const stateN=X.filter(a=>(a.level==='State'||/State/.test(a.dist))&&!a.internal),odis=stateN.filter(a=>a.odisha),jh=stateN.length-odis.length;
 // KPIs: level playing field
 kpis('k_mp',[{l:'Period',v:`${wd} days`,s:`${fmt(f)} – ${fmt(t)} (Mon–Sat)`},{l:'Field share (facility / AAM / community)',v:pct(d3.sum(DIST,dn=>stat[dn].field),d3.sum(DIST,dn=>stat[dn].n)),s:'of district entries'},
  {l:'Blocks reached',v:`${d3.sum(DIST,dn=>stat[dn].blk.size)} / ${D.blocks_all.length}`,s:'at least one entry'},{l:'State hub (Ranchi)',v:jh,s:'government-facing state-level entries'},{l:'Odisha state level',v:odis.length,s:'Bhubaneswar / state entries'}]);
 const el=$('c_map'),W0=Math.max(320,el.clientWidth),cols=W0<700?1:(scoped?2:3),PW=cols===1?W0:(W0-10*(cols-1))/cols;
 el.innerHTML='';el.style.display='grid';el.style.gridTemplateColumns=scoped&&cols>1?'2fr 1fr':`repeat(${cols},1fr)`;el.style.gap='10px';
 PN.forEach(([name,r,c])=>{const pw=scoped&&cols>1&&!name.startsWith('__')?PW*1.33:PW,ph=pw*.78;if(cols===1&&name==='__locator')return;const box=document.createElement('div');box.style.cssText=`border:1px solid var(--line);border-radius:8px;background:${name==='Ranchi'?'#F6F2FA':'#fff'};padding:6px 8px;min-height:${ph*0.6}px`;
  if(cols>1){box.style.gridRow=r;box.style.gridColumn=c}el.appendChild(box);
  if(name==='__legend'){box.innerHTML=`<div style="font:600 13px Poppins;color:var(--navy);margin-bottom:4px">How to read</div><div style="font-size:12px;line-height:1.7">
   <div>Block shading = ${metric==='share'?"share of that district's own entries (each district on its own 100%)":metric==='rate'?'entries per officer per working day':'days with work in the block, a month (one count per day, however many entries), on <b>fixed steps for all districts and any period</b>'}:</div>
   <div style="display:flex;gap:3px;align-items:center;flex-wrap:wrap;margin:2px 0 4px">${metric==='raw'?['under 1','1–2','2–4','4–8','8+'].map((l,i)=>`<span style="display:inline-flex;align-items:center;gap:3px"><span style="width:16px;height:11px;background:${SC[i]};border:1px solid #ccc"></span>${l}</span>`).join('')+' <span style="color:var(--mut)">days a month</span>':ticks.map(v=>`<span style="display:inline-flex;align-items:center;gap:3px"><span style="width:16px;height:11px;background:${shade(v)};border:1px solid #ccc"></span>${fmtv(v)}</span>`).join('')}</div>
   <div>Donut size = days with work in the block, on one scale for all districts. Labels: ${metric==='raw'?'days in the period':'value'}; hover for entries. Period shown: ${fmt(f)} – ${fmt(t)}${$('p_from').value?'':' (last 3 months by default; change From to see more)'}.</div>
   ${donut==='who'?`<div>Mini donut = who did the work in the block: <span style="color:${OC[0]}">●</span> first officer <span style="color:${OC[1]}">●</span> second officer <span style="color:${JC}">●</span> same block, same day (both officers logged entries in the same block on the same date; district HQ work is not counted here, as both being at HQ usually means separate tasks) <span style="color:${XC}">●</span> others. Totals under each district's title are days (one per officer per place per day), district HQ included.</div>`:`<div>Mini donut = what kind of work in the block: ${LV.map(([k,l])=>`<span style="color:${LVC[k]}">●</span> ${l}`).join(' ')}</div>`}
   <div><span style="display:inline-block;width:12px;height:12px;border:2.5px solid #26364D;border-radius:50%;vertical-align:middle"></span> district HQ (district-level work)</div>
   <div style="color:var(--mut)">Each district is drawn at its own scale in an equal panel, placed roughly where it lies. Locations are representative, not exact.</div></div>`;return}
  if(name==='__table'){const rows=DIST.map(dn=>({dn,...stat[dn],rate:stat[dn].n/(stat[dn].off*wd),fs:stat[dn].n?stat[dn].field/stat[dn].n:0,tot:D.blocks_all.filter(k=>k.startsWith(dn+'|')).length}));
   box.innerHTML=`<div style="font:600 13px Poppins;color:var(--navy);margin-bottom:4px">Level playing field</div><table style="font-size:12px"><thead><tr><th>District</th><th title="officers based in the district">Off.</th><th title="entries per officer per working day">Per officer-day</th><th>Field share</th><th>Blocks</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.dn)}</td><td>${r.off}</td><td><b>${r.rate.toFixed(2)}</b></td><td>${Math.round(r.fs*100)}%</td><td>${r.blk.size}/${r.tot}</td></tr>`).join('')}</tbody></table>`;return}
  if(name==='__locator'){const fs=G.features.filter(x=>x.properties.kind==='district'),w=pw-16,h=ph*.9,pr=d3.geoMercator().fitExtent([[4,4],[w-4,h-4]],{type:'FeatureCollection',features:fs}),pa=d3.geoPath(pr);
   box.innerHTML='<div style="font:600 13px Poppins;color:var(--navy)">Where the panels sit</div>';const s=d3.select(box).append('svg').attr('width',w).attr('height',h);
   s.selectAll('path').data(fs).join('path').attr('d',pa).attr('fill',x=>x.properties.sashakt?'#A9D3BA':x.properties.name==='Ranchi'?'#D9C8EC':'#F0ECE6').attr('stroke','#fff');
   s.selectAll('text').data(fs.filter(x=>x.properties.sashakt||x.properties.name==='Ranchi')).join('text').attr('x',x=>pa.centroid(x)[0]).attr('y',x=>pa.centroid(x)[1]).attr('text-anchor','middle').style('font-size','10px').style('font-weight','700').text(x=>x.properties.name.replace(' Singhbhum',' S.'));return}
  const w=pw-16,h=ph-30;
  if(name==='Ranchi'){const rf=G.features.filter(x=>x.properties.kind==='district'&&x.properties.name==='Ranchi'),pr=d3.geoMercator().fitExtent([[10,10],[w-10,h-10]],{type:'FeatureCollection',features:rf}),pa=d3.geoPath(pr);
   box.innerHTML=`<div style="display:flex;justify-content:space-between"><b style="font:600 14px Poppins;color:#5B3E87">Ranchi · state capital hub</b><span style="font-size:12px;color:var(--mut)">${jh} state-level entries</span></div>`;
   const s=d3.select(box).append('svg').attr('width',w).attr('height',h);s.selectAll('path').data(rf).join('path').attr('d',pa).attr('fill','#EFE7F7').attr('stroke','#B9A3D6').attr('stroke-dasharray','3 2');
   const [cx,cy]=pr(D.loc.state),r=d3.scaleSqrt([0,Math.max(1,jh)],[0,Math.min(w,h)/5])(jh);
   s.append('circle').attr('cx',cx).attr('cy',cy).attr('r',Math.max(6,r)).attr('fill','#8E5EA2').attr('fill-opacity',.25).attr('stroke','#8E5EA2').attr('stroke-width',2);
   s.append('text').attr('x',cx).attr('y',cy+4).attr('text-anchor','middle').style('font','600 13px Poppins').style('fill','#5B3E87').text('★ '+jh);
   const top=cnt(stateN.filter(a=>!a.odisha),a=>(a.subs[0]||a.cat).split(/[(/]/)[0].trim()).slice(0,2);s.append('text').attr('x',8).attr('y',h-28).style('font-size','11px').style('fill','#5B3E87').text('NHM / RKSK cell, directorate, state reviews and events');
   s.append('text').attr('x',8).attr('y',h-12).style('font-size','10.5px').style('fill','#7A6A90').text(top.map(x=>`${x.k.slice(0,34)} (${x.v})`).join(' · '));
   s.append('text').attr('x',w-6).attr('y',14).attr('text-anchor','end').style('font-size','10.5px').style('fill','#7A6A90').text('not a programme district');return}
  // district panel
  const S=stat[name],df=G.features.filter(x=>x.properties.kind==='district'&&x.properties.name===name),bf=G.features.filter(x=>x.properties.kind==='block'&&x.properties.district===name);
  const pr=d3.geoMercator().fitExtent([[8,8],[w-8,h-8]],{type:'FeatureCollection',features:df}),pa=d3.geoPath(pr);
  box.innerHTML=`<div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap"><b style="font:600 14px Poppins;color:var(--navy)">${esc(name)}</b><span style="font-size:12px;color:var(--mut)">${S.dd} days of work · ${S.n} entries · ${S.off} officer${S.off>1?'s':''} · <b style="color:var(--txt)">${(S.n/(S.off*wd)).toFixed(2)}</b>/officer-day</span></div>`+(donut==='who'?`<div style="font-size:11.5px;color:var(--mut);margin-top:2px;display:flex;flex-wrap:wrap;gap:4px 10px">${whoKeys(name).filter(k=>S.who[k]||DOFF[name].includes(k)).map(k=>`<span><span style="color:${whoCol(name,k)}">●</span> ${esc(whoLab(k))} <b style="color:var(--txt)">${S.who[k]||0}</b> day${S.who[k]===1?'':'s'}</span>`).join('')}</div>`:'');
  const s=d3.select(box).append('svg').attr('width',w).attr('height',h);s.selectAll('path.d').data(df).join('path').attr('d',pa).attr('fill','#FAF7F3').attr('stroke','#5E6670').attr('stroke-width',1.4);
  const bget=nm=>S.blk.get(al[norm(nm)]||norm(nm))||S.blk.get(norm(nm))||[...S.blk.values()].find(b=>norm(b.name)===(al[norm(nm)]||norm(nm)));
  const pts=[];
  if(bf.length){s.selectAll('path.b').data(bf).join('path').attr('d',pa).attr('fill',x=>{const b=bget(x.properties.name);return b?shade(cval(b.d,name)):'#fff'}).attr('stroke','#D6D0C7').attr('stroke-width',.7)
    .on('mousemove',(e,x)=>{const b=bget(x.properties.name);sT(e,`<b>${esc(x.properties.name)}</b><br>${b?`${b.d} day${b.d===1?'':'s'} with work · ${b.n} entries · ${Math.round(100*b.d/Math.max(1,S.dd))}% of ${esc(name)}'s days`:'no entries in period'}`)}).on('mouseleave',hT);
   bf.forEach(x=>{const b=bget(x.properties.name);if(b)pts.push({b,xy:pa.centroid(x),nm:x.properties.name})})}
  else{const L=Object.entries(D.loc.blocks).filter(([k])=>k.startsWith(name+'|')).map(([k,xy])=>{const nm=k.split('|')[1];return {nm,b:bget(nm),xy:pr(xy)}});
    // no public CD-block outlines for this district: draw approximate block areas around each block's location, cut to the district outline
    const cid='clip'+name.replace(/\W/g,'');s.append('clipPath').attr('id',cid).selectAll('path').data(df).join('path').attr('d',pa);
    const vor=d3.Delaunay.from(L.map(p=>p.xy)).voronoi([0,0,w,h]);
    s.append('g').attr('clip-path',`url(#${cid})`).selectAll('path').data(L).join('path').attr('d',(p,i)=>vor.renderCell(i)).attr('fill',p=>p.b?shade(cval(p.b.d,name)):'#fff').attr('stroke','#D6D0C7').attr('stroke-width',.7)
      .on('mousemove',(e,p)=>sT(e,`<b>${esc(p.nm)}</b> (approximate area)<br>${p.b?`${p.b.d} day${p.b.d===1?'':'s'} with work · ${p.b.n} entries · ${Math.round(100*p.b.d/Math.max(1,S.dd))}% of ${esc(name)}'s days`:'no entries in period'}`)).on('mouseleave',hT);
    s.append('g').selectAll('path').data(df).join('path').attr('d',pa).attr('fill','none').attr('stroke','#5E6670').attr('stroke-width',1.4);
    L.forEach(p=>{if(p.b)pts.push({b:p.b,xy:p.xy,nm:p.nm});else s.append('circle').attr('cx',p.xy[0]).attr('cy',p.xy[1]).attr('r',2).attr('fill','#BDB6AC')})}
  const rS=d3.scaleSqrt([0,NMAX],[3,Math.min(13,w/22)]);  // same size scale in every district, so a dot's size means the same number everywhere
  pts.forEach(p=>{const data=(donut==='who'?whoKeys(name).map(k=>({k,v:p.b.who[k]||0,c:whoCol(name,k),l:whoLab(k)})):LV.map(([k,l])=>({k,v:p.b.lv[k]||0,c:LVC[k],l}))).filter(x=>x.v),r=rS(p.b.d),g=s.append('g').attr('transform',`translate(${p.xy})`);
   g.selectAll('path').data(d3.pie().value(x=>x.v).sort(null)(data)).join('path').attr('d',d3.arc().innerRadius(r*.45).outerRadius(r)).attr('fill',x=>x.data.c).attr('stroke','#fff').attr('stroke-width',.8);
   g.append('circle').attr('r',r+1).attr('fill','transparent').on('mousemove',e=>sT(e,`<b>${esc(p.nm)}</b> · ${p.b.d} days · ${p.b.n} entries<br>${data.map(x=>`${esc(x.l)}: ${x.v}${donut==='who'?' days':''}`).join(' · ')}`)).on('mouseleave',hT)});
  pts.sort((a,b)=>b.b.d-a.b.d).slice(0,3).forEach(p=>s.append('text').attr('x',p.xy[0]).attr('y',p.xy[1]-rS(p.b.d)-3).attr('text-anchor','middle').style('font-size','10.5px').style('font-weight','700').style('paint-order','stroke').style('stroke','#fff').style('stroke-width','3px').text(metric==='raw'?`${p.nm} ${p.b.d} day${p.b.d===1?'':'s'}`:`${p.nm} ${fmtv(val(p.b.d,name))}`));
  const hq=D.loc.districts[name];if(hq){const [x,y]=pr(hq),r=Math.max(5,Math.sqrt(S.hq.d/Math.max(1,S.dd))*Math.min(w,h)/7);
   s.append('circle').attr('cx',x).attr('cy',y).attr('r',r).attr('fill','none').attr('stroke','#26364D').attr('stroke-width',2.5).on('mousemove',e=>sT(e,`<b>${esc(name)} district HQ</b><br>${S.hq.d} days of district-level work · ${S.hq.n} entries (${Math.round(100*S.hq.d/Math.max(1,S.dd))}% of days)`)).on('mouseleave',hT);
   s.append('text').attr('x',x+r+3).attr('y',y+4).style('font-size','10.5px').style('fill','#26364D').style('font-weight','700').style('paint-order','stroke').style('stroke','#fff').style('stroke-width','3px').text(`HQ ${Math.round(100*S.hq.d/Math.max(1,S.dd))}%`)}
  if(name==='Mayurbhanj'&&odis.length)s.append('text').attr('x',w-6).attr('y',h-8).attr('text-anchor','end').style('font-size','11px').style('fill','#5B3E87').style('font-weight','700').text(`→ Bhubaneswar (Odisha state): ${odis.length} entries`);
  if(!bf.length)s.append('text').attr('x',6).attr('y',12).style('font-size','10px').style('fill','#9A948E').text('approximate block areas, drawn around each block location (no official outlines)');
 });
 $('mapsrc').textContent='Map data: '+window.DASH.loc_note;
 const touched=new Set(X.filter(a=>a.block).map(a=>a.dist+'|'+norm(a.block))),gaps=D.blocks_all.filter(k=>{const [dn,b]=k.split('|');return !touched.has(dn+'|'+(al[norm(b)]||norm(b)))&&!touched.has(dn+'|'+norm(b))});
 $('gaps').innerHTML=gaps.length?gaps.map(k=>`<span class="chip">${esc(k.split('|')[1])} · ${esc(k.split('|')[0])}</span>`).join(''):'<div class="empty">Every block has at least one entry.</div>'}
