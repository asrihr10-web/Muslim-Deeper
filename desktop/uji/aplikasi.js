/* Menjalankan aplikasi sungguhan dan memeriksa jembatan, pengingat, adzan, dan mode offline.
   MD_EXE = aplikasi hasil pemasangan (kosong: electron dari node_modules). Situsnya diambil dari repo ini, bukan yang sedang tayang. */
const { _electron } = require('playwright-core');
const assert = require('node:assert');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
if (process.env.MD_LOG) process.env.ELECTRON_ENABLE_LOGGING = '1';
const HASIL = path.join(__dirname, 'hasil');
fs.mkdirSync(HASIL, { recursive: true });
const data = fs.mkdtempSync(path.join(os.tmpdir(), 'md-'));
const buka = () => _electron.launch({
  ...(process.env.MD_EXE ? { executablePath: process.env.MD_EXE, args: [] } : { args: [path.join(__dirname, '..'), ...(process.platform === 'linux' ? ['--no-sandbox'] : [])] }),
  env: { ...process.env, MD_UJI: '1', MD_DATA: data }, timeout: 60_000,
});
const jeda = ms => new Promise(r => setTimeout(r, ms));
async function sampai(f, apa, ms = 30_000) { const t = Date.now(); for (;;) { const v = await f().catch(() => null); if (v) return v; if (Date.now() - t > ms) throw new Error('tidak tercapai: ' + apa); await jeda(250); } }
const halaman = a => sampai(async () => a.windows().find(w => w.url().includes('uslim-') && w.url().startsWith('http')) || a.windows().find(w => /^http/.test(w.url())), 'jendela utama');
const ok = s => console.log('ok  ' + s);

const tutup = async a => { await a.evaluate(({ app }) => { setTimeout(() => app.exit(0), 100); }); await jeda(1500); };
/* dua bagian yang tidak saling bergantung: node uji/aplikasi.js pengingat | luring */
const BAGIAN = { pengingat, luring };

