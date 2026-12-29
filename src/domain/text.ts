// Tempo de um aviso de sucesso na tela: 4 segundos mais a leitura do texto.
export const briefly = (text: string) => 4000 + text.length * 50;
// "1 peça", "2 peças". Zero vai no plural.
export const some = (n: number, one: string, many: string) =>
  n + " " + (n === 1 ? one : many);
export const count = (n: number) => some(n, "peça", "peças");
// Lugar de um look entre as sugestões. `place` começa em zero.
export const placed = (place: number, total: number) =>
  total === 1 ? "Única sugestão" : place + 1 + " de " + total + " sugestões";
