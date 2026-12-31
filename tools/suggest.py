"""Adds an "Up next" block to the bottom of every project page.

Up next is one project: the next of the four homepage projects (the last wraps to
the first); every other page suggests the first of the four. Data comes from assets/projects.js, so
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
    top = ORDER[:4]                      # only the four projects shown on the homepage are suggested
    nxt = BY[top[(top.index(href) + 1) % 4]] if href in top else BY[top[0]]
    return (f'{START}<section class="nx" aria-labelledby="nx-h"><div class="nx-w">'
            f'<h2 class="nx-h" id="nx-h">Up next</h2>'
            f'<a class="nx-main" href="{nxt["href"]}"><span class="nx-im"><img src="{nxt["img"]}" alt="" loading="lazy" width="640" height="480"></span>'
            f'<span class="nx-tx"><span class="nx-m">{e(nxt["meta"])}</span><span class="nx-t">{e(nxt["title"])}</span>'
            f'<span class="nx-s">{e(nxt["summary"])}</span><span class="nx-go">Read the case study <span aria-hidden="true">→</span></span></span></a>'
            f'<a class="nx-all" href="/">Back to the homepage</a></div></section>{END}')


for href in ORDER:
    path = href.strip('/') + '/index.html'
    s = open(path).read()
    s = re.sub(re.escape(START) + r'.*?' + re.escape(END), '', s, flags=re.S)
    s = s.replace('</main>', block(href) + '\n</main>', 1)
    open(path, 'w').write(s)
    print('up next on', href)
