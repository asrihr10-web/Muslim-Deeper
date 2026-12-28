const { app, BrowserWindow, Menu, Tray, dialog, ipcMain, nativeImage, powerMonitor, powerSaveBlocker, screen, session, shell } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const J = require('./jadwal');

const SITUS = process.env.MD_SITUS || 'https://asrihr10-web.github.io/Muslim-Deeper/';
const MAC = process.platform === 'darwin';
const TERSEMBUNYI = '--tersembunyi';
const IKON = n => path.join(__dirname, '../ikon', n);
const HARI = 24 * 60 * J.MENIT;

/* sumber dan izin tiap rekaman: android/SUARA-ADZAN.md */
const REKAMAN = [
  ['bagus', 'adzan_bagus.m4a', false, 'Bagus Tris Atmaja, Indonesia', 'CC0'],
  ['khalaf1', 'adzan_khalaf1.m4a', false, 'Ahmed Khalaf, tenang', 'CC BY 4.0'],
  ['khalaf2', 'adzan_khalaf2.m4a', false, 'Ahmed Khalaf, ringkas', 'CC BY 4.0'],
  ['aaqib', 'adzan_aaqib.m4a', false, 'Aaqib Azeez, ringkas', 'CC0'],
  ['azemi', 'adzan_subuh_azemi.m4a', true, 'Besim Azemi, Masjid Malmö', 'Islamic Center Malmö, CC BY 3.0'],
  ['khalaf3', 'adzan_subuh_khalaf.m4a', true, 'Ahmed Khalaf, ringkas', 'CC BY 4.0'],
];
const FOLDER_SUARA = app.isPackaged ? path.join(process.resourcesPath, 'suara') : path.join(__dirname, '../../android/app/src/main/res/raw');

let win = null, tray = null, keluar = false, menyegarkan = 0, layarNyala = null;

/* ---- simpanan aplikasi (jadwal, ukuran jendela, rekaman pilihan) ---- */
const S = { jadwal: [], sudah: 0, widget: null, jendela: null, auto: null, rekaman: {}, pamit: false };
const berkasS = () => path.join(app.getPath('userData'), 'aplikasi.json');
function muat() {
  try { Object.assign(S, JSON.parse(fs.readFileSync(berkasS(), 'utf8'))); } catch { /* pemasangan baru */ }
  if (!J.sah(S.jadwal)) S.jadwal = [];
}
function simpan() {
  /* tulis ke berkas sementara dulu, supaya tidak rusak bila komputer mati di tengah jalan */
  try { fs.writeFileSync(berkasS() + '.baru', JSON.stringify(S)); fs.renameSync(berkasS() + '.baru', berkasS()); } catch (e) { console.error(e); }
}

