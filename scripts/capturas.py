from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=".cache/web"))
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/"
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1.2)
 p.on("pageerror",lambda e:print("ERROR",e))
 p.on('console',lambda msg:print(msg.text[:200]) if msg.type=='error' else None)
 p.goto((Path.cwd()/'docs/historico/prototipo/Veste.html').as_uri())
 p.evaluate("show(3)")
 for i in [0,1,4,6,9,10]:
  p.locator('.grid i').nth(i).screenshot(path=f'.cache/{i}.png')
 p.goto(url,timeout=120000)
 p.wait_for_timeout(5000)



 p.set_default_timeout(5000)
 def click(label):p.get_by_text(label,exact=True).last.click()
 def shot(name):
  p.wait_for_timeout(350)
  p.screenshot(path='docs/telas/v0.1.0/'+name+'.png')
 shot('01-perfil')
 p.get_by_placeholder('Seu nome').fill('Ravi')
 click('Criar perfil')
 shot('02-cadastro')
 for i,name,kind,color in [(1,'Camiseta preta','Parte de cima','Preto'),(4,'Calça preta','Parte de baixo','Preto'),(6,'Jaqueta jeans','Camada','Azul'),(10,'Tênis preto','Calçado','Preto'),(9,'Tênis branco','Calçado','Branco'),(0,'Camiseta branca','Parte de cima','Branco')]:
  with p.expect_file_chooser() as chooser:click('Escolher da galeria')
  chooser.value.set_files(f'.cache/{i}.png')
  p.get_by_text('Revisar peça').wait_for()
  print(i,p.locator('input').evaluate_all('els=>els.map(x=>x.value)'))
  if i==1:shot('03-revisao')
  p.get_by_label('Nome',exact=True).fill(name)
  p.get_by_label('Cor predominante').fill(color)
  click(kind)
  click('Salvar e adicionar outra' if i!=0 else 'Salvar peça')
 click('Início')
 shot('04-inicio')
 click('Guarda-roupa')
 shot('05-armario')
 click('Montar look')
 click('Barzinho')
 p.get_by_placeholder('Ex. Curitiba').fill('Curitiba')
 shot('06-contexto')
 click('Ver combinações')
 click('Favoritar')
 click('Ajustar peças')
 shot('07-ajustes')
 click('Ver resultado')
 click('Usei hoje')
 click('Planejamento')
 click('Agendar este look')
 shot('08-agenda')
 p.reload()
 p.get_by_text('Look do Dia').wait_for(timeout=20000)
 click('Favoritos')
 shot('09-favoritos')
 print('OK')


