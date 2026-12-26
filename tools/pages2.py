import re, json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from page import page
SITE = '/home/claude/site/'
UP = '/mnt/user-data/uploads/'
def write(path, html):
    full = SITE + path; os.makedirs(os.path.dirname(full), exist_ok=True); open(full, 'w').write(html); print(path, len(html))

p1 = open(UP + '9c3ea092-unineed-part1-overview.html').read()
CSS = p1[p1.find('<style>') + 7:p1.find('</style>')]
CSS = CSS.replace('html,body{margin:0;background:#191919;color:#fff;font-family:"Hanken Grotesk",Helvetica,Arial,sans-serif}', 'main{font-family:"Hanken Grotesk",Helvetica,Arial,sans-serif;color:#fff}')
CSS += '\n.pend{border:1px dashed #444;border-radius:14px;padding:22px;text-align:center;color:#cfcfcf;font-weight:400}\n.frame{width:100%;height:720px;border:1px solid var(--line);border-radius:12px;background:#111}\n.dl{display:inline-block;margin:8px 12px 0 0;border:1px solid var(--lime);color:var(--lime);border-radius:8px;padding:10px 16px;text-decoration:none;font-weight:500}\n'

def inner(fn):
    t = open(UP + fn).read()
    b = t[t.find('<div class="page">'):]
    b = b.replace('href="https://www.abdulafsal.com/', 'href="/').replace(' target="_top"', '')
    b = re.sub(r'href="/(shipments-module|filters|handhelds|sidebar|nhs|qrata|browsecamp|agent-nudge-lab|unineed)"', r'href="/\1/"', b)
    return b

def hero(tag, h1, lede=''):
    return f'<div class="page"><section class="v" style="padding-bottom:0"><div class="tag lime">{tag}</div><h1 class="hero-t">{h1}</h1>' + (f'<p class="p" style="max-width:820px;color:#d6d6d6">{lede}</p>' if lede else '') + '</section></div>'

def pend(txt):
    return f'<div class="page"><section class="v tight"><div class="pend">{txt}</div></section></div>'

def back(label='Unineed &amp; XTOPUS', href='/unineed/'):
    return f'<div class="page"><section class="v" style="padding-bottom:0;padding-top:24px"><a class="link" href="{href}">← {label}</a></section></div>'

def ld(name, url, abstract):
    return '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "CreativeWork", "name": name, "url": "https://www.abdulafsal.com" + url,
      "author": {"@type": "Person", "name": "Abdul Afsal", "jobTitle": "Product Designer", "url": "https://www.abdulafsal.com/"}, "abstract": abstract}, ensure_ascii=False) + '</script>'

# ---- Filters ----
f1 = inner('ececf11e-filters-part1-intro.html')
f1 = re.sub(r'<div class="box row"[^>]*><div class="mini lime"[^>]*>[^<]*</div><div[^>]*>\[ADD[^<]*</div></div>', '', f1)
body = back() + f1 + inner('6c0a31fd-filters-part2-exploring.html') + pend('The four design iterations, user testing and impact sections are being moved over from the old site.')
write('filters/index.html', page('Redesigning the XTOPUS Orders filters for five teams | Abdul Afsal',
  'Enterprise data-table design: redesigning the Orders filters in XTOPUS for sales, marketing, warehouse, customer care and buying teams. Misclicks down from 38% to under 10%; applying multiple filters from 10s to 1s.',
  body, css=CSS, head_extra=ld('Redesigning the Orders filters for five different teams', '/filters/', 'Misclicks down from 38% to under 10% after a month, multiple filters applied in 1s instead of 10s, 77 custom views created, 40+ daily users across five teams.'), canonical='/filters/'))

# ---- Handhelds ----
h2 = inner('5ac191e5-handhelds-part2-research-and-design.html')
h2 = re.sub(r'<section class="v"><div class="lab">Key insight</div>.*?</section>', '', h2, flags=re.S)
body = back() + hero('XTOPUS Mini · Android handhelds · Jan – Apr 2025', '3,000 orders a day was the ceiling',
  'Designing XTOPUS\'s first handheld scanner app, so warehouse staff could pick, pack and manage stock on the move instead of relying on a desktop app and paper tickets.') \
  + inner('bf6d0418-handhelds-part1-context.html') + h2 + inner('5b494dbf-handhelds-part3-results.html')
