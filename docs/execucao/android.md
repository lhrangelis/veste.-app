# Android e distribuição

## Expo Go

A versão de desenvolvimento usa Expo SDK 58. Execute `npm ci` e `npm start` ou Iniciar.cmd. Use o QR exibido naquela execução. Se a porta estiver ocupada, escolha outra como em `npx expo start --go --lan --port 8097`. O app precisa alcançar o computador na rede local. Se o endereço for de uma interface virtual, ajuste REACT_NATIVE_PACKAGER_HOSTNAME para o IPv4 da interface de rede correta. Encerre o Metro no terminal com Ctrl+C. Não exponha a porta na internet.

## APK posterior

Aplicativo **com.luisangelis.veste**, versão 0.9.0, versionCode 11. O [perfil qa](../../eas.json) pede distribuição interna em APK. Production pede AAB. Não há projeto EAS vinculado nem chave de assinatura neste repositório. Não foi enviada build à nuvem. Um APK de teste foi gerado no computador em 29/12, com contornos descritos nos [achados](../qa/achados-0.9.0.md).

Para a primeira build autorizada, entrar na conta da equipe com `npx eas-cli login`, conferir a organização e vincular o projeto correto com `npx eas-cli init`. Revisar o projectId e a credencial Android com o responsável antes de executar `npm run build:qa`. Registrar URL, código e resultado no histórico. Ver [referência de APK do Expo](https://docs.expo.dev/build-reference/apk/).

A exportação por `npx expo export --platform android` valida o bundle Hermes e os assets. O APK instalável depende da compilação nativa. O Expo Go e o futuro APK usam ambientes de dados diferentes.