/* ---- suara ---- */
let suara = null, nomor = 0;
const tunggu = new Map();
function perintah(x, selesai) {
  const n = ++nomor;
  tunggu.clear(); /* perintah baru menghentikan bunyi sebelumnya */
  if (selesai) tunggu.set(n, selesai);
  if (!suara || suara.isDestroyed()) {
    if (x.apa === 'henti') return n;
    suara = new BrowserWindow({ show: false, webPreferences: { preload: path.join(__dirname, 'jembatan-suara.js'), autoplayPolicy: 'no-user-gesture-required', backgroundThrottling: false } });
    suara.loadFile(path.join(__dirname, 'suara.html'));
  }
  const kirim = () => { if (n === nomor && !suara.isDestroyed()) suara.webContents.send('perintah', { ...x, nomor: n }); };
  if (suara.webContents.isLoadingMainFrame()) suara.webContents.once('did-finish-load', kirim); else kirim();
  return n;
}
ipcMain.on('suara', (e, n, apa, nilai) => {
  if (!suara || e.sender !== suara.webContents) return;
  const f = tunggu.get(n);
  if (!f) return;
  if (apa !== 'main') tunggu.delete(n);
  f(apa, nilai);
});
const idKomputer = subuh => (subuh ? 'hpsubuh' : 'hp'); /* nama id mengikuti halaman, yang juga dipakai di Android */
const berkasPilihan = id => path.join(app.getPath('userData'), S.rekaman[id].berkas);
const adaPilihan = id => !!S.rekaman[id] && fs.existsSync(berkasPilihan(id));
function berkasAdzan(id) {
  if (adaPilihan(id)) return berkasPilihan(id);
  const r = REKAMAN.find(r => r[0] === id) || REKAMAN.find(r => r[2] === (id === 'hpsubuh'));
  return path.join(FOLDER_SUARA, r[1]);
}
const alamatAdzan = id => pathToFileURL(berkasAdzan(id)).href;
function daftarSuara() {
  const D = REKAMAN.map(([id, , subuh, nama, izin]) => ({ id, nama, izin, subuh }));
  for (const subuh of [false, true]) { const id = idKomputer(subuh); if (adaPilihan(id)) D.push({ id, nama: S.rekaman[id].nama, izin: '', subuh }); }
  return D;
}
async function pilihAdzan(subuh) {
  const h = await dialog.showOpenDialog(win, { title: subuh ? 'Pilih rekaman adzan Subuh' : 'Pilih rekaman adzan', properties: ['openFile'], filters: [{ name: 'Rekaman suara', extensions: ['mp3', 'm4a', 'aac', 'wav', 'ogg', 'opus', 'flac'] }] });
  if (h.canceled || !h.filePaths[0]) return;
  const asal = h.filePaths[0], id = idKomputer(subuh), gagal = s => keWeb('adzangagal', s);
  try {
    if (fs.statSync(asal).size > 40 << 20) return gagal('Berkas terlalu besar, paling besar 40 MB.');
    const lama = await new Promise(r => perintah({ apa: 'periksa', alamat: pathToFileURL(asal).href }, (a, v) => r(a === 'lama' ? v : 0)));
    if (!lama) return gagal('Berkas itu bukan rekaman suara yang bisa diputar.');
    if (lama > 15 * 60) return gagal('Rekaman terlalu panjang, paling lama 15 menit.');
    const berkas = 'adzan-' + id + path.extname(asal).toLowerCase(), dulu = S.rekaman[id];
    /* disalin, jadi tetap berbunyi walau berkas aslinya dipindah */
    fs.copyFileSync(asal, path.join(app.getPath('userData'), berkas));
    if (dulu && dulu.berkas !== berkas) fs.rmSync(path.join(app.getPath('userData'), dulu.berkas), { force: true });
    S.rekaman[id] = { berkas, nama: path.basename(asal, path.extname(asal)) };
    simpan();
    keWeb('adzan', id);
  } catch (e) { console.error(e); gagal('Berkas itu tidak bisa disalin.'); }
}

/* ---- kartu pengingat ----
   Jendela kecil milik aplikasi, bukan pemberitahuan sistem: tidak perlu izin, dan di Mac pemberitahuan sistem hanya boleh untuk aplikasi bertanda tangan berbayar. */
