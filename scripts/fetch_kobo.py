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
    # Build a fresh export first. The quick (synchronous) link is cached by Kobo for 5 minutes,
    # so a run started right after a submission could miss it. The quick link stays as a fallback.
    data = None
    try:
        r = requests.post(f'{api}/exports/?format=json', headers={'Authorization': f'Token {token}'}, json=es['export_settings'], timeout=120)
        r.raise_for_status(); job_url = _clean(r.json()['url']); job = job_url + '?format=json'
        for _ in range(60):
            j = _get(job, token).json()
            if j.get('status') == 'complete': data = _get(_clean(j['result']), token).content; break
            if j.get('status') == 'error': raise RuntimeError(str(j.get('messages')))
            time.sleep(4)
        try: requests.delete(job_url, headers={'Authorization': f'Token {token}'}, timeout=60)   # keep Kobo's export list tidy
        except Exception: pass
    except Exception as e:
        print('Fresh export not available, using the quick export link instead:', e)
    if data is None and es.get('data_url_xlsx'):
        data = _get(_clean(es['data_url_xlsx']), token).content
    if data is None: raise SystemExit('Kobo export did not complete; the next run will try again.')
    open(out_path, 'wb').write(data); return out_path

def fetch_submissions(server, token, uid):
    url = f'{server.rstrip("/")}/api/v2/assets/{uid}/data/?format=json&limit=30000'
    out = []
    while url:
        j = _get(url, token).json(); out += j.get('results', []); url = j.get('next')
    return out
