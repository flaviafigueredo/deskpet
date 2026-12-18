const { app, BrowserWindow, Menu, Tray, dialog, ipcMain } = require('electron');
const { loadPet } = require('./petLoader');
const { createPetWindow } = require('./petWindow');
const { createTrayIcon } = require('./trayIcon');

const activePetType = 'bug';

let tray = null;

function createTray() {
  tray = new Tray(createTrayIcon());
  tray.setToolTip('Desk Pet');
  tray.setContextMenu(Menu.buildFromTemplate([{ label: 'Sair', click: () => app.quit() }]));
}

// Sem janela e sem ícone na bandeja o app ficaria rodando escondido, então avisa e fecha.
function quitWithLoadError(error) {
  dialog.showErrorBox('Desk Pet', `Não foi possível carregar o bichinho "${activePetType}".\n\n${error.message}`);
  app.quit();
}

function registerPetHandlers(pet, petWindow) {
  const isFromPetWindow = (event) => BrowserWindow.fromWebContents(event.sender) === petWindow;

  ipcMain.handle('pet:getConfig', (event) => (isFromPetWindow(event) ? pet : null));

  // O renderer avisa quando o mouse entra ou sai do bichinho: só nele a janela captura cliques.
  ipcMain.on('pet:setClickable', (event, isClickable) => {
    if (!isFromPetWindow(event)) return;
    petWindow.setIgnoreMouseEvents(!isClickable, { forward: true });
  });
}

function startApp() {
  let pet;
  try {
    pet = loadPet(activePetType);
  } catch (error) {
    quitWithLoadError(error);
    return;
  }

  const petWindow = createPetWindow(pet);
  createTray();
  registerPetHandlers(pet, petWindow);
}

// Se o app já estiver aberto, esta cópia fecha, para não aparecerem dois bichinhos e dois ícones.
if (app.requestSingleInstanceLock()) {
  app.whenReady().then(startApp);
} else {
  app.quit();
}

app.on('window-all-closed', () => app.quit());