let kartu = null, kartuT = 0, kartuIsi = null;
function tutupKartu() {
  clearTimeout(kartuT); kartuIsi = null;
  if (kartu && !kartu.isDestroyed()) kartu.destroy();
  kartu = null;
}
function bukaKartu(x, lama) {
  tutupKartu();
  kartuIsi = x;
  const a = screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea, w = 420, h = x.tombol.length ? 190 : 140;
  const k = kartu = new BrowserWindow({
    x: a.x + a.width - w - 6, y: MAC ? a.y + 6 : a.y + a.height - h - 6, width: w, height: h, useContentSize: true,
    frame: false, transparent: true, hasShadow: false, resizable: false, movable: false, minimizable: false, maximizable: false, fullscreenable: false,
    skipTaskbar: true, alwaysOnTop: true, show: false, title: 'Pengingat Muslim Deeper', webPreferences: { preload: path.join(__dirname, 'jembatan-kartu.js') },
  });
  k.setAlwaysOnTop(true, 'screen-saver');
  if (MAC) k.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true, skipTransformProcessType: true });
  k.loadFile(path.join(__dirname, 'kartu.html'));
  k.webContents.once('did-finish-load', () => { if (k.isDestroyed()) return; k.webContents.send('isi', { judul: x.judul, isi: x.isi, tombol: x.tombol }); k.showInactive(); });
  k.on('closed', () => { if (kartu === k) { kartu = null; bereskan(); } });
  if (lama) kartuT = setTimeout(selesaiKartu, lama);
}
/* menutup kartu juga menghentikan bunyinya */
function bereskan() { if (kartuIsi && kartuIsi.bunyi) perintah({ apa: 'henti' }); kartuIsi = null; }
function selesaiKartu() { bereskan(); tutupKartu(); }
ipcMain.on('kartu', (e, a) => {
  if (!kartu || e.sender !== kartu.webContents) return;
  const x = kartuIsi;
  selesaiKartu();
  if (a === 'tunda' && x) setTimeout(() => tampil({ judul: x.judul, isi: x.isi, bunyi: 'b' }), 5 * J.MENIT);
  if (a === 'buka') tampilkan();
});
function tampil({ judul, isi, bunyi }) {
  if (contohId) hentiContoh();
  if (bunyi.startsWith('z:')) {
    const x = { judul, isi, bunyi: true, tombol: [['henti', 'Hentikan adzan']] };
    bukaKartu(x, 0);
    perintah({ apa: 'berkas', alamat: alamatAdzan(bunyi.split(':')[1]) }, apa => {
      if (kartuIsi !== x || apa === 'main') return;
      if (apa === 'gagal') return tampil({ judul, isi, bunyi: 'a' });
      bukaKartu({ judul, isi, tombol: [] }, J.MENIT);
    });
    return;
  }
  const alarm = bunyi === 'a' || bunyi === 'b';
  bukaKartu({ judul, isi, bunyi: alarm, tombol: alarm ? [['henti', 'Matikan'], ...(bunyi === 'b' ? [['tunda', 'Tunda 5 menit']] : [])] : [] }, bunyi === 'b' ? 3 * J.MENIT : bunyi === 'a' ? J.MENIT : 2 * J.MENIT);
  perintah({ apa: alarm ? 'alarm' : 'kabar' });
}

/* ---- jadwal ----
   Paling lama 30 detik sekali jam dicek lagi, karena penghitung waktu berhenti saat komputer tidur dan jam bisa diubah. */
let detak = 0;
function pasang() {
  clearTimeout(detak);
  const kini = Date.now(), b = J.berikut(S.jadwal, S.sudah, kini);
  if (b) detak = setTimeout(periksa, Math.min(30_000, Math.max(0, b[0] - kini)));
}
function periksa() {
  const kini = Date.now(), b = J.jatuhTempo(S.jadwal, S.sudah, kini);
  if (b) { S.sudah = kini; simpan(); tampil(b); }
  pasang();
}
const menyala = () => S.jadwal.length > 0;

/* ---- ikon dekat jam ---- */
function lukisTray() {
  if (!tray) return;
  const R = J.ringkas(S.widget, Date.now()), n = R && R.lanjut;
  tray.setToolTip(n ? `${n.nama} ${n.jam}, ${J.sisa(n.t - Date.now())} lagi` : 'Muslim Deeper');
  if (MAC) tray.setTitle(n ? ` ${n.nama} ${n.jam}` : '', { fontType: 'monospacedDigit' });
  tray.setContextMenu(Menu.buildFromTemplate([
    ...(R ? [
      { label: R.lokasi, enabled: false }, { label: R.masehi, enabled: false }, { label: R.hijriah, enabled: false }, { type: 'separator' },
      ...R.waktu.map(w => ({ label: `${w.jam}   ${w.nama}${n && w.nama === n.nama && w.jam === n.jam && !w.lewat ? `  (${J.sisa(n.t - Date.now())} lagi)` : ''}`, click: tampilkan })),
      { type: 'separator' },
    ] : []),
    { label: 'Buka Muslim Deeper', click: tampilkan },
    { label: 'Nyalakan otomatis bersama komputer', type: 'checkbox', checked: autoMulai(), click: m => { aturAuto(m.checked); keWeb('izin', ''); } },
    { type: 'separator' },
    { label: 'Keluar', click: () => { keluar = true; app.quit(); } },
  ]));
}

