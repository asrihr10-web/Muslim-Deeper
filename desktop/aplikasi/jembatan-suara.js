const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('pemutar', {
  perintah: f => ipcRenderer.on('perintah', (e, x) => f(x)),
  kabar: (nomor, apa, nilai) => ipcRenderer.send('suara', nomor, apa, nilai),
});
