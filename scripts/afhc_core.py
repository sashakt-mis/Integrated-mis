# Run by build.py with FROZEN (earlier AFHC sheet rounds, no staff names), EXPORT (Kobo export path), BASE injected.
# Earlier rounds keep the scores stored in the sheet; new Kobo checklists are scored with the same rules.
import re, json, html, os, datetime as dt
import pandas as pd
SECS=[('Infrastructure','1',6,'h'),('Logistics','2',8,'h'),('IEC','3',3,'h'),('Commodities','4',11,'s'),('Equipment','5',8,'h'),
      ('Records','6',10,'h'),('Monitoring','7',4,'s'),('Knowledge','8',5,'s')]
CODES=[f'{p}.{i}' for _,p,n,_ in SECS for i in range(1,n+1)]
def sec_scores(items):
    out=[]
    for name,p,n,rule in SECS:
        v=[items.get(f'{p}.{i}') for i in range(1,n+1)]; v=[x for x in v if x in (1,2,3)]
        sc={1:1,2:.5,3:0} if rule=='h' else {1:1,2:0,3:0}
        out.append(round(sum(sc[x] for x in v)/len(v),4) if v else None)
    return out
def hr_score(staff):
    if not staff: return 0.0
    return round(sum(1 if s['afhs']=='Yes' else .5 for s in staff)/len(staff),4)
def band(x): return None if x is None else 'High readiness' if x>=.8 else 'Moderate readiness' if x>=.6 else 'Low readiness'
BANDMAP={'Functional':'High readiness','Moderate':'Moderate readiness','Non-Functional':'Low readiness','Non Functional':'Low readiness'}
yn=lambda s: 'Yes' if str(s).strip().lower().startswith('ye') else 'No' if str(s).strip().lower().startswith('n') else None
num=lambda x: float(x) if isinstance(x,(int,float)) else None

visits=[dict(v) for v in FROZEN['visits']]
# ---- new Kobo checklist entries (labels export, all versions) ----
if True:
    clean=lambda s: re.sub(r'\s+',' ',re.sub('<[^>]+>','',html.unescape(str(s)))).strip()
    x=pd.ExcelFile(EXPORT); m=x.parse(x.sheet_names[0]); m.columns=[clean(c) for c in m.columns]
    flag=[c for c in m.columns if c.startswith('🟤 Are you filling the AFHC checklist')]
    lab={'Available and appropriate':1,'Available but inappropriate':2,'Available and usable':1,'Available but not usable':2,'Available and functional':1,
         'Available but non-functional':2,'Available and updated':1,'Available but not updated':2,'Not available':3,'Yes':1,'No':2}
    ccol={}
    for c in m.columns:
        mm=re.match(r'^(\d+\.\d+) ',c)
        if mm and mm.group(1) in CODES and mm.group(1) not in ccol: ccol[mm.group(1)]=c
    rep=[s for s in x.sheet_names if 'chk_staff' in s]
    staff_df=x.parse(rep[0]) if rep else None
    if staff_df is not None: staff_df.columns=[clean(c) for c in staff_df.columns]
    if flag:
        for _,r in m[m[flag[0]].astype(str).str.startswith('Yes')].iterrows():
            items={k:lab.get(str(r[c]).strip()) for k,c in ccol.items() if lab.get(str(r[c]).strip())}
            st=[]
            if staff_df is not None:
                for _,s in staff_df[staff_df['_submission__index']==r['_index']].iterrows():
                    st.append({'desig':str(s.get('Designation','')),'afhs':yn(s.get('Training status (AFHS)','')) or 'No','exp':num(s.get('Days expected at the AFHC (per week)')),'done':num(s.get('Days actually at the AFHC (per week)'))})
            sec=sec_scores(items)+[hr_score(st)]; ok=[v for v in sec if v is not None]; ov=round(sum(ok)/len(ok),4) if ok else None
            d=str(r.get('Date of activity',r.get('_submission_time','')))[:10]
            visits.append({'src':'kobo','id':str(r.get('Checklist ID','') or r['_uuid']),'district':r.get('District'),'block':r.get('Block'),'facility':str(r.get('Facility','')).strip(),
              'ftype':str(r.get('Facility','')).split(' ')[0],'date':d,'items':items,'sec':sec,'overall':ov,'band':band(ov),'staff':st})
XW=json.load(open(os.path.join(BASE,'config/afhc_facility_crosswalk.json')))
for v in visits: v['facility']=XW.get(v['facility'],v['facility'])
for v in visits: v['state']='Odisha' if v['district']=='Mayurbhanj' else 'Jharkhand'
visits.sort(key=lambda v:(v['facility'],v['date']))
seen={}
for v in visits:
    seen[v['facility']]=seen.get(v['facility'],0)+1; v['round']=seen[v['facility']]
AFHC={'secs':FROZEN['secs'],'codes':CODES,'labels':FROZEN['labels'],'scale':FROZEN['scale'],'visits':visits,'facilities':FROZEN['facilities'],
      'built':dt.date.today().isoformat(),'n_sheet':sum(v['src']=='sheet' for v in visits),'n_kobo':sum(v['src']=='kobo' for v in visits)}
