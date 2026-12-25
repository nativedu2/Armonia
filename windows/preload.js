// Puente seguro entre la interfaz y el proceso principal: solo la voz con IA del PC.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('armoniaIA', {
  estado: () => ipcRenderer.invoke('ia:estado'),
  arrancar: () => ipcRenderer.invoke('ia:arrancar'),
  instalar: cual => ipcRenderer.invoke('ia:instalar', cual),
  arrancarClon: () => ipcRenderer.invoke('ia:arrancarClon'),
  urlClon: 'http://127.0.0.1:8778',
  carpeta: () => ipcRenderer.invoke('ia:carpeta'),
  url: 'http://127.0.0.1:8777'
});