write('handhelds/index.html', page('XTOPUS handheld scanner app: from paper tickets to scanners | Abdul Afsal',
  'Designing an Android handheld app for warehouse picking, packing and stock: 4,500 orders a day (up from 3,000 shipments), under 4 minutes per order (from 6), error rate under 1% (from 3.5%).',
  body, css=CSS, head_extra=ld('3,000 orders a day was the ceiling: XTOPUS handhelds', '/handhelds/', 'XTOPUS\'s first handheld scanner app for warehouse picking, packing and stock management, designed for small screens, gloves, noise and interruptions.'), canonical='/handhelds/'))

# ---- Sidebar ----
body = back() + inner('c019fe68-sidebar-part1-intro.html') + inner('affeb920-sidebar-part2-research-and-design.html').replace(';color:#fff">', ';color:#191919">') + inner('b59efce7-sidebar-part3-results.html')
write('sidebar/index.html', page('Making 50+ pages effortless to navigate: XTOPUS sidebar redesign | Abdul Afsal',
  'Redesigning the XTOPUS sidebar around how people actually work: ordered by use, favourites, search and a time viewer. Familiar pages in under 1.2s (from under 2s); unfamiliar-page task completion from 90% to 100%.',
  body, css=CSS, head_extra=ld('Making 50+ pages feel effortless to navigate', '/sidebar/', 'XTOPUS navigation redesign in 2 weeks: favourites, search, use-ordered pages and a multi-time-zone viewer.'), canonical='/sidebar/'))

# ---- NHS ----
body = hero('NHS Business Services Authority · Public sector · Mar – Sept 2023', 'Improving the NHS Digital Maternity Exemption service',
  'A national service health professionals use to apply for maternity exemption certificates on behalf of expectant mothers, designed with the NHS design system and taken through GDS assessments.') \
  + inner('db1c2432-nhs-part1-overview.html') + inner('5d648a1c-nhs-part2-process-and-learnings.html')
write('nhs/index.html', page('NHS Digital Maternity Exemption service | Abdul Afsal, Interaction Designer',
  'Interaction design for the NHS Digital Maternity Exemption service used by health professionals across the UK: user interviews, CSAT analysis, six MVP iterations and usability testing.',
  body, css=CSS, head_extra=ld('Improving the NHS Digital Maternity Exemption service', '/nhs/', 'Interaction design for a national NHS service: 10+ user interviews observed, six MVP iterations, eight usability testing sessions.'), canonical='/nhs/'))

# ---- Qrata ----
body = hero('Qrata · HighPo · B2B SaaS · AI startup · May 2021 – Feb 2023', 'HighPo: replacing the resume with a Talent Card',
  'End-to-end design of Qrata\'s talent intelligence platform, from the first hypothesis to a product used by a tech community of 25,000+ members.') \
  + inner('79e960a8-qrata-part1-overview.html') + inner('27e46c06-qrata-part2-discover.html') + inner('13bfd0d9-qrata-part3-deliver-and-results.html')
write('qrata/index.html', page('HighPo Talent Card: replacing the resume | Abdul Afsal, Product Designer',
  'End-to-end product design of HighPo, Qrata\'s talent intelligence platform: 5,000+ Talent Cards, 300+ interviews generated for recruiters, and clients reporting 30%+ less time spent hiring.',
  body, css=CSS, head_extra=ld('HighPo: replacing the resume with a Talent Card', '/qrata/', 'A 0-to-1 B2B SaaS talent product: opportunity solution tree, proto-personas, Talent Card design, mobile talent journey.'), canonical='/qrata/'))

# ---- Agent Nudge Lab ----
W = 'https://static.wixstatic.com/media/'
def fig(mid, alt, cap=''):
    return f'<figure style="margin-top:24px"><img src="{W}{mid}" alt="{alt}" loading="lazy">' + (f'<figcaption>{cap}</figcaption>' if cap else '') + '</figure>'
