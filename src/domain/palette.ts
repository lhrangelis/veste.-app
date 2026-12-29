export const modes = ["Automático", "Claro", "Escuro"];
// `plate`, atrás das fotos, é um verde acinzentado claro nos dois temas: roupa
// preta some em fundo escuro e roupa branca some em fundo branco.
export const light = {
  cream: "#fcfbf6",
  ink: "#252d25",
  green: "#38543b",
  pale: "#e4ecd9",
  sand: "#f1efe7",
  note: "#536152",
  hint: "#636a60",
  line: "#e0e4db",
  plate: "#e3e7dc",
  plateInk: "#38543b",
  veil: "#fcfbf6ec",
};
export type Palette = typeof light;
export const dark: Palette = {
  cream: "#1e251f",
  ink: "#f7f4eb",
  green: "#c4e0b1",
  pale: "#354735",
  sand: "#303830",
  note: "#c3cdbd",
  hint: "#aab4a5",
  line: "#485348",
  plate: "#d9ddd0",
  plateInk: "#38543b",
  veil: "#1e251fec",
};
export const isDark = (mode: number, system: boolean) =>
  mode === 2 || (mode === 0 && system);
