import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

const load = createRequire(import.meta.url);
const plugin = load("../plugins/android.js");
const json = (path) =>
  JSON.parse(readFileSync(new URL("../" + path, import.meta.url), "utf8"));

test("nome do projeto Gradle não termina em ponto", () => {
  assert.equal(
    plugin.projectName("a\nrootProject.name = 'Veste.'\nb"),
    "a\nrootProject.name = 'Veste'\nb",
  );
  assert.throws(() => plugin.projectName("outro modelo"), /modelo do Expo/);
});
test("pasta curta entra uma vez só no build do app", () => {
  const once = plugin.shortPaths("x\nandroid {\n    ndk\n}");
  assert.match(once, /veste\.staging/);
  assert.equal(plugin.shortPaths(once), once);
});
test("bibliotecas nativas indiretas seguem a versão que o Expo espera", () => {
  const expected = json("node_modules/expo/bundledNativeModules.json");
  for (const name of ["react-native-reanimated", "react-native-worklets"])
    assert.equal(
      json(`node_modules/${name}/package.json`).version,
      expected[name],
    );
});
test("assina com a chave definitiva só quando ela é informada", () => {
  const model = `android {
    signingConfigs {
        debug {
        }
    }
    buildTypes {
        debug {
            signingConfig signingConfigs.debug
        }
        release {
            // Caution!
            // see
            signingConfig signingConfigs.debug
        }
    }
}`;
  const once = plugin.releaseKey(model);
  assert.match(
    once,
    /release \{\n\s*\/\/ Caution!\n\s*\/\/ see\n\s*signingConfig findProperty\("vesteChave"\) \?/,
  );
  assert.match(once, /debug \{\n\s*signingConfig signingConfigs\.debug\n/);
  assert.equal(plugin.releaseKey(once), once);
});
test("o app não pede permissões de contadores e mensagens remotas", () => {
  const blocked = json("app.json").expo.android.blockedPermissions;
  const text = readFileSync(
    new URL(
      "../node_modules/expo-notifications/android/src/main/AndroidManifest.xml",
      import.meta.url,
    ),
    "utf8",
  );
  // As duas que os lembretes usam continuam liberadas.
  for (const name of ["RECEIVE_BOOT_COMPLETED", "POST_NOTIFICATIONS"]) {
    assert.match(text, new RegExp(name));
    assert.ok(!blocked.includes("android.permission." + name));
  }
  assert.ok(blocked.includes("com.google.android.c2dm.permission.RECEIVE"));
  assert.ok(blocked.some((x) => x.includes("badge")));
});
test("a câmera abre no Android 9: a permissão que ela exige não é bloqueada", () => {
  const name = "android.permission.WRITE_EXTERNAL_STORAGE";
  // Se o módulo deixar de exigir, este ajuste pode sair.
  const picker = readFileSync(
    new URL(
      "../node_modules/expo-image-picker/android/src/main/java/expo/modules/imagepicker/ImagePickerModule.kt",
      import.meta.url,
    ),
    "utf8",
  );
  assert.match(picker, /WRITE_EXTERNAL_STORAGE\.takeIf/);
  const { android, plugins } = json("app.json").expo;
  assert.ok(!android.blockedPermissions.includes(name));
  assert.ok(!android.blockedPermissions.includes("android.permission.CAMERA"));
  assert.ok(plugins.includes("./plugins/android"));
  const { "uses-permission": list } = plugin.oldStorage(
    plugin.oldStorage({
      $: {},
      "uses-permission": [{ $: { "android:name": name } }],
    }),
  );
  assert.equal(list.length, 1);
  assert.equal(list[0].$["android:maxSdkVersion"], "28");
});
