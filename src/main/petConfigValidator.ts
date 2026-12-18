const requiredAnimations = ['idle', 'happy'];

function describeValue(value: unknown): string {
  return value === undefined ? 'nada' : JSON.stringify(value);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

function requireNonEmptyString(value: unknown, fieldName: string, configPath: string): void {
  if (isNonEmptyString(value)) return;
  throw new Error(`${configPath}: "${fieldName}" precisa ser um texto, mas veio ${describeValue(value)}`);
}

function requirePositiveNumber(value: unknown, fieldName: string, configPath: string): void {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) return;
  throw new Error(`${configPath}: "${fieldName}" precisa ser um número maior que zero, mas veio ${describeValue(value)}`);
}

function validateSize(size: unknown, configPath: string): void {
  if (!isPlainObject(size)) {
    throw new Error(`${configPath}: "size" precisa ter "width" e "height", mas veio ${describeValue(size)}`);
  }
  requirePositiveNumber(size.width, 'size.width', configPath);
  requirePositiveNumber(size.height, 'size.height', configPath);
}

function validateFrameList(frames: unknown, animationName: string, configPath: string): void {
  const isValidList = Array.isArray(frames) && frames.length > 0 && frames.every(isNonEmptyString);
  if (isValidList) return;
  throw new Error(
    `${configPath}: "images.${animationName}" precisa ser uma lista de caminhos de imagem, mas veio ${describeValue(frames)}`
  );
}

function validateAnimations(images: unknown, configPath: string): void {
  if (!isPlainObject(images)) {
    throw new Error(`${configPath}: "images" precisa ter as animações ${requiredAnimations.join(' e ')}, mas veio ${describeValue(images)}`);
  }
  for (const animationName of requiredAnimations) {
    if (!(animationName in images)) {
      throw new Error(`${configPath}: falta a animação obrigatória "images.${animationName}"`);
    }
  }
  for (const [animationName, frames] of Object.entries(images)) {
    validateFrameList(frames, animationName, configPath);
  }
}

/**
 * Confere se o conteúdo de um pet.json tem tudo o que o app usa e lança um erro que diz o campo com problema.
 * O TypeScript não enxerga o arquivo lido com o app rodando; depois desta chamada ele passa a tratar config como PetConfig.
 * Exemplo: validatePetConfig(JSON.parse(texto), 'pets/bug/pet.json');
 */
export function validatePetConfig(config: unknown, configPath: string): asserts config is PetConfig {
  if (!isPlainObject(config)) {
    throw new Error(`${configPath}: o arquivo precisa conter um objeto JSON, mas veio ${describeValue(config)}`);
  }
  requireNonEmptyString(config.name, 'name', configPath);
  requireNonEmptyString(config.imageDescription, 'imageDescription', configPath);
  validateSize(config.size, configPath);
  validateAnimations(config.images, configPath);
}
