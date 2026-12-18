import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { validatePetConfig } from './petConfigValidator';
import { projectRoot } from './projectPaths';

export const defaultPetsFolder = path.join(projectRoot, 'pets');

// Usa path.relative em vez de comparar textos, para "../" e caminhos absolutos não escaparem da pasta.
function isInsideFolder(targetPath: string, folder: string): boolean {
  const relativePath = path.relative(folder, targetPath);
  if (relativePath === '' || path.isAbsolute(relativePath)) return false;
  return relativePath.split(path.sep)[0] !== '..';
}

function readPetConfig(configPath: string): unknown {
  try {
    return JSON.parse(fs.readFileSync(configPath, 'utf8'));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`${configPath} não é um JSON válido: ${message}`);
  }
}

function resolveFrameUrl(petFolder: string, relativePath: string, configPath: string): string {
  const framePath = path.resolve(petFolder, relativePath);
  if (!isInsideFolder(framePath, petFolder)) {
    throw new Error(`${configPath}: a imagem "${relativePath}" precisa ficar dentro da pasta ${petFolder}`);
  }
  if (!fs.existsSync(framePath)) {
    throw new Error(`${configPath}: a imagem "${relativePath}" não existe, esperava o arquivo ${framePath}`);
  }
  return pathToFileURL(framePath).href;
}

/**
 * Lê pets/<petType>/pet.json, confere o conteúdo e converte cada lista de quadros em URLs de arquivo.
 * Exemplo: const pet = loadPet('bug'); pet.images.idle[0] vira 'file:///.../pets/bug/images/idle1.svg'.
 */
export function loadPet(petType: string, petsFolder: string = defaultPetsFolder): PetConfig {
  const petFolder = path.resolve(petsFolder, petType);
  if (!isInsideFolder(petFolder, path.resolve(petsFolder))) {
    throw new Error(`Tipo de bichinho inválido: "${petType}". Esperava o nome de uma pasta dentro de ${petsFolder}`);
  }

  const configPath = path.join(petFolder, 'pet.json');
  if (!fs.existsSync(configPath)) {
    throw new Error(`Pet "${petType}" não encontrado: esperava o arquivo ${configPath}`);
  }

  const config = readPetConfig(configPath);
  validatePetConfig(config, configPath);

  const toFrameUrls = (relativePaths: string[]): string[] =>
    relativePaths.map((relativePath) => resolveFrameUrl(petFolder, relativePath, configPath));

  // O validador já garantiu idle e happy, então o objeto montado com as mesmas chaves também tem as duas.
  const images = Object.fromEntries(
    Object.entries(config.images).map(([animationName, relativePaths]) => [animationName, toFrameUrls(relativePaths)])
  ) as PetAnimations;

  return { ...config, images };
}
