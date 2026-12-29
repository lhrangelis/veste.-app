// Temperatura e chuva digitadas, com vírgula ou ponto. Arredonda como a previsão.
export const degrees = (text: string) =>
  text.trim() ? Math.round(Number(text.trim().replace(",", "."))) : NaN;
