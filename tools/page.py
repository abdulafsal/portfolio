"""Shared page template for abdulafsal.com (static, GitHub Pages)."""

FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
         '<link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300..800;1,9..40,400&family=DM+Serif+Display:ital@0;1&display=swap" rel="stylesheet">')

# Applies saved accessibility settings before first paint (no flash).
PRE = ("<script>try{var s=JSON.parse(localStorage.getItem('aa-a11y')||'{}'),c=document.documentElement.classList;"
       "if(s.text==='lg')c.add('a11y-text-lg');if(s.text==='xl')c.add('a11y-text-xl');"
       "['contrast','motion','font','links','spacing'].forEach(function(k){if(s[k])c.add('a11y-'+k)})}catch(e){}</script>")

A11Y_ICON = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">'
             '<circle cx="12" cy="4.5" r="1.8"/><path d="M5 8.5c2.3.8 4.6 1.2 7 1.2s4.7-.4 7-1.2M12 9.7V15m0 0-3 6m3-6 3 6"/></svg>')
LIST_ICON = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">'
             '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg>')


def header(extra_tools=''):
    return f'''<a class="skip" href="#main">Skip to content</a>
<header class="site-h"><div class="in">
 <a class="brand" href="/">A Portfolio by <b>Abdul Afsal</b></a>
 <nav class="site-nav" aria-label="Main">
  <a href="/about/">About</a>
  <a href="mailto:abdulaflal10@gmail.com?subject=Hi!">Email</a>
  <a href="tel:+447810777562">Phone</a>
  <a href="https://www.linkedin.com/in/abdulafsal/" rel="noopener">LinkedIn</a>
 </nav>
 <div class="tools">{extra_tools}<button class="tbtn" id="a11y-btn" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="a11y-dlg" aria-label="Accessibility options">{A11Y_ICON}<span class="lbl">Accessibility</span></button></div>
</div></header>'''


FOOTER = '''<footer class="site-f"><div class="in">
 <span class="sp">Thank you for your time</span>
 <a href="/">All projects</a><a href="/accessibility/">Accessibility</a><a href="mailto:abdulaflal10@gmail.com">abdulaflal10@gmail.com</a>
</div></footer>'''


def page(title, description, body, css='', head_extra='', extra_tools='', scripts='', canonical=''):
    canon = f'<link rel="canonical" href="https://www.abdulafsal.com{canonical}">' if canonical else ''
    return f'''<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{description}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{description}">
{canon}
{PRE}
{FONTS}
<link rel="stylesheet" href="/assets/site.css?v=7">
<style>
{css}
</style>
{head_extra}
</head>
<body>
{header(extra_tools)}
<main id="main" tabindex="-1">
{body}
</main>
{FOOTER}
<script src="/assets/a11y.js?v=7" defer></script>
<script src="/assets/cursor.js?v=18" defer></script>
{scripts}
</body>
</html>
'''
