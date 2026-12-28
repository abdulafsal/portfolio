"""Builds two review variations of the Shipments case study from the live page.

  /shipments-module/v1/  every section kept, collapsed into click-to-open rows
  /shipments-module/v2/  concise one-screen-per-idea summary

Run from the repo root:  python3 tools/variants.py
"""
import re, os, html

SRC = 'shipments-module/index.html'
page = open(SRC).read()

head_end = page.index('<main id="main" tabindex="-1">') + len('<main id="main" tabindex="-1">')
main_end = page.index('</main>')
HEAD, MAIN, TAIL = page[:head_end], page[head_end:main_end], page[main_end:]

# every page variation is a review draft: keep it out of search
HEAD = HEAD.replace('<link rel="canonical"', '<meta name="robots" content="noindex">\n<link rel="canonical"', 1)


def switcher(active):
    items = [('/shipments-module/', 'Current<span class="vl"> page</span>'), ('/shipments-module/v1/', '<span class="vl">Variation </span><span class="vs">V</span>1 · accordions'),
             ('/shipments-module/v2/', '<span class="vl">Variation </span><span class="vs">V</span>2 · concise')]
    links = ''.join(
        f'<a href="{h}"{" aria-current=\"page\"" if i == active else ""}>{t}</a>' for i, (h, t) in enumerate(items))
    return (f'<nav class="vsw" aria-label="Page variations, draft for review"><span aria-hidden="true">Draft for review</span>{links}</nav>\n')


SW_CSS = '''
body{padding-bottom:84px}
.vsw{position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:60;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;width:max-content;max-width:calc(100% - 24px);box-shadow:0 10px 30px rgba(0,0,0,.5);padding:6px;border-radius:999px;background:rgba(20,20,24,.88);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(10px);font:500 13px "DM Sans",sans-serif}
.vsw>span{color:#9a9a9a;padding:0 8px 0 10px}
.vsw a{color:#fff;text-decoration:none;padding:7px 12px;border-radius:999px}
.vsw a:hover{background:rgba(255,255,255,.08)}
.vsw a[aria-current]{background:var(--grad);color:#0b0b0f}
.vsw a:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
.vsw .vs{display:none}
@media (max-width:600px){.vsw{flex-wrap:nowrap;font-size:12.5px;gap:2px}.vsw>span{display:none}.vsw .vl{display:none}.vsw .vs{display:inline}.vsw a{padding:7px 10px;white-space:nowrap}}
'''

sections = [s for s in re.split(r'\n(?=<section)', MAIN) if s.strip().startswith('<section')]


def lab_of(s):
    m = re.search(r'<span class="lab">(.*?)</span>', s)
    return m.group(1) if m else ''


# ---------------------------------------------------------------- variation 1
GROUPS = [
    ('Problem', ['The problem', 'Systems view']),
    ('Research', ['Research', 'Who I designed for', 'Key insight']),
    ('Design', ['The framework', 'The big call', 'Key design decisions', 'Designing for when things go wrong',
                'Test &amp; iterate']),
    ('Results', ['What we shipped', 'After launch', 'Outcomes', 'What I learned']),
]
by_lab = {lab_of(s): s for s in sections}
always_open = sections[:2]  # hero + impact snapshot
missing = [l for _, ls in GROUPS for l in ls if l not in by_lab]
assert not missing, missing
assert len(always_open) + sum(len(ls) for _, ls in GROUPS) == len(sections), 'a section would be dropped'


def slug(t):
    return re.sub(r'[^a-z0-9]+', '-', html.unescape(t).lower()).strip('-')


def panel(lab, s, n):
    sid = re.search(r'<section[^>]*\sid="([^"]+)"', s)
    inner = s[s.index('<div class="w">') + len('<div class="w">'):s.rindex('</div></section>')]
    h2 = re.search(r'\s*<h2>(.*?)</h2>', inner, re.S)
    title = h2.group(1) if h2 else lab
    inner = inner.replace(re.search(r'\s*<span class="lab">.*?</span>', inner).group(0), '', 1)
    if h2: inner = inner.replace(h2.group(0), '', 1)
    pid = 'p-' + slug(lab)
    anchor = f' id="{sid.group(1)}"' if sid else ''
    return (f'<div class="ax"{anchor}><h3 class="ax-h"><button type="button" aria-expanded="false" aria-controls="{pid}">'
            f'<span class="ax-n" aria-hidden="true">{n:02d}</span><span class="ax-l">{lab}</span>'
            f'<span class="ax-t">{title}</span><span class="ax-i" aria-hidden="true"></span></button></h3>'
            f'<div class="ax-p" id="{pid}" hidden>{inner}</div></div>\n')


