const test = require('node:test');
const assert = require('node:assert');
const J = require('../aplikasi/jadwal');
const M = J.MENIT, T = Date.UTC(2026, 11, 28, 5, 0);
const A = [[T, 'Dzuhur', 'x', 'z:bagus'], [T + 200 * M, 'Ashar', 'x', 'n']];

test('berbunyi saat jatuh tempo, sekali saja', () => {
  assert.equal(J.jatuhTempo(A, 0, T - 1), null);
  assert.equal(J.jatuhTempo(A, 0, T).bunyi, 'z:bagus');
  assert.equal(J.jatuhTempo(A, T, T + M), null);
  assert.equal(J.berikut(A, T, T + 1)[1], 'Ashar');
});
test('adzan yang terlambat menjadi pemberitahuan, lewat 15 menit dilewati', () => {
  assert.equal(J.jatuhTempo(A, 0, T + 4 * M).bunyi, 'n');
  assert.equal(J.jatuhTempo(A, 0, T + 16 * M), null);
});
test('data rusak ditolak', () => {
  assert.ok(!J.sah({}));
  assert.ok(!J.sah([['x']]));
  assert.ok(J.sah([]));
});
const h = (d, jum) => [`2026-12-${d}`, `Tgl ${d}`, `Hijriah ${d}`, [4.2, 5.6, 12, 15.4, 18.2, 19.4].map(x => Date.UTC(2026, 11, d) + (x - 7) * 60 * M), jum];
const W = { l: 'Jakarta', z: 'Asia/Jakarta', d: [h(28, 0), h(29, 0)] };
test('ringkasan: waktu berikutnya, Hijriah berganti saat Maghrib, lewat Isya pindah ke esok', () => {
  let r = J.ringkas(W, T);
  assert.deepEqual([r.lanjut.nama, r.lanjut.jam, r.hijriah], ['Ashar', '15:24', 'Hijriah 28']);
  r = J.ringkas(W, T + 8 * 60 * M);
  assert.deepEqual([r.lanjut.nama, r.lanjut.jam, r.hijriah], ['Subuh', '04:12', 'Hijriah 29']);
  assert.equal(J.ringkas(W, T + 90 * 24 * 60 * M), null);
  assert.equal(J.sisa(204 * M), '3 jam 24 menit');
});
