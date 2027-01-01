// scooter.js: skuter maxi 2022 HD (siluet gambot, fairing depan satu kulit mulus, lampu LED ganda sipit + DRL alis, visor smoked, dek tulang tengah, jok dua tingkat, sokbreker tabung emas, velg palang terbuka).
// Depan +z, roda menapak y = 0, pegangan stang [±0.32, 1.11, 0.24] dan titik jok z = -0.3 y = 0.78 supaya langsung cocok dengan naik(). Sisi kanan pengendara = -x (knalpot), kiri = +x (CVT, standar).
import * as THREE from './lib/three.module.js';
import { bubut, tabung } from './smooth-tools.js';

const { sin, cos, abs, max, min, sqrt, PI } = Math;

/** Permukaan fairing tertutup simetris yang halus dari daftar penampang (z, y, lebar, kurvaBelakang) */
function bangunFairing(profFn, vSeg, uSeg) {
  const po = [], ix = [];
  for (let j = 0; j <= vSeg; j++) {
    const v = j / vSeg;
    for (let i = 0; i <= uSeg; i++) {
      const u = i / uSeg; // 0..1 memutar mengelilingi penampang
      const [x, y, z] = profFn(u, v);
      po.push(x, y, z);
    }
  }
  const row = uSeg + 1;
  for (let j = 0; j < vSeg; j++) {
    for (let i = 0; i < uSeg; i++) {
      const a = j * row + i, b = a + row;
      ix.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(po, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}

/** Lembaran melengkung yang menempel tepat pada permukaan depan fairing (menggunakan fungsi zFairing yang sama) */
function lembarDepan(x0, x1, y0, y1, nx, ny, zFn, dyFn = null) {
  const po = [], ix = [];
  for (let j = 0; j <= ny; j++) {
    const v = j / ny;
    for (let i = 0; i <= nx; i++) {
      const u = i / nx;
      const x = x0 + (x1 - x0) * u;
      const y = (dyFn ? dyFn(u, v) : y0 + (y1 - y0) * v);
      const z = zFn(x, y);
      po.push(x, y, z);
    }
  }
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i, b = a + nx + 1;
      ix.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(po, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}

export function motorMaxi(A, nama, o = {}) {
  const { S, G, add, bx, cy, sp, tor, prof, gab, pl, pr, plat, cv, lembutkan, karet, krom } = A;
  const g = pr(nama);
  const warna = o.warna || '#4c563b';
  const matte = o.matte !== false;

  const bodi = new THREE.MeshPhysicalMaterial({
    color: warna,
    roughness: matte ? 0.60 : 0.32,
    metalness: matte ? 0.10 : 0.14,
    clearcoat: matte ? 0.10 : 0.90,
    clearcoatRoughness: matte ? 0.55 : 0.08,
    envMapIntensity: matte ? 0.92 : 1.25,
    side: THREE.DoubleSide,
  });
  const doff = S('', '#1b1c20', 0.68, { env: 0.72, ds: 1 });
  const doff2 = S('', '#272930', 0.56, { env: 0.85 });
  const trimM = S('', o.trim || '#64686e', 0.38, { m: 0.42, env: 1.15 });
  const velgM = S('', o.velg || '#9f8145', 0.28, { m: 0.80, env: 1.4 });
  const emas = S('', o.tabung || '#c89b32', 0.22, { m: 0.90, env: 1.55 });
  const banM = S('', '#19191e', 0.84);
  const jokM = S('', '#232127', 0.76);
  const cakramM = S('', '#c3c9d2', 0.26, { m: 0.88, env: 1.4 });
  const drlM = S('', '#f4f8ff', 0.08, { em: '#e8f4ff', ei: 1.35 });
  const ledM = S('', '#fffef6', 0.05, { em: '#f2f7ff', ei: 1.15 });
  const seinM = S('', '#ff8f1a', 0.18, { em: '#ff8a14', ei: 0.55 });
  const tailM = S('', '#c01018', 0.14, { em: '#ff1e14', ei: 0.80 });
  const visorM = new THREE.MeshPhysicalMaterial({
    color: '#121922',
    roughness: 0.05,
    metalness: 0.08,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.85,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // --- Roda gambot 13-inch style + velg 6-palang Y terbuka + rem cakram ---
  const R = 0.285, Zf = 0.72, Zr = -0.64;
  const buatRoda = (z, w, depan) => {
    const r = G(0, R, z, g);
    const hw = w / 2;
    const bp = [
      [0.178, -hw * 0.80],
      [0.236, -hw * 0.98],
      [0.268, -hw * 0.86],
      [0.281, -hw * 0.56],
      [R, 0],
      [0.281, hw * 0.56],
      [0.268, hw * 0.86],
      [0.236, hw * 0.98],
      [0.178, hw * 0.80],
    ];
    add(bubut(bp, 64), banM, 0, 0, 0, r, [0, 0, PI / 2]);
    // Barrel velg berongga (terbuka di tengah supaya palang tembus pandang!)
    const rimRing = [
      [0.165, -hw * 0.72],
      [0.184, -hw * 0.72],
      [0.184, hw * 0.72],
      [0.165, hw * 0.72],
      [0.165, -hw * 0.72],
    ];
    add(bubut(rimRing, 56), velgM, 0, 0, 0, r, [0, 0, PI / 2]);
    // Hub tengah ramping
    add(cy(0.048, 0.048, w * 0.86, 28), velgM, 0, 0, 0, r, [0, 0, PI / 2]);
    add(cy(0.024, 0.024, w * 1.04, 20), doff, 0, 0, 0, r, [0, 0, PI / 2]);
    // 6 pasang palang model Y sporty terbuka
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 2 * PI;
      for (const s of [-1, 1]) {
        const aMid = a + s * 0.17;
        const rIn = 0.044, rOut = 0.168;
        const y0 = sin(a) * rIn, z0 = cos(a) * rIn;
        const y1 = sin(aMid) * rOut, z1 = cos(aMid) * rOut;
        add(tabung([[0, y0, z0], [0, y1, z1]], 0.013, 0.009, 6, 8), velgM, 0, 0, 0, r);
      }
    }
    // Cakram rem di sisi kanan pengendara (-x) + kaliper hitam
    const dr = depan ? 0.130 : 0.114;
    add(cy(dr, dr, 0.008, 36), cakramM, -hw - 0.012, 0, 0, r, [0, 0, PI / 2]);
    add(cy(0.044, 0.044, 0.012, 24), doff, -hw - 0.013, 0, 0, r, [0, 0, PI / 2]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 2 * PI;
      add(cy(0.007, 0.007, 0.014, 10), doff2, -hw - 0.013, sin(a) * 0.068, cos(a) * 0.068, r, [0, 0, PI / 2]);
    }
    add(bx(0.040, 0.064, 0.052, 1, 0.012), doff, -hw - 0.016, depan ? 0.072 : 0.080, depan ? -0.092 : 0.072, r, [depan ? -0.6 : 0.6, 0, 0]);
  };
  buatRoda(Zf, 0.112, true);
  buatRoda(Zr, 0.135, false);

  // --- Fork depan teleskopik & Spakbor depan satu keping bersih (tanpa potongan hitam tembus) ---
  for (const s of [-1, 1]) {
    add(cy(0.024, 0.024, 0.34, 20), doff, s * 0.098, 0.42, 0.665, g, [-0.40, 0, 0]);
    add(cy(0.018, 0.018, 0.40, 20), krom, s * 0.098, 0.70, 0.545, g, [-0.40, 0, 0]);
  }
  add(bx(0.22, 0.036, 0.06, 1, 0.01), doff, 0, 0.62, 0.57, g, [-0.40, 0, 0]);
  {
    const a0 = 0.52, a1 = 2.48, N = 36, s = new THREE.Shape();
    const rOut = 0.340, rIn = 0.306;
    for (let i = 0; i <= N; i++) {
      const a = a0 + (a1 - a0) * (i / N);
      const pz = cos(a) * rOut, py = sin(a) * rOut;
      i ? s.lineTo(pz, py) : s.moveTo(pz, py);
    }
    for (let i = N; i >= 0; i--) {
      const a = a0 + (a1 - a0) * (i / N);
      s.lineTo(cos(a) * rIn, sin(a) * rIn);
    }
    s.closePath();
    const fg = new THREE.ExtrudeGeometry(s, { depth: 0.115, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.022, bevelSegments: 8, curveSegments: 32 });
    fg.translate(0, 0, -0.0575);
    fg.rotateY(-PI / 2);
    add(lembutkan(fg, 22), bodi, 0, R, Zf, g);
  }

  // --- Fairing / Tameng Depan Satu Kulit Halus (Lofted Parametric Cowl, V-sporty silhouette) ---
  const frontW = (y) => {
    const t = max(0, min(1, (y - 0.44) / 0.59));
    // ramping ramping di dagu bawah, lebar berotot di area lampu (y=0.78..0.88), sedikit meruncing ke visor
    return 0.145 + 0.128 * sin(PI * Math.pow(t, 0.90)) + 0.024 * t;
  };
  const frontZ = (x, y) => {
    const t = max(0, min(1, (y - 0.44) / 0.59));
    const hw = frontW(y);
    const nx = min(1, abs(x) / hw);
    // hidung maju tajam di tengah y=0.74..0.83, lalu menyapu mundur ke visor dan ke samping
    const zCenter = 0.705 + 0.088 * sin(PI * Math.pow(t, 0.76)) - 0.235 * Math.pow(t, 2.25);
    const sweep = (0.155 + 0.085 * t) * Math.pow(nx, 1.75);
    return zCenter - sweep;
  };
  {
    const ny = 28, nu = 48;
    const gF = bangunFairing((u, v) => {
      const yBase = 0.44 + 0.59 * v;
      // membulat lembut ke dalam di tepi paling atas (v > 0.88) agar tidak lancip rata
      const topPinch = v > 0.88 ? 1 - 0.18 * Math.pow((v - 0.88) / 0.12, 2) : 1;
      const y = yBase;
      const hw = frontW(yBase) * topPinch;
      const ang = u * 2 * PI;
      const sx = cos(ang);
      const sy = sin(ang);
      const x = sx * hw;
      let z;
      if (sy >= 0) {
        z = frontZ(x, yBase) - (1 - topPinch) * 0.06;
      } else {
        const zEdge = frontZ(sx * hw, yBase) - (1 - topPinch) * 0.06;
        const backDepth = 0.18 + 0.12 * sin(PI * v);
        z = zEdge - backDepth * Math.pow(abs(sy), 0.72);
      }
      return [x, y, z];
    }, ny, nu);
    add(gF, bodi, 0, 0, 0, g);
    // Tutup atas fairing depan (plastik hitam doff melingkupi pangkal visor dengan rapi)
    add(prof([[0.28, 0.96], [0.45, 0.97], [0.51, 1.03], [0.33, 1.04]], 0.34, 0.032, [], 2, 0.045), doff, 0, 0, 0, g);
  }

  // --- Panel Masker V Hitam Doff, Lampu LED Ganda Sipit, DRL Alis & Sein Flush ---
  // Masker V tengah meruncing ramping di bawah, melebar ke pangkal visor (tanpa celah!)
  {
    const nx = 14, ny = 14, po = [], ix = [];
    for (let j = 0; j <= ny; j++) {
      const v = j / ny;
      const y = 0.745 + 0.275 * v;
      const hw = 0.038 + 0.072 * v;
      for (let i = 0; i <= nx; i++) {
        const u = (i / nx) * 2 - 1;
        const x = u * hw;
        po.push(x, y, frontZ(x, y) + 0.008);
      }
    }
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const a = j * (nx + 1) + i, b = a + nx + 1;
        ix.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
    const mg = new THREE.BufferGeometry();
    mg.setAttribute('position', new THREE.Float32BufferAttribute(po, 3));
    mg.setIndex(ix);
    mg.computeVertexNormals();
    add(mg, doff, 0, 0, 0, g);
  }

  // Sayap bezel lampu hitam doff + bilah LED ganda flush + alis DRL putih menempel 100% di kulit fairing!
  for (const s of [-1, 1]) {
    const fIn = 0.16, fOut = 0.86; // fraksi dari frontW(y), jadi TIDAK PERNAH melewati tepi fairing!
    // Bezel rumah lampu sipit melengkung naik ke luar
    {
      const nx = 14, ny = 8, po = [], ix = [];
      for (let j = 0; j <= ny; j++) {
        const v = j / ny;
        for (let i = 0; i <= nx; i++) {
          const t = i / nx;
          const yBot = 0.768 + 0.046 * t;
          const yTop = 0.838 + 0.048 * t;
          const y = yBot + (yTop - yBot) * v;
          const x = s * frontW(y) * (fIn + (fOut - fIn) * t);
          po.push(x, y, frontZ(x, y) + 0.007);
        }
      }
      for (let j = 0; j < ny; j++) {
        for (let i = 0; i < nx; i++) {
          const a = j * (nx + 1) + i, b = a + nx + 1;
          if (s > 0) ix.push(a, a + 1, b, a + 1, b + 1, b);
          else ix.push(a, b, a + 1, a + 1, b, b + 1);
        }
      }
      const bg = new THREE.BufferGeometry();
      bg.setAttribute('position', new THREE.Float32BufferAttribute(po, 3));
      bg.setIndex(ix);
      bg.computeVertexNormals();
      add(bg, doff, 0, 0, 0, g);
    }

    // Dua strip optik LED proyektor tajam menempel flush di dalam bezel (bukan bola mata!)
    for (const [t0, t1] of [[0.14, 0.44], [0.54, 0.84]]) {
      const pts = [];
      for (let k = 0; k <= 5; k++) {
        const t = t0 + (t1 - t0) * (k / 5);
        const y = 0.798 + 0.046 * t;
        const x = s * frontW(y) * (fIn + (fOut - fIn) * t);
        pts.push([x, y, frontZ(x, y) + 0.011]);
      }
      add(tabung(pts, 0.011, 0.009, 10, 10), ledM, 0, 0, 0, g);
    }

    // Alis DRL LED putih ramping menempel persis di tepi atas bezel
    const drlPts = [];
    for (let k = 0; k <= 10; k++) {
      const t = k / 10;
      const y = 0.838 + 0.048 * t;
      const x = s * frontW(y) * (fIn + (fOut - fIn) * t);
      drlPts.push([x, y, frontZ(x, y) + 0.012]);
    }
    add(tabung(drlPts, 0.007, 0.005, 18, 10), drlM, 0, 0, 0, g);

    // Lampu sein LED pipih flush mengikuti lebar fairing
    const snPts = [];
    for (let k = 0; k <= 6; k++) {
      const t = k / 6;
      const y = 0.678 + 0.032 * t;
      const x = s * frontW(y) * (0.48 + 0.40 * t);
      snPts.push([x, y, frontZ(x, y) + 0.009]);
    }
    add(tabung(snPts, 0.0095, 0.0055, 12, 10), seinM, 0, 0, 0, g);
  }

  // --- Windshield / Visor Smoked Sporty (tinggi pas di bawah mata pengendara!) ---
  {
    const nx = 26, ny = 16, po = [], ix = [];
    const visorPos = (u, v) => {
      const halfW = (0.185 - 0.032 * v) * (v > 0.80 ? sqrt(max(0.10, 1 - ((v - 0.80) / 0.21) ** 2)) : 1);
      const y = 0.99 + 0.28 * v; // puncak y = 1.27 -> mata pengendara tetap jelas 100%!
      const z = 0.56 - 0.19 * v - 0.024 * sin(PI * v) - 0.058 * u * u;
      return [u * halfW, y, z];
    };
    for (let j = 0; j <= ny; j++) {
      const v = j / ny;
      for (let i = 0; i <= nx; i++) {
        const u = (i / nx) * 2 - 1;
        po.push(...visorPos(u, v));
      }
    }
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const a = j * (nx + 1) + i, b = a + nx + 1;
        ix.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
    const vg = new THREE.BufferGeometry();
    vg.setAttribute('position', new THREE.Float32BufferAttribute(po, 3));
    vg.setIndex(ix);
    vg.computeVertexNormals();
    const vm = add(vg, visorM, 0, 0, 0, g);
    vm.userData.lepas = 1;
    vm.userData.ndSkip = true;
    vm.castShadow = false;
    vm.renderOrder = 3;
    // 4 baut kecil menempel PERSIS di permukaan visor (tidak melayang)
    for (const s of [-1, 1]) {
      for (const v of [0.22, 0.58]) {
        const [bxp, byp, bzp] = visorPos(s * 0.52, v);
        add(cy(0.009, 0.009, 0.009, 14), doff2, bxp, byp, bzp + 0.001, g, [0.95, 0, 0]);
      }
    }
  }

  // --- Kokpit, Setang Cover Hitam Doff, Speedometer LCD & Spion ---
  add(cy(0.066, 0.086, 0.24, 24), doff, 0, 0.99, 0.28, g, [-0.26, 0, 0]);
  add(bx(0.45, 0.092, 0.135, 1, 0.032), doff, 0, 1.11, 0.255, g, [0.18, 0, 0]);
  add(bx(0.22, 0.070, 0.11, 1, 0.024), doff2, 0, 1.132, 0.278, g, [0.42, 0, 0]);
  const lcdM = new THREE.MeshStandardMaterial({
    roughness: 0.12,
    metalness: 0.2,
    emissive: '#88d4ff',
    emissiveIntensity: 0.35,
    map: cv(256, 128, (c) => {
      c.fillStyle = '#0d1822';
      c.fillRect(0, 0, 256, 128);
      c.strokeStyle = '#5bc0ff';
      c.lineWidth = 4;
      c.strokeRect(8, 8, 240, 112);
      c.fillStyle = '#dff4ff';
      c.font = 'bold 64px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('42', 128, 60);
      c.font = 'bold 18px sans-serif';
      c.fillText('km/h', 194, 78);
      for (let i = 0; i < 6; i++) {
        c.fillStyle = i < 4 ? '#6de08c' : '#263844';
        c.fillRect(28 + i * 16, 98, 12, 10);
      }
    }),
  });
  add(pl(0.145, 0.068), lcdM, 0, 1.146, 0.226, g, [-0.52, PI, 0]);
  // Grip setang tepat di [±0.32, 1.11, 0.24] (anchor naik())
  add(cy(0.022, 0.022, 0.64, 16), doff, 0, 1.11, 0.24, g, [0, 0, PI / 2]);
  for (const s of [-1, 1]) {
    add(cy(0.028, 0.028, 0.135, 18), karet, s * 0.32, 1.11, 0.24, g, [0, 0, PI / 2]);
    add(cy(0.020, 0.022, 0.022, 16), krom, s * 0.395, 1.11, 0.24, g, [0, 0, PI / 2]);
    add(bx(0.11, 0.012, 0.018, 1, 0.004), doff2, s * 0.29, 1.105, 0.295, g, [0, s * -0.18, 0]);
    add(tabung([
      [s * 0.21, 1.14, 0.265],
      [s * 0.29, 1.24, 0.275],
      [s * 0.33, 1.31, 0.28],
    ], 0.01, 0.009, 12, 10), doff, 0, 0, 0, g);
    add(bx(0.135, 0.068, 0.030, 1, 0.014), doff, s * 0.365, 1.325, 0.28, g, [0, s * -0.22, s * 0.12]);
    add(pl(0.11, 0.048), S('', '#b9cad6', 0.05, { m: 0.9, env: 1.5 }), s * 0.365, 1.325, 0.262, g, [0, PI + s * 0.22, s * -0.12]);
  }

  // --- Center Tunnel (Tulang Tengah) & Dek Kaki Dua Posisi ---
  add(prof([
    [-0.18, 0.28], [0.46, 0.28], [0.54, 0.37], [0.38, 0.37], [-0.18, 0.36],
  ], 0.42, 0.025, [], 2, 0.04), doff, 0, 0, 0, g);
  add(prof([
    [-0.14, 0.33], [0.42, 0.33], [0.44, 0.61], [0.22, 0.63], [-0.08, 0.56], [-0.18, 0.42],
  ], 0.18, 0.035, [], 2, 0.05), doff, 0, 0, 0, g);
  for (const s of [-1, 1]) {
    add(prof([
      [-0.22, 0.28], [0.42, 0.28], [0.46, 0.38], [0.28, 0.46], [-0.16, 0.38],
    ], 0.058, 0.02, [], 2, 0.03), bodi, s * 0.205, 0, 0, g);
    add(bx(0.095, 0.022, 0.23, 1, 0.008), doff2, s * 0.165, 0.43, 0.41, g, [-0.56, 0, 0]);
  }
  add(cy(0.042, 0.042, 0.014, 24), doff2, 0, 0.625, 0.17, g, [0.18, 0, 0]);

  // --- Bodi Belakang Gambot + Aksen Boomerang + Jok Dua Tingkat ---
  add(prof([
    [-0.10, 0.35], [-0.04, 0.61], [-0.26, 0.68], [-0.62, 0.77],
    [-0.99, 0.85], [-1.09, 0.76], [-1.02, 0.58], [-0.68, 0.46], [-0.34, 0.39],
  ], 0.46, 0.075, [], 2, 0.14), bodi, 0, 0, 0, g);
  add(prof([
    [-0.24, 0.36], [-0.72, 0.46], [-1.04, 0.62], [-0.94, 0.50], [-0.46, 0.34],
  ], 0.36, 0.045, [], 2, 0.08), doff, 0, 0, 0, g);
  for (const s of [-1, 1]) {
    add(tabung([
      [s * 0.202, 0.41, 0.22],
      [s * 0.222, 0.48, 0.02],
      [s * 0.228, 0.59, -0.22],
      [s * 0.226, 0.66, -0.52],
      [s * 0.208, 0.70, -0.78],
    ], 0.020, 0.013, 20, 12), trimM, 0, 0, 0, g);
    add(bx(0.055, 0.022, 0.078, 1, 0.008), doff2, s * 0.252, 0.42, -0.38, g, [0, 0, s * 0.12]);
  }
  // Jok dua tingkat (pengendara tepat y = 0.78 di z = -0.30 untuk naik())
  add(prof([
    [0.02, 0.61], [-0.04, 0.75], [-0.26, 0.78], [-0.42, 0.785],
    [-0.49, 0.875], [-0.88, 0.905], [-0.98, 0.87], [-0.96, 0.78], [-0.48, 0.68], [-0.08, 0.62],
  ], 0.38, 0.048, [], 2, 0.09), jokM, 0, 0, 0, g);
  add(bx(0.30, 0.062, 0.042, 1, 0.02), doff2, 0, 0.835, -0.455, g, [0.42, 0, 0]);
  // Behel belakang
  add(tabung([
    [-0.195, 0.835, -0.68],
    [-0.20, 0.865, -0.94],
    [-0.115, 0.872, -1.07],
    [0, 0.874, -1.10],
    [0.115, 0.872, -1.07],
    [0.20, 0.865, -0.94],
    [0.195, 0.835, -0.68],
  ], 0.020, 0.020, 28, 14), doff, 0, 0, 0, g);

  // --- Lampu Belakang LED Ganda Lebar & Spakbor Belakang ---
  add(bx(0.31, 0.084, 0.075, 1, 0.020), doff, 0, 0.74, -1.06, g, [-0.22, 0, 0]);
  for (const s of [-1, 1]) {
    const tl = add(sp(0.052, 20), tailM, s * 0.086, 0.745, -1.095, g);
    tl.scale.set(1.5, 0.45, 0.38);
    const ts = add(sp(0.030, 16), seinM, s * 0.155, 0.735, -1.065, g);
    ts.scale.set(0.9, 0.52, 0.40);
  }
  add(prof([
    [-0.90, 0.68], [-0.99, 0.66], [-1.14, 0.46], [-1.09, 0.42], [-0.92, 0.58],
  ], 0.185, 0.018, [], 2, 0.03), doff, 0, 0, 0, g);

  // --- Dual Shockbreaker Belakang dengan TABUNG (Subtank) EMAS ---
  for (const s of [-1, 1]) {
    const x = s * 0.174;
    const sk = G(x, 0.495, -0.71, g);
    sk.rotation.x = 0.40;
    add(cy(0.012, 0.012, 0.36, 16), krom, 0, 0, 0, sk);
    add(cy(0.029, 0.029, 0.05, 18), doff, 0, 0.16, 0, sk);
    add(cy(0.025, 0.025, 0.05, 18), emas, 0, -0.14, 0, sk);
    for (let i = 0; i < 8; i++) {
      add(tor(0.024, 0.0066, 2 * PI, 20), doff, 0, -0.095 + i * 0.03, 0, sk, [PI / 2 + 0.08, 0, 0]);
    }
    add(cy(0.025, 0.025, 0.112, 22), emas, x + s * 0.018, 0.575, -0.815, g, [0.42, 0, 0]);
    add(sp(0.025, 18), emas, x + s * 0.018, 0.626, -0.79, g);
    add(sp(0.025, 18), doff, x + s * 0.018, 0.522, -0.84, g);
  }

  // --- Knalpot Besar Miring (-x kanan) + CVT & Standar (+x kiri) ---
  {
    const ex = G(-0.20, 0.35, -0.68, g);
    ex.rotation.set(PI / 2 - 0.24, 0, 0);
    add(cy(0.023, 0.023, 0.32, 16), S('', '#4c4640', 0.5, { m: 0.7 }), 0, -0.34, 0, ex);
    add(cy(0.056, 0.066, 0.55, 28), doff, 0, 0.02, 0, ex);
    add(cy(0.042, 0.056, 0.072, 24), doff2, 0, 0.32, 0, ex);
    add(bx(0.030, 0.40, 0.102, 1, 0.012), trimM, -0.054, 0.02, 0.01, ex);
  }
  add(prof([
    [-0.18, 0.24], [-0.70, 0.25], [-0.72, 0.36], [-0.22, 0.38],
  ], 0.095, 0.025, [], 2, 0.05), doff, 0.152, 0, 0, g);
  add(bx(0.105, 0.155, 0.33, 1, 0.025), doff2, 0.148, 0.44, -0.58, g, [0.12, 0, 0]);

  gab(g);

  // --- Standar samping menapak tepat di y = 0 (otomatis hilang saat ada di world.kaki, atau diatur via world.standar) ---
  const standar = G(0, 0, 0, g);
  const pAtas = new THREE.Vector3(0.145, 0.28, -0.095), pTapak = new THREE.Vector3(0.278, 0.008, -0.025);
  const dSt = new THREE.Vector3().subVectors(pTapak, pAtas);
  const tiangSt = add(cy(0.014, 0.016, dSt.length(), 16), doff2, 0, 0, 0, standar);
  tiangSt.position.copy(pAtas).addScaledVector(dSt, 0.5);
  tiangSt.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dSt.clone().normalize());
  add(bx(0.056, 0.010, 0.072, 1, 0.003), doff, pTapak.x, 0.005, pTapak.z, standar);

  // --- Bayangan kontak (ambient occlusion) tepat di y = 0.004 supaya ban dan standar tidak tampak mengambang ---
  const texBayang = (A._texBayang ||= cv(256, 256, (c) => {
    const gr = c.createRadialGradient(128, 128, 6, 128, 128, 126);
    gr.addColorStop(0, 'rgba(0,0,0,0.92)');
    gr.addColorStop(0.45, 'rgba(0,0,0,0.48)');
    gr.addColorStop(0.78, 'rgba(0,0,0,0.14)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = gr;
    c.fillRect(0, 0, 256, 256);
  }));
  const taruhBayang = (w, d, x, z, op, induk = g, y = 0.004) => {
    const m = new THREE.MeshBasicMaterial({ map: texBayang, transparent: true, opacity: op, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    const q = new THREE.Mesh(pl(w, d), m);
    q.rotation.x = -PI / 2;
    q.position.set(x, y, z);
    q.castShadow = q.receiveShadow = false;
    q.userData.ndSkip = true;
    induk.add(q);
    return q;
  };
  taruhBayang(0.84, 2.08, 0, 0.03, 0.44);           // kolong bodi
  taruhBayang(0.28, 0.56, 0, Zf, 0.80, g, 0.005);   // titik sentuh ban depan
  taruhBayang(0.30, 0.60, 0, Zr, 0.80, g, 0.005);   // titik sentuh ban belakang
  taruhBayang(0.18, 0.22, pTapak.x, pTapak.z, 0.62, standar, 0.005); // titik sentuh tapak standar

  // --- Kaki pengendara (aktif lewat world.kaki) ---
  const kk = G(0, 0, 0, g);
  kk.visible = false;
  const kc = S('', o.kaki || '#2f3450', 0.8), sc = S('', o.spt || '#2b2140', 0.6);
  for (const s of [-1, 1]) {
    add(new THREE.CapsuleGeometry(0.085, 0.35, 20, 48), kc, s * 0.185, 0.81, -0.04, kk, [PI / 2 + 0.12, 0, 0]);
    add(new THREE.CapsuleGeometry(0.07, 0.31, 20, 48), kc, s * 0.185, 0.59, 0.19, kk, [-0.16, 0, 0]);
    add(new THREE.CapsuleGeometry(0.068, 0.13, 20, 48), sc, s * 0.185, 0.42, 0.27, kk, [PI / 2 - 0.18, 0, 0]);
  }

  // --- Plat nomor depan & belakang (tanpa merek/logo) ---
  const tp = plat(o.plat || 'B 4 RMY');
  const yp = 0.685, zp = frontZ(0, yp) + 0.028;
  add(bx(0.28, 0.108, 0.012, 1, 0.004), doff, 0, yp, zp - 0.008, g, [-0.16, 0, 0]);
  add(pl(0.26, 0.095), tp, 0, yp, zp, g, [-0.16, 0, 0]);
  add(bx(0.30, 0.12, 0.012, 1, 0.004), doff, 0, 0.535, -1.105, g, [0.46, PI, 0]);
  add(pl(0.28, 0.105), tp, 0, 0.535, -1.115, g, [0.46, PI, 0]);

  return { g, kaki: kk, standar };
}
