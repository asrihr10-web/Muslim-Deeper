/* Perhitungan murni, tanpa Electron, supaya bisa diuji sendiri. Aturannya sama dengan android Jadwal.java.
   Bentuk butir: [waktu ms, judul, isi, bunyi], bunyi: n pemberitahuan, a alarm, b alarm bangun, z:<suara> adzan. */
const MENIT = 60_000;
/* pengingat yang terlambat lebih dari ini (komputer tidur, misalnya) tidak dibunyikan lagi */
const BATAS_TELAT = 15 * MENIT;
/* adzan yang terlambat lebih dari ini tinggal pemberitahuan, supaya tidak disangka baru masuk waktu */
const BATAS_ADZAN = 3 * MENIT;

const sah = A => Array.isArray(A) && A.every(b => Array.isArray(b) && Number.isFinite(b[0]));

const berikut = (A, sudah, kini) => A.find(b => b[0] > sudah && b[0] > kini - BATAS_TELAT) || null;

/* butir terakhir yang sudah jatuh tempo dan belum dibunyikan */
function jatuhTempo(A, sudah, kini) {
  const b = A.filter(b => b[0] <= kini && b[0] > sudah && b[0] > kini - BATAS_TELAT).pop();
  if (!b) return null;
  const adzan = String(b[3]).startsWith('z:');
  return { judul: String(b[1]), isi: String(b[2]), bunyi: adzan && b[0] < kini - BATAS_ADZAN ? 'n' : String(b[3]) };
}

const NAMA = ['Subuh', 'Terbit', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya'];

/* ringkasan hari ini untuk ikon dekat jam, dari data yang sama dengan widget Android */
function ringkas(W, kini) {
  if (!W || !Array.isArray(W.d)) return null;
  const jam = t => new Intl.DateTimeFormat('id-ID', { timeZone: W.z, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(t).replace('.', ':');
  const tgl = new Intl.DateTimeFormat('en-CA', { timeZone: W.z, year: 'numeric', month: '2-digit', day: '2-digit' }).format(kini);
  const i = W.d.findIndex(d => d[0] === tgl);
  if (i < 0) return null;
  const h = W.d[i], esok = W.d[i + 1];
  const nama = (k, d) => (k === 2 && d[4] ? 'Jumat' : NAMA[k]);
  let lanjut = null;
  for (const d of [h, esok]) {
    if (!d || lanjut) continue;
    const k = [0, 2, 3, 4, 5].find(k => d[3][k] > kini);
    if (k !== undefined) lanjut = { nama: nama(k, d), t: d[3][k], jam: jam(d[3][k]) };
  }
  return {
    lokasi: String(W.l || ''),
    masehi: h[1],
    /* tanggal Hijriah berganti saat Maghrib */
    hijriah: kini >= h[3][4] && esok ? esok[2] : h[2],
    waktu: [0, 1, 2, 3, 4, 5].map(k => ({ nama: nama(k, h), jam: jam(h[3][k]), lewat: h[3][k] <= kini })),
    lanjut,
  };
}

function sisa(ms) {
  const m = Math.max(1, Math.ceil(ms / MENIT)), j = Math.floor(m / 60);
  return [j ? `${j} jam` : '', m % 60 ? `${m % 60} menit` : ''].filter(Boolean).join(' ');
}

module.exports = { sah, berikut, jatuhTempo, ringkas, sisa, BATAS_TELAT, MENIT };
