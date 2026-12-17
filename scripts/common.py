"""Shared helpers: encryption (AES-256-GCM, key from passphrase via PBKDF2-SHA256), paths."""
import os, json, base64
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def path(*p): return os.path.join(BASE, *p)

def encrypt(obj, passphrase, iterations=250000):
    salt, iv = os.urandom(16), os.urandom(12)
    key = PBKDF2HMAC(hashes.SHA256(), 32, salt, iterations).derive(passphrase.encode())
    ct = AESGCM(key).encrypt(iv, json.dumps(obj, ensure_ascii=False, default=str).encode(), None)
    b = lambda x: base64.b64encode(x).decode()
    return {'v': 1, 'kdf': 'PBKDF2-SHA256', 'iter': iterations, 'salt': b(salt), 'iv': b(iv), 'ct': b(ct)}

def decrypt(enc, passphrase):
    b = base64.b64decode
    key = PBKDF2HMAC(hashes.SHA256(), 32, b(enc['salt']), enc['iter']).derive(passphrase.encode())
    return json.loads(AESGCM(key).decrypt(b(enc['iv']), b(enc['ct']), None))

def need(name):
    v = os.environ.get(name, '').strip()
    if not v: raise SystemExit(f'Missing setting: {name}. Add it under Settings > Secrets and variables > Actions.')
    return v
