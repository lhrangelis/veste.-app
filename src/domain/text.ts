// Tempo de um aviso de sucesso na tela: 4 segundos mais a leitura do texto.
export const briefly = (text: string) => 4000 + text.length * 50;
