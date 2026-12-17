"""Download the Daily Activity Log export (saved export setting) and the Item Update submissions from Kobo."""
import time, requests

def _get(url, token, **kw):
    r = requests.get(url, headers={'Authorization': f'Token {token}'}, timeout=300, **kw)
    if r.status_code == 401: raise SystemExit('Kobo said 401 Unauthorized: check the KOBO_TOKEN secret.')
    if r.status_code == 404: raise SystemExit(f'Kobo said 404 Not found for {url.split("?")[0]}: check the form ID (DAL_ASSET_UID / UPDATE_ASSET_UID).')
    r.raise_for_status(); return r

def _clean(url):
    return url.split('?')[0]   # Kobo copies ?format=json into the links it returns; file downloads must not carry it

def fetch_export(server, token, uid, name, out_path):
    """Use the export setting saved in Kobo under `name` (XLS, labels, all versions)."""
    api = f'{server.rstrip("/")}/api/v2/assets/{uid}'
    settings = _get(f'{api}/export-settings/?format=json', token).json().get('results', [])
    es = next((s for s in settings if s.get('name', '').strip().lower() == name.lower()), None)
    if not es: raise SystemExit(f'No saved export called "{name}" in Kobo. Data > Downloads > Advanced options > "Save selection as" {name}.')
    data = None
    if es.get('data_url_xlsx'):  # quick route: synchronous export of the saved setting
        try: data = _get(_clean(es['data_url_xlsx']), token).content
        except requests.HTTPError as e: print('Quick export not available, using the standard export instead:', e)
    if data is None:             # standard route: start an export with the same settings and wait for it
        r = requests.post(f'{api}/exports/?format=json', headers={'Authorization': f'Token {token}'}, json=es['export_settings'], timeout=120)
        r.raise_for_status(); job = _clean(r.json()['url']) + '?format=json'
        for _ in range(60):
            j = _get(job, token).json()
            if j.get('status') == 'complete': data = _get(_clean(j['result']), token).content; break
            if j.get('status') == 'error': raise SystemExit('Kobo export failed: ' + str(j.get('messages')))
            time.sleep(5)
        else: raise SystemExit('Kobo export took too long; the next run will try again.')
    open(out_path, 'wb').write(data); return out_path

def fetch_submissions(server, token, uid):
    url = f'{server.rstrip("/")}/api/v2/assets/{uid}/data/?format=json&limit=30000'
    out = []
    while url:
        j = _get(url, token).json(); out += j.get('results', []); url = j.get('next')
    return out
