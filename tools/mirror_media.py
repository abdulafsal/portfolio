"""Copy every image, video, file and embed still hosted on Wix into this repo,
then point the pages at the local copies. Run by the "Mirror Wix media" action."""
import os, re, hashlib, urllib.request, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets' / 'media'
OUT.mkdir(parents=True, exist_ok=True)
PAT = re.compile(r'https://(?:static\.wixstatic\.com/media/[^"\'\s)]+|video\.wixstatic\.com/video/[^"\'\s)]+|www-abdulafsal-com\.filesusr\.com/html/[^"\'\s)]+|www\.abdulafsal\.com/_files/ugd/[^"\'\s)]+)')

def local_name(url):
    base = url.split('?')[0].rstrip('/')
    if 'video.wixstatic.com' in base:  # .../video/<id>/<res>/mp4/file.mp4
        parts = base.split('/'); return f'{parts[4]}.mp4'
    name = base.split('/')[-1]
    if '~mv2' in base and '/v1/' in base:
        name = base.split('/media/')[1].split('/')[0]
    name = name.replace('~mv2', '')
    if '.' not in name: name += '.bin'
    return name

done = {}
for html in ROOT.rglob('*.html'):
    if '.github' in html.parts or 'tools' in html.parts: continue
    text = html.read_text(encoding='utf-8')
    urls = set(PAT.findall(text))
    if not urls: continue
    for url in sorted(urls):
        if url not in done:
            name = local_name(url); dest = OUT / name
            if not dest.exists():
                try:
                    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
                    with urllib.request.urlopen(req, timeout=60) as r: dest.write_bytes(r.read())
                    print('saved', name)
                except Exception as e:
                    print('FAILED', url, e); continue
            done[url] = '/assets/media/' + name
        text = text.replace(url, done[url])
    html.write_text(text, encoding='utf-8')
print(len(done), 'files mirrored')
