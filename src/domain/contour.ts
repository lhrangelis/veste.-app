// Separa a peça do fundo em uma miniatura RGBA.
type Pixels = Uint8Array | Uint8ClampedArray;

/** Média em uma janela de (2r + 1)², por somas acumuladas. */
function blur(src: Float32Array, w: number, h: number, r: number) {
  const sum = new Float64Array((w + 1) * (h + 1)),
    out = new Float32Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0, row = 0; x < w; x++) {
      row += src[y * w + x];
      sum[(y + 1) * (w + 1) + x + 1] = sum[y * (w + 1) + x + 1] + row;
    }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const a = Math.max(0, x - r),
        b = Math.min(w, x + r + 1),
        c = Math.max(0, y - r),
        d = Math.min(h, y + r + 1);
      out[y * w + x] =
        (sum[d * (w + 1) + b] -
          sum[c * (w + 1) + b] -
          sum[d * (w + 1) + a] +
          sum[c * (w + 1) + a]) /
        ((b - a) * (d - c));
    }
  return out;
}

/** Gaussiana de três canais ajustada com pesos. Devolve o log da densidade. */
function gaussian(ch: Float32Array[], weight: Float32Array) {
  const mean = [0, 0, 0],
    c = [0, 0, 0, 0, 0, 0];
  let total = 1e-6;
  for (let n = 0; n < weight.length; n++) {
    total += weight[n];
    for (let k = 0; k < 3; k++) mean[k] += weight[n] * ch[k][n];
  }
  for (let k = 0; k < 3; k++) mean[k] /= total;
  for (let n = 0; n < weight.length; n++) {
    const p = weight[n],
      x = ch[0][n] - mean[0],
      y = ch[1][n] - mean[1],
      z = ch[2][n] - mean[2];
    c[0] += p * x * x;
    c[1] += p * x * y;
    c[2] += p * x * z;
    c[3] += p * y * y;
    c[4] += p * y * z;
    c[5] += p * z * z;
  }
  for (let k = 0; k < 6; k++) c[k] /= total;
  // Variância mínima, para o ruído do JPEG não virar certeza.
  c[0] += 4;
  c[3] += 1;
  c[5] += 1;
  const A = c[3] * c[5] - c[4] * c[4],
    B = c[2] * c[4] - c[1] * c[5],
    C = c[1] * c[4] - c[2] * c[3],
    det = c[0] * A + c[1] * B + c[2] * C,
    D = c[0] * c[5] - c[2] * c[2],
    E = c[1] * c[2] - c[0] * c[4],
    F = c[0] * c[3] - c[1] * c[1],
    shift = Math.log(det);
  return (n: number) => {
    const x = ch[0][n] - mean[0],
      y = ch[1][n] - mean[1],
      z = ch[2][n] - mean[2];
    return (
      -0.5 *
      ((A * x * x +
        D * y * y +
        F * z * z +
        2 * (B * x * y + C * x * z + E * y * z)) /
        det +
        shift)
    );
  };
}

/** Numera as partes ligadas entre si e conta o tamanho de cada uma. */
function regions(on: (n: number) => boolean, w: number, h: number) {
  const label = new Int32Array(w * h),
    sizes = [0],
    queue = new Int32Array(w * h);
  for (let s = 0; s < w * h; s++) {
    if (label[s] || !on(s)) continue;
    const id = sizes.length;
    let head = 0,
      tail = 0;
    const visit = (n: number) => {
      if (label[n] || !on(n)) return;
      label[n] = id;
      queue[tail++] = n;
    };
    visit(s);
    while (head < tail) {
      const n = queue[head++],
        x = n % w;
      if (x) visit(n - 1);
      if (x < w - 1) visit(n + 1);
      if (n >= w) visit(n - w);
      if (n < w * (h - 1)) visit(n + w);
    }
    sizes.push(tail);
  }
  return { label, sizes };
}

/** Descarta manchas soltas e preenche falhas internas. */
function tidy(mask: Uint8Array, w: number, h: number) {
  const parts = regions((n) => !!mask[n], w, h),
    big = Math.max(...parts.sizes);
  for (let n = 0; n < mask.length; n++)
    if (parts.sizes[parts.label[n]] < big * 0.12) mask[n] = 0;
  const gaps = regions((n) => !mask[n], w, h),
    open = new Set<number>();
  for (let n = 0; n < mask.length; n++) {
    const x = n % w;
    if (!x || x === w - 1 || n < w || n >= w * (h - 1)) open.add(gaps.label[n]);
  }
  for (let n = 0; n < mask.length; n++)
    if (
      !mask[n] &&
      !open.has(gaps.label[n]) &&
      gaps.sizes[gaps.label[n]] < 0.03 * mask.length
    )
      mask[n] = 1;
  return mask;
}

/**
 * Para pouco contraste. Supõe a peça no centro e o fundo nas bordas, aprende as
 * cores de cada um e refaz a divisão até estabilizar.
 */
