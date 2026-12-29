import { Directory, File, Paths } from "expo-file-system";
import { isAvailableAsync, shareAsync } from "expo-sharing";
export const canShare = true;
// Confere o arquivo gravado: um backup cortado seria pior que nenhum.
async function store(file: File, text: string) {
  await file.write(text);
  if ((await file.text()) !== text) throw Error("Arquivo incompleto");
}
// Devolve false quando a pessoa desiste.
export async function saveFile(name: string, text: string): Promise<boolean> {
  let folder: Directory;
  try {
    folder = await Directory.pickDirectoryAsync();
  } catch (error) {
    if (/cancel/i.test(String((error as { code?: string }).code) + error))
      return false;
    throw error;
  }
  const file = folder.createFile(name, "application/json");
  try {
    await store(file, text);
  } catch (error) {
    try {
      file.delete();
    } catch {
      /* O aviso de falha importa mais que o arquivo vazio. */
    }
    throw error;
  }
  return true;
}
export async function shareFile(name: string, text: string): Promise<boolean> {
  if (!(await isAvailableAsync())) throw Error("Compartilhamento indisponível");
  // O outro app pode ler depois do retorno. A cópia sai no próximo envio.
  const folder = new Directory(Paths.cache, "backup");
  if (folder.exists) folder.delete();
  folder.create();
  const file = new File(folder, name);
  file.create();
  await store(file, text);
  await shareAsync(file.uri, {
    mimeType: "application/json",
    dialogTitle: "Guardar o backup do Veste",
  });
  return true;
}
export async function pickFile(): Promise<string | null> {
  // Alguns gerenciadores não marcam .json como application/json.
  const picked = await File.pickFileAsync({ mimeTypes: "*/*" });
  return picked.canceled ? null : picked.result.text();
}
