import { app, BrowserWindow, Menu, Tray, dialog, ipcMain, type IpcMainEvent, type IpcMainInvokeEvent } from 'electron';
import { loadPet } from './petLoader';
import { createPetWindow } from './petWindow';
import { createTrayIcon } from './trayIcon';

const activePetType = 'bug';

let tray: Tray | null = null;

function createTray(): void {
  tray = new Tray(createTrayIcon());
  tray.setToolTip('Desk Pet');
  tray.setContextMenu(Menu.buildFromTemplate([{ label: 'Sair', click: () => app.quit() }]));
}

// Sem janela e sem ícone na bandeja o app ficaria rodando escondido, então avisa e fecha.
function quitWithLoadError(error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  dialog.showErrorBox('Desk Pet', `Não foi possível carregar o bichinho "${activePetType}".\n\n${message}`);
  app.quit();
}

function registerPetHandlers(pet: PetConfig, petWindow: BrowserWindow): void {
  const isFromPetWindow = (event: IpcMainEvent | IpcMainInvokeEvent): boolean =>
    BrowserWindow.fromWebContents(event.sender) === petWindow;

  ipcMain.handle('pet:getConfig', (event) => (isFromPetWindow(event) ? pet : null));

  // O renderer avisa quando o mouse entra ou sai do bichinho: só nele a janela captura cliques.
  ipcMain.on('pet:setClickable', (event, isClickable: boolean) => {
    if (!isFromPetWindow(event)) return;
    petWindow.setIgnoreMouseEvents(!isClickable, { forward: true });
  });
}

function startApp(): void {
  let pet: PetConfig;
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
