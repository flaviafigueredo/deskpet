const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { validatePetConfig } = require('./petConfigValidator');

const defaultPetsFolder = path.join(__dirname, '..', '..', 'pets');

// Usa path.relative em vez de comparar textos, para "../" e caminhos absolutos não escaparem da pasta.
function isInsideFolder(targetPath, folder) {
  const relativePath = path.relative(folder, targetPath);
  if (relativePath === '' || path.isAbsolute(relativePath)) return false;
  return relativePath.split(path.sep)[0] !== '..';
}

function readPetConfig(configPath) {
  try {
    return JSON.parse(fs.readFileSync(configPath, 'utf8'));
  } catch (error) {
    throw new Error(`${configPath} não é um JSON válido: ${error.message}`);
  }
}

function resolveFrameUrl(petFolder, relativePath, configPath) {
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
function loadPet(petType, petsFolder = defaultPetsFolder) {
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

  const images = {};
  for (const [animationName, relativePaths] of Object.entries(config.images)) {
    images[animationName] = relativePaths.map((relativePath) => resolveFrameUrl(petFolder, relativePath, configPath));
  }

  return { ...config, images };
}

module.exports = { loadPet, defaultPetsFolder };
