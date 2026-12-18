const path = require('path');
const { BrowserWindow, screen } = require('electron');

const windowPadding = 64;

// Janela transparente do tamanho do bichinho mais folga, colada no canto direito da área útil.
function createPetWindow(pet) {
  const width = pet.size.width + windowPadding;
  const height = pet.size.height * 2;
  const { workArea } = screen.getPrimaryDisplay();

  const petWindow = new BrowserWindow({
    width,
    height,
    x: workArea.x + workArea.width - width,
    y: workArea.y + workArea.height - height,
    transparent: true,
    frame: false,
    resizable: false,
    skipTaskbar: true,
    hasShadow: false,
    focusable: false,
    alwaysOnTop: true,
    webPreferences: {
      preload: path.join(__dirname, '..', 'preload', 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  petWindow.setAlwaysOnTop(true, 'floating');
  petWindow.setIgnoreMouseEvents(true, { forward: true });
  petWindow.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));

  return petWindow;
}

module.exports = { createPetWindow };
