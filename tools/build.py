import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from page import page

SITE = '/home/claude/site/'
SHIP = '/home/claude/out/ship/'

def write(path, html):
    full = SITE + path
    os.makedirs(os.path.dirname(full), exist_ok=True)
    open(full, 'w').write(html)
    print(path, len(html))

# case study CSS (Unineed reference + shipments additions)
ref = open('/home/claude/out/wix-embeds/embed-1b-systems-view.html').read()
CASE_CSS = ref[ref.find('<style>') + 7:ref.find('</style>')] + '\n' + open(SHIP + 'ship.css').read()
open(SITE + 'assets/case.css', 'w').write(CASE_CSS)

# ---- Shipments module ----
body = ''.join(open(SHIP + f).read() for f in ['b1-intro.html', 'b2-systems.html', 'b3-research.html', 'b4-design.html', 'b5-shipped.html'])
ld = {
  "@context": "https://schema.org", "@type": "CreativeWork",
  "name": "XTOPUS Shipments: one system for two teams that think differently",
  "url": "https://www.abdulafsal.com/shipments-module",
  "author": {"@type": "Person", "name": "Abdul Afsal", "jobTitle": "Product Designer", "url": "https://www.abdulafsal.com/", "sameAs": ["https://www.linkedin.com/in/abdulafsal/"]},
  "abstract": "End-to-end design of the Shipments module in XTOPUS, replacing the Trello boards used by marketing, warehouse and buying teams. 900+ shipments and £80k+ of stock shipped; shipment creation from 3+ minutes to under 1."
}
write('shipments-module/index.html', page(
    'XTOPUS Shipments module: replacing Trello for 3 teams | Abdul Afsal, Product Designer',
    'End-to-end design of an ERP shipments module used by marketing, warehouse and buying teams. 900+ shipments and £80k+ of stock shipped; creating a shipment went from 3+ minutes to under 1.',
    body,
    head_extra='<link rel="stylesheet" href="/assets/case.css?v=7">\n<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>',
    canonical='/shipments-module'))

# ---- Accessibility statement ----
stmt = '''<section><div class="w" style="max-width:820px">
 <span class="lab">Accessibility</span>
 <h1 style="font-size:clamp(32px,4.4vw,48px)">Accessibility statement</h1>
 <p class="lede">I want everyone to be able to read my work, whatever device, browser or assistive technology they use. This site aims to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA.</p>
 <h2 style="margin-top:34px">What you can change</h2>
 <p>Use the <b>Accessibility</b> button at the top right of every page to:</p>
 <ul class="dash">
  <li>make text larger (two steps)</li>
  <li>switch to high contrast</li>
  <li>reduce motion, which stops the 3D carousel and animations and shows projects as a list</li>
  <li>use a more readable font (Atkinson Hyperlegible)</li>
  <li>underline all links</li>
  <li>add more space between lines, letters and words</li>
 </ul>
 <p>Your choices are saved on your device only. Nothing is sent anywhere.</p>
 <h2 style="margin-top:34px">What's built in</h2>
 <ul class="dash">
  <li>Every page can be used with a keyboard alone, with a visible focus ring and a "Skip to content" link</li>
  <li>Pages use proper headings and landmarks, and controls have labels, for screen readers</li>
  <li>Images, charts and screenshots have text descriptions</li>
  <li>The project carousel has a plain list alternative</li>
  <li>The site follows your device's reduced-motion setting automatically</li>
  <li>Text colours meet WCAG AA contrast on the dark background</li>
  <li>Pages work when zoomed to 200%</li>
 </ul>
 <h2 style="margin-top:34px">Known limitations</h2>
 <ul class="dash">
  <li>Some walkthrough videos don't have captions yet. Each one has a written description next to it</li>
  <li>Some older screenshots contain small text that I'm replacing with clearer images</li>
 </ul>
 <h2 style="margin-top:34px">Tell me if something doesn't work</h2>
 <p>If you find a barrier, email <a href="mailto:abdulaflal10@gmail.com?subject=Accessibility%20on%20your%20portfolio" style="color:#CDEB5A">abdulaflal10@gmail.com</a> and I'll fix it.</p>
 <p class="small">Last reviewed: December 2026.</p>
</div></section>'''
write('accessibility/index.html', page('Accessibility statement | Abdul Afsal', 'How abdulafsal.com supports keyboard, screen reader, low-vision and reduced-motion users, and how to report a problem.', stmt,
      head_extra='<link rel="stylesheet" href="/assets/case.css?v=7">', canonical='/accessibility/'))

