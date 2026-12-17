"""Payload v3: acts (legacy+new), meeting records, training records, follow-up items with forum tags."""
# Run by build.py with EXPORT (path), LEGACY (list of earlier tracker items), OFF (officers), BASE injected.
import json, re, os, datetime as dt, pandas as pd, warnings
warnings.filterwarnings('ignore')
CW = json.load(open(os.path.join(BASE, 'config/crosswalk.json'))); LOC = json.load(open(os.path.join(BASE, 'config/locations.json')))
NEWV = 'v93Qyaq2kvMexk8V6kPSXs'  # first version of the integrated form (1 Dec 2026); later versions count as new too

cl = lambda c: re.sub(r'<[^>]+>', '', str(c)).replace('\n', ' ').strip()
val = lambda v: None if v is None or (isinstance(v, float) and pd.isna(v)) or str(v).strip() in ('', 'nan', 'NaT') else ' '.join(str(v).split())
num = lambda v: 0 if val(v) is None else int(float(v))
x = pd.read_excel(EXPORT, sheet_name=None); d = list(x.values())[0]; it = x['item']
d.columns = [cl(c) for c in d.columns]; it.columns = [cl(c) for c in it.columns]
d = d.loc[:, ~d.columns.duplicated()]
d = d[pd.to_datetime(d['Date of activity'], errors='coerce').notna()].copy()
OLDV = {'vcZ3dUBw4kMKrNY6AWSTEu', 'vUUzaFfyFSFzttCitUfWvy'}
d['new'] = ~d['__version__'].isin(OLDV)  # every version after 1 Dec 2026 (including future form updates) is the integrated form
d['date'] = pd.to_datetime(d['Date of activity']).dt.strftime('%Y-%m-%d')
def officer(r):
    n = val(r.get('Your name')) or ''
    if n.startswith('Central team') or n == 'Other': n = val(r.get('Name')) or val(r.get('Mention Name')) or n
    n = CW['officer'].get(n, n); return re.sub(r'\s*\(.*?\)\s*$', '', n).strip() or 'Unknown'
d['officer'] = d.apply(officer, axis=1)
newkeys = set(zip(d.loc[d.new, 'officer'], d.loc[d.new, 'date']))
dup = (~d.new) & (d['date'] >= '2026-12-01') & pd.Series([k in newkeys for k in zip(d['officer'], d['date'])], index=d.index)
d = d[~dup]
def multi(r, prefix, df=d):
    return [c.split('/', 1)[1] for c in df.columns if c.startswith(prefix + '/') and str(r.get(c)) in ('1', '1.0')]
STK = ['Partner (UNICEF / WHO / CINI / C3 / TSF / other)', 'UNICEF/WHO/CINI/other)', 'Internal (Piramal/Ekjut)', 'WCD / Welfare', 'Tribal Welfare', 'Education', 'Community', 'Health', 'Other']
def stakes(s):
    s = val(s) or ''; out = []
    for k in STK:
        if k in s: out.append('Partners' if 'UNICEF' in k else ('Internal' if k.startswith('Internal') else k)); s = s.replace(k, ' ')
    return out
subcols = [c for c in d.columns if c.startswith('Sub-activity/') and not c.endswith('/NA')]
base = lambda l: re.sub(r'\.\d+$', '', l)
REC = next(c for c in d.columns if 'designated recorder for this meeting' in c)
TREC = next(c for c in d.columns if 'designated recorder for this training' in c)
NCOLS = [c for c in d.columns if c.startswith('Number attended - ')]
items_by_parent = it.groupby('_parent_index')['item_id'].apply(list).to_dict()
L = {k: [] for k in ['o', 'di', 'b', 'l', 'c', 's', 'st', 'sub', 'u']}
def ix(k, v):
    if v not in L[k]: L[k].append(v)
    return L[k].index(v)