async function pengingat() {
  let a = await buka(), p = await halaman(a);
  const galat = []; p.on('pageerror', e => galat.push(e.message));
  await p.evaluate(() => localStorage.setItem('jsw.mulai', '1'));
  await p.reload(); await p.waitForFunction(() => document.querySelector('#sched .it'), null, { timeout: 60_000 });
  ok('halaman tampil: ' + await p.title());
  assert.ok(['Windows', 'Mac', 'Linux'].includes(await p.evaluate(() => MDApp.komputer)));
  assert.equal((await p.evaluate(() => JSON.parse(MDApp.suaraAdzan()))).length, 6);
  assert.equal(await p.evaluate(() => typeof require), 'undefined');
  ok('jembatan ada, Node tidak terbuka ke halaman');

  await p.evaluate(() => document.getElementById('alOn').click());
  await sampai(() => a.evaluate(() => md.S.jadwal.length > 100), 'jadwal terkirim');
  await p.evaluate(() => document.querySelector('#alSet [data-al=lima]').click());
  await sampai(() => a.evaluate(() => md.S.jadwal.some(b => b[3] === 'z:azemi') && md.S.jadwal.some(b => b[3] === 'z:bagus')), 'adzan lima waktu');
  const R = await sampai(() => a.evaluate(() => md.ringkas()), 'ringkasan');
  ok(`jadwal ${await a.evaluate(() => md.S.jadwal.length)} pengingat, berikutnya ${R.lanjut.nama} ${R.lanjut.jam}, ${R.hijriah}`);
  await p.screenshot({ path: path.join(HASIL, 'beranda.png') });
  await p.evaluate(() => { view('atur'); agBuka(document.getElementById('alSet').closest('.ag')); document.getElementById('alSet').scrollIntoView(); });
  await jeda(500); await p.screenshot({ path: path.join(HASIL, 'pengingat.png') });
  assert.ok(await p.evaluate(() => !document.getElementById('wgSet') && !document.getElementById('apkSet')));

  if (process.env.MD_EXE) {
    const h = await p.evaluate(() => [MDApp.autoMulai(), MDApp.aturAutoMulai(false), MDApp.aturAutoMulai(true)]);
    console.log('info nyala otomatis [awal, dimatikan, dinyalakan]:', JSON.stringify(h));
  }

  /* rekaman diputar sampai benar-benar maju */
  const putar = await a.evaluate(async () => { md.tampil({ judul: 'Ashar · 15:24', isi: 'Waktu Ashar untuk Jakarta sudah masuk.', bunyi: 'z:bagus' }); return true; });
  assert.ok(putar);
  const jalan = () => a.evaluate(() => md.suara && md.suara.webContents.executeJavaScript('a?a.currentTime:0'));
  await sampai(async () => (await jalan()) > 1, 'adzan berbunyi'); ok('adzan berbunyi');
  const K = await sampai(async () => a.windows().find(w => w.url().includes('kartu.html')), 'kartu');
  await K.waitForSelector('#t button'); await jeda(400); await K.screenshot({ path: path.join(HASIL, 'kartu.png'), omitBackground: true });
  /* seluruh layar, untuk melihat letak kartunya */
  const layar = await a.evaluate(async ({ desktopCapturer }) => { const [l] = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: 1000, height: 1000 } }); return l && !l.thumbnail.isEmpty() ? l.thumbnail.toJPEG(60).toString('base64') : ''; }).catch(() => '');
  if (layar) fs.writeFileSync(path.join(HASIL, 'layar.jpg'), Buffer.from(layar, 'base64'));
  await K.click('#t button').catch(e => { if (!/closed/i.test(e.message)) throw e; });
  await sampai(async () => (await a.evaluate(() => !md.kartu)) && (await jalan()) === 0, 'adzan berhenti'); ok('tombol Hentikan adzan');

  /* jendela ditutup: aplikasi tetap berjalan dan adzan yang jatuh tempo tetap berbunyi */
  await p.evaluate(() => { const t = Date.now() + 9000; window.__a = MDApp.jadwal(JSON.stringify([[t, 'Maghrib · 18:10', 'Waktu Maghrib sudah masuk.', 'z:khalaf1'], [t + 9e6, 'Isya', 'x', 'n']])); });
  await a.evaluate(() => { md.S.pamit = true; md.win.close(); });
  await sampai(() => a.evaluate(() => !md.win), 'jendela tertutup');
  await sampai(async () => (await jalan()) > 1, 'adzan saat jendela tertutup'); ok('adzan berbunyi saat jendela tertutup');
  await a.evaluate(() => md.kartu.close());
  await sampai(async () => (await jalan()) === 0, 'kartu ditutup menghentikan adzan');

  await a.evaluate(() => md.segarkan());
  await sampai(() => a.evaluate(() => md.S.jadwal.length > 100 && md.win && !md.win.isVisible()), 'penyegaran tersembunyi', 60_000); ok('jadwal disegarkan diam-diam');
  await a.evaluate(() => md.tampilkan());
  assert.ok(await a.evaluate(() => md.win.isVisible() && !md.win.webContents.isAudioMuted())); ok('dibuka lagi');

  assert.deepEqual(galat, []);
  await tutup(a);
}

async function luring() {
  /* offline setelah simpanan situs siap; jaringannya benar-benar diputus lewat proxy yang mati */
  let a = await buka(); const p = await halaman(a);
  await sampai(() => p.evaluate(() => !!navigator.serviceWorker.controller), 'simpanan offline siap', 90_000);
  await a.evaluate(async ({ session }) => { await session.defaultSession.setProxy({ proxyRules: 'http://127.0.0.1:9', proxyBypassRules: '<-loopback>' }); await session.defaultSession.closeAllConnections(); });
  await p.reload(); await p.waitForFunction(() => document.querySelector('#sched .it'), null, { timeout: 60_000 }); ok('terbuka tanpa internet');
  await tutup(a);

  /* pemasangan baru tanpa internet: pesan, bukan layar kosong */
  fs.rmSync(data, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); fs.mkdirSync(data);
  process.env.MD_SITUS = 'https://127.0.0.1:9/Muslim-Deeper/';
  a = await buka();
  const l = await sampai(async () => a.windows().find(w => w.url().includes('luring.html')), 'pesan tanpa internet');
  assert.match(await l.textContent('h1'), /Belum ada internet/); ok('pesan saat belum ada internet');
  await tutup(a);
}

const JENIS = { html: 'text/html', js: 'text/javascript', json: 'application/json', webmanifest: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const situs = require('node:http').createServer((q, r) => {
  const n = decodeURIComponent(q.url.split('?')[0]).replace('/Muslim-Deeper/', ''), f = path.join(__dirname, '../..', n || 'index.html');
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': JENIS[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); });
});

(async () => {
  await new Promise(r => situs.listen(0, 'localhost', r));
  process.env.MD_SITUS = `http://localhost:${situs.address().port}/Muslim-Deeper/`;
  for (const b of process.argv[2] ? [process.argv[2]] : Object.keys(BAGIAN)) await BAGIAN[b]();
  console.log('SEMUA LULUS');
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