# ---- Homepage ----
HOME_FONTS = '<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;700;800&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">'
from page import LIST_ICON
view_btn = f'<button class="tbtn" id="view-btn" type="button" aria-pressed="false" aria-label="Show projects as a list">{LIST_ICON}<span class="lbl">List view</span></button>'
home_ld = {"@context": "https://schema.org", "@type": "Person", "name": "Abdul Afsal", "jobTitle": "Product Designer",
  "url": "https://www.abdulafsal.com/", "email": "mailto:abdulaflal10@gmail.com", "address": {"@type": "PostalAddress", "addressLocality": "Glasgow", "addressCountry": "GB"},
  "sameAs": ["https://www.linkedin.com/in/abdulafsal/"], "knowsAbout": ["Product design", "Enterprise UX", "E-commerce", "AI-native design", "Design systems", "Accessibility"]}
write('index.html', page(
    'Abdul Afsal | Product Designer for AI, enterprise and e-commerce products',
    'Portfolio of Abdul Afsal, a Glasgow-based Product Designer specialising in AI, enterprise and e-commerce products, from early ambiguity to shipped products.',
    open(SITE + 'tools/home_body.html').read(),
    head_extra=HOME_FONTS + '\n<link rel="stylesheet" href="/assets/home.css?v=7">\n<script type="application/ld+json">' + json.dumps(home_ld) + '</script>',
    extra_tools=view_btn,
    scripts='<script src="/assets/projects.js?v=7" defer></script>\n<script src="/assets/home.js?v=7" defer></script>',
    canonical='/'))

# ---- Unineed hub ----
import re
UP = '/mnt/user-data/uploads/'
parts = ['9c3ea092-unineed-part1-overview.html', '2223f0a9-unineed-part2-shipments-products-analytics.html',
         'fe7d4f40-unineed-part3-pricing-orders-returns.html', 'ce0a80c1-unineed-part4-websites-and-devices.html']
p1 = open(UP + parts[0]).read()
HUB_CSS = p1[p1.find('<style>') + 7:p1.find('</style>')]
HUB_CSS = HUB_CSS.replace('html,body{margin:0;background:#191919;color:#fff;font-family:"Hanken Grotesk",Helvetica,Arial,sans-serif}', 'main{font-family:"Hanken Grotesk",Helvetica,Arial,sans-serif;color:#fff}')
HUB_CSS += '''
.feat{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:24px}
.fc{display:flex;flex-direction:column;background:var(--panel);border:1px solid var(--line);border-radius:14px;overflow:hidden;color:#fff;text-decoration:none}
.fc:hover{border-color:var(--lime)}
.fc .im{aspect-ratio:16/10;background:#111;overflow:hidden}
.fc .im img{width:100%;height:100%;object-fit:cover;object-position:left top;display:block}
.fc .tx{padding:16px 18px 20px}
.fc .k{font-weight:500;font-size:12px;letter-spacing:.6px;text-transform:uppercase;color:var(--lime)}
.fc .h{font-weight:400;font-size:18px;line-height:1.35;margin-top:8px}
.fc .go{margin-top:10px;font-size:14px;color:var(--muted)}
.fc.big{grid-column:span 2}
@media (max-width:860px){.feat{grid-template-columns:minmax(0,1fr)}.fc.big{grid-column:auto}}
'''
def inner(fn):
    t = open(UP + fn).read()
    b = t[t.find('<div class="page">'):]
    b = b.replace('href="https://www.abdulafsal.com/', 'href="/').replace(' target="_top"', '')
    b = re.sub(r'href="/(shipments-module|filters|handhelds|sidebar|nhs|qrata|browsecamp|agent-nudge-lab)"', r'href="/\1/"', b)
    return b
