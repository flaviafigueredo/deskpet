import { contextBridge, ipcRenderer } from 'electron';

const deskPet: DeskPetBridge = {
  getPetConfig: () => ipcRenderer.invoke('pet:getConfig'),
  setClickable: (isClickable) => ipcRenderer.send('pet:setClickable', isClickable)
};

contextBridge.exposeInMainWorld('deskPet', deskPet);
