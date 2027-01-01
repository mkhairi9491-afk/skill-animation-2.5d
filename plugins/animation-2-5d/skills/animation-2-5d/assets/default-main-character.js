// main-character.js: tokoh utama "Khai" (karyawan kantoran berambut poni koma bulat, bermata sayu/ngantuk, penakut tapi penasaran).
export const PROFIL = {
  nama: 'Khai',
  prompt: 'Karakter: orang\nNama: Khai\nRambut / kepala: Poni koma / bulat\nBaju: kantoran\nCiri khas: mata sayu (mata ngantuk)\nWarna utama:\nSifat: Penakut tapi penasaran',
  sifat: 'Penakut tapi penasaran.',
  ciri: ['rambut poni koma bulat', 'kemeja kantoran biru dengan lanyard merah', 'mata sayu ngantuk'],
};

// Rambut poni koma bulat bervolume: batok bulat halus, satu poni koma tebal melengkung ke dahi di atas alis, plus jambul kecil yang lucu saat penasaran
RB.KHAI = {
  c: '#261e24',
  kx: 0.96,
  ky: 1.0,
  tipis: 1,
  depan: (f) => ({
    d: [[
      ...curve([-116, 18], [-152, -58], [-108, -124], 12),
      ...curve([-108, -124], [-48, -172], [18, -166], 12),
      ...curve([18, -166], [108, -160], [134, -76], 12),
      ...curve([134, -76], [138, -22], [116, 18], 10),
      [104, 14],
      ...curve([102, -24], [90, -64], [38, -88], 10),
      ...curve([18, -96], [-26, -108], [-44, -106], 6),
      ...curve([-64, -92], [-98, -56], [-104, 14], 10),
    ]],
    l: [
      // samping kiri & kanan membingkai kepala bulat rapi
      lok(-46, -138, -142, 4, 27, 46),
      lok(48, -144, 140, 2, 27, -46),
      lok(-36, -146, -116, -142, 21, 12),
      lok(26, -148, 108, -140, 22, -16),
      // sehelai jambul kecil penasaran di puncak
      lok(-4, -158, 22, -190, 14, -12),
      // cambang halus di samping telinga
      lok(-40, -134, -118, 16, 22, 34),
      lok(52, -136, 118, 14, 22, -34),
      // poni kiri ramping melengkung lembut
      lok(-38, -128, -92 + f, -30, 23, 28),
      // poni KOMA utama besar & bulat melengkung ke dalam (berhenti di atas alis)
      lok(-28, -140, 102 + f, -42, 33, -64),
      lok(-32, -132, 74 + f, -32, 30, -68),
      lok(-36, -126, 36 + f, -34, 25, -54),
      lok(-38, -120, -2 + f, -46, 19, -32),
    ],
  }),
  blk: () => RB.K.blk(),
};

// Ciri khas: mata sayu / ngantuk (kelopak atas turun lembut + bayangan kantung mata tipis).
// Membaca jenis mata di FACE[expr] supaya tidak menutupi mata yang sudah merem/sipit/terbelalak kaget.
HOOK.mataSayuKhai = (p, x, hc, o) => {
  const exName = (o.expr || 'santai').replace(/_$/, '');
  if (o.blink >= 0.5) return;
  const F = FACE[exName] || {};
  const jenis = (F.eye && F.eye[0]) || 'dot';
  if (jenis === 'happy' || jenis === 'squeeze' || jenis === 'dash' || jenis === 'slit' || jenis === 'spiral' || jenis === 'none') return;
  const ey = hc + 27 + (o.nd || 0);
  const kaget = /^(oh|panik|shock|kaget|shout|scream|nangis)/.test(exName);
  const dx = jenis === 'shock' ? 24.7 : 26.8;
  const kantung = mul(o.skin, [0.78, 0.62, 0.66]);
  for (const s of [-1, 1]) {
    const cx = x + s * dx;
    if ((jenis === 'dot' || jenis === 'small') && !kaget) {
      // kelopak atas sayu turun secukupnya agar pupil tetap jelas mengintip di bawah kelopak
      const lidPts = [
        [cx - 18, ey - 18],
        [cx + 18, ey - 18],
        [cx + 18, ey - 5 + s * 1.4],
        [cx, ey - 3.6],
        [cx - 18, ey - 5 - s * 1.4],
      ];
      p.poly(lidPts, o.skin, 0);
      p.stroke(curve([cx - 17, ey - 5 - s * 1.4], [cx, ey - 3.4], [cx + 17, ey - 5 + s * 1.4], 8), 5.2, INK);
    }
    // garis kantung mata tipis ngantuk di bawah kedua mata (ciri khas tetap terbaca di semua ekspresi!)
    const yB = jenis === 'shock' ? ey + 21 : ey + 14;
    p.stroke(curve([cx - 12, yB], [cx, yB + 5.5], [cx + 12, yB], 8), 4.0, kantung);
  }
};
HOOK.mataSayuKhai.atas = 2;

