import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { decode } from "jpeg-js";
import { encode } from "fast-png";
import { toByteArray, fromByteArray } from "base64-js";
import model from "../../assets/model.json";
import { matte, trim } from "../domain/contour";
import { recognize } from "../domain/vision";
import type { ImagePickerAsset } from "expo-image-picker";

// O recorte em PNG ocupa várias vezes o que a foto ocupava. WebP mantém a
// transparência. Se o aparelho não converter, ou não valer a pena, fica o PNG.
async function shrink(png: string) {
  try {
    const image = await ImageManipulator.manipulate(png).renderAsync();
    const { base64 } = await image.saveAsync({
      format: SaveFormat.WEBP,
      compress: 0.85,
      base64: true,
    });
    // O navegador sem WebP devolve PNG com outro nome. O começo do arquivo diz.
    if (base64?.startsWith("UklGR") && base64.length < png.length)
      return "data:image/webp;base64," + base64;
  } catch {
    /* O PNG já serve. */
  }
  return png;
}
// Recorte enquadrado na peça.
function png(rgba: Uint8Array, w: number, h: number) {
  const image = trim(rgba, w, h);
  return shrink(
    "data:image/png;base64," +
      fromByteArray(encode({ ...image, channels: 4 }, { zlib: { level: 2 } })),
  );
}
// `ready` recebe a foto pronta antes da análise local, para outra começar junto.
export async function analyze(
  asset: ImagePickerAsset,
  ready?: (photo: string) => void,
) {
  const size = asset.width > asset.height ? { width: 544 } : { height: 544 };
  const ctx = ImageManipulator.manipulate(asset.uri);
  const img = await ctx.resize(size).renderAsync();
  const saved = await img.saveAsync({
    format: SaveFormat.JPEG,
    compress: 0.78,
    base64: true,
  });
  if (!saved.base64) throw Error("Sem imagem");
  const photo = "data:image/jpeg;base64," + saved.base64;
  ready?.(photo);
  try {
    // A foto da câmera pode vir deitada, com o tamanho antes de girar.
    const mini = await ImageManipulator.manipulate(img)
      .resize(img.width > img.height ? { width: 112 } : { height: 112 })
      .renderAsync();
    const buffer = await mini.saveAsync({
      format: SaveFormat.JPEG,
      base64: true,
    });
    const { data, width, height } = decode(toByteArray(buffer.base64!), {
      useTArray: true,
    });
    const guess = recognize(data, width, height, model);
    // Sem contorno preciso, o recorte comeria partes da peça.
    if (!guess?.clean) return { photo, guess };
    try {
      // Remover só regiões semelhantes à borda e conectadas a ela.
      const full = decode(toByteArray(saved.base64), { useTArray: true });
      const w = full.width,
        h = full.height,
        rgba = full.data;
      const { mask, parts } = guess;
      if (parts) {
        const alpha = matte({ mask, parts }, width, height, rgba, w, h);
        for (let n = 0; n < alpha.length; n++) rgba[n * 4 + 3] = alpha[n];
        return { photo, guess, cut: await png(rgba, w, h) };
      }
      const queue = new Int32Array(w * h);
      let head = 0,
        tail = 0;
      function visit(n: number) {
        const i = n * 4;
        if (!rgba[i + 3] || !guess) return;
        const [r, g, b] = guess.bg;
        if (
          Math.hypot(rgba[i] - r, rgba[i + 1] - g, rgba[i + 2] - b) >=
          guess.threshold
        )
          return;
        rgba.fill(0, i, i + 4);
        queue[tail++] = n;
      }
      for (let x = 0; x < w; x++) {
        visit(x);
        visit(w * (h - 1) + x);
      }
      for (let y = 0; y < h; y++) {
        visit(y * w);
        visit(y * w + w - 1);
      }
      while (head < tail) {
        const n = queue[head++];
        if (n % w) visit(n - 1);
        if (n % w < w - 1) visit(n + 1);
        if (n >= w) visit(n - w);
        if (n < w * (h - 1)) visit(n + w);
      }
      if (tail > w * h * 0.1 && tail < w * h * 0.93) {
        return { photo, guess, cut: await png(rgba, w, h) };
      }
    } catch {
      /* A revisão do JPEG continua disponível. */
    }
    return { photo, guess };
  } catch {
    return { photo, guess: null };
  }
}