function learn(rgb: Pixels, w: number, h: number) {
  const N = w * h;
  const raw = [0, 1, 2].map(() => new Float32Array(N));
  for (let n = 0; n < N; n++) {
    const R = rgb[n * 4],
      G = rgb[n * 4 + 1],
      B = rgb[n * 4 + 2];
    raw[0][n] = (R + G + B) / 3;
    raw[1][n] = R - G;
    raw[2][n] = B - (R + G) / 2;
  }
  const ch = raw.map((c, i) => blur(c, w, h, i ? 2 : 1));
  // Etiquetas e sombras muito escuras não podem dominar a cor da peça.
  const middle = ch[0].slice().sort()[N >> 1];
  ch[0] = ch[0].map((v) => Math.max(middle - 30, Math.min(middle + 30, v)));
  const prior = new Float32Array(N),
    inside = new Float32Array(N),
    outside = new Float32Array(N);
  for (let n = 0; n < N; n++) {
    const x = (n % w) / (w - 1),
      y = Math.floor(n / w) / (h - 1);
    const d = Math.min(x, 1 - x, y, 1 - y);
    prior[n] = d < 0.03 ? -3 : d < 0.1 ? -1 : d > 0.25 ? 0.6 : 0;
    inside[n] = d > 0.25 ? 1 : 0;
    outside[n] = d < 0.06 ? 1 : 0;
  }
  let odds = new Float32Array(N);
  for (let k = 0; k < 12; k++) {
    const flat = level(ch, outside, w);
    const f = gaussian(flat, inside),
      b = gaussian(flat, outside);
    for (let n = 0; n < N; n++)
      odds[n] = Math.max(-8, Math.min(8, f(n) - b(n)));
    odds = blur(odds, w, h, 2);
    for (let n = 0; n < N; n++) {
      const p = 1 / (1 + Math.exp(-(odds[n] * 1.5 + prior[n])));
      inside[n] = p;
      outside[n] = 1 - p;
    }
  }
  const mask = new Uint8Array(N);
  let gap = 0;
  for (let n = 0; n < N; n++) {
    mask[n] = inside[n] > 0.5 ? 1 : 0;
    gap += Math.abs(odds[n]);
  }
  // Diferença média entre as duas cores. Perto de zero, não há peça visível.
  return { mask, gap: gap / N };
}

/** Retira do brilho a inclinação da luz, estimada no fundo. */
function level(ch: Float32Array[], weight: Float32Array, w: number) {
  let s = 1e-6,
    mx = 0,
    my = 0,
    ml = 0;
  const L = ch[0];
  for (let n = 0; n < L.length; n++) {
    const p = weight[n];
    s += p;
    mx += p * (n % w);
    my += p * Math.floor(n / w);
    ml += p * L[n];
  }
  mx /= s;
  my /= s;
  ml /= s;
  let xx = 1,
    yy = 1,
    xy = 0,
    xl = 0,
    yl = 0;
  for (let n = 0; n < L.length; n++) {
    const p = weight[n],
      x = (n % w) - mx,
      y = Math.floor(n / w) - my,
      l = L[n] - ml;
    xx += p * x * x;
    yy += p * y * y;
    xy += p * x * y;
    xl += p * x * l;
    yl += p * y * l;
  }
  const det = xx * yy - xy * xy,
    a = (xl * yy - yl * xy) / det,
    b = (yl * xx - xl * xy) / det;
  return [
    L.map((v, n) => v - a * ((n % w) - mx) - b * (Math.floor(n / w) - my)),
    ch[1],
    ch[2],
  ];
}

/**
 * Contorno da peça, ou null se nada se destaca do fundo.
 * `clean` indica borda precisa o bastante para recortar.
 */
export function outline(rgb: Pixels, w: number, h: number) {
  const bg = [0, 0, 0],
    pixels = w * h;
  let count = 0;
  for (let n = 0; n < pixels; n++) {
    const x = n % w,
      y = Math.floor(n / w);
    if (x > 1 && y > 1 && x < w - 2 && y < h - 2) continue;
    count++;
    for (let c = 0; c < 3; c++) bg[c] += rgb[n * 4 + c];
  }
  for (let c = 0; c < 3; c++) bg[c] /= count;
  const distances = new Float32Array(pixels);
  for (let n = 0; n < pixels; n++) {
    const i = n * 4;
    distances[n] = Math.hypot(
      rgb[i] - bg[0],
      rgb[i + 1] - bg[1],
      rgb[i + 2] - bg[2],
    );
  }
  const contrast = distances.slice().sort()[Math.floor(pixels * 0.85)],
    threshold = Math.max(15, Math.min(52, contrast * 0.48)),
    clean = contrast >= 45;
  let mask: Uint8Array,
    gap = 0;
  if (clean) mask = Uint8Array.from(distances, (d) => (d < threshold ? 0 : 1));
  else ({ mask, gap } = learn(rgb, w, h));
  // Em simulações, quase todo fundo vazio fica abaixo de 2.
  if (!clean && gap < 2) return null;
  return { mask: tidy(mask, w, h), bg, threshold, clean };
}
