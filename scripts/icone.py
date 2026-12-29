"""Gera os ícones em assets. O decote e o botão da camiseta formam o "V." da marca.
Requer Chrome, Python e Playwright: python scripts/icone.py"""
from playwright.sync_api import sync_playwright
CAMISETA='M372 262 232 330c-22 11-37 30-43 54l-29 118c-5 20 8 40 28 44l86 17v182c0 23 18 41 41 41h394c23 0 41-18 41-41V563l86-17c20-4 33-24 28-44l-29-118c-6-24-21-43-43-54L652 262 512 520Z'
def svg(fundo,cor,escala):
 # O botão é um furo, para servir também ao ícone de uma cor só do Android.
 return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="100%" height="100%" style="display:block"><rect width="1024" height="1024" fill="{fundo}"/><path transform="translate(512 512) scale({escala}) translate(-512 -524)" fill="{cor}" fill-rule="evenodd" d="{CAMISETA}M548 640a36 36 0 1 0-72 0a36 36 0 1 0 72 0Z"/></svg>'''
ICONES=[('icon',1024,'#38543b','#fcfbf6',1),('adaptive-foreground',1024,'none','#fcfbf6',.78),('adaptive-monochrome',1024,'none','#ffffff',.78),('splash',800,'none','#fcfbf6',1.1),('favicon',96,'#38543b','#fcfbf6',1.15)]
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 for nome,lado,fundo,cor,escala in ICONES:
  p=b.new_page(viewport={'width':lado,'height':lado})
  p.set_content('<style>html,body{margin:0;height:100%;background:transparent}</style>'+svg(fundo,cor,escala))
  p.screenshot(path=f'assets/{nome}.png',omit_background=True)
  p.close()
 b.close()
