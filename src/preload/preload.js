const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('deskPet', {
  getPetConfig: () => ipcRenderer.invoke('pet:getConfig'),
  setClickable: (isClickable) => ipcRenderer.send('pet:setClickable', isClickable)
});