acts, meetings, trainings = [], [], []
for _, r in d.iterrows():
    cat = CW['category'].get(val(r['Activity Category']), val(r['Activity Category'])) or 'Not given'
    status = CW['status'].get(val(r.get('Output / Status')), val(r.get('Output / Status'))) or 'Not given'
    dist = val(r.get('District')) or 'Not given'; b = val(r.get('Block')); b = CW['block'].get(f'{dist}|{b}', b)
    subs = sorted({CW['subactivity'].get(base(c.split('/', 1)[1]), base(c.split('/', 1)[1])) for c in subcols if str(r[c]) in ('1', '1.0')})
    sub_t = pd.to_datetime(r['_submission_time']) + pd.Timedelta(hours=5, minutes=30)
    lag = (sub_t.normalize() - pd.to_datetime(r['date'])).days
    new = bool(r['new'])
    internal = (val(r.get('entry_scope')) == 'internal') if new else (cat.startswith('Governance') and any(s in CW['internal_subactivities'] for s in subs))
    issue = 0 if new else int(val(r.get('Issue flagged?')) == 'Yes' or val(r.get('Any issue, decision or commitment to follow up?')) == 'Yes')
    iids = items_by_parent.get(r['_index'], []) if new else []
    media = sum(num(r.get(c)) for c in ['Number of newspaper items', 'Number of press notes issued', 'Number - other'] if c in d.columns) if new else 0
    mletter = new and val(r.get('Was a letter or order issued (to convene, or as a result)?')) == 'Yes'
    letter = int(status.startswith('Letter') or bool(mletter))
    mrec = new and str(r.get(REC, '')).startswith('Yes'); trec = new and str(r.get(TREC, '')).startswith('Yes')
    i = len(acts)
    acts.append([r['date'], ix('o', r['officer']), ix('di', dist), ix('b', b or ''), ix('l', val(r.get('Level')) or 'Not given'), ix('c', cat), ix('s', status),
                 [ix('st', s) for s in stakes(r.get('Stakeholder Dept. Met (tick all)'))], [ix('sub', s) for s in subs],
                 int(new), int(lag), int(internal), issue, len(iids), media, letter, int(mrec), int(trec), len((val(r.get('One-line narrative')) or '').split()), float(r['Quantity']) if val(r.get('Quantity')) else 0, ix('u', val(r.get('Unit')) or ''),
                 int(bool(re.search(r'odisha|bhubaneswar|mayurbhanj', (val(r.get('One-line narrative')) or '').lower())) and (val(r.get('Level')) == 'State' or dist.startswith('State'))),
                 val(r.get('One-line narrative')) or '', val(r.get('Support required (optional)')) or ''])
    if mrec:
        chair = val(r.get('Chaired by (designation)')); chair = val(r.get('Chaired by - specify other')) if chair == 'Other' else chair
        meetings.append({'a': i, 'date': r['date'], 'officer': r['officer'], 'district': dist, 'block': b, 'platform': val(r.get('Which platform?')) or (subs[0] if subs else cat),
                         'title': val(r.get('Meeting name / purpose (one line)')), 'chair': chair, 'participants': num(r.get('Total number of participants')),
                         'depts': multi(r, 'Departments present'), 'topics': multi(r, 'Topics discussed (tick all)'), 'prev': num(r.get('Number of earlier items reviewed')),
                         'prev_done': num(r.get('Of these, number reported completed')), 'mom': val(r.get('Minutes of meeting (MoM)')), 'outcome': val(r.get('Most important outcome (one line)')),
                         'next': val(r.get('Next meeting date, if fixed')), 'letter': bool(mletter), 'items': iids, 'narr': val(r.get('One-line narrative'))})
    if trec:
        by = {c.replace('Number attended - ', ''): num(r.get(c)) for c in NCOLS if num(r.get(c))}
        trainings.append({'a': i, 'date': r['date'], 'officer': r['officer'], 'district': dist, 'block': b, 'type': val(r.get('Type of training')), 'capsule': val(r.get('Capsule delivered')),
                          'themes': multi(r, 'Themes covered (tick all)'), 'organiser': val(r.get('Organised by')), 'role': multi(r, 'Sashakt team role (tick all)'),
                          'cadres': by, 'expected': num(r.get('Number expected')), 'male': num(r.get('Number - male')), 'female': num(r.get('Number - female')),
                          'days': val(r.get('Duration (days)')), 'venue': val(r.get('Venue')), 'letter': val(r.get('Was a letter or order issued by the government for this training? (training order, nomination letter, circular)')) == 'Yes',
                          'remark': val(r.get('Key observation or follow-up (one line)'))})
