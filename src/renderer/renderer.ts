// Este arquivo não tem import nem export: assim o tsc gera um script comum, que a página carrega sem módulos.

function requireElement<T extends HTMLElement>(id: string, elementType: new () => T): T {
  const element = document.getElementById(id);
  if (element instanceof elementType) return element;
  throw new Error(`Esperava um ${elementType.name} com id "${id}" na página, mas veio ${element}`);
}

const petStage = requireElement('petStage', HTMLDivElement);
const petImage = requireElement('petImage', HTMLImageElement);

const blinkDurationMs = 150;
const minBlinkDelayMs = 2500;
const maxBlinkDelayMs = 6000;
const happyDurationMs = 900;

let petFrames: PetAnimations = { idle: [], happy: [] };
let isReacting = false;

function applyPetConfig(pet: PetConfig): void {
  petFrames = pet.images;
  petImage.src = petFrames.idle[0];
  petImage.alt = pet.imageDescription;
  petImage.style.width = `${pet.size.width}px`;
  petImage.style.height = `${pet.size.height}px`;
}

function scheduleBlink(): void {
  const delay = minBlinkDelayMs + Math.random() * (maxBlinkDelayMs - minBlinkDelayMs);
  setTimeout(blink, delay);
}

// Durante a reação o quadro happy está na tela, então o piscar é pulado.
function blink(): void {
  const closedEyeFrame = petFrames.idle[1];
  if (isReacting || !closedEyeFrame) {
    scheduleBlink();
    return;
  }
  petImage.src = closedEyeFrame;
  setTimeout(() => {
    if (!isReacting) petImage.src = petFrames.idle[0];
    scheduleBlink();
  }, blinkDurationMs);
}

function playJump(): void {
  // Remover e reaplicar a classe reinicia a animação se o clique vier durante o pulo.
  petImage.classList.remove('jump');
  void petImage.offsetWidth;
  petImage.classList.add('jump');
}

function spawnHeart(): void {
  const heart = document.createElement('span');
  heart.className = 'heart';
  heart.textContent = '\u2665';
  heart.setAttribute('aria-hidden', 'true');
  petStage.appendChild(heart);
  heart.addEventListener('animationend', () => heart.remove());
}

let happyTimer: ReturnType<typeof setTimeout> | undefined;

function showHappyFrame(): void {
  isReacting = true;
  petImage.src = petFrames.happy[0];
  clearTimeout(happyTimer);
  happyTimer = setTimeout(() => {
    isReacting = false;
    petImage.src = petFrames.idle[0];
  }, happyDurationMs);
}

function reactToClick(): void {
  playJump();
  spawnHeart();
  showHappyFrame();
}

async function start(): Promise<void> {
  const pet = await window.deskPet.getPetConfig();
  if (!pet) throw new Error('Esperava a configuração do bichinho, mas o processo principal devolveu null');
  applyPetConfig(pet);
  petImage.addEventListener('mouseenter', () => window.deskPet.setClickable(true));
  petImage.addEventListener('mouseleave', () => window.deskPet.setClickable(false));
  petImage.addEventListener('click', reactToClick);
  scheduleBlink();
}

start();
