#!/usr/bin/env python3
"""mAsh build integrity (0.30.22, asked 31 Dec 2026). Run from the game folder before publishing:

    python3 tools/integrity.py [version]

1. Every <script src> and stylesheet <link> in index.html and crafting/rings.html gets an `integrity` (SHA-384)
   attribute, so the browser refuses any file that differs by one byte from what was published.
2. Each of those pages gets a Content-Security-Policy: scripts only from the game's own site (and the page's own
   inline script, by its hash), so nothing injected from elsewhere can run.
3. js/buildid.js and build.json are written: a root fingerprint (SHA-256) over every game file, the version and
   the build time. The game compares its own root with the published build.json to tell whether it is the official,
   current copy, and the co-op host compares guests' roots with it.

Generated files (index.html, crafting/rings.html, js/buildid.js, build.json, MANIFEST.sha1) are listed in build.json
with their own hashes but left out of the root, since they change when the root is written into them.
"""
import base64, hashlib, json, os, re, sys, time

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')) if os.path.basename(os.getcwd()) == 'tools' else os.getcwd()
GENERATED = {'index.html', 'crafting/rings.html', 'js/buildid.js', 'build.json', 'MANIFEST.sha1'}
SKIP_DIRS = {'.git', 'node_modules', '__pycache__'}
SKIP_EXT = {'.zip', '.map'}

def sha(path, algo):
    h = hashlib.new(algo)
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 16), b''):
            h.update(chunk)
    return h

def sri(path):
    return 'sha384-' + base64.b64encode(sha(path, 'sha384').digest()).decode()

TAG = re.compile(r'<(script)\b([^>]*?)\bsrc="([^"]+)"([^>]*)>|<(link)\b([^>]*?)\bhref="([^"]+)"([^>]*)>', re.I)

def add_integrity(page):
    full = os.path.join(ROOT, page)
    base = os.path.dirname(full)
    html = open(full, encoding='utf-8').read()

    def fix(m):
        if m.group(1):
            kind, pre, url, post = 'script', m.group(2), m.group(3), m.group(4)
        else:
            kind, pre, url, post = 'link', m.group(6), m.group(7), m.group(8)
            if 'stylesheet' not in (pre + post):
                return m.group(0)
        if re.match(r'^(https?:)?//', url) or url.startswith('data:'):
            return m.group(0)  # outside files: none left in mAsh (PeerJS ships with the game since 0.30.22)
        local = os.path.normpath(os.path.join(base, url.split('?')[0].split('#')[0]))
        if not os.path.isfile(local):
            print('  missing:', os.path.relpath(local, ROOT)); return m.group(0)
        attrs = re.sub(r'\s+integrity="[^"]*"', '', pre + post)
        attrs = re.sub(r'\s+crossorigin="[^"]*"', '', attrs)
        attr_url = 'src' if kind == 'script' else 'href'
        tail = ' /' if attrs.rstrip().endswith('/') else ''
        attrs = attrs.rstrip().rstrip('/').rstrip()
        pre_a, post_a = (attrs, '')
        return f'<{kind}{pre_a} {attr_url}="{url}" integrity="{sri(local)}"{tail}>'

    html = TAG.sub(fix, html)
    # Content-Security-Policy, with the hashes of the page's inline scripts
    inline = [m.group(1) for m in re.finditer(r'<script>(.*?)</script>', html, re.S)]
    hashes = ' '.join("'sha256-" + base64.b64encode(hashlib.sha256(s.encode('utf-8')).digest()).decode() + "'" for s in inline)
    csp = ("default-src 'self'; script-src 'self' " + hashes + "; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
           "font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' data: blob:; "
           "connect-src 'self' https: wss:; worker-src 'self' blob:; frame-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'")
    meta = f'<meta http-equiv="Content-Security-Policy" content="{csp}" id="csp30">'
    if 'id="csp30"' in html:
        html = re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*id="csp30">', meta, html)
    else:
        html = re.sub(r'(<head[^>]*>)', r'\1\n' + meta, html, count=1)
    open(full, 'w', encoding='utf-8').write(html)

def all_files():
    for d, dirs, files in os.walk(ROOT):
        dirs[:] = [x for x in dirs if x not in SKIP_DIRS]
        for f in files:
            p = os.path.relpath(os.path.join(d, f), ROOT).replace(os.sep, '/')
            if os.path.splitext(f)[1] in SKIP_EXT:
                continue
            yield p

def main():
    ver = sys.argv[1] if len(sys.argv) > 1 else ''
    if not ver:
        m = re.search(r"mAsh \{([0-9.]+)\}", open(os.path.join(ROOT, 'js/extras.js'), encoding='utf-8').read())
        ver = m.group(1) if m else '?'
    files = {p: sha(os.path.join(ROOT, p), 'sha256').hexdigest() for p in sorted(all_files()) if p not in GENERATED}
    root = hashlib.sha256(''.join(f'{p}:{h}\n' for p, h in files.items()).encode()).hexdigest()
    built = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
    with open(os.path.join(ROOT, 'js/buildid.js'), 'w', encoding='utf-8') as f:
        f.write('// written by tools/integrity.py: this copy\'s build fingerprint (do not edit)\n')
        f.write('globalThis.SC=globalThis.SC||{};SC.BUILD=' + json.dumps({'ver': ver, 'root': root, 'built': built, 'files': len(files)}) + ';\n')
    for page in ('crafting/rings.html', 'index.html'):
        add_integrity(page)
    gen = {p: sha(os.path.join(ROOT, p), 'sha256').hexdigest() for p in ('index.html', 'crafting/rings.html', 'js/buildid.js')}
    json.dump({'ver': ver, 'root': root, 'built': built, 'files': files, 'generated': gen}, open(os.path.join(ROOT, 'build.json'), 'w'), indent=0)
    print(f'mAsh {ver}: root {root[:16]}… over {len(files)} files; integrity and CSP written to index.html and crafting/rings.html')

if __name__ == '__main__':
    main()