# ---- items
leg = LEGACY
items = [{'id': i['id'], 'src': 'legacy', 'raised': i['raised'], 'district': i['district'], 'block': i['block'], 'source': CW['category'].get(i['category'], i['category']),
          'type': 'Issue (earlier tracker)', 'issue': i['issue'], 'action': i['action'], 'role': i['responsible'], 'status': i['status'], 'closed_on': i['closed_on'],
          'remarks': i['remarks'], 'priority': None, 'due': None, 'forums': [], 'owner': OFF.get(i['owner'], {}).get('name', i['owner']), 'owner_user': i['owner']} for i in leg]
par = d.set_index('_index')
for _, r in it.iterrows():
    if r['_parent_index'] not in par.index: continue
    p = par.loc[r['_parent_index']]
    items.append({'id': r['item_id'], 'src': 'new', 'raised': p['date'], 'district': val(p.get('District')), 'block': val(p.get('Block')),
                  'source': CW['category'].get(val(p['Activity Category']), val(p['Activity Category'])), 'type': val(r.get('Type of item')),
                  'issue': val(r.get('Issue (one line)')), 'action': val(r.get('Action agreed / committed (one line - what will be done)')),
                  'role': val(r.get('Who leads? (designation)')) or val(r.get('Responsible (designation, tick all)')), 'status': 'Open', 'closed_on': None, 'remarks': None,
                  'priority': val(r.get('Priority')), 'due': str(r.get('Due date'))[:10] if val(r.get('Due date')) else None,
                  'forums': multi(r, 'Follow up at (tick all that apply)', it), 'owner': p['officer'], 'owner_user': val(p.get('_submitted_by')), 'theme': val(r.get('Theme'))})
OFFS = {'Facility': (0.035, 0.03), 'AAM / HWC (sub-centre)': (-0.04, -0.03), 'Community (village / school / AWC)': (0.04, -0.035)}
loc = {'state': LOC['state']['Jharkhand (Ranchi)'], 'districts': LOC['districts'], 'blocks': {k: v['xy'] for k, v in LOC['blocks'].items()}, 'offsets': OFFS}
payload = {'meta': {'cutover': '2026-12-01', 'from': min(a[0] for a in acts), 'to': max(a[0] for a in acts), 'built': dt.datetime.now().strftime('%d %b %Y'),
                    'n_new': sum(a[9] for a in acts)}, 'L': L, 'acts': acts, 'meetings': meetings, 'trainings': trainings, 'items': items, 'loc': loc,
           'blocks_all': sorted(LOC['blocks']), 'afhc': None}
payload['afhc'] = AFHC

# ---- logging health (district officers, integrated form from 1 Dec) ----
import numpy as np
TODAY = (dt.datetime.utcnow() + dt.timedelta(hours=5, minutes=30)).date()
ASOF = pd.Timestamp(np.busday_offset(TODAY, 0, roll='backward')).date()  # today if a weekday, else last Friday
DOFF = [v for v in OFF.values() if v.get('district') not in (None, 'State')]
TRAIN_CAT = 'Capacity building / Training'
TRAIN_SUBS = {'ToT / master trainer training', 'FLW / ANM / counsellor/MO training facilitation', 'Refresher training', 'Support to peer educator training (Ekjut-led)',
              'Data-entry-specific training for ANMs/counsellors (register/HMIS use, validation)'}
TRAIN_RE = re.compile(r'\btrainings?\b|\btot\b|orientation', re.I)
nd = d[d.new].copy()
nd['narr'] = nd['One-line narrative'].map(val)
nd['cat'] = nd['Activity Category'].map(val)
nd['subs'] = nd.apply(lambda r: [base(c.split('/', 1)[1]) for c in subcols if str(r[c]) in ('1', '1.0')], axis=1)
nd['mrec_a'] = nd[REC].map(lambda v: val(v) or ''); nd['trec_a'] = nd[TREC].map(lambda v: val(v) or '')
nd['dist'] = nd['District'].map(val)
for c in ['narr', 'cat', 'dist', 'mrec_a', 'trec_a']: nd[c] = nd[c].astype(object).where(nd[c].notna(), '')
wd = lambda a, b: int(np.busday_count(a, b))
offs, flags = [], []
def flag(t, r, text):
    flags.append({'t': t, 'off': r['officer'], 'dist': r['dist'], 'date': r['date'], 'text': text, 'narr': r['narr'] or '', 'cat': r['cat'] or ''})
