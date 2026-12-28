const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('kartu', {
  isi: f => ipcRenderer.on('isi', (e, x) => f(x)),
  tekan: a => ipcRenderer.send('kartu', String(a)),
});
