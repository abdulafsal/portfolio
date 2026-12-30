"""Adds an "Up next" block to the bottom of every project page.

Up next is the following project in the homepage order (the last one wraps to
the first), plus two related projects. Data comes from assets/projects.js, so
titles, images and summaries match the homepage list view.

Run from the repo root after changing the order or a card:  python3 tools/suggest.py
"""
import json, re, subprocess, html

PROJECTS = json.loads(subprocess.check_output(
    ['node', '-e', 'global.window={};require("./assets/projects.js");console.log(JSON.stringify(window.PROJECTS))']))
BY = {p['href']: p for p in PROJECTS}
ORDER = [p['href'] for p in PROJECTS]
RELATED = {
    '/shipments-module/': ['/handhelds/', '/sidebar/'],
    '/unineed/website/': ['/shipments-module/', '/agent-nudge-lab/'],
    '/nhs/': ['/qrata/', '/unineed/website/'],
    '/browsecamp/': ['/agent-nudge-lab/', '/sidebar/'],
    '/handhelds/': ['/shipments-module/', '/sidebar/'],
    '/qrata/': ['/nhs/', '/browsecamp/'],
    '/sidebar/': ['/shipments-module/', '/handhelds/'],
    '/agent-nudge-lab/': ['/browsecamp/', '/unineed/website/'],
}
START, END = '<!-- up-next -->', '<!-- /up-next -->'
e = lambda s: html.escape(s, quote=True)


def block(href):
    i = ORDER.index(href)
    nxt = BY[ORDER[(i + 1) % len(ORDER)]]
    rel = [BY[h] for h in RELATED[href] if h != nxt['href'] and h != href][:2]
    if len(rel) < 2:  # top up from the homepage order if a related pick is the next one
        for h in ORDER[i + 2:] + ORDER[:i]:
            if h not in (href, nxt['href']) and BY[h] not in rel: rel.append(BY[h])
            if len(rel) == 2: break
    card = lambda p: (f'<a class="nx-card" href="{p["href"]}"><span class="nx-im"><img src="{p["img"]}" alt="" loading="lazy" width="640" height="480"></span>'
                      f'<span class="nx-tx"><span class="nx-m">{e(p["meta"])}</span><span class="nx-t">{e(p["title"])}</span></span></a>')
    return (f'{START}<section class="nx" aria-labelledby="nx-h"><div class="nx-w">'
            f'<h2 class="nx-h" id="nx-h">Up next</h2>'
            f'<a class="nx-main" href="{nxt["href"]}"><span class="nx-im"><img src="{nxt["img"]}" alt="" loading="lazy" width="640" height="480"></span>'
            f'<span class="nx-tx"><span class="nx-m">{e(nxt["meta"])}</span><span class="nx-t">{e(nxt["title"])}</span>'
            f'<span class="nx-s">{e(nxt["summary"])}</span><span class="nx-go">Read the case study <span aria-hidden="true">→</span></span></span></a>'
            f'<h3 class="nx-sub">You might also like</h3><div class="nx-row">{"".join(card(p) for p in rel)}</div>'
            f'<a class="nx-all" href="/">See all projects</a></div></section>{END}')


for href in ORDER:
    path = href.strip('/') + '/index.html'
    s = open(path).read()
    s = re.sub(re.escape(START) + r'.*?' + re.escape(END), '', s, flags=re.S)
    s = s.replace('</main>', block(href) + '\n</main>', 1)
    open(path, 'w').write(s)
    print('up next on', href)
