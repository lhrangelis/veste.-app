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
  const bg = [0, 0, 0],
    pixels = w * h,
    mask = new Uint8Array(pixels);
  let count = 0;
  for (let n = 0; n < pixels; n++) {
    const x = n % w,
      y = Math.floor(n / w);
    if (x > 1 && y > 1 && x < w - 2 && y < h - 2) continue;
    count++;
    for (let c = 0; c < 3; c++) bg[c] += rgb[n * 4 + c];
  }
  for (let c = 0; c < 3; c++) bg[c] /= count;
  // Em roupas claras sobre fundo claro, um limiar fixo perde a silhueta.
  const distances = new Float32Array(pixels);
  for (let n = 0; n < pixels; n++) {
    const i = n * 4;
    distances[n] = Math.hypot(
      rgb[i] - bg[0],
      rgb[i + 1] - bg[1],
      rgb[i + 2] - bg[2],
    );
  }
  const threshold = Math.max(
    15,
    Math.min(52, distances.slice().sort()[Math.floor(pixels * 0.85)] * 0.48),
  );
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
    if (distances[n] < threshold) continue;
    mask[n] = 1;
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
              ? "Verde"
              : g > 0.76 * r && b < 0.55 * r
                ? "Amarelo"
                : b > g
                  ? "Rosa"
                  : g > 0.58 * r
                    ? r > 190
                      ? "Bege"
                      : "Marrom"
                    : "Vermelho";
    hist.set(color, (hist.get(color) || 0) + 1);
  }
  if (total < pixels * 0.045 || total > pixels * 0.91) return null;
  const scale = 22 / Math.max(right - left + 1, bottom - top + 1),
    input = new Float32Array(576);
  for (let a = 0; a < 96; a++)
    for (let b = 0; b < 96; b++) {
      const x = Math.round((a - 47.5) / 4 / scale + (left + right) / 2);
      const y = Math.round((b - 47.5) / 4 / scale + (top + bottom) / 2);
      if (x >= 0 && x < w && y >= 0 && y < h && mask[y * w + x])
        input[(b >> 2) * 24 + (a >> 2)] += 1 / 16;
    }
  const [W, B, V, C] = model;
  function dense(x: Float32Array, m: number[], bias: number[]) {
    const out = Float32Array.from(bias);
    for (let i = 0; i < x.length; i++)
      if (x[i])
        for (let j = 0; j < out.length; j++)
          out[j] += x[i] * m[i * out.length + j];
    return out.map((v) => v / 10000);
  }
  const scores = dense(
    dense(input, W, B).map((v) => Math.max(0, v)),
    V,
    C,
  );
  const label = scores.indexOf(Math.max(...scores));
  return {
    category: kinds[label],
    bg,
    threshold,
    name: names[label],
    color: [...hist].sort((a, b) => b[1] - a[1])[0][0],
  };
}
