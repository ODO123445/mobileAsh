#!/usr/bin/env python3
"""mAsh Beta build (0.30.25): turns a normal mAsh tree into a locked Beta tree.

  python3 tools/beta.py <repo> <version> <codes.json> <out_dir> [--new N]

codes.json maps a tester's label to their code ({"Anna": "K7QF-2M9X-..."}). It is private: keep it, never upload it.
--new N adds N fresh codes (labelled Tester 1, 2, ...) to codes.json. To revoke a code, delete its line and build again;
every build uses a new game key, so a removed code can't open any later build.

Every script index.html loads, and crafting/rings.html, are bundled, gzipped and encrypted with AES-256-GCM under a random
game key. For each code the game key is wrapped with AES-GCM under PBKDF2-SHA-256(code, random salt). The Beta tree keeps
art, sound and styles in the clear; index.html becomes a lock screen that loads beta/loader.js.
"""
import sys, os, re, json, gzip, base64, hashlib, secrets, shutil
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes

ITER = 200_000
ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
b64 = lambda b: base64.b64encode(b).decode()
norm = lambda c: re.sub(r'[^A-Z0-9]', '', c.upper())

def new_code():
    c = ''.join(secrets.choice(ALPH) for _ in range(16))
    return '-'.join(c[i:i+4] for i in range(0, 16, 4))

def sri(data): return 'sha384-' + b64(hashlib.sha384(data).digest())

def main():
    a = sys.argv[1:]
    if len(a) < 4: print(__doc__); sys.exit(1)
    repo, ver, codes_path, out = a[:4]
    codes = json.load(open(codes_path)) if os.path.exists(codes_path) else {}
    if '--new' in a:
        n = int(a[a.index('--new') + 1]); k = len(codes)
        for i in range(n):
            while f'Tester {k+1}' in codes: k += 1
            codes[f'Tester {k+1}'] = new_code(); k += 1
        json.dump(codes, open(codes_path, 'w'), indent=1)
    if not codes: sys.exit('No codes: pass --new N to make some.')

    html = open(os.path.join(repo, 'index.html'), encoding='utf-8').read()
    scripts, bundled = [], set()
    for m in re.finditer(r'<script(\s[^>]*)?>([\s\S]*?)</script>', html):
        attrs, body = m.group(1) or '', m.group(2)
        src = re.search(r'src="([^"]+)"', attrs)
        if src:
            path = src.group(1).split('?')[0]
            if path.startswith(('http:', 'https:', '//')): continue
            scripts.append([path, open(os.path.join(repo, path), encoding='utf-8').read()]); bundled.add(path)
        else:
            scripts.append([f'inline-{len(scripts)}.js', body])
    rings = open(os.path.join(repo, 'crafting/rings.html'), encoding='utf-8').read()
    payload = gzip.compress(json.dumps({'v': ver, 'scripts': scripts, 'rings': rings}).encode(), 9)

    key = AESGCM.generate_key(256); iv = secrets.token_bytes(12)
    enc = iv + AESGCM(key).encrypt(iv, payload, None)
    keys = []
    for label, code in codes.items():
        c = norm(code); salt = secrets.token_bytes(16); wiv = secrets.token_bytes(12)
        kek = PBKDF2HMAC(hashes.SHA256(), 32, salt, ITER).derive(c.encode())
        keys.append({'id': hashlib.sha256(('mash-beta-id:' + c).encode()).hexdigest()[:16], 'salt': b64(salt), 'iv': b64(wiv),
                     'w': b64(AESGCM(kek).encrypt(wiv, key, None))})
    secrets.SystemRandom().shuffle(keys)   # no order that hints at who is who

    # the Beta tree: everything except the bundled scripts and the dial page
    if os.path.exists(out): shutil.rmtree(out)
    skip = {os.path.normpath(p) for p in bundled} | {os.path.normpath('crafting/rings.html'), 'tools', 'README-dev.md'}
    for root, dirs, files in os.walk(repo):
        rel = os.path.relpath(root, repo)
        dirs[:] = [d for d in dirs if os.path.normpath(os.path.join(rel, d)) not in skip and d not in ('.git', 'node_modules')]
        for f in files:
            r = os.path.normpath(os.path.join(rel, f))
            if r in skip: continue
            os.makedirs(os.path.join(out, rel), exist_ok=True); shutil.copy2(os.path.join(root, f), os.path.join(out, r))
    os.makedirs(os.path.join(out, 'beta'), exist_ok=True)
    open(os.path.join(out, 'beta/game.enc'), 'wb').write(enc)
    json.dump({'v': ver, 'iter': ITER, 'keys': keys}, open(os.path.join(out, 'beta/keys.json'), 'w'))
    loader = open(os.path.join(repo, 'tools/beta_loader.js'), 'rb').read()
    open(os.path.join(out, 'beta/loader.js'), 'wb').write(loader)
    open(os.path.join(out, 'crafting/rings.html'), 'w').write('<!DOCTYPE html><meta charset="utf-8"><title>mAsh</title><p>This Beta build opens the crafting dial from the game.</p>')

    # index.html: no game scripts; a lock screen and the loader; scripts may come from blob: (the decrypted bundle)
    page = re.sub(r'<script(\s[^>]*)?>[\s\S]*?</script>\s*', '', html)
    lock = ('<div id="beta31"><form id="beta31f" autocomplete="off"><div class="b31t">mAsh</div><div class="b31s">Beta build · ' + ver + '</div>'
            '<label for="beta31c">Beta Tester code</label><input id="beta31c" spellcheck="false" maxlength="24" placeholder="XXXX-XXXX-XXXX-XXXX" autocapitalize="characters">'
            '<button type="submit">Open the game</button><p id="beta31msg">Enter your Beta Tester code.</p>'
            '<button type="button" id="beta31x" class="b31x">Forget code on this browser</button></form></div>\n'
            f'<script src="beta/loader.js?v={ver}" integrity="{sri(loader)}"></script>\n')
    page = page.replace('</body>', lock + '</body>')
    csp = re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"]*)"', page).group(1)
    # the dial's page runs as a blob: document, which also obeys this page's policy, so its inline scripts' hashes go here too
    rh = ' '.join("'sha256-" + b64(hashlib.sha256(m.group(1).encode()).digest()) + "'" for m in re.finditer(r'<script>([\s\S]*?)</script>', rings))
    csp2 = re.sub(r"script-src [^;]*", "script-src 'self' blob: " + rh, csp)
    csp2 = re.sub(r"frame-src [^;]*", "frame-src 'self' blob:", csp2)
    page = page.replace(csp, csp2)
    open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(page)
    print(f'mAsh {ver} Beta: {len(scripts)} scripts + the crafting dial encrypted ({len(enc)//1024} KB); {len(keys)} tester codes; tree in {out}')

if __name__ == '__main__': main()
