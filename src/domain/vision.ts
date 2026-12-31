import { outline } from "./contour.ts";

// Rede 576 → 128 → 11. A escala fixa reduz o tamanho dos pesos no pacote.

const names = [
  "Camiseta",
  "Calça",
  "Suéter",
  "Vestido",
  "Casaco",
  "Sandália",
  "Camisa",
  "Tênis",
  "Bolsa",
  "Bota",
  "Bermuda",
];
const kinds = [0, 1, 2, 3, 2, 4, 0, 4, 5, 4, 1];
export function recognize(
  rgb: Uint8Array,
  w: number,
  h: number,
  model: number[][],
) {
  const shape = outline(rgb, w, h),
    pixels = w * h;
  if (!shape) return null;
  const { mask, bg, threshold, clean, parts } = shape;
  let left = w,
    right = 0,
    top = h,
    bottom = 0,
    total = 0;
  const hist = new Map<string, number>();
  for (let n = 0; n < pixels; n++) {
    const x = n % w,
      y = Math.floor(n / w),
      i = n * 4;
    const r = rgb[i],
      g = rgb[i + 1],
      b = rgb[i + 2];
    if (!mask[n]) continue;
    total++;
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
    const max = Math.max(r, g, b),
      min = Math.min(r, g, b);
    const color =
      max < 60
        ? "Preto"
        : max - min < 24
          ? min > 193
            ? "Branco"
            : "Cinza"
          : max === b
            ? r > g + 25
              ? "Roxo"
              : "Azul"
            : max === g
              ? // Amarelo vivo costuma sair com o verde um pouco acima.
                r > 0.82 * g && b < 0.5 * g
                ? "Amarelo"
                : "Verde"
              : g > 0.76 * r && b < 0.55 * r
                ? "Amarelo"
                : g > 0.38 * r && b < 0.38 * r && r > 165
                  ? "Laranja"
                  : b > g && b > 0.4 * r
                    ? "Rosa"
                    : g > 0.58 * r
                      ? r > 190
                        ? "Bege"
                        : "Marrom"
                      : "Vermelho";
    hist.set(color, (hist.get(color) || 0) + 1);
  }
  if (total < pixels * 0.045 || total > pixels * 0.91) return null;
  const scale = 22 / Math.max(right - left + 1, bottom - top + 1);
  const [W, B, V, C] = model;
  function dense(x: Float32Array, m: number[], bias: number[]) {
    const out = Float32Array.from(bias);
    for (let i = 0; i < x.length; i++)
      if (x[i])
        for (let j = 0; j < out.length; j++)
          out[j] += x[i] * m[i * out.length + j];
    return out.map((v) => v / 10000);
  }
  // Média do palpite para a silhueta e para o seu espelho. Quando os dois
  // discordam, a chance do grupo cai e a pessoa escolhe a categoria.
  const labels = new Array<number>(names.length).fill(0),
    groups = [0, 0, 0, 0, 0, 0];
  for (const side of [1, -1]) {
    const input = new Float32Array(576);
    for (let a = 0; a < 96; a++)
      for (let b = 0; b < 96; b++) {
        const x = Math.round(
          (side * (a - 47.5)) / 4 / scale + (left + right) / 2,
        );
        const y = Math.round((b - 47.5) / 4 / scale + (top + bottom) / 2);
        if (x >= 0 && x < w && y >= 0 && y < h && mask[y * w + x])
          input[(b >> 2) * 24 + (a >> 2)] += 1 / 16;
      }
    const scores = dense(
      dense(input, W, B).map((v) => Math.max(0, v)),
      V,
      C,
    );
    const best = Math.max(...scores),
      odds = [...scores].map((v) => Math.exp(v - best)),
      sum = odds.reduce((a, b) => a + b);
    odds.forEach((v, i) => {
      labels[i] += v / sum / 2;
      groups[kinds[i]] += v / sum / 2;
    });
  }
  // Peça encostada na margem costuma estar cortada ou misturada ao fundo.
  let touch = 0;
  for (let x = 0; x < w; x++) touch += mask[3 * w + x] + mask[(h - 4) * w + x];
  for (let y = 0; y < h; y++) touch += mask[y * w + 3] + mask[y * w + w - 4];
  const chance = Math.max(...groups),
    category = groups.indexOf(chance),
    sure = chance >= 0.6 && touch <= 0.25 * 2 * (w + h);
  const label = labels.indexOf(
    Math.max(...labels.filter((_, i) => kinds[i] === category)),
  );
  // A rede confunde bermuda com calça. Peça de pernas quase tão larga quanto
  // alta é curta: medido com as silhuetas
  // de scripts/treinar.py, inclusive inclinadas.
  const short =
    label === names.indexOf("Calça") &&
    (bottom - top + 1) / (right - left + 1) < 1.3;
  return {
    category: sure ? category : -1,
    name: sure
      ? short
        ? "Bermuda"
        : // A silhueta não mostra botões. Na dúvida, a mais comum.
          names[label] === "Camisa" && labels[6] < 3 * labels[0]
          ? "Camiseta"
          : names[label]
      : "",
    color: [...hist].sort((a, b) => b[1] - a[1])[0][0],
    bg,
    threshold,
    clean,
    mask,
    parts,
  };
}
