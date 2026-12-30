"""One "facts" block (role, team, timeline, ...) and one secondary button on every project page.

The block uses the NHS page's look: a stack of rounded rows, label on the left in the
page's accent colour, value on the right. Markup is a <dl> so screen readers pair each
label with its value. The button matches the second button on the homepage video for
that project and always opens in a new tab.

Run from the repo root:  python3 tools/facts.py   (safe to run again)
"""
import re, html

ORDER = ['My role', 'Team', 'Users', "Who it's for", 'Timeline', 'What I did', 'Why this method', 'Tools']
FACTS = {
    'shipments-module': {
        'My role': 'Product Designer',
        'Team': 'Me (designer) · Product Manager · Engineering team (remote)',
        'Timeline': 'Sept 2024 – Jul 2025 · shipped July 2025',
        'What I did': 'Contextual research · Journey mapping · Ownership framework · Interaction design · Testing · Handoff · Post-launch iteration',
        'Tools': 'Figma · FigJam · Jira · Microsoft Clarity · Lyssna'},
    'unineed/website': {
        'My role': 'Product Designer',
        'Team': 'Me (designer) · Product Manager · Engineering team',
        'Timeline': 'Launched June 2024 · measured Jan – Jun 2025',
        'What I did': 'Research and audit · Goals · Design system · Journey and checkout UX · Launch · Measurement',
        'Tools': 'Google Analytics · Microsoft Clarity · Figma · Figma Make · Claude Code · Notion · GitHub'},
    'browsecamp': {
        'My role': 'Product Designer · Developer',
        'What I did': 'Concept · UX · UI · The working extension, built with Claude Code',
        'Team': 'Solo project',
        'Tools': 'Claude Code'},
    'sidebar': {
        'My role': 'Product Designer',
        'Users': 'Warehouse, marketing, buying and customer support teams',
        'Timeline': '2 weeks'},
    'agent-nudge-lab': {
        'My role': 'Product Designer',
        'Team': 'Solo project',
    },
}
CTA = {
    'shipments-module': ('/shipments-module/prototype/detailed/', 'See working prototype'),
    'unineed/website': ('https://www.unineed.com/', 'See live website'),
    'nhs': ('https://maternity-exemption.nhsbsa.nhs.uk/apply/start', 'See live service'),
    'browsecamp': ('https://chromewebstore.google.com/detail/almhfdndhbdejjiecchoigccbcggnfal?utm_source=item-share-cb', 'Try the extension'),
    'handhelds': ('https://www.figma.com/design/T5gDRjWpH8cc0wly5jHAtB/Xtopus-Redesign--Copy-?node-id=306-58598', 'See working prototype'),
    'qrata': ('https://app.qrata.ai/signin', 'See live product'),
    'sidebar': ('/sidebar/prototype/', 'See working prototype'),
    'agent-nudge-lab': ('/agent-nudge-lab/prototype/', 'See working prototype'),
}
OLD_ROW = re.compile(r'<div class="box row" style="gap:12px 32px[^"]*"><div class="mini lime" style="flex:0 0 120px">(.*?)</div><div style="[^"]*">(.*?)</div></div>', re.S)


WHY = {
    'shipments-module': "The two teams saw the same shipment differently, SKUs and deadlines versus boxes, so I watched both at work before designing the handoff between them.",
    'unineed/website': "Shoppers were already arriving and dropping out before paying, so I walked the journey to find every drop-off point, then compared the same months before and after launch in Google Analytics.",
    'nhs': "A public service had to pass GDS assessments at alpha, beta and live, so every change needed evidence: user interviews, monthly CSAT data and usability testing.",
    'handhelds': "A new device, used with gloves on a noisy floor by staff with no computer, so I researched on the warehouse floor and tested on real scanners.",
    'qrata': "A new product with no users yet, so I started from a hypothesis and an opportunity solution tree, then checked it with recruiters before designing.",
    'sidebar': "People could already find pages, just slowly, and I had 2 weeks, so I timed how long it took to reach a page and made small changes against that instead of rebuilding the navigation.",
    'agent-nudge-lab': "There was no one to interview: the question was how an AI agent behaves. So I ran a controlled experiment, changing one thing per store version across 350 trips.",
    'browsecamp': "It started as my own problem, so I built a working extension and put it on the Chrome Web Store to learn from real use.",
}
for _p, _v in WHY.items():
    FACTS.setdefault(_p, {})['Why this method'] = _v

