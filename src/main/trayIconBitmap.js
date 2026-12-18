// Os bytes de cada pixel vão na ordem azul, verde, vermelho, opacidade (BGRA), que é o que nativeImage espera.
const pinkPixel = [190, 150, 255, 255];

/**
 * Desenha um círculo rosa em memória, para o ícone da bandeja não depender de um arquivo de imagem.
 * Exemplo: drawTrayIconBitmap(32) devolve um Buffer com 32 * 32 * 4 bytes.
 */
function drawTrayIconBitmap(iconSize) {
  const pixels = Buffer.alloc(iconSize * iconSize * 4);
  const center = (iconSize - 1) / 2;
  const radius = iconSize / 2 - 2;

  for (let y = 0; y < iconSize; y++) {
    for (let x = 0; x < iconSize; x++) {
      if (Math.hypot(x - center, y - center) > radius) continue;
      pixels.set(pinkPixel, (y * iconSize + x) * 4);
    }
  }

  return pixels;
}

module.exports = { drawTrayIconBitmap };