/* ---- mulai bersama komputer ---- */
const LOGIN = MAC ? {} : { args: [TERSEMBUNYI] };
const autoMulai = () => app.getLoginItemSettings(LOGIN).openAtLogin;
function aturAuto(ya) {
  S.auto = ya; simpan();
  if (app.isPackaged) app.setLoginItemSettings({ openAtLogin: ya, ...LOGIN });
  lukisTray();
  return autoMulai();
}

/* ---- jendela utama ---- */
const milikSitus = u => { try { const a = new URL(u), b = new URL(SITUS); return a.origin === b.origin && a.pathname.toLowerCase().startsWith(b.pathname.toLowerCase()); } catch { return false; } };
const bukaLuar = u => { if (/^(https?|mailto|tel):/i.test(u)) shell.openExternal(u).catch(() => {}); };
function keWeb(n, v) { if (win && !win.isDestroyed()) win.webContents.send('mdapp', n, v); }

function buatJendela(tampak) {
  const s = S.jendela || {}, muatLayar = s.x != null && screen.getAllDisplays().some(d => { const a = d.workArea; return s.x < a.x + a.width - 100 && s.x + s.width > a.x + 100 && s.y >= a.y - 10 && s.y < a.y + a.height - 100; });
  win = new BrowserWindow({
    width: s.width || 1180, height: s.height || 820, ...(muatLayar ? { x: s.x, y: s.y } : {}), minWidth: 380, minHeight: 560,
    show: false, title: 'Muslim Deeper', icon: IKON('ikon.png'), backgroundColor: '#0b0a26', autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'jembatan.js'), contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  const w = win, web = w.webContents;
  if (s.penuh && tampak) w.maximize();
  if (tampak) w.once('ready-to-show', () => w.show()); else web.setAudioMuted(true);
  web.setWindowOpenHandler(({ url }) => { bukaLuar(url); return { action: 'deny' }; });
  web.on('will-navigate', e => { if (!milikSitus(e.url)) { e.preventDefault(); bukaLuar(e.url); } });
  web.on('did-fail-load', (e, kode, ket, url, utama) => { if (utama && kode !== -3 && milikSitus(url)) w.loadFile(path.join(__dirname, 'luring.html')); });
  let matiTerakhir = 0, pernahTampak = false;
  w.on('show', () => { pernahTampak = true; });
  web.on('render-process-gone', () => { const beruntun = Date.now() - matiTerakhir < J.MENIT; matiTerakhir = Date.now(); if (!beruntun && !w.isDestroyed()) w.loadURL(SITUS); });
  w.on('focus', () => keWeb('izin', ''));
  w.on('close', () => {
    if (contohId) hentiContoh();
    if (!w.isVisible()) return;
    S.jendela = { ...w.getNormalBounds(), penuh: w.isMaximized() }; simpan();
  });
  w.on('closed', () => {
    if (win === w) win = null;
    clearTimeout(menyegarkan); menyegarkan = 0;
    if (layarNyala !== null) { powerSaveBlocker.stop(layarNyala); layarNyala = null; }
    if (keluar || !pernahTampak) return;
    /* jendela suara yang tersembunyi masih ada, jadi 'window-all-closed' tidak bisa diandalkan */
    if (!menyala()) { if (!MAC) app.quit(); return; }
    if (S.pamit) return;
    S.pamit = true; simpan();
    tampil({ judul: 'Pengingat tetap menyala', isi: MAC ? 'Ikon Muslim Deeper ada di bilah atas layar. Untuk mematikannya, klik ikon itu lalu pilih Keluar.' : 'Ikonnya di dekat jam, bila tidak terlihat klik panah ^ dulu. Untuk mematikannya, klik kanan ikon itu lalu pilih Keluar.', bunyi: 'n' });
  });
  w.loadURL(SITUS);
}
function tampilkan() {
  if (!app.isReady()) return;
  if (!win) return buatJendela(true);
  if (menyegarkan) { clearTimeout(menyegarkan); menyegarkan = 0; win.webContents.setAudioMuted(false); }
  if (win.isMinimized()) win.restore();
  win.show(); win.focus();
}
/* jadwal hanya 30 hari, jadi sekali sehari halaman dibuka diam-diam sebentar untuk menghitungnya lagi */
function segarkan() {
  if (win || !menyala()) return;
  buatJendela(false);
  menyegarkan = setTimeout(() => { menyegarkan = 0; if (win && !win.isVisible()) win.destroy(); }, 60_000);
}

/* ---- jembatan dengan situs ---- */
let contohId = '';
function hentiContoh() { const id = contohId; contohId = ''; perintah({ apa: 'henti' }); keWeb('contohhenti', id); }
const JEMBATAN = {
  izin: () => JSON.stringify({ kabar: true, tepat: true, baterai: true, versi: app.getVersion() }),
  jadwal(s) {
    const A = JSON.parse(s);
    if (!J.sah(A)) return false;
    const awal = !menyala() && A.length > 0;
    S.jadwal = A;
    /* waktu yang sudah lewat tidak dibunyikan, kecuali yang baru saja jatuh tempo */
    S.sudah = Math.max(S.sudah, Date.now() - 10_000);
    if (awal && S.auto === null) { aturAuto(true); keWeb('izin', ''); } else simpan();
    pasang();
    return true;
  },
  widget(s) { const W = JSON.parse(s); if (!W || !Array.isArray(W.d)) return false; S.widget = W; simpan(); lukisTray(); return true; },
  suaraAdzan: () => JSON.stringify(daftarSuara()),
  contohAdzan(id) {
    if (contohId) hentiContoh();
    if (!id) return;
    if (kartuIsi && kartuIsi.bunyi) selesaiKartu();
    contohId = id;
    perintah({ apa: 'berkas', alamat: alamatAdzan(id) }, apa => {
      if (apa === 'main' || contohId !== id) return;
      contohId = ''; keWeb('contohhenti', id);
      if (apa === 'gagal') keWeb('adzangagal', 'Rekaman itu tidak bisa diputar.');
    });
  },
  uji: bunyi => { setTimeout(() => tampil({ judul: 'Pengingat percobaan', isi: 'Bila ini muncul saat jendela tertutup, pengingat shalat siap dipakai.', bunyi }), 10_000); },
  layar(nyala) {
    if (layarNyala !== null) { powerSaveBlocker.stop(layarNyala); layarNyala = null; }
    if (nyala) layarNyala = powerSaveBlocker.start('prevent-display-sleep');
  },
  warna(hex) { if (win && /^#[0-9a-f]{6}$/i.test(hex)) win.setBackgroundColor(hex); },
  autoMulai,
  aturAutoMulai: ya => aturAuto(ya),
};
const dariSitus = e => win && e.sender === win.webContents && e.senderFrame && !e.senderFrame.parent && milikSitus(e.senderFrame.url);
ipcMain.on('md', (e, nama, x) => {
  /* returnValue hanya boleh diisi sekali, karena jawabannya langsung terkirim */
  let v = null;
  if (dariSitus(e) && Object.hasOwn(JEMBATAN, nama)) try { v = JEMBATAN[nama](...x) ?? null; } catch (g) { console.error(nama, g); v = false; }
  e.returnValue = v;
});
ipcMain.on('md-pilih', (e, subuh) => { if (dariSitus(e)) pilihAdzan(subuh); });

function menu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(MAC ? [{ label: 'Muslim Deeper', submenu: [{ role: 'about', label: 'Tentang Muslim Deeper' }, { type: 'separator' }, { role: 'hide', label: 'Sembunyikan' }, { role: 'hideOthers', label: 'Sembunyikan yang lain' }, { type: 'separator' }, { role: 'quit', label: 'Keluar' }] }] : []),
    { label: 'Edit', submenu: [{ role: 'undo', label: 'Urungkan' }, { role: 'redo', label: 'Ulangi' }, { type: 'separator' }, { role: 'cut', label: 'Potong' }, { role: 'copy', label: 'Salin' }, { role: 'paste', label: 'Tempel' }, { role: 'selectAll', label: 'Pilih semua' }] },
    { label: 'Tampilan', submenu: [{ role: 'reload', label: 'Muat ulang' }, { type: 'separator' }, { role: 'resetZoom', label: 'Ukuran biasa' }, { role: 'zoomIn', label: 'Perbesar' }, { role: 'zoomIn', accelerator: 'CommandOrControl+=', visible: false, acceleratorWorksWhenHidden: true }, { role: 'zoomOut', label: 'Perkecil' }, { type: 'separator' }, { role: 'togglefullscreen', label: 'Layar penuh' }] },
    { label: 'Jendela', submenu: [{ role: 'minimize', label: 'Kecilkan' }, { role: 'close', label: 'Tutup' }] },
  ]));
}

