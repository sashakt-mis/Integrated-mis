"""Hourly build: Kobo -> joined, encrypted dashboard page in site/index.html.
Settings come from GitHub Secrets / Variables (see SETUP guide). For a local test set LOCAL_EXPORT
(path to an 'all versions - labels' XLS export) and optionally LOCAL_UPDATES (JSON list)."""
import os, sys, json, runpy, base64, datetime as dt, tempfile
from collections import Counter
sys.path.insert(0, os.path.dirname(__file__))
from common import BASE, path, encrypt, decrypt, need
from fetch_kobo import fetch_export, fetch_submissions

PASS, ARCH = need('DASH_PASSPHRASE'), need('ARCHIVE_KEY')
DL = json.loads(need('DL_KEYS'))
UPDATE_URL = os.environ.get('UPDATE_FORM_URL', '').strip()
UPDATE_UID = os.environ.get('UPDATE_ASSET_UID', '').strip()

# 1. Data from Kobo
if os.environ.get('LOCAL_EXPORT'):
    export = os.environ['LOCAL_EXPORT']
    updates = json.load(open(os.environ['LOCAL_UPDATES'])) if os.environ.get('LOCAL_UPDATES') else []
else:
    server, token = need('KOBO_SERVER'), need('KOBO_TOKEN')
    export = fetch_export(server, token, need('DAL_ASSET_UID'), os.environ.get('EXPORT_NAME', 'dashboard'), os.path.join(tempfile.gettempdir(), 'dal.xlsx'))
    updates = fetch_submissions(server, token, UPDATE_UID) if UPDATE_UID else []
print('Kobo export downloaded; item updates:', len(updates))

# 2. Frozen earlier data (encrypted in the repository)
legacy = decrypt(json.load(open(path('data/legacy_items.enc'))), ARCH)['items']
afhc_frozen = decrypt(json.load(open(path('data/afhc_legacy.enc'))), ARCH)
OFF = json.load(open(path('config/officers.json')))['officers']

# 3. Build
afhc = runpy.run_path(path('scripts/afhc_core.py'), init_globals={'FROZEN': afhc_frozen, 'EXPORT': export, 'BASE': BASE})['AFHC']
g = runpy.run_path(path('scripts/payload_core.py'), init_globals={'EXPORT': export, 'LEGACY': legacy, 'OFF': OFF, 'BASE': BASE, 'AFHC': afhc})
payload, items = g['payload'], g['payload']['items']

# 4. Item updates: applied only when the person updating is the officer who logged the item
short = lambda k: k.split('/')[-1]
by_id, log = {i['id']: i for i in items}, Counter()
for u in sorted(updates, key=lambda u: u.get('_submission_time', '')):
    f = {short(k): v for k, v in u.items()}
    it, who = by_id.get((f.get('item_id') or '').strip()), u.get('_submitted_by')
    if not it: log['unknown item'] += 1; continue
    if not who or who != it.get('owner_user'): log['not the owner'] += 1; continue
    it['status'] = {'open': 'Open', 'in_process': 'In Process', 'closed': 'Closed'}.get(f.get('new_status'), f.get('new_status')) or it['status']
    it['closed_on'] = f.get('closed_on') if it['status'] == 'Closed' else None
    if it['status'] == 'Closed': it['mov'] = f.get('mov_other') or f.get('mov') or it.get('mov')
    if f.get('revised_action'): it['action'] = f['revised_action']
    it['remarks'] = f.get('remarks') or it.get('remarks')
    it['updated_on'] = (u.get('_submission_time') or '')[:10]; log['applied'] += 1
print('Item updates:', dict(log))
for i in items: i.pop('owner_user', None)   # usernames are not published
payload['meta']['built'] = (dt.datetime.utcnow() + dt.timedelta(hours=5, minutes=30)).strftime('%d %b %Y, %H:%M IST')
payload['meta']['built_iso'] = dt.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ')
payload['roster'] = [{'name': v['name'], 'district': v['district']} for v in OFF.values()]
payload['scope'] = 'all'

# 5. Lock and assemble the page
data = {'enc': {'all': encrypt(payload, PASS)},
        'dl': [encrypt({'scope': 'all'}, DL['download_all'])] + [encrypt({'scope': d}, k) for d, k in DL['districts'].items()],
        'geo': json.load(open(path('assets/geo.json'))), 'loc_note': payload['loc'].get('note', json.load(open(path('config/locations.json')))['_source'])}
rd = lambda p: open(path(p)).read()
t = rd('src/template.html')
t = t.replace('/*AFHCJS*/', rd('src/afhc.js')).replace('/*INSJS*/', rd('src/insights.js')).replace('/*MAPJS*/', rd('src/map.js')).replace('/*REPJS*/', rd('src/reports.js')).replace('/*LHJS*/', rd('src/health.js')).replace('/*DUJS*/', rd('src/daily.js'))
t = t.replace('/*LOGO*/', rd('assets/logo.txt').strip())
t = t.replace('<script>/*MPRTPL*/</script>', '<script>window.MPR_TPL="' + base64.b64encode(open(path('assets/MPR_tagged.docx'), 'rb').read()).decode() + '";</script>')
t = t.replace('<script>/*SLOGO*/</script>', '<script>window.SASHAKT_LOGO=' + json.dumps(rd('assets/sashakt_logo.txt').strip()) + ';</script>')
cfg = {'UPDATE_FORM_URL': UPDATE_URL or '#', 'FORM_ROOT': UPDATE_UID or 'data'}
t = t.replace('<script>/*CONFIG*/</script>', '<script>window.SASHAKT_CONFIG=' + json.dumps(cfg) + ';</script>')
for k, f in {'D3': 'd3.min.js', 'JSPDF': 'jspdf.umd.min.js', 'H2C': 'html2canvas.min.js', 'XLSX': 'xlsx.full.min.js', 'PIZZIP': 'pizzip.min.js', 'DOCXT': 'docxtemplater.min.js'}.items():
    t = t.replace(f'<script>/*{k}*/</script>', '<script>' + rd('assets/vendor/' + f).replace('</script>', '<\\/script>') + '</script>')
t = t.replace('<script>/*DATA*/</script>', '<script>window.DASH=' + json.dumps(data, separators=(',', ':')) + ';</script>')
os.makedirs(path('site'), exist_ok=True)
open(path('site/index.html'), 'w').write(t)
open(path('site/.nojekyll'), 'w').write('')
print(f"Built site/index.html: {len(payload['acts'])} activities, {len(items)} follow-up items, {len(afhc['visits'])} AFHC visits, {len(t)//1024} KB")