hero = '''<div class="page"><section class="v" style="padding-bottom:0">
 <div class="tag lime">E-commerce · Enterprise · Sept 2023 – Dec 2026</div>
 <h1 class="hero-t">Unineed &amp; XTOPUS: a beauty store and the platform that runs it</h1>
 <p class="p" style="max-width:820px;color:#d6d6d6">For three years I was the designer for both: unineed.com, a UK store selling 450+ beauty and fashion brands, and XTOPUS, the in-house platform its warehouse, marketing and buying teams use to run the business on web and Android handhelds.</p>
</section></div>'''
feat = '''<div class="page"><section class="v"><div class="lab">Featured case studies</div><h2 class="sec">Start with these</h2>
<div class="feat">
 <a class="fc big" href="/unineed/website/"><div class="im"><img src="/assets/img/unineed-card.jpg" alt="" loading="lazy"></div><div class="tx"><div class="k">unineed.com · Website &amp; checkout</div><div class="h">Redesigning a luxury store's journey from landing to checkout: sessions ending in a purchase went from 0.59% to 2.86%</div><div class="go">Read the case study →</div></div></a>
 <a class="fc" href="/shipments-module/"><div class="im"><img src="/assets/img/shipments-card.jpg" alt="" loading="lazy"></div><div class="tx"><div class="k">XTOPUS · Shipments</div><div class="h">Replacing Trello with one system for two teams that think differently</div><div class="go">Read the case study →</div></div></a>
 <a class="fc" href="/handhelds/"><div class="im"><img src="/assets/img/handhelds-card.jpg" alt="" loading="lazy"></div><div class="tx"><div class="k">XTOPUS · Handhelds</div><div class="h">3,000 orders a day was the ceiling</div><div class="go">Read the case study →</div></div></a>
 <a class="fc" href="/filters/"><div class="im"><img src="/assets/img/filters-card.jpg" alt="" loading="lazy"></div><div class="tx"><div class="k">XTOPUS · Orders filters</div><div class="h">1 table. 5 teams. Completely different ways of finding what matters</div><div class="go">Read the case study →</div></div></a>
 <a class="fc" href="/sidebar/"><div class="im"><img src="/assets/img/sidebar-card.jpg" alt="" loading="lazy"></div><div class="tx"><div class="k">XTOPUS · Navigation</div><div class="h">Making 50+ pages feel effortless to navigate through a sidebar</div><div class="go">Read the case study →</div></div></a>
</div></section></div>'''
hub = hero + inner(parts[0]) + feat + ''.join(inner(f) for f in parts[1:])
write('unineed/index.html', page(
    'Unineed & XTOPUS: e-commerce and enterprise product design | Abdul Afsal',
    'Three years designing unineed.com, a 450+ brand beauty store, and XTOPUS, its 10+ module operations platform on web and Android handhelds. Case studies on checkout, shipments, handhelds, filters and navigation.',
    hub, css=HUB_CSS, canonical='/unineed/'))

# ---- Unineed website & checkout case study ----
def body_of(path):
    t = open(path).read(); return t[t.find('<body>') + 6:t.find('</body>')]
W = '/home/claude/out/wix-embeds/'
pending = '''<section style="padding:10px 0"><div class="w"><div class="card" style="border-style:dashed;text-align:center;color:#cfcfcf">
 Goals, visual design and the UX sections (menu, add to bag, sold out, bag and one-page checkout) are being moved over from the old site.
</div></div></section>'''
web = body_of(W + 'embed-1-intro-impact-problems.html') + body_of(W + 'embed-1b-systems-view.html') + pending + body_of(W + 'embed-5-results.html')
web_ld = {"@context": "https://schema.org", "@type": "CreativeWork", "name": "Unineed UK's Checkout Experience Redesign", "url": "https://www.abdulafsal.com/unineed/website/",
  "author": {"@type": "Person", "name": "Abdul Afsal", "jobTitle": "Product Designer", "url": "https://www.abdulafsal.com/"},
  "abstract": "End-to-end redesign of the Unineed UK luxury marketplace's visual language and landing-to-checkout journey, launched June 2024. Jan–Jun 2025 vs Jan–Jun 2024 (Google Analytics): website revenue £95.6k to £311.5k, purchases 951 to 4,243, sessions ending in a purchase 0.59% to 2.86%, on 9% fewer sessions."}
write('unineed/website/index.html', page(
    "Unineed checkout redesign: 3.3x website revenue | Abdul Afsal, Product Designer",
    "End-to-end checkout and visual redesign for a UK luxury marketplace. Launched June 2024; Jan–Jun 2025 website revenue was 3.3x the same months of 2024 on 9% less traffic (Google Analytics).",
    web, head_extra='<link rel="stylesheet" href="/assets/case.css?v=7">\n<script type="application/ld+json">' + json.dumps(web_ld, ensure_ascii=False) + '</script>',
    canonical='/unineed/website/'))
