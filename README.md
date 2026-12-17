# Sashakt Field MIS dashboard

Live page: https://sashakt-mis.github.io/sashakt-field-mis/

Every hour (09:00–19:00 IST, Monday–Saturday) GitHub fetches the Daily Activity Log and the
Item Update form from Kobo, joins them with the earlier data, locks everything with the team
passphrase and publishes one page. Nothing readable is stored in this repository.

| Folder | What is in it |
|---|---|
| `scripts/` | The build (`build.py` runs everything) |
| `src/` | Page template and the AFHC, Insights, Map and Reports views |
| `config/` | Officer list (Kobo username → name, district), place-name crosswalks |
| `data/` | Earlier Action Tracker items and AFHC sheet rounds, frozen and encrypted (`ARCHIVE_KEY`) |
| `forms/` | Item Update XLSForm to upload to Kobo |
| `assets/` | Logos, map shapes, MPR template, chart and export libraries |

**Settings** (Settings → Secrets and variables → Actions)
- Secrets: `KOBO_TOKEN`, `DASH_PASSPHRASE`, `DL_KEYS`, `ARCHIVE_KEY`
- Variables: `KOBO_SERVER`, `DAL_ASSET_UID`, `UPDATE_ASSET_UID`, `UPDATE_FORM_URL`, `EXPORT_NAME`

**Common changes**
- New officer: add their Kobo username to `config/officers.json`.
- New passphrase: change the `DASH_PASSPHRASE` secret, then Actions → Update dashboard → Run workflow.
- Do not change `ARCHIVE_KEY`: the frozen files in `data/` open only with it.

**Local test**: `LOCAL_EXPORT=export.xlsx DASH_PASSPHRASE=… ARCHIVE_KEY=… DL_KEYS='{…}' python scripts/build.py`
