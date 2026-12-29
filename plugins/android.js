// Ajustes no projeto Android gerado pelo Expo. Vale para o build local e na nuvem.
const {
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
module.exports = (config) => {
  config = withSettingsGradle(config, (c) => {
    c.modResults.contents = projectName(c.modResults.contents);
    return c;
  });
  return withAppBuildGradle(config, (c) => {
    c.modResults.contents = shortPaths(c.modResults.contents);
    return c;
  });
};
Object.assign(module.exports, { projectName, shortPaths });
