const { nativeImage } = require('electron');
const { drawTrayIconBitmap } = require('./trayIconBitmap');

const iconSize = 32;

function createTrayIcon() {
  return nativeImage.createFromBitmap(drawTrayIconBitmap(iconSize), { width: iconSize, height: iconSize });
}

module.exports = { createTrayIcon };