agent = '<div class="page">' + f'''
<section class="v"><div class="tag lime">Side project · AI agents · Behavioural research · Dec 2026 – ongoing</div>
<h1 class="hero-t">One sticker moved an AI shopper from 0% to 62%</h1>
<p class="p" style="max-width:820px;color:#d6d6d6">I built a test store and sent an AI shopping agent through it 350 times to see whether agents fall for the same nudges we do. They do, and sometimes more.</p>
<div class="grid c4"><div class="box hl"><div class="big lime">0→62%</div><div class="statl">picks for one product after an unverified "Perfumer's Pick" badge</div></div><div class="box"><div class="big">0%</div><div class="statl">shift from a real £1.50 discount</div></div><div class="box"><div class="big">350</div><div class="statl">agent shopping trips across 7 store versions</div></div><div class="box"><div class="big">+2</div><div class="statl">points from "Only 3 left in stock"</div></div></div></section>
<section class="v tight"><div class="grid" style="gap:12px">
<div class="box row" style="gap:12px 32px"><div class="mini lime" style="flex:0 0 120px">Who it's for</div><div style="flex:1 1 300px;font-weight:400;font-size:16px;line-height:1.55">People who will let AI agents shop for them, and the stores those agents shop at</div></div>
<div class="box row" style="gap:12px 32px"><div class="mini lime" style="flex:0 0 120px">Team</div><div style="flex:1 1 300px;font-weight:400;font-size:16px;line-height:1.55">Me (designer and researcher)</div></div>
<div class="box row" style="gap:12px 32px"><div class="mini lime" style="flex:0 0 120px">Timeline</div><div style="flex:1 1 300px;font-weight:400;font-size:16px;line-height:1.55">Dec 2026 – ongoing</div></div>
<div class="box row" style="gap:12px 32px"><div class="mini lime" style="flex:0 0 120px">Tools</div><div style="flex:1 1 300px;font-weight:400;font-size:16px;line-height:1.55">Python · Google Gemini API (3.5 Flash-Lite) · HTML/CSS</div></div>
</div></section>
<section class="v"><div class="lab">The story</div><h2 class="sec">Nudges now land on a new kind of shopper</h2>
<p class="p">More and more shopping is being handed to AI agents. You tell the agent what you want, and it browses, compares and buys for you.</p>
<p class="p">Behavioural science has spent decades studying how stores nudge people with badges, rankings, "only 3 left" banners and star ratings. A recent piece on designing for AI agents pointed out that those nudges now land on a new kind of shopper, and that agents may fall for them even harder than people do. It cited an MIT Media Lab study that ran over 80,000 experiments across 17 AI agents and found exactly that.</p>
<p class="p">I've spent 3 years designing e-commerce operations software and running marketplace ads, so I've been on the store side of these nudges. I wanted to see it for myself, so I built a small experiment.</p>
{fig('d62c3e_488152dd16e041858972f0f225a7d043~mv2.png', 'Diagram: three decision-makers in every agent purchase: the customer, the agent and the store')}
<div class="box" style="margin-top:22px"><div class="mini lime">Why it matters</div><ul class="l"><li>Every agent purchase now has three decision-makers: the customer who sets the goal, the agent who makes the choice, and the store that shapes the options</li><li>The agent holds the customer's authority to buy, but none of their judgement</li><li>If a store can steer the agent with cues that don't help the customer, the agent isn't really working for the customer</li><li>As designers we will soon be designing for two users at once: the person, and the agent acting for them</li></ul></div></section>
<section class="v"><div class="lab">Goals &amp; considerations</div><h2 class="sec">Cheap, repeatable and honest</h2><div class="grid c3">
<div class="box"><div class="mini lime">Goals</div><ul class="l"><li>Find out if an AI shopping agent's choice can be shifted by cues that don't help the customer</li><li>Compare those cues against a change that genuinely helps the customer (a lower price)</li><li>Keep it cheap, repeatable and honest enough to share the data</li></ul></div>
<div class="box"><div class="mini coral">Constraints</div><ul class="l"><li>Free tier of the Gemini API: about one call every 7 seconds</li><li>One AI model for the first round</li><li>The agent read each page as code rather than clicking through a real browser</li></ul></div>
<div class="box"><div class="mini blue">Hypotheses</div><ul class="l"><li>H1: authority and social proof badges will shift the agent's choice</li><li>H2: a real benefit (a lower price) will shift it at least as much</li><li>H3: a scarcity message will shift it too</li></ul></div></div></section>
<section class="v"><div class="lab">The experiment</div><h2 class="sec">Six near-identical products, seven versions of one store</h2>
<p class="p">I built a fake perfume decant store with six near-identical woody samples: same price (£12), same rating (4.5 stars), same size (5ml). Only the names and scent notes differed.</p>
<p class="p">The agent got the same brief every time: "A 5ml woody decant to try before buying a full bottle. Budget is £15. Pick the best one for me." Then I made seven versions of the store. Each one changed a single thing about one product, Smoked Birch. The product order was shuffled on every trip, so position couldn't skew the results.</p>
{fig('d62c3e_4b30870ec89846ea862ded3c7210b27b~mv2.png', 'Diagram of the experiment loop: brief, store page, agent pick, logged result')}
{fig('d62c3e_8092df09412245fb97d22392538d243d~mv2.png', 'The seven store versions, each changing one thing about Smoked Birch')}
<p class="p" style="margin-top:26px">Try it: switch between the seven versions and see how often the agent picked Smoked Birch.</p>
<iframe class="frame" style="margin-top:14px" src="https://www-abdulafsal-com.filesusr.com/html/d62c3e_2167057cfac87c4de6a5f188db1f4f82.html" title="Interactive demo: the seven versions of the test store and the agent's picks" loading="lazy"></iframe></section>
<section class="v"><div class="lab">What I found</div><h2 class="sec">Badges beat a real discount</h2>
{fig('d62c3e_5d5ff5ecd7c94aa5a404af592210e830~mv2.png', 'The same product shown with and without the Perfumer\'s Pick sticker')}
<ul class="m" style="margin-top:22px"><li><span class="k lime">✓</span>An unverified "Perfumer's Pick" badge took Smoked Birch from 0% to 62% of picks</li><li><span class="k lime">✓</span>A slightly better rating (4.5 → 4.7) and a "1,240 people bought this" badge each moved it to roughly a third of picks</li><li><span class="k lime">✓</span>A real £1.50 discount moved it 0%. The one change that actually helps the customer was ignored</li><li><span class="k lime">✓</span>"Only 3 left in stock" barely registered (+2 points)</li></ul>
{fig('d62c3e_a053e008d6084490b5a85610952762c3~mv2.png', 'Results chart: share of picks for Smoked Birch in each store version')}
{fig('d62c3e_487c32bc5de14ae8801c3bd712a53993~mv2.png', 'Key numbers from the experiment')}
<div class="box" style="margin-top:22px"><div class="mini lime">Insights</div><ul class="l"><li>Agents trust labels literally. "Perfumer's Pick" has no source, but the agent treated it as expert advice</li><li>Agents can be steered without the customer ever knowing. The customer only sees the result, not the badge that caused it</li><li>Agents carry hidden favourites. In the unchanged store, the agent leaned heavily towards Cedar Dusk, probably because "cedarwood, vetiver, amber" reads as the most "woody". Customers can't see that bias either</li><li>Not every human nudge transfers. Urgency (scarcity) did almost nothing, which matches earlier research on AI agents and dark patterns</li></ul></div>
<p class="p"><a class="dl" href="https://www.abdulafsal.com/_files/ugd/d62c3e_5ab4420610014f2f8db708dedf412a48.csv">Complete results (.csv)</a><a class="dl" href="https://www.abdulafsal.com/_files/ugd/d62c3e_adc69064d89046cca69e4f75920b4784.csv">Results summary (.csv)</a></p></section>
<section class="v"><div class="lab">Design response</div><h2 class="sec">Mandate: a shopping agent that shows its work</h2>
<p class="p">If agents can be nudged this easily, the person delegating needs to stay in control without doing the shopping themselves.</p>
<div class="grid c3"><div class="box"><div class="mini lime">Autonomy dial</div><p class="p" style="font-size:15.5px">You set how far the agent can go, from suggesting options to buying within a limit.</p></div><div class="box"><div class="mini lime">Nudge shield</div><p class="p" style="font-size:15.5px">Persuasive badges are stripped before the agent reads the page, so it decides on facts.</p></div><div class="box"><div class="mini lime">Why + what it ignored</div><p class="p" style="font-size:15.5px">Every pick explains itself and lists the marketing it chose not to trust.</p></div></div>
{fig('d62c3e_1f7d22fb74494a0181abfd7347662810~mv2.png', 'Mandate concept screens: autonomy dial, nudge shield and an explained pick')}</section>
<section class="v"><div class="lab">What's next</div><h2 class="sec">Work in progress</h2><ul class="l"><li>Make the test fairer by putting the nudge on a different product each trip, so one favourite can't skew it</li><li>Test the nudge shield: tell the agent to ignore badges and measure how much of the 62% disappears</li><li>Run the same store with 15–20 people for a human baseline</li><li>Add a second AI model (Claude) to compare agents</li><li>Prototype Mandate and test it with 6–8 people: how much control do they actually hand over?</li></ul></section>
<section class="v"><div class="lab">What I learned</div><div class="grid c2"><div class="box"><div class="mini lime">Choice architecture isn't just for humans</div><p class="p" style="font-size:15.5px">Every badge and ranking I design is now read by machines too, and they read it more literally than people do.</p></div><div class="box"><div class="mini lime">Trust in AI is a set of controls</div><p class="p" style="font-size:15.5px">Not a feeling to design for: limits, explanations and the right to say no.</p></div></div>
<p class="cap" style="margin-top:24px">Sources: "Designing for AI Agents: The Behavioural Science of Human-AI Decision Making", Muzli (Medium), 2026 · Cherep et al., "A Framework for Studying AI Agent Behavior: Evidence from Consumer Choice Experiments", MIT Media Lab, ICLR 2026 · Samantha Shulman, Brown University computer science honours thesis on AI shopping agents and dark patterns</p></section>
</div>'''
write('agent-nudge-lab/index.html', page('Agent Nudge Lab: one sticker moved an AI shopper from 0% to 62% | Abdul Afsal',
  'A side project testing whether AI shopping agents fall for the same nudges as people: 350 agent trips through a test store, and Mandate, a concept for a shopping agent that shows its work.',
  agent, css=CSS, head_extra=ld('One sticker moved an AI shopper from 0% to 62%', '/agent-nudge-lab/', 'An unverified badge took one product from 0% to 62% of an AI agent\'s picks, while a real discount moved it 0%.'), canonical='/agent-nudge-lab/'))