def dl(rows):
    keys = sorted(rows, key=lambda k: ORDER.index(k) if k in ORDER else 99)
    return '<dl class="facts">' + ''.join(f'<div class="fr"><dt>{k}</dt><dd>{rows[k]}</dd></div>' for k in keys) + '</dl>'


def cta(href, label, extra=''):
    return (f'<p class="cta-row"><a class="cta-b" href="{html.escape(href)}" target="_blank" rel="noopener">{label} '
            f'<span aria-hidden="true">→</span><span class="sr"> (opens in a new tab)</span></a>{extra}</p>')


for page, (href, label) in CTA.items():
    path = page + '/index.html'
    s = open(path).read()
    case = '<div class="w">' in s[:s.find('<h1')]  # Shipments and Unineed use the other template
    # ---- collect facts: existing rows on the page, then the table above
    rows = {}
    for k, v in OLD_ROW.findall(s):
        rows[html.unescape(k).strip()] = v.strip()
    for k, v in re.findall(r'<div class="fr"><dt>(.*?)</dt><dd>(.*?)</dd></div>', s):   # rows from an earlier run
        rows.setdefault(html.unescape(k).strip(), v.strip())
    for k, v in FACTS.get(page, {}).items(): rows.setdefault(k, v)
    # ---- remove the old blocks
    s = re.sub(r'<section class="v tight"><div class="grid" style="gap:12px">.*?</div></section>\n?', '', s, count=1, flags=re.S) if 'class="v tight"><div class="grid" style="gap:12px">' in s else s
    s = OLD_ROW.sub('', s)
    s = re.sub(r'<section class="v tight"><dl class="facts">.*?</dl></section>\n?', '', s, flags=re.S)
    s = re.sub(r'\s*<dl class="facts">.*?</dl>', '', s, flags=re.S)
    s = re.sub(r'\s*<div class="meta">.*?</div></div>\s*(?=<div class="owned">)', '\n', s, count=1, flags=re.S)
    # ---- remove old buttons and links that the new button replaces
    s = s.replace('<p class="p"><a class="link" href="https://maternity-exemption.nhsbsa.nhs.uk/apply/start" target="_blank" rel="noopener">See the live service<span aria-hidden="true"> →</span><span class="sr"> (opens in a new tab)</span></a></p>', '')
    extra = ''
    keep = re.search(r'<a class="cta-l"[^>]*>.*?</a>', s, re.S)   # a text link kept from an earlier run
    if keep: extra = keep.group(0)
    if page == 'unineed/website':
        m = re.search(r'<a class="cta" href="(https://claude\.ai/artifact/[^"]+)"[^>]*>Explore the redesign[^<]*(?:<span[^>]*>[^<]*</span>)*</a>', s)
        if m:
            s = s.replace(m.group(0), '')
            extra = f'<a class="cta-l" href="{m.group(1)}" target="_blank" rel="noopener">Explore the redesign prototype<span class="sr"> (opens in a new tab)</span></a>'
    s = re.sub(r'\s*<p class="cta(?:-row)?"><a class="cta-b"[^>]*>.*?</a>(?:.*?)</p>', '', s, flags=re.S)
    button = cta(href, label, extra)
    # ---- place the button under the intro, and the facts after the hero
    if case:
        lede = re.search(r'<p class="lede"[^>]*>.*?</p>', s, re.S)
        s = s[:lede.end()] + '\n  ' + button + '\n  ' + dl(rows) + s[lede.end():]
        # the "I owned" chain now lives in the facts block
        s = re.sub(r'\s*<div class="owned">.*?</div>', '', s, count=1, flags=re.S)
    else:
        h1 = s.find('<h1')
        intro = re.compile(r'<p class="p" style="max-width:820px;color:#d6d6d6">.*?</p>|<div class="txt">.*?(?=</div>)', re.S).search(s, h1)
        s = s[:intro.end()] + button + s[intro.end():]
        hero_end = s.find('</section>', h1) + len('</section>')
        s = s[:hero_end] + f'\n<section class="v tight">{dl(rows)}</section>' + s[hero_end:]
    open(path, 'w').write(s)
    print(f'{page}: {len(rows)} facts, button "{label}"')
