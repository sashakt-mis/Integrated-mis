// ===== EFFORT MAP: one equal panel per district, geographic layout, share-of-own-effort =====
const PANELS=[['Gumla',1,1],['Ranchi',1,2],['Pakur',1,3],['__locator',2,1],['Khunti',2,2],['__legend',2,3],['West Singhbhum',3,1],['East Singhbhum',3,2],['__table',3,3],['Mayurbhanj',4,2]];
const LV=[['Block','Block office'],['Facility','Facility'],['AAM / HWC (sub-centre)','AAM / HWC'],['Community (village / school / AWC)','Community']];
const LVC={'Block':'#287F53','Facility':'#DD6E2C','AAM / HWC (sub-centre)':'#E0A33A','Community (village / school / AWC)':'#C2502A'};
const workdays=(f,t)=>{let n=0,d=new Date(f);const e=new Date(t);while(d<=e){if(d.getDay()!==0)n++;d.setDate(d.getDate()+1)}return Math.max(1,n)};
const STATE_STAFF=['Nausad Akhtar','Pranaw Kumar','Parikshit Munda'];
function homeDistricts(){const m={};d3.rollups(A.filter(a=>!/State|Not given/.test(a.dist)&&!STATE_STAFF.includes(a.off)),v=>d3.rollups(v,x=>x.length,a=>a.dist).sort((a,b)=>b[1]-a[1])[0][0],a=>a.off).forEach(([o,d])=>m[o]=d);return m}
function mp(){const f=$('p_from').value||D.meta.from,t=$('p_to').value||D.meta.to,metric=$('p_metric').value,X=A.filter(a=>a.date>=f&&a.date<=t);
 const home=homeDistricts(),offN=dn=>Object.values(home).filter(x=>x===dn).length||1,wd=workdays(f,t);
 const norm=x=>String(x||'').toLowerCase().replace(/[^a-z]/g,''),al={verno:'bharno',gumla:'gumlasadar',dumri:'dumari',pakaur:'pakursadar',litipara:'littipara',pakuria:'pakuriya',chakradharpur:'ckp',chaibasa:'sadarchaibasa',jhinkpani:'jhunkpani',goilkera:'goelkera',majhgaon:'manjhgaon',noamundi:'nouamundi',bandgaon:'bandhgaon',erkitamarii:'arki',karra:'karrah',baharagora:'baharagoda'};
 const scoped=D.scope&&D.scope!=='all',PN=scoped?[[D.scope,1,1],['__legend',1,2]]:PANELS;
 const DIST=PN.map(p=>p[0]).filter(x=>!x.startsWith('__')&&x!=='Ranchi');
 const stat={};DIST.forEach(dn=>{const v=X.filter(a=>a.dist===dn),blk=new Map(),hq={n:0};
  v.forEach(a=>{if(!a.block||/^District/i.test(a.block)||a.level==='District'||a.level==='State'){hq.n++;return}const k=norm(a.block);if(!blk.has(k))blk.set(k,{name:a.block,n:0,lv:{}});const b=blk.get(k);b.n++;b.lv[a.level]=(b.lv[a.level]||0)+1});
  stat[dn]={n:v.length,blk,hq,off:offN(dn),field:v.filter(a=>/Facility|AAM|Community/.test(a.level)).length}});
 const val=(n,dn)=>metric==='share'?n/Math.max(1,stat[dn].n):metric==='rate'?n/(stat[dn].off*wd):n;
 // colour weight: in "share" view a block's share is scaled down when it rests on few entries, so 10% from 18 entries shows darker than 10% from 5
 const allN=DIST.flatMap(dn=>[...stat[dn].blk.values()].map(b=>b.n)).sort(d3.ascending),NREF=Math.max(5,Math.round(d3.quantile(allN,.75)||5)),conf=n=>Math.min(1,Math.sqrt(n/NREF));
 const cval=(n,dn)=>metric==='share'?val(n,dn)*conf(n):val(n,dn),NMAX=Math.max(1,d3.max(allN)||1);
 const allv=DIST.flatMap(dn=>[...stat[dn].blk.values()].map(b=>cval(b.n,dn))),vmax=Math.max(1e-9,d3.max(allv)||1);
 const shade=d3.scaleSequential([0,vmax],d3.interpolateRgb('#FFFFFF','#2E8B57')).clamp(true),fmtv=v=>metric==='share'?Math.round(v*100)+'%':metric==='rate'?v.toFixed(2):Math.round(v);
 const stateN=X.filter(a=>(a.level==='State'||/State/.test(a.dist))&&!a.internal),odis=stateN.filter(a=>a.odisha),jh=stateN.length-odis.length;
 // KPIs: level playing field
 kpis('k_mp',[{l:'Period',v:`${wd} days`,s:`${fmt(f)} – ${fmt(t)} (Mon–Sat)`},{l:'Field share (facility / AAM / community)',v:pct(d3.sum(DIST,dn=>stat[dn].field),d3.sum(DIST,dn=>stat[dn].n)),s:'of district entries'},
  {l:'Blocks reached',v:`${d3.sum(DIST,dn=>stat[dn].blk.size)} / ${D.blocks_all.length}`,s:'at least one entry'},{l:'State hub (Ranchi)',v:jh,s:'government-facing state-level entries'},{l:'Odisha state level',v:odis.length,s:'Bhubaneswar / state entries'}]);
 const el=$('c_map'),W0=Math.max(320,el.clientWidth),cols=W0<700?1:(scoped?2:3),PW=cols===1?W0:(W0-10*(cols-1))/cols;
 el.innerHTML='';el.style.display='grid';el.style.gridTemplateColumns=scoped&&cols>1?'2fr 1fr':`repeat(${cols},1fr)`;el.style.gap='10px';
 PN.forEach(([name,r,c])=>{const pw=scoped&&cols>1&&!name.startsWith('__')?PW*1.33:PW,ph=pw*.78;if(cols===1&&name==='__locator')return;const box=document.createElement('div');box.style.cssText=`border:1px solid var(--line);border-radius:8px;background:${name==='Ranchi'?'#F6F2FA':'#fff'};padding:6px 8px;min-height:${ph*0.6}px`;
  if(cols>1){box.style.gridRow=r;box.style.gridColumn=c}el.appendChild(box);
  if(name==='__legend'){box.innerHTML=`<div style="font:600 13px Poppins;color:var(--navy);margin-bottom:4px">How to read</div><div style="font-size:12px;line-height:1.7">
   <div><span style="display:inline-block;width:46px;height:10px;background:linear-gradient(90deg,#fff,#2E8B57);border:1px solid #ccc;vertical-align:middle"></span> block shading = ${metric==='share'?`share of that district's own entries, weighted by number: a block needs ${NREF}+ entries for full colour, so 10% from 18 entries is darker than 10% from 5`:metric==='rate'?'entries per officer per working day':'number of entries'}</div>
   <div>Donut size = number of entries, on one scale for all districts.${metric==='share'?' Labels: share · entries.':''}</div>
   <div>Mini donut = what kind of work in the block: ${LV.map(([k,l])=>`<span style="color:${LVC[k]}">●</span> ${l}`).join(' ')}</div>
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
  box.innerHTML=`<div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap"><b style="font:600 14px Poppins;color:var(--navy)">${esc(name)}</b><span style="font-size:12px;color:var(--mut)">${S.n} entries · ${S.off} officer${S.off>1?'s':''} · <b style="color:var(--txt)">${(S.n/(S.off*wd)).toFixed(2)}</b>/officer-day</span></div>`;
  const s=d3.select(box).append('svg').attr('width',w).attr('height',h);s.selectAll('path.d').data(df).join('path').attr('d',pa).attr('fill','#FAF7F3').attr('stroke','#5E6670').attr('stroke-width',1.4);
  const bget=nm=>S.blk.get(al[norm(nm)]||norm(nm))||S.blk.get(norm(nm))||[...S.blk.values()].find(b=>norm(b.name)===(al[norm(nm)]||norm(nm)));
  const pts=[];
  if(bf.length){s.selectAll('path.b').data(bf).join('path').attr('d',pa).attr('fill',x=>{const b=bget(x.properties.name);return b?shade(cval(b.n,name)):'#fff'}).attr('stroke','#D6D0C7').attr('stroke-width',.7)
    .on('mousemove',(e,x)=>{const b=bget(x.properties.name);sT(e,`<b>${esc(x.properties.name)}</b><br>${b?`${b.n} entries · ${Math.round(100*b.n/Math.max(1,S.n))}% of ${esc(name)}'s work${metric==='share'&&b.n<NREF?`<br><span style="color:#9A948E">shaded lighter: fewer than ${NREF} entries</span>`:''}`:'no entries in period'}`)}).on('mouseleave',hT);
   bf.forEach(x=>{const b=bget(x.properties.name);if(b)pts.push({b,xy:pa.centroid(x),nm:x.properties.name})})}
  else{Object.entries(D.loc.blocks).filter(([k])=>k.startsWith(name+'|')).forEach(([k,xy])=>{const nm=k.split('|')[1],b=bget(nm),[x,y]=pr(xy);
    s.append('circle').attr('cx',x).attr('cy',y).attr('r',b?7:3).attr('fill',b?shade(cval(b.n,name)):'#fff').attr('stroke','#BDB6AC').on('mousemove',e=>sT(e,`<b>${esc(nm)}</b><br>${b?b.n+' entries':'no entries in period'}`)).on('mouseleave',hT);
    if(b)pts.push({b,xy:[x,y],nm})})}
  const rS=d3.scaleSqrt([0,NMAX],[3,Math.min(13,w/22)]);  // same size scale in every district, so a dot's size means the same number everywhere
  pts.forEach(p=>{const data=LV.map(([k])=>({k,v:p.b.lv[k]||0})).filter(x=>x.v),r=rS(p.b.n),g=s.append('g').attr('transform',`translate(${p.xy})`);
   g.selectAll('path').data(d3.pie().value(x=>x.v).sort(null)(data)).join('path').attr('d',d3.arc().innerRadius(r*.45).outerRadius(r)).attr('fill',x=>LVC[x.data.k]).attr('stroke','#fff').attr('stroke-width',.8);
   g.append('circle').attr('r',r+1).attr('fill','transparent').on('mousemove',e=>sT(e,`<b>${esc(p.nm)}</b> · ${p.b.n} entries (${Math.round(100*p.b.n/Math.max(1,S.n))}% of district)<br>${data.map(x=>`${LV.find(l=>l[0]===x.k)[1]}: ${x.v}`).join(' · ')}`)).on('mouseleave',hT)});
  pts.sort((a,b)=>b.b.n-a.b.n).slice(0,3).forEach(p=>s.append('text').attr('x',p.xy[0]).attr('y',p.xy[1]-rS(p.b.n)-3).attr('text-anchor','middle').style('font-size','10.5px').style('font-weight','700').style('paint-order','stroke').style('stroke','#fff').style('stroke-width','3px').text(metric==='share'?`${p.nm} ${fmtv(val(p.b.n,name))} · ${p.b.n}`:`${p.nm} ${fmtv(val(p.b.n,name))}`));
  const hq=D.loc.districts[name];if(hq){const [x,y]=pr(hq),r=Math.max(5,Math.sqrt(S.hq.n/Math.max(1,S.n))*Math.min(w,h)/7);
   s.append('circle').attr('cx',x).attr('cy',y).attr('r',r).attr('fill','none').attr('stroke','#26364D').attr('stroke-width',2.5).on('mousemove',e=>sT(e,`<b>${esc(name)} district HQ</b><br>${S.hq.n} district-level entries (${Math.round(100*S.hq.n/Math.max(1,S.n))}%)`)).on('mouseleave',hT);
   s.append('text').attr('x',x+r+3).attr('y',y+4).style('font-size','10.5px').style('fill','#26364D').style('font-weight','700').style('paint-order','stroke').style('stroke','#fff').style('stroke-width','3px').text(`HQ ${Math.round(100*S.hq.n/Math.max(1,S.n))}%`)}
  if(name==='Mayurbhanj'&&odis.length)s.append('text').attr('x',w-6).attr('y',h-8).attr('text-anchor','end').style('font-size','11px').style('fill','#5B3E87').style('font-weight','700').text(`→ Bhubaneswar (Odisha state): ${odis.length} entries`);
  if(!bf.length)s.append('text').attr('x',6).attr('y',12).style('font-size','10px').style('fill','#9A948E').text('no public block outlines: blocks shown as points');
 });
 $('mapsrc').textContent='Map data: '+window.DASH.loc_note;
 const touched=new Set(X.filter(a=>a.block).map(a=>a.dist+'|'+norm(a.block))),gaps=D.blocks_all.filter(k=>{const [dn,b]=k.split('|');return !touched.has(dn+'|'+(al[norm(b)]||norm(b)))&&!touched.has(dn+'|'+norm(b))});
 $('gaps').innerHTML=gaps.length?gaps.map(k=>`<span class="chip">${esc(k.split('|')[1])} · ${esc(k.split('|')[0])}</span>`).join(''):'<div class="empty">Every block has at least one entry.</div>'}