app.setName('Muslim Deeper');
if (process.env.MD_DATA) app.setPath('userData', process.env.MD_DATA);
if (process.platform === 'win32') app.setAppUserModelId('io.github.asrihr10web.muslimdeeper');
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', tampilkan);
  app.on('activate', tampilkan);
  app.on('before-quit', () => { keluar = true; });
  /* jendela ditutup: tetap berjalan bila pengingat menyala, supaya adzan tetap berbunyi */
  app.on('window-all-closed', () => {});
  app.whenReady().then(() => {
    muat(); menu();
    const IZIN = ['geolocation', 'notifications', 'clipboard-sanitized-write', 'screen-wake-lock', 'fullscreen', 'persistent-storage'];
    session.defaultSession.setPermissionRequestHandler((web, izin, cb, d) => cb(IZIN.includes(izin) && milikSitus(d.requestingUrl || web.getURL())));
    session.defaultSession.setPermissionCheckHandler((web, izin, asal) => IZIN.includes(izin) && asal.replace(/\/$/, '') === new URL(SITUS).origin);
    tray = new Tray(MAC ? nativeImage.createFromPath(IKON('trayTemplate.png')) : nativeImage.createFromPath(IKON('tray.png')));
    if (!MAC) tray.on('click', tampilkan);
    lukisTray(); setInterval(lukisTray, 30_000);
    powerMonitor.on('resume', () => { periksa(); lukisTray(); });
    setInterval(segarkan, HARI);
    periksa();
    const diam = MAC ? app.getLoginItemSettings().wasOpenedAtLogin : process.argv.includes(TERSEMBUNYI);
    /* saat komputer baru menyala internet sering belum siap, jadi penyegaran ditunda sebentar */
    if (diam && menyala()) setTimeout(segarkan, 2 * J.MENIT); else tampilkan();
  });
}
/* dipakai uji/aplikasi.js */
if (process.env.MD_UJI) global.md = { S, tampilkan, tampil, segarkan, get win() { return win; }, get kartu() { return kartu; }, get suara() { return suara; }, get tray() { return tray; }, ringkas: () => J.ringkas(S.widget, Date.now()), autoMulai };
