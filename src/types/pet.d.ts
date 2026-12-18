// Tipos globais (sem import/export) para o renderer, que roda como script comum, também poder usá-los.
// Main, preload, renderer e testes incluem este arquivo no tsconfig de cada um.

/** Largura e altura da imagem do bichinho, em pixels. */
interface PetSize {
  width: number;
  height: number;
}

/** Cada animação é uma lista de quadros. idle e happy são obrigatórias; walk, sleep e outras são opcionais. */
interface PetAnimations {
  idle: string[];
  happy: string[];
  [animationName: string]: string[];
}

/**
 * Conteúdo de um pet.json. Depois do loadPet, os quadros deixam de ser caminhos relativos e viram URLs file://.
 * Exemplo: { name: 'Bug', size: { width: 84, height: 108 }, images: { idle: [...], happy: [...] }, imageDescription: '...' }
 */
interface PetConfig {
  name: string;
  size: PetSize;
  images: PetAnimations;
  imageDescription: string;
}

/** O que o preload expõe para a página em window.deskPet. */
interface DeskPetBridge {
  getPetConfig(): Promise<PetConfig | null>;
  setClickable(isClickable: boolean): void;
}
