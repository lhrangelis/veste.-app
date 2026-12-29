// Temperatura e chuva digitadas, com vírgula ou ponto. Arredonda como a previsão.
export const degrees = (text: string) =>
  text.trim() ? Math.round(Number(text.trim().replace(",", "."))) : NaN;
// "129,90", "R$ 1.299,90" ou "129.90". Vazio não tem preço, e texto inválido
// vira NaN para a tela avisar.
export function price(text: string) {
  const s = text.replace(/r\$|\s/gi, "");
  if (!s) return undefined;
  if (!/^\d{1,3}(\.\d{3})+(,\d{1,2})?$|^\d+([.,]\d{1,2})?$/.test(s)) return NaN;
  return Number(
    /^\d{1,3}(\.\d{3})+/.test(s) || s.includes(",")
      ? s.replace(/\./g, "").replace(",", ".")
      : s,
  );
}
export const reais = (n: number) => {
  const [whole, cents] = n.toFixed(2).split(".");
  return "R$ " + whole.replace(/\B(?=(\d{3})+$)/g, ".") + "," + cents;
};
// Para editar: o teclado numérico só aceita um separador.
export const typed = (n?: number) =>
  n === undefined ? "" : n.toFixed(2).replace(".", ",");