// Baju kantoran: kemeja biru muda bersih, kerah putih, dasi merah bata agak miring, saku dada + pulpen, lanyard ID card kantor, dan lipatan punggung.
HOOK.kemejaKhai = (p, x, o) => {
  const kGelap = mul(o.cloth, [0.76, 0.78, 0.86]);
  const dasi = '#d44a38';
  const dasiGelap = mul(dasi, [0.76, 0.68, 0.72]);
  const ikat = '#2d3345';

  // sabuk gelap & gesper perak di bawah kemeja
  p.poly(rrect(x - 132, 742, x + 132, 790, 4), ikat, 8);
  if (o.back) {
    // lipatan punggung kemeja (yoke + center pleat)
    p.stroke([[x - 118, 558], [x + 118, 558]], 6, kGelap);
    p.stroke([[x, 558], [x, 738]], 5, kGelap);
    // tali lanyard merah melingkar di tengkuk
    p.stroke(curve([x - 42, 486], [x, 526], [x + 42, 486], 10), 9, dasi);
    // kerah belakang putih
    p.poly([[x - 48, 480], [x + 48, 480], ...curve([x + 48, 494], [x, 514], [x - 48, 494], 8)], '#f7f5f0', 7);
    return;
  }

  // gesper sabuk
  p.poly(rrect(x - 18, 748, x + 18, 780, 4), '#d2d6de', 6);
  // garis kancing kemeja tengah
  p.stroke([[x, 536], [x, 742]], 5, kGelap);
  for (const by of [592, 636, 680, 720]) p.dot(x + 9, by, 5, '#f7f5f0');

  // saku dada kanan layar dengan pulpen biru tua mengintip
  p.poly(rrect(x + 36, 594, x + 94, 650, 7), mix(o.cloth, '#ffffff', 0.08), 5);
  p.stroke([[x + 36, 608], [x + 94, 608]], 4, kGelap);
  p.poly(rrect(x + 56, 574, x + 66, 610, 3), '#2c3d59', 4);
  p.dot(x + 61, 574, 4, '#ffd23a');

  // tali lanyard ID card merah melingkar dari kerah (sedikit miring biar hidup)
  p.stroke(curve([x - 36, 496], [x - 18, 598], [x - 34, 660], 10), 7, dasi);
  p.stroke(curve([x + 36, 496], [x - 2, 598], [x - 34, 660], 10), 7, dasi);
  // kartu ID kantor menggantung di dada kiri layar
  withT(p, x - 34, 688, -7, 1, 1, () => {
    p.poly(rrect(x - 56, 658, x - 12, 718, 6), '#f7f4ec', 5);
    p.poly(rrect(x - 56, 658, x - 12, 672, 4), dasi, 0);
    p.ell(x - 34, 685, 8, 8, o.skin, 3);
    p.stroke([[x - 48, 700], [x - 20, 700]], 3.5, '#7a8494');
    p.stroke([[x - 44, 708], [x - 24, 708]], 3, '#a8b0bc');
  });

  // dasi merah bata sedikit miring (karyawan habis buru-buru pulang!)
  withT(p, x, 526, 6, 1, 1, () => {
    p.poly([[x - 12, 526], [x + 12, 526], [x + 21, 646], [x, 674], [x - 21, 646]], dasi, 7);
    p.stroke([[x - 10, 560], [x + 14, 574]], 5, dasiGelap);
    p.stroke([[x - 13, 596], [x + 16, 612]], 5, dasiGelap);
    p.poly([[x - 13, 514], [x + 13, 514], [x + 9, 534], [x - 9, 534]], dasiGelap, 6);
  });

  // kerah kemeja putih bersih
  for (const s of [-1, 1]) {
    p.poly([[x, 514], [x + s * 54, 488], [x + s * 46, 536], [x + s * 10, 528]], '#f7f5f0', 7);
  }
};

// Manset lengan kemeja putih tipis di ujung lengan baju
LENGAN.kemejaKhai = (p, Q) => {
  pita(p, Q, 0.88, 7, 16.5, '#f7f5f0');
};

export const UTAMA = {
  cloth: '#5b94c6',
  pant: '#2d3345',
  skin: '#e2a878',
  hair: '#261e24',
  hat: 'none',
  h1: 'rambut',
  hb: 'rambutB',
  rb: 'KHAI',
  f0: 'mataSayuKhai',
  bx: 'kemejaKhai',
  mid: 'panjangKets',
  ks: ['#3a2c2a', '#e9dfd0', '#d44a38'],
};
