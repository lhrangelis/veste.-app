"""Capturas da prévia web. Gera docs/telas/vX.Y.Z com a versão de package.json.
Sem argumentos grava todas. Com números, só essas: python scripts/capturas.py 15 16"""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
out=Path('docs/telas/v'+json.loads(Path('package.json').read_text(encoding='utf-8'))['version'])
out.mkdir(parents=True,exist_ok=True)
class Silencioso(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Silencioso,directory=".cache/web"))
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
  if sys.argv[1:] and name.split('-')[0] not in sys.argv[1:]:return
  p.wait_for_timeout(350)
  p.screenshot(path=str(out/(name+'.png')))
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
  if i==4:shot('10-duvida')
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
 p.get_by_text('Agendar para ',exact=False).click()
 p.get_by_text('Look agendado para',exact=False).wait_for()
 shot('08-agenda')
 p.reload()
 p.get_by_text('Look do Dia').wait_for(timeout=20000)
 click('Favoritos')
 shot('09-favoritos')
 # Saída fria, pico de calor e ocasião formal com peças casuais.
 click('Montar look')
 click('Casamento')
 for campo,valor in [('Saída (0–23h)','8'),('Volta (0–23h)','18'),('Saída °C','16'),('Mínima °C','16'),('Máxima °C','33')]:
  p.get_by_label(campo,exact=True).fill(valor)
 p.get_by_text('Ver combinações',exact=True).scroll_into_view_if_needed()
 shot('13-maxima-do-dia')
 click('Ver combinações')
 p.get_by_text('Casamento pede um visual formal').wait_for()
 shot('14-aviso-de-formalidade')
 # Foto apagada do armazenamento: o armário precisa abrir e oferecer o reparo.
 p.evaluate("""()=>{const x=JSON.parse(localStorage['veste-v1']).items.find(i=>i.name==='Calça preta');localStorage.removeItem('photo:'+x.id)}""")
 p.reload()
 p.get_by_text('Look do Dia').wait_for(timeout=20000)
 click('Guarda-roupa')
 click('Calça preta')
 p.get_by_text('Fotografar de novo').wait_for()
 shot('11-sem-foto')
 # Gravação recusada, como em um aparelho sem espaço.
 p.evaluate("()=>{Storage.prototype.setItem=()=>{throw Error('cheio')}}")
 click('Salvar peça')
 p.get_by_text('Não foi possível salvar').wait_for()
 shot('12-falha-ao-salvar')
 p.reload()
 p.get_by_text('Look do Dia').wait_for(timeout=20000)
 # Repara a foto apagada, para as próximas telas ficarem completas.
 click('Guarda-roupa')
 click('Calça preta')
 with p.expect_file_chooser() as chooser:click('Escolher da galeria')
 chooser.value.set_files('.cache/4.png')
 p.get_by_text('Confira a nova foto e toque em Salvar peça.').wait_for()
 click('Salvar peça')
 p.get_by_text('Peça salva.').wait_for()
 # Backup: baixar, apagar o perfil e restaurar em uma instalação vazia.
 click('Perfil')
 with p.expect_download() as baixado:click('Baixar backup')
 baixado.value.save_as('.cache/backup-teste.json')
 p.get_by_text('Backup concluído.').wait_for()
 p.get_by_text('Último backup em').scroll_into_view_if_needed()
 shot('15-backup')
 dados=lambda:p.evaluate("()=>{const {backup,...d}=JSON.parse(localStorage['veste-v1']);return {d,fotos:Object.keys(localStorage).filter(k=>k.startsWith('photo:')).sort()}}")
 antes=dados()
 click('Apagar perfil e fotos')
 click('Confirmar e apagar todos os dados')
 p.get_by_text('Já tenho um backup').wait_for()
 assert dados()['fotos']==[]
 with p.expect_file_chooser() as chooser:click('Já tenho um backup')
 chooser.value.set_files('.cache/backup-teste.json')
 p.get_by_text('Restaurar este backup?').scroll_into_view_if_needed()
 shot('16-restaurar')
 click('Restaurar')
 p.get_by_text('Backup restaurado.').wait_for()
 assert dados()==antes,'o backup não devolveu os mesmos dados'
 # Lavanderia: usar, mandar para lavar e liberar tudo.
 situacoes=lambda:sorted(x['status'] for x in dados()['d']['items'])
 click('Usei hoje')
 p.get_by_text('O que vai para lavar?').wait_for()
 shot('17-o-que-lavar')
 click('Mandar para lavar')
 p.get_by_text('1 peça na lavanderia.').wait_for()
 click('Usei hoje')
 click('Mandar para lavar')
 assert situacoes().count(1)==2
 p.get_by_text('Falta roupa limpa para um look').wait_for()
 click('Guarda-roupa')
 shot('18-lavanderia')
 click('Liberar tudo')
 p.get_by_text('2 peças liberadas.').wait_for()
 assert situacoes().count(1)==0
 # Look planejado: agenda para outro dia, adianta a data e abre o Início.
 click('Início')
 click('Favoritos')
 click('Abrir look')
 click('Planejamento')
 p.get_by_label('Mês anterior').click()
 p.get_by_role('button',name='15/',exact=False).first.click()
 p.get_by_text('Para agendar, escolha hoje ou uma data futura.').wait_for()
 click('Voltar a hoje')
 amanha=p.evaluate("()=>{const d=new Date();d.setDate(d.getDate()+1);return [d.getDate(),d.getMonth()+1,d.getFullYear()].map(n=>String(n).padStart(2,'0')).join('/')}")
 if amanha.startswith('01/'):p.get_by_label('Próximo mês').click()
 p.get_by_role('button',name=amanha).click()
 click('Agendar para '+amanha)
 p.get_by_text('Look agendado para '+amanha).wait_for()
 def adiantar(status):
  # A agenda de amanhã vira a de hoje, como se o dia tivesse passado.
  p.evaluate("""([dia,status])=>{const d=JSON.parse(localStorage['veste-v1']);const h=new Date();const hoje=[h.getDate(),h.getMonth()+1,h.getFullYear()].map(n=>String(n).padStart(2,'0')).join('/');
  d.history=d.history.filter(r=>r.action==='fav'||r.date===dia||r.amanha).map(r=>r.action==='plan'?{...r,date:hoje}:r);const r=d.history.find(r=>r.action==='plan');d.items.forEach(x=>{if(x.name==='Calça preta')x.status=status});localStorage['veste-v1']=JSON.stringify(d)}""",[amanha,status])
  p.reload()
  p.get_by_text('Look do Dia').wait_for(timeout=20000)
 adiantar(0)
 p.get_by_text('Planejado para hoje').wait_for()
 shot('19-planejado-hoje')
 click('Ver outras sugestões')
 p.get_by_text('Voltar ao look planejado').wait_for()
 click('Voltar ao look planejado')
 p.get_by_text('Ver outras sugestões').wait_for()
 p.evaluate("()=>{const d=JSON.parse(localStorage['veste-v1']);d.items.forEach(x=>{if(x.name==='Calça preta')x.status=1});localStorage['veste-v1']=JSON.stringify(d)}")
 p.reload()
 p.get_by_text('Falta peça para este look').wait_for(timeout=20000)
 shot('20-planejado-indisponivel')
 click('Já lavei, liberar')
 p.get_by_text('Ver outras sugestões').wait_for()
 click('Usei hoje')
 click('Nada por agora')
 assert p.get_by_text('Voltar ao look planejado').count()==0
 # Ajuste: retira a camada, inclui de novo e fixa duas peças.
 click('Ajustar peças')
 click('Retirar')
 p.get_by_text('Nenhuma neste look').wait_for()
 click('Ver resultado')
 assert p.get_by_label('Jaqueta jeans').count()==0
 click('Ajustar peças')
 click('Jaqueta jeans Azul')
 for i in (0,1):
  p.get_by_text('Fixar',exact=True).nth(i).click()
  p.wait_for_function("n=>JSON.parse(localStorage['veste-v1']).ctx.locks.length===n",arg=i+1)
 p.evaluate("()=>document.activeElement?.blur()")
 shot('21-ajuste-completo')
 click('Ver resultado')
 shot('22-pecas-fixadas')
 fixas=p.get_by_text('Desafixar',exact=False)
 while fixas.count():
  n=fixas.count();fixas.first.click()
  p.wait_for_function("n=>JSON.parse(localStorage['veste-v1']).ctx.locks.length===n",arg=n-1)
 # Frio e calor em um dia ameno.
 click('Montar look')
 click('Dia a dia')
 for campo,valor in [('Saída °C','22'),('Mínima °C','20'),('Máxima °C','23')]:
  p.get_by_label(campo,exact=True).fill(valor)
 click('Ver combinações')
 assert p.get_by_label('Jaqueta jeans').count()==0
 click('Estou com frio')
 p.get_by_text('Refeito porque você está com frio.',exact=False).wait_for()
 assert p.get_by_label('Jaqueta jeans').count()==1
 shot('23-estou-com-frio')
 click('Estou com calor')
 p.get_by_text('Refeito porque você está com calor.',exact=False).wait_for()
 assert p.get_by_label('Jaqueta jeans').count()==0
 shot('24-estou-com-calor')
 click('Estou com calor')
 p.get_by_text('Refeito porque',exact=False).wait_for(state='detached')
 # Peças esquecidas: último uso do tênis branco e da camiseta branca no passado.
 assert p.get_by_text('Usar uma peça esquecida',exact=False).count()==0
 p.evaluate("""()=>{const d=JSON.parse(localStorage['veste-v1']);const id=n=>d.items.find(x=>x.name===n).id;const f=n=>{const h=new Date();h.setDate(h.getDate()-n);return [h.getDate(),h.getMonth()+1,h.getFullYear()].map(n=>String(n).padStart(2,'0')).join('/')};
 d.history=d.history.filter(r=>r.action==='fav');d.history.push({action:'use',date:f(45),ids:[id('Tênis branco')]},{action:'use',date:f(33),ids:[id('Camiseta branca')]});localStorage['veste-v1']=JSON.stringify(d)}""")
 p.reload()
 p.get_by_text('Look do Dia').wait_for(timeout=20000)
 click('Guarda-roupa')
 p.get_by_text('45 dias',exact=True).wait_for()
 shot('25-esquecidas')
 p.get_by_label('Montar look com Tênis branco, 45 dias').click()
 p.get_by_text('Tênis branco, sem uso há 45 dias.').wait_for()
 assert p.get_by_label('Tênis branco').count()==1
 shot('26-look-com-esquecida')
 click('Usei hoje')
 click('Nada por agora')
 p.get_by_text('Usar uma peça esquecida (1)').wait_for()
 # Mala: clima digitado, lista marcada, agenda e nova abertura.
 click('Planejamento')
 click('Montar mala de viagem')
 p.get_by_label('Destino').fill('Florianópolis')
 p.get_by_label('Dias',exact=True).fill('3')
 click('Praia')
 shot('27-mala-dados')
 click('Montar com estes valores')
 p.get_by_text('Informe mínima, máxima e chuva entre 0 e 100%.').wait_for()
 for campo,valor in [('Mínima °C','17'),('Máxima °C','24')]:p.get_by_label(campo,exact=True).fill(valor)
 click('Montar com estes valores')
 p.get_by_text('Dia a dia',exact=True).wait_for()
 assert p.get_by_text('Planeje lavar antes de',exact=False).count()==1
 click('Calça preta')
 p.get_by_text('1 de ',exact=False).wait_for()
 shot('28-mala-pronta')
 click('Colocar os looks na agenda')
 p.get_by_text('Looks da viagem na agenda.').wait_for()
 agenda=lambda:sum(r['action']=='plan' for r in dados()['d']['history'])
 assert agenda()==3
 p.reload()
 p.get_by_text('Look do Dia').wait_for(timeout=20000)
 click('Planejamento')
 click('Abrir a mala de viagem')
 click('Colocar os looks na agenda')
 p.get_by_text('Looks da viagem na agenda.').wait_for()
 assert agenda()==3,'a agenda repetiu looks da viagem'
 # Calendário com uso e viagem marcados e tema escuro.
 p.get_by_text('Próximos looks').wait_for()
 shot('29-calendario')
 click('Perfil')
 versao=json.loads(Path('package.json').read_text(encoding='utf-8'))['version']
 p.get_by_text('Veste. • '+versao).wait_for()
 click('Escuro')
 p.wait_for_function("()=>JSON.parse(localStorage['veste-v1']).theme===2")
 p.reload()
 p.get_by_text('Look do Dia').wait_for(timeout=20000)
 shot('30-inicio-escuro')
 click('Guarda-roupa')
 shot('31-armario-escuro')
 click('Planejamento')
 shot('32-calendario-escuro')
 click('Perfil')
 click('Automático')
 p.emulate_media(color_scheme='dark')
 p.wait_for_function("()=>getComputedStyle(document.body).backgroundColor==='rgb(30, 37, 31)'")
 p.emulate_media(color_scheme='light')
 p.wait_for_function("()=>getComputedStyle(document.body).backgroundColor==='rgb(252, 251, 246)'")
 # Sair de uma peça só pergunta quando há mudança.
 click('Guarda-roupa')
 p.get_by_role('button',name='Camiseta branca Branco').click()
 click('Cancelar')
 p.get_by_role('button',name='Camiseta branca Branco').click()
 p.get_by_label('Cor predominante').fill('Bege')
 click('Início')
 p.get_by_text('Descartar as mudanças?').wait_for()
 shot('33-descartar')
 click('Continuar editando')
 assert p.get_by_label('Cor predominante').input_value()=='Bege'
 click('Cancelar')
 click('Descartar')
 assert 'Bege' not in p.evaluate("localStorage['veste-v1']"),'a mudança descartada foi salva'
 b.close()
 print('OK')