for o in DOFF:
    x = d[d.officer == o['name']]
    last = max(x['date']) if len(x) else None
    days = sorted(set(x['date']))
    since = wd(pd.Timestamp(last).date(), ASOF) if last and pd.Timestamp(last).date() < ASOF else (0 if last else None)
    win = [str(pd.Timestamp(np.busday_offset(ASOF, -k, roll='backward')).date()) for k in range(19, -1, -1)]
    y = nd[nd.officer == o['name']]
    lagd = (pd.to_datetime(y['_submission_time']).dt.tz_localize(None) + pd.Timedelta(hours=5, minutes=30)).dt.normalize() - pd.to_datetime(y['date'])
    offs.append({'off': o['name'], 'dist': o['district'], 'last': last, 'since': since, 'strip': {k: int((x['date'] == k).sum()) for k in win},
                 'n_new': int(len(y)), 'late': int((lagd.dt.days > 7).sum())})
    if since is None: flags.append({'t': 'gap', 'off': o['name'], 'dist': o['district'], 'date': None, 'text': 'No entries yet in Kobo', 'narr': '', 'cat': ''})
    elif since > 3: flags.append({'t': 'gap', 'off': o['name'], 'dist': o['district'], 'date': last, 'text': f'No entry for {since} working days (last on {pd.Timestamp(last):%d %b})', 'narr': '', 'cat': ''})
dn = nd[nd.officer.isin([o['name'] for o in DOFF])]
for _, r in dn.iterrows():
    n = r['narr'] or ''
    if r['cat'] != TRAIN_CAT and TRAIN_RE.search(n) and not re.search(r'online|plan|letter|bill|coordinat|vendor|met with|meeting|discuss|regarding|pending|material', n, re.I):
        flag('mislog', r, f'Logged as "{r["cat"]}", so the Training Record did not open')
    if not n: flag('narr', r, 'Narrative blank')
    elif len(n.split()) <= 2: flag('narr', r, f'Narrative very short ("{n}")')
    if r['mrec_a'].startswith('No') and r['date'] >= '2026-12-01':
        same = dn[(dn['dist'] == r['dist']) & (dn['date'] == r['date']) & dn['mrec_a'].str.startswith('Yes')]
        if same.empty and not nd[(nd['dist'] == r['dist']) & (nd['date'] == r['date']) & nd['mrec_a'].str.startswith('Yes')].shape[0]:
            flag('mrec', r, 'Marked "another officer records it", but no meeting record found for this district and date')
# training batches: consecutive training days in one district, any district officer; needs one Training Record
tr = nd[(nd['cat'] == TRAIN_CAT) & nd['subs'].map(lambda s: bool(set(s) & TRAIN_SUBS))].sort_values('date')
for dist, g in tr[~tr['dist'].str.startswith('State')].groupby('dist'):
    batch, prev = [], None
    def close(b):
        if not b: return
        lastday = pd.Timestamp(b[-1]['date']).date()
        if any(z['trec_a'].startswith('Yes') for z in b) or wd(lastday, ASOF) <= 1: return
        offs_b = sorted({z['officer'] for z in b}); dts = sorted({z['date'] for z in b})
        flags.append({'t': 'trec', 'off': ', '.join(offs_b), 'dist': dist, 'date': dts[-1], 'cat': TRAIN_CAT, 'narr': b[-1]['narr'] or '',
                      'text': f'Training {pd.Timestamp(dts[0]):%d %b}–{pd.Timestamp(dts[-1]):%d %b} ({", ".join(sorted(set(sum([list(set(z["subs"]) & TRAIN_SUBS) for z in b], []))))}): no Training Record'})
    for _, r in g.iterrows():
        if prev is not None and wd(pd.Timestamp(prev).date(), pd.Timestamp(r['date']).date()) > 1: close(batch); batch = []
        batch.append(r); prev = r['date']
    close(batch)
payload['health'] = {'asof': str(ASOF), 'officers': offs, 'flags': sorted(flags, key=lambda f: (f['t'], f['off'], f['date'] or ''))}
