// ===== LOGGING HEALTH: rhythm and data-quality checks for district officers (integrated form, from 1 Dec) =====
const HT={gap:{lab:'Long gap in logging',c:'#C2502A',fix:'Log the missed days in the form with the actual Date of activity (leave, holidays and travel need nothing).'},
 mislog:{lab:'Training logged under another category',c:'#8E5EA2',fix:'Re-enter under Capacity building / Training (so the Training Record opens) and delete the earlier entry.'},
 trec:{lab:'Training without a Training Record',c:'#2F6DB5',fix:'The designated recorder fills the Training Record (cadres, men / women, attendance sheet) on the last day.'},
 mrec:{lab:'Meeting without a meeting record',c:'#3A9DA8',fix:'Agree who the recorder was; that officer fills the meeting record (MoM, items) for that date.'},
 narr:{lab:'Narrative blank or too short',c:'#E0A33A',fix:'Edit the entry in Kobo and add one line: what was done, with whom, what came out of it.'}};
const HK=Object.keys(HT);
const SINCE=n=>n==null?['#F2F0EC','#777','no entry yet']:n<=1?['#E3F2EA','#1E6040',n?'1 working day':'up to date']:n<=3?['#FFF3D6','#7A5300',n+' working days']:['#FBE3D6','#93401A',n+' working days'];
function lh(){const el=$('t_lh'),H=D.health;if(!H){el.innerHTML='<div class="empty">Not available in this build</div>';return}
 const os=$('h_off')?$('h_off').value:'',ts=$('h_t')?$('h_t').value:'',ds=$('h_dist')?$('h_dist').value:'';
 const dists=[...new Set(H.officers.map(o=>o.dist))].sort();
 el.innerHTML=`<div class="filters"><div class="f"><label>District</label><select id="h_dist"><option value="">All districts</option>${dists.map(d=>`<option>${esc(d)}</option>`).join('')}</select></div>
  <div class="f"><label>Officer</label><select id="h_off"><option value="">All district officers</option>${H.officers.map(o=>o.off).sort().map(o=>`<option>${esc(o)}</option>`).join('')}</select></div>
  <div class="f"><label>Check</label><select id="h_t"><option value="">All checks</option>${HK.map(k=>`<option value="${k}">${HT[k].lab}</option>`).join('')}</select></div>
  <div style="flex:1;font-size:12.5px;color:var(--mut);min-width:260px">What to check and correct in the Daily Activity Log, as of <b>${fmtY(H.asof)}</b>. District officers only; integrated form from 1 Dec. Gaps may be leave, holidays or travel: this shows logged data, not performance.</div></div>
  <div class="kpis" id="k_lh"></div><div class="grid"><div class="card w12"><h2>Logging rhythm · last 20 working days</h2><div class="cap">Each square = one working day; darker = more entries. Weekends are not shown. Right: time since the latest entry and what is open to check.</div><div class="cb" id="h_strip"></div></div>
  <div class="card w12"><h2>To check and correct</h2><div class="cap" id="h_cap"></div><div class="tw" style="max-height:520px"><table><thead><tr><th>Check</th><th>Officer</th><th>District</th><th>Date</th><th>What was found</th><th>Narrative as logged</th></tr></thead><tbody id="h_rows"></tbody></table></div><div class="note" id="h_fix"></div></div></div>`;
 $('h_off').value=os;$('h_t').value=ts;$('h_dist').value=ds;['h_off','h_t','h_dist'].forEach(id=>$(id).onchange=lh);
 const offs=H.officers.filter(o=>(!ds||o.dist===ds)&&(!os||o.off===os)),on=new Set(offs.map(o=>o.off));
 const inO=f=>f.off.split(', ').some(x=>on.has(x)),F=H.flags.filter(inO),Fs=F.filter(f=>!ts||f.t===ts);
 const c=k=>F.filter(f=>f.t===k).length,gapN=offs.filter(o=>o.since==null||o.since>3).length;
 kpis('k_lh',[{l:'More than 3 working days without an entry',v:`${gapN} <span style="font-size:15px;color:var(--mut)">of ${offs.length}</span>`,s:gapN?offs.filter(o=>o.since==null||o.since>3).map(o=>esc(o.off.split(' ')[0])).join(', '):'everyone has logged in the last 3 working days'},
  {l:HT.mislog.lab,v:c('mislog'),s:'entries; their Training Record never opened'},{l:HT.trec.lab,v:c('trec'),s:'training batches with no record of who attended'},
  {l:HT.mrec.lab,v:c('mrec'),s:'"another officer records it", but nobody did'},{l:HT.narr.lab,v:c('narr'),s:'entries with no usable one-line narrative'}]);
 document.querySelectorAll('#k_lh .kpi').forEach((k,i)=>k.style.borderLeftColor=HT[HK[i]].c);
 // strip
 const sEl=$('h_strip'),days=Object.keys((H.officers[0]||{strip:{}}).strip),rows=[...offs].sort((a,b)=>(b.since??99)-(a.since??99)||a.off.localeCompare(b.off));
 if(!rows.length){sEl.innerHTML='<div class="empty">No officers in this selection</div>'}else{
 const w=Math.max(W(sEl),620),Lw=170,Rw=Math.min(300,w*.34),cw=(w-Lw-Rw)/days.length,rh=30,T=34,h=T+rows.length*rh+6,col=d3.scaleSequential([0,5],t=>d3.interpolateRgb('#FBE0CC','#9C3F10')(t));
 const s=d3.select(sEl).html('').append('div').style('overflow-x','auto').append('svg').attr('width',w).attr('height',h);
 days.forEach((d,j)=>{const dt=new Date(d+'T00:00:00'),mon=dt.getDay()===1;if(mon||j===0)s.append('text').attr('x',Lw+j*cw+2).attr('y',12).style('font-size','11px').style('fill','var(--mut)').text(fmt(d));
  if(mon)s.append('line').attr('x1',Lw+j*cw).attr('x2',Lw+j*cw).attr('y1',16).attr('y2',h-4).attr('stroke','#D8D1C7').attr('stroke-dasharray','2,3');
  s.append('text').attr('x',Lw+j*cw+cw/2).attr('y',28).attr('text-anchor','middle').style('font-size','10px').style('fill','var(--dim)').text('MTWTF'[dt.getDay()-1]||'')});
 rows.forEach((o,i)=>{const y=T+i*rh,[bg,fg,lab]=SINCE(o.since);
  s.append('text').attr('x',Lw-10).attr('y',y+rh/2+4).attr('text-anchor','end').style('font-weight','600').text(o.off).append('title').text(o.dist);
  days.forEach((d,j)=>{const n=o.strip[d]||0;s.append('rect').attr('x',Lw+j*cw+1.5).attr('y',y+3).attr('width',Math.max(2,cw-3)).attr('height',rh-6).attr('rx',4)
   .attr('fill',n?col(Math.min(n,5)):'#F4F1EC').attr('stroke',n?'none':'#E7E2DB').on('mousemove',e=>sT(e,`${esc(o.off)} · ${fmt(d)}<br>${n?n+' entr'+(n>1?'ies':'y'):'no entry'}`)).on('mouseleave',hT)});
  const x0=Lw+days.length*cw+12;s.append('rect').attr('x',x0).attr('y',y+4).attr('width',118).attr('height',rh-8).attr('rx',11).attr('fill',bg);
  s.append('text').attr('x',x0+59).attr('y',y+rh/2+4).attr('text-anchor','middle').style('fill',fg).style('font-weight','700').style('font-size','11.5px').text(lab);
  let bx=x0+128;HK.filter(k=>k!=='gap').forEach(k=>{const n=F.filter(f=>f.t===k&&f.off.split(', ').includes(o.off)).length;if(!n)return;
   s.append('circle').attr('cx',bx+10).attr('cy',y+rh/2).attr('r',10).attr('fill',HT[k].c).on('mousemove',e=>sT(e,`${HT[k].lab}: ${n}`)).on('mouseleave',hT);
   s.append('text').attr('x',bx+10).attr('y',y+rh/2+4).attr('text-anchor','middle').style('fill','#fff').style('font-weight','700').style('font-size','11px').style('pointer-events','none').text(n);bx+=24});
  if(o.late)s.append('text').attr('x',bx+4).attr('y',y+rh/2+4).style('fill','var(--mut)').style('font-size','11px').text(`${o.late} entered >7 days later`)});
 const lg=d3.select(sEl).append('div').attr('class','legend').style('margin-top','6px');
 lg.html(`<span>Entries per day: ${[1,2,3,5].map(n=>`<span style="display:inline-block;width:14px;height:10px;border-radius:2px;background:${col(n)};margin:0 2px -1px 6px"></span>${n===5?'5+':n}`).join('')}</span>`+HK.filter(k=>k!=='gap').map(k=>`<span><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${HT[k].c};margin-right:4px"></span>${HT[k].lab}</span>`).join(''))}
 // list
 $('h_cap').innerHTML=`${Fs.length} point${Fs.length===1?'':'s'} to check${ts?' · '+HT[ts].lab:''}. Correcting them in Kobo clears them at the next hourly refresh.`;
 $('h_rows').innerHTML=Fs.length?Fs.map(f=>`<tr><td><span class="chip" style="background:${HT[f.t].c}1F;border-color:${HT[f.t].c};color:${HT[f.t].c};font-weight:700;white-space:nowrap">${HT[f.t].lab}</span></td><td style="white-space:nowrap">${esc(f.off)}</td><td>${esc(f.dist||'')}</td><td style="white-space:nowrap">${fmt(f.date)}</td><td>${esc(f.text)}</td><td style="color:var(--mut)">${esc(f.narr)}</td></tr>`).join(''):'<tr><td colspan="6" class="empty">Nothing to check in this selection</td></tr>';
 $('h_fix').innerHTML='<b>How to correct</b><br>'+(ts?[ts]:HK).map(k=>`<span style="color:${HT[k].c};font-weight:700">${HT[k].lab}:</span> ${HT[k].fix}`).join('<br>')}
