// Separa a peça do fundo em uma miniatura RGBA.
type Pixels = Uint8Array | Uint8ClampedArray;
// Grupos de cor da foto e quanto cada um parece ser da peça.
export type Parts = { centers: number[][]; chance: Float32Array };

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

/** Cor de um ponto. Sombra muda o brilho, e pouco a proporção entre as cores. */
function tone(rgb: Pixels, n: number) {
  const R = rgb[n * 4],
    G = rgb[n * 4 + 1],
    B = rgb[n * 4 + 2],
    light = (R + G + B) / 3;
  return [
    light * 0.3,
    ((R - G) / (light + 24)) * 110,
    ((B - (R + G) / 2) / (light + 24)) * 110,
  ];
}

/**
 * Para fundo com mais de uma cor: parede, lençol, piso e cabos. Agrupa as cores
 * da foto e decide, grupo a grupo, se ele vive no centro ou nas bordas.
 */
function split(rgb: Pixels, w: number, h: number) {
  // Medidos em cenas simuladas. Mais grupos separam a sombra da própria peça.
  const N = w * h,
    K = 8,
    rounds = 2,
    push = 2.5;
  const raw = [0, 1, 2].map(() => new Float32Array(N));
  for (let n = 0; n < N; n++) {
    const t = tone(rgb, n);
    for (let i = 0; i < 3; i++) raw[i][n] = t[i];
  }
  const ch = raw.map((c) => blur(c, w, h, 1));
  const far = (n: number, c: number[]) =>
    (ch[0][n] - c[0]) ** 2 + (ch[1][n] - c[1]) ** 2 + (ch[2][n] - c[2]) ** 2;
  // Começa pelo centro da foto e soma sempre a cor mais distante das escolhidas.
  const at = (n: number) => [ch[0][n], ch[1][n], ch[2][n]];
  const near = new Float32Array(N).fill(Infinity),
    centers = [at((h >> 1) * w + (w >> 1))];
  while (centers.length < K) {
    const last = centers[centers.length - 1];
    let best = 0;
    for (let n = 0; n < N; n += 3) {
      near[n] = Math.min(near[n], far(n, last));
      if (near[n] > near[best] || near[best] === Infinity) best = n;
    }
    centers.push(at(best));
  }
  const group = new Uint8Array(N);
  for (let k = 0; k < 8; k++) {
    const sums = centers.map(() => [0, 0, 0, 0]);
    for (let n = 0; n < N; n++) {
      let best = 0,
        d = Infinity;
      for (let g = 0; g < K; g++) {
        const e = far(n, centers[g]);
        if (e < d) {
          d = e;
          best = g;
        }
      }
      group[n] = best;
      const s = sums[best];
      for (let i = 0; i < 3; i++) s[i] += ch[i][n];
      s[3]++;
    }
    sums.forEach((s, g) => {
      if (s[3]) centers[g] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]];
    });
  }
  const inside = new Float32Array(N),
    outside = new Float32Array(N),
    prior = new Float32Array(N);
  for (let n = 0; n < N; n++) {
    const x = (n % w) / (w - 1),
      y = Math.floor(n / w) / (h - 1),
      d = Math.min(x, 1 - x, y, 1 - y),
      r = Math.hypot(x - 0.5, y - 0.5);
    inside[n] = Math.exp(-((r / 0.22) ** 2));
    outside[n] = d < 0.05 ? 1 : 0;
    prior[n] = d < 0.03 ? -1.2 : d < 0.08 ? -0.5 : r < 0.2 ? 0.5 : 0;
  }
  let odds = new Float32Array(N);
  const chance = new Float32Array(K);
  for (let k = 0; k < rounds; k++) {
    const a = new Float32Array(K),
      b = new Float32Array(K);
    let A = 0,
      B = 0;
    for (let n = 0; n < N; n++) {
      a[group[n]] += inside[n];
      b[group[n]] += outside[n];
      A += inside[n];
      B += outside[n];
    }
    for (let g = 0; g < K; g++)
      chance[g] = Math.max(
        -3,
        Math.min(3, Math.log((a[g] / A + 0.004) / (b[g] / B + 0.004))),
      );
    odds = blur(
      Float32Array.from(group, (g) => chance[g]),
      w,
      h,
      1,
    );
    for (let n = 0; n < N; n++) {
      const p = 1 / (1 + Math.exp(-(odds[n] * push + prior[n])));
      inside[n] = p;
      outside[n] = 1 - p;
    }
  }
  const mask = new Uint8Array(N);
  for (let n = 0; n < N; n++) mask[n] = inside[n] > 0.5 ? 1 : 0;
  return { mask, parts: { centers, chance } };
}

