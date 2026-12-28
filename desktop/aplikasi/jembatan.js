/* window.MDApp untuk situs. Nama fungsinya sama dengan jembatan Android supaya halamannya satu. */
const { contextBridge, ipcRenderer } = require('electron');
const tanya = (nama, ...x) => ipcRenderer.sendSync('md', nama, x);

contextBridge.exposeInMainWorld('MDApp', {
  komputer: process.platform === 'darwin' ? 'Mac' : process.platform === 'win32' ? 'Windows' : 'Linux',
  izin: () => tanya('izin'),
  jadwal: s => tanya('jadwal', String(s)),
  widget: s => tanya('widget', String(s)),
  suaraAdzan: () => tanya('suaraAdzan'),
  contohAdzan: id => { tanya('contohAdzan', String(id)); },
  pilihAdzan: subuh => { ipcRenderer.send('md-pilih', !!subuh); },
  uji: bunyi => { tanya('uji', String(bunyi)); },
  layar: nyala => { tanya('layar', !!nyala); },
  warna: hex => { tanya('warna', String(hex)); },
  autoMulai: () => tanya('autoMulai'),
  aturAutoMulai: ya => tanya('aturAutoMulai', !!ya),
});
ipcRenderer.on('mdapp', (e, n, v) => window.postMessage({ mdapp: [n, v] }, location.origin));
/* halaman situs mendengarkan kejadian 'mdapp', sama seperti di Android */
contextBridge.executeInMainWorld({
  func: () => addEventListener('message', e => {
    if (e.source === window && e.data && Array.isArray(e.data.mdapp)) dispatchEvent(new CustomEvent('mdapp', { detail: { n: e.data.mdapp[0], v: e.data.mdapp[1] } }));
  }),
});
