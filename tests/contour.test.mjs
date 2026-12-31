import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { matte, trim } from "../src/domain/contour.ts";
import { recognize } from "../src/domain/vision.ts";

const model = JSON.parse(
  readFileSync(new URL("../assets/model.json", import.meta.url), "utf8"),
);
const w = 84,
  h = 112;
// Camiseta sobre a cama, com parede em cima, piso embaixo e um cabo. A manga
// esquerda chega à margem, como em uma foto real.
const shirt = [
  [30, 30],
  [54, 30],
  [80, 42],
  [76, 56],
  [62, 52],
  [64, 100],
  [18, 100],
  [20, 52],
  [2, 56],
  [0, 42],
];
const inside = (x, y) => {
  let on = false;
  shirt.forEach(([ax, ay], i) => {
    const [bx, by] = shirt.at(i - 1);
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax)
      on = !on;
  });
  return on;
};
function scene(cloth, scale = 1) {
  const W = w * scale,
    H = h * scale,
    rgba = new Uint8Array(W * H * 4);
  for (let n = 0; n < W * H; n++) {
    const x = (n % W) / scale,
      y = Math.floor(n / W) / scale,
      light =
        1 - 0.35 * Math.exp(-(((x - 45) / 18) ** 2 + ((y - 75) / 18) ** 2)),
      print = Math.hypot(x - 34, y - 48) < 5;
    let color =
      y < 12 ? [140, 130, 110] : y > 106 ? [95, 95, 100] : [205, 200, 195];
    if (Math.abs(x - 62 - y / 9) < 0.8 && y < 30) color = [35, 35, 38];
    if (inside(x, y))
      color = (print ? [215, 212, 205] : cloth).map((v) => v * light);
    rgba.set([...color, 255], n * 4);
  }
  return { rgba, W, H };
}

test("separa a peça com parede, cama, piso e cabo na foto", () => {
  for (const [cloth, name] of [
    [[222, 224, 20], "Amarelo"],
    [[200, 30, 40], "Vermelho"],
    [[30, 60, 150], "Azul"],
    [[225, 120, 30], "Laranja"],
  ]) {
    const { rgba } = scene(cloth);
    const guess = recognize(rgba, w, h, model);
    assert.equal(guess.category, 0, name);
    assert.equal(guess.color, name);
    let same = 0,
      either = 0;
    for (let n = 0; n < w * h; n++) {
      const real = inside(n % w, Math.floor(n / w));
      same += real && guess.mask[n] ? 1 : 0;
      either += real || guess.mask[n] ? 1 : 0;
    }
    assert.ok(same / either > 0.88, name + " " + same / either);
  }
});
test("o recorte grande segue a cor na borda e tira o fundo", () => {
  const small = scene([222, 224, 20]),
    big = scene([222, 224, 20], 4);
  const guess = recognize(small.rgba, w, h, model);
  const alpha = matte(guess, w, h, big.rgba, big.W, big.H);
  let wrong = 0;
  for (let n = 0; n < alpha.length; n++) {
    const real = inside((n % big.W) / 4, Math.floor(n / big.W) / 4);
    if (real !== alpha[n] > 127) wrong++;
  }
  assert.ok(wrong / alpha.length < 0.05, String(wrong / alpha.length));
});
test("enquadra a peça sem cortar nada dela", () => {
  const rgba = new Uint8Array(100 * 80 * 4);
  for (let y = 20; y < 60; y++)
    for (let x = 30; x < 55; x++) rgba.set([1, 2, 3, 255], (y * 100 + x) * 4);
  const { data, width, height } = trim(rgba, 100, 80);
  assert.deepEqual([width, height], [29, 44]);
  let count = 0;
  for (let n = 3; n < data.length; n += 4) count += data[n] ? 1 : 0;
  assert.equal(count, 40 * 25);
  const empty = trim(new Uint8Array(16), 2, 2);
  assert.deepEqual([empty.width, empty.height], [2, 2]);
});
test("amarelo vivo não é verde, e verde continua verde", () => {
  const color = (cloth) => recognize(scene(cloth).rgba, w, h, model).color;
  assert.equal(color([190, 200, 10]), "Amarelo");
  assert.equal(color([40, 140, 60]), "Verde");
  assert.equal(color([90, 110, 60]), "Verde");
  assert.equal(color([230, 60, 140]), "Rosa");
});