V1_CSS = SW_CSS + '''
.axs{padding-top:30px}
.ax-top{display:flex;justify-content:space-between;align-items:end;gap:16px;flex-wrap:wrap;margin-bottom:8px}
.ax-top h2{margin:0}
.ax-all{font:600 14px "DM Sans",sans-serif;color:#fff;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:10px 18px;cursor:pointer}
.ax-all:hover{border-color:rgba(255,255,255,.45)}
.ax-all:focus-visible,.ax-h button:focus-visible{outline:2px solid var(--focus);outline-offset:3px}
.ax-g{margin-top:34px}
.ax-g>.mini{margin:0 0 10px 6px}
.ax-list{border-top:1px solid rgba(255,255,255,.12)}
.ax{border-bottom:1px solid rgba(255,255,255,.12)}
.ax-h{margin:0}
.ax-h button{all:unset;box-sizing:border-box;width:100%;display:grid;grid-template-columns:40px minmax(0,1fr) 28px;grid-template-areas:"n l i" "n t i";column-gap:16px;row-gap:4px;align-items:center;padding:20px 8px;cursor:pointer;border-radius:10px}
.ax-h button:hover{background:rgba(255,255,255,.04)}
.ax-n{grid-area:n;align-self:start;padding-top:2px;font:700 14px "DM Sans",sans-serif;color:var(--lime)}
.ax-l{grid-area:l;font:500 11px "DM Sans",sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#9a9a9a}
.ax-t{grid-area:t;font:700 clamp(18px,2vw,24px)/1.25 "DM Sans",sans-serif;letter-spacing:-.02em;color:#fff}
.ax-t b{font-weight:700;color:var(--lav,#b9b4ff)}
.ax-i{grid-area:i;justify-self:end;width:22px;height:22px;background:linear-gradient(#bbb,#bbb) center/20px 1.5px no-repeat,linear-gradient(#bbb,#bbb) center/1.5px 20px no-repeat;transition:transform .2s}
.ax-h button[aria-expanded="true"] .ax-i{background:linear-gradient(#bbb,#bbb) center/20px 1.5px no-repeat}
.ax-p{padding:4px 8px 34px 64px}
.ax-p>.lede:first-child,.ax-p>p:first-child{margin-top:0}
@media (max-width:700px){.ax-h button{grid-template-columns:30px minmax(0,1fr) 24px;column-gap:10px}.ax-p{padding:4px 0 28px}}
@media (prefers-reduced-motion:reduce){.ax-i{transition:none}}
'''

V1_JS = '''<script>
(function(){
 var btns=[].slice.call(document.querySelectorAll('.ax-h button')),all=document.querySelector('.ax-all');
 function set(b,open){b.setAttribute('aria-expanded',open);document.getElementById(b.getAttribute('aria-controls')).hidden=!open;}
 function sync(){var n=btns.filter(function(b){return b.getAttribute('aria-expanded')==='true'}).length;all.textContent=n===btns.length?'Close all sections':'Open all sections';all.setAttribute('aria-pressed',n===btns.length);}
 btns.forEach(function(b){b.addEventListener('click',function(){set(b,b.getAttribute('aria-expanded')!=='true');sync();});});
 all.addEventListener('click',function(){var open=all.getAttribute('aria-pressed')!=='true';btns.forEach(function(b){set(b,open)});sync();});
 function reveal(id){var t=id&&document.getElementById(id);if(!t)return;var p=t.closest('.ax-p');if(p&&p.hidden){set(document.querySelector('[aria-controls="'+p.id+'"]'),true);sync();}
  if(t.tagName==='DETAILS')t.open=true;}
 document.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(a){reveal(a.getAttribute('href').slice(1));}},true);
 addEventListener('hashchange',function(){reveal(location.hash.slice(1))});reveal(location.hash.slice(1));
 sync();
})();
</script>
'''

body1 = '\n' + switcher(1) + '\n'.join(always_open) + '\n<section class="axs"><div class="w">\n'
body1 += ' <span class="lab">The full case study</span>\n <div class="ax-top"><h2>Open any part <b>to read more</b></h2>' \
         '<button type="button" class="ax-all" aria-pressed="false">Open all sections</button></div>\n'
n = 0
for gname, labs in GROUPS:
    body1 += f' <div class="ax-g"><span class="mini">{gname}</span><div class="ax-list">\n'
    for l in labs:
        n += 1
        body1 += panel(l, by_lab[l], n)
    body1 += ' </div></div>\n'
body1 += '</div></section>\n'

v1 = HEAD.replace('</style>', V1_CSS + '</style>', 1) + body1 + TAIL.replace('</body>', V1_JS + '</body>', 1)
v1 = v1.replace('<title>XTOPUS Shipments module:', '<title>Variation 1 · XTOPUS Shipments module:', 1)
os.makedirs('shipments-module/v1', exist_ok=True)
open('shipments-module/v1/index.html', 'w').write(v1)
print('v1 sections:', n, 'bytes', len(v1))

# ---------------------------------------------------------------- variation 2
V2_BODY = open('tools/variant2_body.html').read()
V2_CSS = SW_CSS + open('tools/variant2.css').read()
hero = sections[0]
v2 = HEAD.replace('</style>', V2_CSS + '</style>', 1) + '\n' + switcher(2) + V2_BODY + TAIL
v2 = v2.replace('<title>XTOPUS Shipments module:', '<title>Variation 2 · XTOPUS Shipments module:', 1)
os.makedirs('shipments-module/v2', exist_ok=True)
open('shipments-module/v2/index.html', 'w').write(v2)
print('v2 bytes', len(v2))
