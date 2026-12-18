const petStage = document.getElementById('petStage');
const petImage = document.getElementById('petImage');

const blinkDurationMs = 150;
const minBlinkDelayMs = 2500;
const maxBlinkDelayMs = 6000;
const happyDurationMs = 900;

let petFrames = {};
let isReacting = false;

function applyPetConfig(pet) {
  petFrames = pet.images;
  petImage.src = petFrames.idle[0];
  petImage.alt = pet.imageDescription;
  petImage.style.width = `${pet.size.width}px`;
  petImage.style.height = `${pet.size.height}px`;
}

function scheduleBlink() {
  const delay = minBlinkDelayMs + Math.random() * (maxBlinkDelayMs - minBlinkDelayMs);
  setTimeout(blink, delay);
}

// Durante a reação o quadro happy está na tela, então o piscar é pulado.
function blink() {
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

function playJump() {
  // Remover e reaplicar a classe reinicia a animação se o clique vier durante o pulo.
  petImage.classList.remove('jump');
  void petImage.offsetWidth;
  petImage.classList.add('jump');
}

function spawnHeart() {
  const heart = document.createElement('span');
  heart.className = 'heart';
  heart.textContent = '\u2665';
  heart.setAttribute('aria-hidden', 'true');
  petStage.appendChild(heart);
  heart.addEventListener('animationend', () => heart.remove());
}

let happyTimer = null;

function showHappyFrame() {
  isReacting = true;
  petImage.src = petFrames.happy[0];
  clearTimeout(happyTimer);
  happyTimer = setTimeout(() => {
    isReacting = false;
    petImage.src = petFrames.idle[0];
  }, happyDurationMs);
}

function reactToClick() {
  playJump();
  spawnHeart();
  showHappyFrame();
}

async function start() {
  applyPetConfig(await window.deskPet.getPetConfig());
  petImage.addEventListener('mouseenter', () => window.deskPet.setClickable(true));
  petImage.addEventListener('mouseleave', () => window.deskPet.setClickable(false));
  petImage.addEventListener('click', reactToClick);
  scheduleBlink();
}

start();
