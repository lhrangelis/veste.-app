"""Gera um APK de teste neste computador, sem conta e sem enviar o código.

    python scripts/apk.py [arquiteturas]

Requer o JDK 17 (jdk17) e o Android SDK (sdk) em C:/veste-android. Mude a pasta
com VESTE_ANDROID. O build roda em uma cópia em C:/v (VESTE_COPIA), porque o
Windows limita caminhos a 260 caracteres e o NDK falha com acentos.
Arquiteturas: x86_64 para emulador, arm64-v8a e armeabi-v7a para celular."""
import hashlib,json,os,re,shutil,subprocess as sp,sys,time
from pathlib import Path
RAIZ=Path(__file__).resolve().parent.parent
FERRAMENTAS=Path(os.environ.get('VESTE_ANDROID','C:/veste-android'))
COPIA=Path(os.environ.get('VESTE_COPIA','C:/v'))
CHAVE=Path(os.environ.get('VESTE_CHAVE',Path.home()/'Documents'/'Veste-chave'))
ARQ=sys.argv[1] if len(sys.argv)>1 else 'arm64-v8a,armeabi-v7a,x86_64'
AMBIENTE={**os.environ,'JAVA_HOME':str(FERRAMENTAS/'jdk17'),'ANDROID_HOME':str(FERRAMENTAS/'sdk'),
 'GRADLE_USER_HOME':str(FERRAMENTAS/'gradle'),'TEMP':str(FERRAMENTAS/'tmp'),'TMP':str(FERRAMENTAS/'tmp'),
 'NODE_ENV':'production','CI':'1','EXPO_NO_GIT_STATUS':'1'}
def rodar(comando,pasta,**extra):
 if sp.run(comando,cwd=pasta,env={**AMBIENTE,**extra},shell=isinstance(comando,str)).returncode:sys.exit('Falhou: '+str(comando))
def copiar():
 # Só o que o Git conhece ou não ignora. Fotos, backups e chaves ficam de fora.
 lista=sp.run(['git','ls-files','-co','--exclude-standard','-z'],cwd=RAIZ,capture_output=True,check=True).stdout.decode().split('\0')
 COPIA.mkdir(exist_ok=True)
 for pasta in ('src','plugins','assets'):shutil.rmtree(COPIA/pasta,ignore_errors=True)
 for nome in lista:
  if nome and (RAIZ/nome).is_file() and not nome.startswith('docs/'):
   (COPIA/nome).parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(RAIZ/nome,COPIA/nome)
def sem_versao(arquivo):
 # O número da versão do Veste. não muda dependências nem o projeto nativo.
 d=json.loads((COPIA/arquivo).read_text(encoding='utf-8'))
 if arquivo=='app.json':d['expo'].pop('version');d['expo']['android'].pop('versionCode')
 else:d.pop('version',None);d['packages'][''].pop('version',None)
 return json.dumps(d,sort_keys=True).encode()
def dependencias():
 marca=COPIA/'node_modules'/'.veste-lock';atual=sem_versao('package-lock.json')
 if marca.exists() and marca.read_bytes()==atual:return
 rodar('npm ci --no-audit --no-fund',COPIA,NODE_ENV='development');marca.write_bytes(atual)
def main():
 for item in ('jdk17','sdk'):
  if not (FERRAMENTAS/item).is_dir():sys.exit(f'Não encontrei {FERRAMENTAS/item}. Veja docs/execucao/android.md.')
 inicio=time.time();(FERRAMENTAS/'tmp').mkdir(exist_ok=True)
 copiar();dependencias()
 android=COPIA/'android'
 # O projeto nativo só muda com a configuração, as dependências ou os ícones.
 nativo=hashlib.sha256()
 for arquivo in ('app.json','package-lock.json'):nativo.update(sem_versao(arquivo))
 for arquivo in [*sorted(COPIA.glob('plugins/*')),*sorted(COPIA.glob('assets/*.png'))]:nativo.update(arquivo.read_bytes())
 marca=android/'.veste-nativo'
 if not marca.exists() or marca.read_text()!=nativo.hexdigest():
  rodar('npx expo prebuild --platform android --no-install --clean',COPIA);marca.write_text(nativo.hexdigest())
 gradle=android/'app'/'build.gradle';expo=json.loads((RAIZ/'app.json').read_text(encoding='utf-8'))['expo']
 texto=re.sub(r'versionCode \d+',f"versionCode {expo['android']['versionCode']}",gradle.read_text(encoding='utf-8'))
 gradle.write_text(re.sub(r'versionName "[^"]*"',f'versionName "{expo["version"]}"',texto),encoding='utf-8')
 assinatura={};temporaria=FERRAMENTAS/'tmp'/'veste.p12'
 if (CHAVE/'veste.p12').exists():
  # Cópia em caminho sem acento, apagada no fim. A senha vai por variável de ambiente.
  shutil.copyfile(CHAVE/'veste.p12',temporaria)
  assinatura={'ORG_GRADLE_PROJECT_vesteChave':temporaria.as_posix(),'ORG_GRADLE_PROJECT_vesteChaveSenha':(CHAVE/'senha.txt').read_text().strip()}
 try:rodar([str(android/'gradlew.bat'),'assembleRelease','-PreactNativeArchitectures='+ARQ,'-Pveste.staging='+(COPIA/'x').as_posix(),'--max-workers=4','--console=plain'],android,**assinatura)
 finally:temporaria.unlink(missing_ok=True)
 versao=json.loads((RAIZ/'package.json').read_text(encoding='utf-8'))['version']
 destino=RAIZ/'builds'/f"veste-{versao}{'' if assinatura else '-teste'}.apk";destino.parent.mkdir(exist_ok=True)
 shutil.copyfile(android/'app/build/outputs/apk/release/app-release.apk',destino)
 print('Assinatura:','chave definitiva' if assinatura else 'desenvolvimento, só para teste')
 print(f'{destino} · {destino.stat().st_size/1e6:.0f} MB · {time.time()-inicio:.0f} s')
if __name__=='__main__':main()
