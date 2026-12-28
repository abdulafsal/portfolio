"""Turns a case study's long sections into click-to-open rows, in place.

The top of each page (heading, intro, key numbers, prototype) stays open. Every
later section that has a label becomes one row; an unlabelled section that
follows is folded into the row before it. Rows open on click and stay open
until clicked again. Styles: /assets/acc.css, behaviour: /assets/acc.js.

Run from the repo root:  python3 tools/accordions.py
Already-converted pages are skipped, so it is safe to run again.
"""
import re, html, sys

PAGES = ['shipments-module', 'unineed/website', 'nhs', 'handhelds', 'sidebar', 'qrata', 'agent-nudge-lab', 'filters']
KEEP_OPEN = {'At a glance', 'Impact snapshot'}
GROUPS = {  # optional chapter headings for long pages
    'shipments-module': [
        ('Problem', ['The problem', 'Systems view']),
        ('Research', ['Research', 'Who I designed for', 'Key insight']),
        ('Design', ['The framework', 'The big call', 'Key design decisions', 'Designing for when things go wrong', 'Test &amp; iterate']),
        ('Results', ['What we shipped', 'After launch', 'Outcomes', 'What I learned']),
    ],
}
SEC = re.compile(r'<section\b[^>]*>.*?</section>', re.S)
LAB = re.compile(r'\s*<(span|div) class="lab">(.*?)</\1>', re.S)
H2 = re.compile(r'\s*<h2(?: class="sec")?>(.*?)</h2>', re.S)


def slug(t):
    return re.sub(r'[^a-z0-9]+', '-', html.unescape(re.sub('<[^>]+>', '', t)).lower()).strip('-')


def inner_of(sec):
    """content of a section, without the section tag (and the .w wrapper on case pages)"""
    body = sec[sec.index('>') + 1:sec.rindex('</section>')]
    if body.startswith('<div class="w">') and body.rstrip().endswith('</div>'):
        return body[len('<div class="w">'):body.rstrip().rindex('</div>')], True
    return body, False


def convert(path, key):
    page = open(path).read()
    if 'class="ax"' in page:
        print('skip (already done)', key); return
    a, b = page.index('<main'), page.index('</main>')
    main = page[a:b]
    secs = list(SEC.finditer(main))
    first = None
    for i, m in enumerate(secs):
        s = m.group(0)
        lab = LAB.search(s)
        if '<h1' in s or not lab: continue
        if html.unescape(lab.group(2)).strip() in KEEP_OPEN: continue
        first = i; break
    assert first is not None, key
    rows, tail_keep = [], []
    for m in secs[first:]:
        s = m.group(0)
        if 'class="pend"' in s:
            tail_keep.append(s); continue
        body, case = inner_of(s)
        lab = LAB.match(body) or LAB.search(body[:400])
        if lab:
            body = body.replace(lab.group(0), '', 1)
            h2 = H2.search(body[:600])
            title = h2.group(1).strip() if h2 else lab.group(2)
            if h2: body = body.replace(h2.group(0), '', 1)
            sid = re.match(r'<section\b[^>]*\sid="([^"]+)"', s)
            rows.append({'lab': lab.group(2), 'title': title, 'body': body.strip(), 'id': sid.group(1) if sid else None})
        else:
            assert rows, ('unlabelled section before any row', key)
            rows[-1]['body'] += '\n' + body.strip()
    # nothing but whitespace (or page wrappers) may sit between the sections we replace
    span_a, span_b = secs[first].start(), secs[-1].end()
    # empty '</div><div class="page">' splits between sections are dropped (same width either side)
    gaps = re.sub(r'\s+', '', SEC.sub('', main[span_a:span_b])).replace('</div><divclass="page">', '')
    assert gaps == '', (key, gaps[:200])
    case = inner_of(secs[first].group(0))[1]

    def row(r, n):
        pid = 'p-' + slug(r['lab'])
        anchor = f' id="{r["id"]}"' if r['id'] else ''
        return (f'<div class="ax"{anchor}><h3 class="ax-h"><button type="button" aria-expanded="false" aria-controls="{pid}">'
                f'<span class="ax-n" aria-hidden="true">{n:02d}</span>' + ('' if r['title'] == r['lab'] else f'<span class="ax-l">{r["lab"]}</span>') +
                f'<span class="ax-t">{r["title"]}</span><span class="ax-i" aria-hidden="true"></span></button></h3>'
                f'<div class="ax-p" id="{pid}" hidden>{r["body"]}</div></div>\n')

    top = ('<span class="lab">The full case study</span>' if case else '<div class="lab">The full case study</div>')
    out = top + '\n<div class="ax-top"><h2' + ('' if case else ' class="sec"') + '>Open any part <b>to read more</b></h2>' \
          '<button type="button" class="ax-all" aria-pressed="false">Open all sections</button></div>\n'
    if key in GROUPS:
        by = {r['lab']: r for r in rows}
        listed = [l for _, ls in GROUPS[key] for l in ls]
        assert sorted(listed) == sorted(by), (key, set(listed) ^ set(by))
        n = 0
        for g, ls in GROUPS[key]:
            out += f'<div class="ax-g"><span class="ax-gl">{g}</span><div class="ax-list">\n'
            for l in ls:
                n += 1; out += row(by[l], n)
            out += '</div></div>\n'
    else:
        out += '<div class="ax-g"><div class="ax-list">\n' + ''.join(row(r, i + 1) for i, r in enumerate(rows)) + '</div></div>\n'
    block = (f'<section class="axs"><div class="w">\n{out}</div></section>' if case else f'<section class="v axs">\n{out}</section>')
    block += ''.join('\n' + t for t in tail_keep)
    main = main[:span_a] + block + main[span_b:]
    page = page[:a] + main + page[b:]
    if '/assets/acc.css' not in page:
        page = page.replace('</head>', '<link rel="stylesheet" href="/assets/acc.css?v=1">\n</head>', 1)
    if '/assets/acc.js' not in page:
        page = page.replace('</body>', '<script src="/assets/acc.js?v=1" defer></script>\n</body>', 1)
    open(path, 'w').write(page)
    print('done', key, 'rows', len(rows), 'kept open', first, 'notes', len(tail_keep))


for k in (sys.argv[1:] or PAGES):
    convert(k + '/index.html', k)