/**
 * Opacidade da peça na foto grande. Dentro e fora vêm do contorno. Na borda, a
 * cor de cada ponto decide.
 */
export function matte(
  { mask, parts }: { mask: Uint8Array; parts: Parts },
  w: number,
  h: number,
  rgb: Pixels,
  W: number,
  H: number,
) {
  const soft = blur(Float32Array.from(mask), w, h, 1),
    alpha = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    const v = Math.max(0, Math.min(h - 1, ((y + 0.5) * h) / H - 0.5)),
      b = Math.min(h - 2, Math.floor(v)),
      q = v - b;
    for (let x = 0; x < W; x++) {
      const u = Math.max(0, Math.min(w - 1, ((x + 0.5) * w) / W - 0.5)),
        a = Math.min(w - 2, Math.floor(u)),
        p = u - a,
        i = b * w + a,
        m =
          (soft[i] * (1 - p) + soft[i + 1] * p) * (1 - q) +
          (soft[i + w] * (1 - p) + soft[i + w + 1] * p) * q;
      let on = m > 0.5;
      if (m > 0.1 && m < 0.9) {
        const t = tone(rgb, y * W + x);
        let best = 0,
          d = Infinity;
        parts.centers.forEach((c, g) => {
          const e =
            (t[0] - c[0]) ** 2 + (t[1] - c[1]) ** 2 + (t[2] - c[2]) ** 2;
          if (e < d) {
            d = e;
            best = g;
          }
        });
        on = parts.chance[best] * 0.6 + (m - 0.5) * 4 > 0;
      }
      alpha[y * W + x] = on ? 255 : 0;
    }
  }
  return Uint8Array.from(blur(alpha, W, H, 1));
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
    gap = 0,
    parts: Parts | null = null;
  // Borda com muita cor diferente da média: há mais de um fundo, ou a peça
  // chega à margem. Uma cor só não serve de referência.
  let strange = 0;
  for (let n = 0; n < pixels; n++) {
    const x = n % w,
      y = Math.floor(n / w);
    if (x > 1 && y > 1 && x < w - 2 && y < h - 2) continue;
    if (distances[n] >= threshold) strange++;
  }
  if (clean && strange > count * 0.1) ({ mask, parts } = split(rgb, w, h));
  else if (clean)
    mask = Uint8Array.from(distances, (d) => (d < threshold ? 0 : 1));
  else ({ mask, gap } = learn(rgb, w, h));
  // Em simulações, quase todo fundo vazio fica abaixo de 2.
  if (!clean && gap < 2) return null;
  return { mask: tidy(mask, w, h), bg, threshold, clean, parts };
}

/** Corta a sobra transparente em volta da peça, com uma pequena margem. */
export function trim(rgba: Pixels, w: number, h: number) {
  let left = w,
    right = -1,
    top = h,
    bottom = -1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (rgba[(y * w + x) * 4 + 3] > 127) {
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = y;
      }
  if (right < 0) return { data: Uint8Array.from(rgba), width: w, height: h };
  const pad = Math.round(Math.max(right - left, bottom - top) * 0.04);
  left = Math.max(0, left - pad);
  top = Math.max(0, top - pad);
  const width = Math.min(w, right + pad + 1) - left,
    height = Math.min(h, bottom + pad + 1) - top,
    data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    const from = ((top + y) * w + left) * 4;
    data.set(rgba.subarray(from, from + width * 4), y * width * 4);
  }
  return { data, width, height };
}
