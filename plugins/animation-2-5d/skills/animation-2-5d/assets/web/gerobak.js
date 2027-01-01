// gerobak.js: gerobak dorong kayu + panel seng HD lengkap dengan roda jari-jari biru, dandang stainless, tumpukan mangkuk, tempat sendok pink, saringan/centong, dan atap seng miring.
// Depan (sisi pelanggan) +z, sisi dandang -x, sisi gagang dorong/lemari +x, roda dan keempat kaki menapak tepat di y = 0.
import * as THREE from './lib/three.module.js';
import { bubut, tabung } from './smooth-tools.js';

const { PI, sin, cos } = Math;

export function gerobakHD(A, nama = 'gerobak') {
  const { S, G, add, bx, cy, sp, tor, gab, pl, pr, cv, krom } = A;
  const g = pr(nama);

  // ---------- Bahan ----------
  const kayu = S('kayu', '#df9b56', 0.50, { ns: 0.55, env: 0.95 });
  const kayuGelap = S('kayu', '#b06d32', 0.56, { ns: 0.65 });
  const kayuTerang = S('kayu', '#e6b87f', 0.54, { ns: 0.45 });
  const seng = new THREE.MeshStandardMaterial({
    color: '#a3abb4',
    roughness: 0.30,
    metalness: 0.64,
    envMapIntensity: 1.55,
    normalMap: A.TX.seng_n,
    normalScale: new THREE.Vector2(0.14, 0.14),
    roughnessMap: A.TX.seng_r,
  });
  const atapSeng = new THREE.MeshStandardMaterial({
    color: '#9aa4ae',
    roughness: 0.28,
    metalness: 0.72,
    envMapIntensity: 1.45,
    normalMap: A.TX.seng_n,
    normalScale: new THREE.Vector2(0.60, 0.60),
  });
  const stainless = new THREE.MeshStandardMaterial({
    color: '#b4bcc6',
    roughness: 0.20,
    metalness: 0.88,
    envMapIntensity: 1.75,
  });
  const banM = S('', '#18191d', 0.86);
  const velgBiru = new THREE.MeshPhysicalMaterial({
    color: '#0687d4',
    roughness: 0.22,
    metalness: 0.32,
    clearcoat: 0.90,
    clearcoatRoughness: 0.10,
    envMapIntensity: 1.35,
  });
  const besiGelap = S('', '#2d3036', 0.50, { m: 0.75 });
  const keramik = new THREE.MeshPhysicalMaterial({ color: '#f4f2ec', roughness: 0.18, clearcoat: 0.85, envMapIntensity: 1.2 });
  const pinkPlastik = new THREE.MeshPhysicalMaterial({ color: '#e63fa5', roughness: 0.22, clearcoat: 0.75, transparent: true, opacity: 0.88, envMapIntensity: 1.2 });
  const hijauPlastik = new THREE.MeshPhysicalMaterial({ color: '#24b457', roughness: 0.26, clearcoat: 0.65, envMapIntensity: 1.1 });
  const gagangMerah = S('', '#a82c2c', 0.42, { env: 1.0 });
  const gelap = S('', '#17151a', 0.92);

  // ---------- Rangka kayu bawah + 4 kaki menapak y = 0 ----------
  const LX = 0.68, LZ = 0.31, yMeja = 0.90;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      // kaki bawah y = 0 .. yMeja
      add(bx(0.068, yMeja, 0.068, 1.0, 0.006), kayu, sx * LX, yMeja / 2, sz * LZ, g);
      // tiang atas yMeja .. rangka atap (miring sedikit mengikuti atap)
      const hTiang = sz > 0 ? 1.06 : 0.96;
      add(bx(0.062, hTiang, 0.062, 1.0, 0.006), kayu, sx * LX, yMeja + hTiang / 2, sz * LZ, g);
    }
    // palang bawah samping (sambung kaki depan & belakang)
    add(bx(0.058, 0.062, LZ * 2, 1.0, 0.005), kayu, sx * LX, 0.16, 0, g);
    add(bx(0.058, 0.060, LZ * 2, 1.0, 0.005), kayu, sx * LX, 0.84, 0, g);
  }
  // palang panjang depan & belakang (atas & bawah panel seng)
  for (const sz of [-1, 1]) {
    add(bx(LX * 2, 0.064, 0.058, 1.4, 0.005), kayu, 0, 0.22, sz * LZ, g);
    add(bx(LX * 2, 0.064, 0.058, 1.4, 0.005), kayu, 0, 0.84, sz * LZ, g);
  }
  // panel seng polos bawah (depan, belakang, kiri, kanan)
  add(bx(LX * 2 - 0.06, 0.56, 0.018, 1.6, 0.002), seng, 0, 0.53, LZ, g);
  add(bx(LX * 2 - 0.06, 0.56, 0.018, 1.6, 0.002), seng, 0, 0.53, -LZ, g);
  add(bx(0.018, 0.56, LZ * 2 - 0.06, 1.6, 0.002), seng, -LX, 0.53, 0, g);
  add(bx(0.018, 0.56, LZ * 2 - 0.06, 1.6, 0.002), seng, LX, 0.53, 0, g);
  // engsel/slot kecil di pintu panel samping kiri (sisi dandang)
  add(bx(0.024, 0.048, 0.032, 0.5, 0.004), krom, -LX - 0.008, 0.42, 0.23, g);

  // gagang dorong kayu di sisi kanan (+x)
  for (const sz of [-1, 1]) {
    add(bx(0.24, 0.048, 0.052, 0.8, 0.008), kayu, LX + 0.12, 0.84, sz * LZ, g);
    add(cy(0.022, 0.022, 0.06, 14), kayuGelap, LX + 0.24, 0.84, sz * LZ, g, [0, 0, PI / 2]);
  }
  add(bx(0.045, 0.045, LZ * 2, 0.8, 0.006), kayuGelap, LX + 0.22, 0.84, 0, g);

  // ---------- Roda jari-jari BIRU sesuai foto (menapak tepat di y = 0) ----------
  const R = 0.285, xRoda = 0.22, zRoda = 0.405;
  // as baja melintang + bracket sambung ke rangka kayu
  add(cy(0.016, 0.016, zRoda * 2 + 0.09, 24), besiGelap, xRoda, R, 0, g, [PI / 2, 0, 0]);
  for (const sz of [-1, 1]) {
    add(bx(0.065, 0.12, 0.052, 0.5, 0.005), besiGelap, xRoda, R + 0.045, sz * (LZ + 0.012), g);
    // blok penguat as ke rangka bawah
    add(bx(0.08, 0.055, 0.09, 0.5, 0.004), kayuGelap, xRoda, 0.20, sz * (LZ - 0.01), g);
  }
  const banProfil = [
    [0.232, -0.029],
    [0.258, -0.035],
    [0.278, -0.027],
    [R, 0],
    [0.278, 0.027],
    [0.258, 0.035],
    [0.232, 0.029],
  ];
  const velgRingProfil = [
    [0.218, -0.022],
    [0.238, -0.024],
    [0.238, 0.024],
    [0.218, 0.022],
    [0.218, -0.022],
  ];
  const buatRodaBiru = (sz) => {
    const rw = G(xRoda, R, sz * zRoda, g);
    // ban luar karet hitam tipis ala roda sepeda/gerobak
    add(bubut(banProfil, 72), banM, 0, 0, 0, rw, [PI / 2, 0, 0]);
    // velg biru mengilap
    add(bubut(velgRingProfil, 72), velgBiru, 0, 0, 0, rw, [PI / 2, 0, 0]);
    // tromol/hub tengah biru + flens tipis
    add(cy(0.038, 0.038, 0.070, 28), velgBiru, 0, 0, 0, rw, [PI / 2, 0, 0]);
    add(tor(0.044, 0.008, 2 * PI, 32), velgBiru, 0, 0, 0, rw);
    // mur/tutup as perak di luar
    add(cy(0.017, 0.017, 0.084, 16), krom, 0, 0, 0, rw, [PI / 2, 0, 0]);
    // 10 jari-jari biru radial lurus dari hub ke velg
    const jumlah = 10;
    for (let i = 0; i < jumlah; i++) {
      const a = (i / jumlah) * 2 * PI;
      const p0 = new THREE.Vector3(cos(a) * 0.034, sin(a) * 0.034, 0);
      const p1 = new THREE.Vector3(cos(a) * 0.226, sin(a) * 0.226, 0);
      const d = new THREE.Vector3().subVectors(p1, p0);
      const spk = add(cy(0.0072, 0.0072, d.length(), 10), velgBiru, 0, 0, 0, rw);
      spk.position.copy(p0).addScaledVector(d, 0.5);
      spk.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    }
  };
  buatRodaBiru(1);
  buatRodaBiru(-1);

  // ---------- Meja saji lebar depan + meja kerja stainless kiri ----------
  add(bx(LX * 2 + 0.14, 0.044, LZ * 2 + 0.10, 1.4, 0.008), kayu, 0, yMeja, 0.01, g);
  // papan saji lebar menjorok ke depan (+z, sisi pelanggan)
  add(bx(LX * 2 + 0.22, 0.040, 0.28, 1.4, 0.008), kayu, 0.04, yMeja + 0.002, LZ + 0.15, g);
  // pembatas kayu pendek di sisi kiri dekat dandang
  add(bx(0.038, 0.12, LZ * 2 + 0.04, 1.0, 0.006), kayu, -LX - 0.008, yMeja + 0.08, 0, g);
  add(bx(0.46, 0.11, 0.036, 1.0, 0.006), kayu, -LX + 0.21, yMeja + 0.075, -LZ - 0.008, g);

  // plat kompor stainless kiri + lubang tungku gelap di bawah dandang
  add(bx(0.62, 0.014, 0.52, 1.0, 0.003), stainless, -0.34, yMeja + 0.025, -0.02, g);
  add(cy(0.194, 0.194, 0.018, 40), gelap, -0.34, yMeja + 0.022, -0.02, g);

  // ---------- Lemari / etalase kayu kanan atas (sesuai foto) ----------
  const lx = 0.48, ly = 1.25, lz = -0.10;
  add(bx(0.36, 0.66, 0.36, 1.2, 0.008), kayu, lx, ly, lz, g);
  // bingkai pintu + panel agak menjorok + tarikan kecil
  add(bx(0.28, 0.54, 0.020, 1.0, 0.005), kayuGelap, lx, ly, lz + 0.175, g);
  add(bx(0.24, 0.48, 0.018, 1.0, 0.004), kayu, lx, ly, lz + 0.184, g);
  add(sp(0.016, 14), krom, lx - 0.08, ly + 0.02, lz + 0.20, g);

  // ---------- Papan fasia kayu atas (di bawah atap) ----------
  add(bx(LX * 2 + 0.06, 0.22, 0.048, 1.4, 0.006), kayu, 0, 1.72, LZ + 0.006, g);
  add(bx(LX * 2 + 0.06, 0.20, 0.048, 1.4, 0.006), kayu, 0, 1.68, -LZ - 0.006, g);
  add(bx(0.048, 0.22, LZ * 2 + 0.04, 1.2, 0.006), kayu, -LX - 0.006, 1.70, 0, g);
  add(bx(0.048, 0.22, LZ * 2 + 0.04, 1.2, 0.006), kayu, LX + 0.006, 1.70, 0, g);
  // balok penopang dalam fasia depan
  add(bx(LX * 2 + 0.02, 0.055, 0.065, 1.2, 0.005), kayuGelap, 0, 1.59, LZ - 0.01, g);

  // ---------- Atap seng miring + lis kayu overhang ----------
  const atap = G(0, 1.93, 0.02, g);
  atap.rotation.x = 0.15; // miring ke belakang (-z)
  add(bx(1.88, 0.048, 1.18, 1.6, 0.008), kayu, 0, -0.02, 0, atap);
  add(bx(1.94, 0.022, 1.24, 1.6, 0.004), atapSeng, 0, 0.014, 0, atap);
  // bubungan / tekukan lis seng depan-belakang
  for (const sz of [-1, 1]) {
    add(bx(1.94, 0.055, 0.024, 1.6, 0.004), kayuGelap, 0, -0.018, sz * 0.59, atap);
  }
  for (const sx of [-1, 1]) {
    add(bx(0.024, 0.055, 1.22, 1.6, 0.004), kayuGelap, sx * 0.94, -0.018, 0, atap);
  }

  // ---------- Properti atas meja sesuai foto ----------
  // 1) Dandang stainless besar + tutup kubah + pegangan telinga
  const dp = G(-0.34, yMeja + 0.028, -0.02, g);
  const dandangProf = [
    [0, 0],
    [0.195, 0],
    [0.205, 0.02],
    [0.206, 0.34],
    [0.228, 0.365],
    [0.214, 0.376],
    [0.198, 0.36],
  ];
  add(bubut(dandangProf, 56), stainless, 0, 0, 0, dp);
  // tutup dandang kubah + knop atas
  const tutupProf = [
    [0.015, 0.422],
    [0.055, 0.415],
    [0.145, 0.398],
    [0.226, 0.374],
    [0.232, 0.366],
  ];
  add(bubut(tutupProf, 56), stainless, 0, 0, 0, dp);
  add(cy(0.022, 0.016, 0.028, 20), stainless, 0, 0.432, 0, dp);
  add(tor(0.026, 0.006, 2 * PI, 24), stainless, 0, 0.448, 0, dp, [PI / 2, 0, 0]);
  // 2 gagang telinga samping
  for (const sx of [-1, 1]) {
    add(tor(0.042, 0.007, PI, 20), stainless, sx * 0.206, 0.295, 0, dp, [0, sx > 0 ? PI / 2 : -PI / 2, PI / 2]);
  }

  // 2) Tumpukan mangkuk keramik putih
  const mkProfil = [[0.040, 0], [0.044, 0.008], [0.072, 0.048], [0.076, 0.054], [0.068, 0.054], [0.040, 0.014]];
  const mkGeo = bubut(mkProfil, 36);
  for (let i = 0; i < 6; i++) {
    add(mkGeo, keramik, 0.04, yMeja + 0.022 + i * 0.032, -0.06, g);
  }

  // 3) Wadah sendok/sumpit plastik PINK + sendok
  add(cy(0.052, 0.046, 0.14, 24), pinkPlastik, 0.08, yMeja + 0.092, 0.22, g);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 2 * PI + 0.3;
    add(bx(0.010, 0.16, 0.006, 0.5, 0.002), stainless, 0.08 + cos(a) * 0.022, yMeja + 0.155, 0.22 + sin(a) * 0.022, g, [sin(a) * 0.18, 0, -cos(a) * 0.18]);
  }

  // 4) Mangkuk plastik HIJAU kecil
  add(bubut([[0.036, 0], [0.056, 0.048], [0.059, 0.052], [0.052, 0.052], [0.032, 0.012]], 28), hijauPlastik, 0.26, yMeja + 0.022, 0.22, g);

  // 5) Saringan (gagang kayu) & centong kuah (gagang merah) terlihat jelas berdampingan
  const sr = G(0.24, yMeja + 0.02, 0.04, g);
  sr.rotation.set(-0.14, 0.18, 0.06);
  add(cy(0.011, 0.012, 0.44, 12), kayuTerang, 0, 0.22, 0, sr);
  add(sp(0.066, 24), stainless, 0, 0.45, 0, sr).scale.set(1, 0.38, 1);

  const ct = G(0.41, yMeja + 0.02, 0.16, g);
  ct.rotation.set(-0.16, -0.18, -0.28);
  add(cy(0.010, 0.012, 0.42, 12), gagangMerah, 0, 0.21, 0, ct);
  add(sp(0.050, 20), stainless, 0, 0.44, 0, ct).scale.set(1, 0.55, 1);

  gab(g);

  // ---------- Bayangan kontak (AO) di bawah roda, keempat kaki, dan badan gerobak ----------
  const texBayang = (A._texBayang ||= cv(256, 256, (c) => {
    const gr = c.createRadialGradient(128, 128, 6, 128, 128, 126);
    gr.addColorStop(0, 'rgba(0,0,0,0.92)');
    gr.addColorStop(0.45, 'rgba(0,0,0,0.48)');
    gr.addColorStop(0.78, 'rgba(0,0,0,0.14)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = gr;
    c.fillRect(0, 0, 256, 256);
  }));
  const taruhBayang = (w, d, x, z, op, y = 0.004) => {
    const m = new THREE.MeshBasicMaterial({ map: texBayang, transparent: true, opacity: op, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    const q = new THREE.Mesh(pl(w, d), m);
    q.rotation.x = -PI / 2;
    q.position.set(x, y, z);
    q.castShadow = q.receiveShadow = false;
    q.userData.ndSkip = true;
    g.add(q);
  };
  taruhBayang(1.88, 1.24, 0, 0.02, 0.46); // bayangan kolong gerobak
  for (const sz of [-1, 1]) taruhBayang(0.48, 0.22, xRoda, sz * zRoda, 0.80, 0.005); // titik sentuh 2 ban biru
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) taruhBayang(0.24, 0.24, sx * LX, sz * LZ, 0.68, 0.005); // titik sentuh 4 kaki kayu

  return g;
}
