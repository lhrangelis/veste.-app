# Android e distribuição

## Expo Go

A versão de desenvolvimento usa Expo SDK 58. Execute `npm ci` e `npm start` ou Iniciar.cmd. Use o QR exibido naquela execução. Se a porta estiver ocupada, escolha outra como em `npx expo start --go --lan --port 8097`. O app precisa alcançar o computador na rede local. Se o endereço for de uma interface virtual, ajuste REACT_NATIVE_PACKAGER_HOSTNAME para o IPv4 da interface de rede correta. Encerre o Metro no terminal com Ctrl+C. Não exponha a porta na internet.

## APK de teste neste computador

`npm run build:apk` gera `builds/veste-<versão>.apk`, para celular e emulador. Só para o emulador, mais rápido: `python scripts/apk.py x86_64`. O código não sai do computador e não é preciso conta.

O APK sai assinado com a chave definitiva, criada uma única vez por `python scripts/chave.py` em `Documentos/Veste-chave`. **Guarde uma cópia dessa pasta fora do computador.** Sem ela, o Android só aceita uma versão nova depois de desinstalar, o que apaga os dados. Sem a pasta, o APK sai com a chave de desenvolvimento e o nome termina em `-teste`.

Requer Python, o JDK 17 e o Android SDK em `C:/veste-android` (pastas `jdk17` e `sdk`), com platform-tools, plataforma 37.0, build-tools 37.0.0, NDK 27.1.12297006 e CMake 3.22.1. O build roda em uma cópia em `C:/v`, porque o Windows limita caminhos a 260 caracteres. As pastas mudam com `VESTE_ANDROID` e `VESTE_COPIA`.

## Build na nuvem

Aplicativo **com.luisangelis.veste**, versão 0.9.15, versionCode 26. O [perfil qa](../../eas.json) pede distribuição interna em APK. Production pede AAB. Não há projeto EAS vinculado nem chave de assinatura neste repositório. Não foi enviada build à nuvem.

Para a primeira build autorizada, entrar na conta da equipe com `npx eas-cli login`, conferir a organização e vincular o projeto correto com `npx eas-cli init`. Revisar o projectId e a credencial Android com o responsável antes de executar `npm run build:qa`. Registrar URL, código e resultado no histórico. Ver [referência de APK do Expo](https://docs.expo.dev/build-reference/apk/).

A exportação por `npx expo export --platform android` valida o bundle Hermes e os assets. O APK instalável depende da compilação nativa. O Expo Go e o futuro APK usam ambientes de dados diferentes.
