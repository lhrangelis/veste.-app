// Ajustes no projeto Android gerado pelo Expo. Vale para o build local e na nuvem.
const {
  withAndroidManifest,
  withAppBuildGradle,
  withSettingsGradle,
} = require("expo/config-plugins");

function replace(text, find, value) {
  if (!find.test(text))
    throw Error("plugins/android.js: o modelo do Expo mudou. Procurei " + find);
  return text.replace(find, () => value);
}
// O Gradle recusa nome terminado em ponto. “Veste.” continua sendo o nome visível.
const projectName = (text) =>
  replace(text, /rootProject\.name\s*=.*/, "rootProject.name = 'Veste'");
// O Windows limita caminhos a 260 caracteres. scripts/apk.py informa uma pasta curta.
const shortPaths = (text) =>
  text.includes("veste.staging")
    ? text
    : replace(
        text,
        /^android \{$/m,
        `android {
    if (findProperty("veste.staging")) {
        externalNativeBuild { cmake { buildStagingDirectory = file(findProperty("veste.staging")) } }
    }`,
      );
// Assina com a chave definitiva quando scripts/apk.py a informa. Sem ela, o APK
// sai com a chave de desenvolvimento, só para teste. Na nuvem, o EAS assina.
const debugSigning =
  /(release \{\n(?:\s*\/\/.*\n)+\s*)signingConfig signingConfigs\.debug/;
function releaseKey(text) {
  if (text.includes("vesteChave")) return text;
  const signed = replace(
    text,
    /^    signingConfigs \{$/m,
    `    signingConfigs {
        if (findProperty("vesteChave")) {
            release {
                storeFile file(findProperty("vesteChave"))
                storePassword findProperty("vesteChaveSenha")
                keyAlias "veste"
                keyPassword findProperty("vesteChaveSenha")
            }
        }`,
  );
  return replace(
    signed,
    debugSigning,
    signed.match(debugSigning)?.[1] +
      'signingConfig findProperty("vesteChave") ? signingConfigs.release : signingConfigs.debug',
  );
}
// Até o Android 9, a câmera só abre com a permissão de gravar no armazenamento.
// Do 10 em diante ela não é usada, então nem aparece.
const storage = "android.permission.WRITE_EXTERNAL_STORAGE";
function oldStorage(manifest) {
  manifest.$ = {
    ...manifest.$,
    "xmlns:tools": "http://schemas.android.com/tools",
  };
  manifest["uses-permission"] = [
    ...(manifest["uses-permission"] ?? []).filter(
      (x) => x.$["android:name"] !== storage,
    ),
    {
      $: {
        "android:name": storage,
        "android:maxSdkVersion": "28",
        "tools:replace": "android:maxSdkVersion",
      },
    },
  ];
  return manifest;
}
module.exports = (config) => {
  config = withAndroidManifest(config, (c) => {
    c.modResults.manifest = oldStorage(c.modResults.manifest);
    return c;
  });
  config = withSettingsGradle(config, (c) => {
    c.modResults.contents = projectName(c.modResults.contents);
    return c;
  });
  return withAppBuildGradle(config, (c) => {
    c.modResults.contents = releaseKey(shortPaths(c.modResults.contents));
    return c;
  });
};
Object.assign(module.exports, {
  projectName,
  shortPaths,
  releaseKey,
  oldStorage,
});
