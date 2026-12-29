"""Cria a chave que assina o Veste., uma única vez.

    python scripts/chave.py

O Android só atualiza um app assinado com a mesma chave. Perder a chave obriga a
desinstalar, o que apaga os dados. Guarde uma cópia da pasta fora do computador.
A chave e a senha nunca entram no Git nem aparecem no terminal."""
import os,secrets,subprocess as sp,sys
from apk import CHAVE,FERRAMENTAS
def main():
 arquivo=CHAVE/'veste.p12';senha=CHAVE/'senha.txt'
 if arquivo.exists() or senha.exists():sys.exit(f'Já existe uma chave em {CHAVE}. Nada foi alterado.')
 valor=secrets.token_urlsafe(32)
 # Criada em caminho sem acento e copiada em seguida.
 temporaria=FERRAMENTAS/'tmp'/'nova.p12';temporaria.unlink(missing_ok=True)
 r=sp.run([str(FERRAMENTAS/'jdk17/bin/keytool.exe'),'-genkeypair','-storetype','PKCS12','-keystore',str(temporaria),'-alias','veste','-keyalg','RSA','-keysize','4096','-validity','10950','-dname','CN=Veste.','-storepass:env','VESTE_SENHA'],env={**os.environ,'VESTE_SENHA':valor},capture_output=True)
 if r.returncode:sys.exit('Não foi possível criar a chave: '+(r.stderr or r.stdout).decode(errors='replace'))
 CHAVE.mkdir(parents=True,exist_ok=True);senha.write_text(valor);arquivo.write_bytes(temporaria.read_bytes());temporaria.unlink()
 (CHAVE/'LEIA-ME.txt').write_text('Chave que assina o app Veste.\n\nGuarde uma cópia desta pasta inteira em outro lugar seguro, como um pendrive.\nSem ela não é possível atualizar o app sem desinstalar, o que apaga os dados.\nNão envie estes arquivos a ninguém nem ao GitHub.\n',encoding='utf-8')
 print(f'Chave criada em {CHAVE}. Copie a pasta para outro lugar seguro.')
if __name__=='__main__':main()