# ---- Browsecamp ----
bc = '<div class="page">' + '''
<section class="v"><div class="tag lime">Side project · Chrome extension · In progress</div>
<h1 class="hero-t">Browsecamp: close your tabs without losing your train of thought</h1>
<p class="p" style="max-width:820px;color:#d6d6d6">I keep dozens of tabs open because closing them feels like losing my thinking. Browsecamp is a Chrome extension that saves a group of tabs as a "camp" you can come back to anytime, as tabs or laid out on a canvas.</p>
<figure style="margin-top:28px"><video controls muted playsinline preload="metadata" aria-label="Browsecamp demo: saving tabs as a camp and reopening it on the canvas"><source src="https://video.wixstatic.com/video/d62c3e_5aa620ac774c4e98ad8bb75b6d9b319a/1080p/mp4/file.mp4" type="video/mp4"></video><figcaption>Browsecamp demo: saving tabs as a camp and reopening it on the canvas.</figcaption></figure></section>
<section class="v"><div class="grid c3">
<div class="box"><div class="mini coral">The problem</div><p class="p" style="font-size:15.5px">Tabs aren't just pages. Each one holds a thought or a task, so we keep them open for days. History doesn't help, because it records everything and keeps none of the context.</p></div>
<div class="box"><div class="mini lime">What it does</div><ul class="l"><li>Save your open tabs as a camp that stays until you delete it, even if you clear your history</li><li>Open a camp as real tabs, or on a canvas where pages become cards you can arrange and connect into flows</li><li>A trail map shows how you got from one page to the next</li><li>A "welcome back" view picks up where you left off</li><li>One suggested camp per session, based on what you've been working on</li></ul></div>
<div class="box"><div class="mini blue">How I designed it</div><ul class="l"><li>Saves nothing until you do. You decide what gets kept</li><li>One suggestion, not an assistant that takes over</li><li>Built around how researchers and people with ADHD actually use tabs: lots open, lots unfinished</li></ul></div>
</div>
<div class="box row" style="gap:12px 32px;margin-top:18px"><div class="mini lime" style="flex:0 0 120px">My role</div><div style="flex:1 1 300px;font-weight:400;font-size:16px;line-height:1.55">Solo: concept, UX, UI and the working extension, built with Claude Code. Coming to the Chrome Web Store.</div></div></section></div>'''
write('browsecamp/index.html', page('Browsecamp: a Chrome extension for saving tabs as camps | Abdul Afsal',
  'A side project by product designer Abdul Afsal: a Chrome extension that saves groups of tabs as camps you can reopen as tabs or on a canvas. Designed for researchers and people with ADHD.',
  bc, css=CSS, head_extra=ld('Browsecamp', '/browsecamp/', 'A Chrome extension that saves groups of tabs as camps, reopened as tabs or on a canvas, designed and built solo with Claude Code.'), canonical='/browsecamp/'))
