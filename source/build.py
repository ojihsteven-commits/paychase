import pathlib, sys
HERE = pathlib.Path(__file__).resolve().parent
REPO = (HERE/'1-core.js').exists()          # repo layout: source/ next to index.html
src = HERE if REPO else pathlib.Path('src')
OUT = HERE.parent/'index.html' if REPO else pathlib.Path('dist/index.html')
PREV = HERE.parent/'preview.html' if REPO else pathlib.Path('preview.html')
css = (src/'app.css').read_text()
js = '\n'.join((src/f).read_text() for f in ['0-qr.js','1-core.js','2-views.js','3-flow.js','4-actions.js','5-pro.js','6-cloud.js','8-tour.js','9-customers.js','b-promo.js','c-agent.js','d-voice.js','e-desktop.js','f-deskform.js','g-desk3.js','a-legal.js'])
head = '''<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#16243D">
<meta name="description" content="Paychase — the debt notebook that helps you get paid.">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Paychase">
<title>Paychase</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Display:wght@300;400;500;600&family=Noto+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">'''
body = '<div id="app"></div><div id="toast" aria-live="polite"></div><div id="print"></div>'
full = f'''<!doctype html>
<html lang="en"><head>
{head}
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="icon-192.png">
<style>{css}</style>
</head><body>{body}
<script>{js}</script>
</body></html>'''
OUT.write_text(full)
# artifact preview: no skeleton, no SW
prev = f'''{head}
<style>{css}</style>
{body}
<script>window.__REMI_PREVIEW=true;</script>
<script>{js}</script>'''
PREV.write_text(prev)
print(len(full))
