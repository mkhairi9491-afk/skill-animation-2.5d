// nmax.js: pemuat Yamaha NMAX 155 HD dari ./models/nmax.glb (berasal dari nmax.zip)
// Dilengkapi livery cat balap metalik clearcoat ala sampel.mp4, lampu LED depan/belakang menyala,
// visor gelap transparan, spion cermin, velg anodisasi, plat nomor custom, bayangan kontak AO,
// serta pemisahan node standar tengah/samping (Mesh_0075.rip) agar otomatis hilang saat melaju!
import * as THREE from './lib/three.module.js';
import { parseGLB } from './glb.js';

let _CACHE_PROMISE = null;
function loadBaseNmax(url) {
  if (!_CACHE_PROMISE) {
    _CACHE_PROMISE = fetch(url)
      .then((r) => { if (!r.ok) throw new Error(`Gagal memuat ${url} (${r.status})`); return r.arrayBuffer(); })
      .then((buf) => parseGLB(buf, { env: 1.5, clearcoat: 0.0 }));
  }
  return _CACHE_PROMISE;
}

/**
 * Muat satu unit Yamaha NMAX HD ke world.p[nama].
 * o = {
 *   url: './models/nmax.glb',
 *   warna: '#b81c28',       // cat bodi utama metalik clearcoat
 *   aksen: '#222630',       // panel samping / undercowl
 *   velg: '#d0a244',        // warna velg depan-belakang
 *   plat: 'B 4 RMY',        // plat nomor belakang (opsional)
 *   panjang: 1.95,          // panjang nyata (meter)
 *   env: 1.65,
 * }
 * Mengembalikan { g, standar, kaki: dummy, ready }.
 */
export function nmaxHD(A, nama, o = {}) {
  const { S, add, pl, pr, cv, papan } = A;
  const g = pr(nama);
  const holder = { g, standar: null, siap: false };

  const warna = o.warna || '#b81c28';
  const aksen = o.aksen || '#242934';
  const velg = o.velg || '#d4a644';
  const panjang = o.panjang || 1.95;
  const env = o.env ?? 1.65;

  const p = loadBaseNmax(o.url || './models/nmax.glb').then((base) => {
    const isi = base.clone(true);
    // Kloning material agar warna tiap motor tidak saling menimpa
    isi.traverse((c) => {
      if (c.isMesh && c.material) c.material = c.material.clone();
    });

    // Material custom kualitas tinggi gaya sampel.mp4
    const matCat = new THREE.MeshPhysicalMaterial({
      color: warna,
      roughness: 0.22,
      metalness: 0.42,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: env * 1.1,
    });
    const matAksen = new THREE.MeshPhysicalMaterial({
      color: aksen,
      roughness: 0.30,
      metalness: 0.45,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
      envMapIntensity: env,
    });
    const matKarbon = new THREE.MeshPhysicalMaterial({
      color: '#1b1d24',
      roughness: 0.32,
      metalness: 0.38,
      clearcoat: 0.90,
      clearcoatRoughness: 0.10,
      envMapIntensity: env,
    });
    const matVelg = new THREE.MeshPhysicalMaterial({
      color: velg,
      roughness: 0.22,
      metalness: 0.82,
      clearcoat: 0.65,
      clearcoatRoughness: 0.10,
      envMapIntensity: env * 1.15,
    });
    const matMetal = new THREE.MeshStandardMaterial({
      color: '#b8c2ce',
      roughness: 0.22,
      metalness: 0.92,
      envMapIntensity: env * 1.2,
    });
    const matBan = new THREE.MeshStandardMaterial({
      color: '#16181c',
      roughness: 0.86,
      metalness: 0.04,
      envMapIntensity: 0.45,
    });
    const matJok = new THREE.MeshStandardMaterial({
      color: '#1e1c22',
      roughness: 0.78,
      metalness: 0.05,
      envMapIntensity: 0.55,
    });
    const matVisor = new THREE.MeshPhysicalMaterial({
      color: '#0e141f',
      roughness: 0.06,
      metalness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.62,
      envMapIntensity: env * 1.35,
    });
    const matHeadlight = new THREE.MeshStandardMaterial({
      color: '#eef8ff',
      emissive: '#cceeff',
      emissiveIntensity: 2.35,
      roughness: 0.08,
      metalness: 0.1,
    });
    const matDRL = new THREE.MeshStandardMaterial({
      color: '#fff2d0',
      emissive: '#ffaa2a',
      emissiveIntensity: 1.55,
      roughness: 0.12,
    });
    const matTaillight = new THREE.MeshStandardMaterial({
      color: '#9e0e1a',
      emissive: '#ff1f30',
      emissiveIntensity: 2.6,
      roughness: 0.12,
    });
    const matSpion = new THREE.MeshStandardMaterial({
      color: '#e8f0f8',
      roughness: 0.04,
      metalness: 0.98,
      envMapIntensity: 2.0,
    });
    const matStandar = new THREE.MeshStandardMaterial({
      color: '#202228',
      roughness: 0.45,
      metalness: 0.78,
      envMapIntensity: env,
    });

    const standarNodes = [];
    const pasangMat = (node, mat) => {
      node.traverse((m) => {
        if (m.isMesh) {
          m.material = mat;
          m.castShadow = true;
          m.receiveShadow = true;
        }
      });
    };

    isi.traverse((node) => {
      const nm = node.name || '';
      if (!nm) return;
      if (nm === 'Mesh_0075.rip') {
        pasangMat(node, matStandar);
        standarNodes.push(node);
      } else if (nm === 'Mesh_0111.rip') {
        // Fairing bodi utama
        pasangMat(node, matCat);
      } else if (nm === 'Mesh_0051.rip' || nm === 'Mesh_0026.rip') {
        // Panel fairing samping depan & sayap belakang
        pasangMat(node, matAksen);
      } else if (nm === 'Mesh_0048.rip' || nm === 'Mesh_0050.rip' || nm === 'Mesh_0060.rip') {
        // Dek & bodyset karbon/gelap (pertahankan tekstur serat karbon jika terpasang di GLB)
        node.traverse((m) => {
          if (m.isMesh) {
            if (m.material.map) {
              m.material.color.set('#30343e');
              m.material.roughness = 0.32;
              m.material.metalness = 0.38;
              m.material.clearcoat = 0.9;
              m.material.clearcoatRoughness = 0.1;
              m.material.envMapIntensity = env;
            } else {
              m.material = matKarbon;
            }
            m.castShadow = m.receiveShadow = true;
          }
        });
      } else if (nm === 'Mesh_0046.rip') {
        // Visor / windshield gelap glossy (tanpa bayangan kasar ke wajah pengendara)
        pasangMat(node, matVisor);
        node.traverse((m) => { if (m.isMesh) m.castShadow = false; });
      } else if (nm === 'Mesh_0115.rip') {
        // Kaca lampu depan LED terang
        pasangMat(node, matHeadlight);
      } else if (nm === 'Mesh_0112.rip') {
        // Sein depan kuning/amber
        pasangMat(node, matDRL);
      } else if (nm === 'Mesh_0107.rip') {
        // Lampu belakang LED merah
        pasangMat(node, matTaillight);
      } else if (nm === 'Mesh_0063.rip') {
        // Bezel lampu belakang smoked chrome
        pasangMat(node, matAksen);
      } else if (nm === 'Mesh_0047.rip' || nm === 'Mesh_0092.rip.001') {
        // Velg depan & belakang
        pasangMat(node, matVelg);
      } else if (nm === 'Mesh_0076.rip' || nm === 'Mesh_0098.rip' || nm === 'Mesh_0088.rip' || nm === 'Mesh_0094.rip' || nm === 'Mesh_0045.rip') {
        // Knalpot, sokbreker, cakram, komponen aluminium/krom
        pasangMat(node, matMetal);
      } else if (nm.startsWith('Mesh_0016.rip') || nm.startsWith('Mesh_0070.rip')) {
        // Ban depan & belakang karet hitam matte (pertahankan tekstur alur ban jika ada)
        node.traverse((m) => {
          if (m.isMesh) {
            if (m.material.map) {
              m.material.color.set('#383a40');
              m.material.roughness = 0.86;
              m.material.metalness = 0.04;
            } else {
              m.material = matBan;
            }
            m.castShadow = m.receiveShadow = true;
          }
        });
      } else if (nm === 'Mesh_0049.rip' || nm === 'Mesh_0028.rip') {
        pasangMat(node, matJok);
      } else if (nm === 'G-__556014.005' || nm === 'G-__556014.001') {
        pasangMat(node, matSpion);
      } else {
        // Komponen kecil lain: beri kilau metal/karet realistis
        node.traverse((m) => {
          if (m.isMesh) {
            if (!m.material.map) {
              const lum = (m.material.color.r + m.material.color.g + m.material.color.b) / 3;
              if (lum < 0.06) {
                m.material.color.set('#1f222a');
                m.material.roughness = 0.48;
                m.material.metalness = 0.35;
              } else if (lum > 0.7) {
                m.material.color.set('#c4ccd6');
                m.material.roughness = 0.25;
                m.material.metalness = 0.85;
              }
            }
            m.material.envMapIntensity = env;
            m.castShadow = m.receiveShadow = true;
          }
        });
      }
    });

    // Putar PI agar bagian depan NMAX menghadap +z (selaras scooter.js & naik())
    const pivot = new THREE.Group();
    isi.rotation.y = Math.PI;
    isi.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(isi);
    const sz = box.getSize(new THREE.Vector3());
    const ctr = box.getCenter(new THREE.Vector3());
    const sk = panjang / Math.max(sz.x, sz.z);
    isi.scale.setScalar(sk);
    isi.position.set(-ctr.x * sk, -box.min.y * sk, -ctr.z * sk);
    pivot.add(isi);
    g.add(pivot);

    // Ukur titik bawah & pusat ban depan/belakang LANGSUNG dari vertex (bukan Box3.setFromObject!)
    // karena mesh ban depan di nmax.glb punya rotasi X -120° yang membuat AABB Box3 meleset jauh!
    const exactBounds = (node, root) => {
      root.updateMatrixWorld(true);
      const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
      const rel = new THREE.Matrix4();
      const v = new THREE.Vector3();
      let minY = Infinity, minZ = Infinity, maxZ = -Infinity;
      node.traverse((m) => {
        if (!m.isMesh || !m.geometry?.attributes?.position) return;
        rel.multiplyMatrices(inv, m.matrixWorld);
        const pos = m.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(pos, i).applyMatrix4(rel);
          if (v.y < minY) minY = v.y;
          if (v.z < minZ) minZ = v.z;
          if (v.z > maxZ) maxZ = v.z;
        }
      });
      return { minY, minZ, maxZ, ctrZ: (minZ + maxZ) * 0.5 };
    };
    let banDepan = null, banBelakang = null;
    isi.traverse((node) => {
      if (node.name === 'Mesh_0016.rip.002') banDepan = node;
      if (node.name === 'Mesh_0016.rip.001') banBelakang = node;
    });
    let rideRotX = 0, rideY = 0, zDepan = panjang * 0.34, zBelakang = -panjang * 0.30;
    if (banDepan && banBelakang) {
      const bD = exactBounds(banDepan, pivot);
      const bB = exactBounds(banBelakang, pivot);
      zDepan = bD.ctrZ;
      zBelakang = bB.ctrZ;
      const dy = bB.minY - bD.minY;
      const dz = Math.max(0.2, bD.ctrZ - bB.ctrZ);
      rideRotX = -Math.atan2(dy, dz);
      pivot.rotation.x = rideRotX;
      const bD2 = exactBounds(banDepan, g);
      const bB2 = exactBounds(banBelakang, g);
      rideY = -Math.min(bD2.minY, bB2.minY);
      pivot.rotation.x = 0;
      pivot.updateMatrixWorld(true);
    }

    // Simpan standar nodes agar bisa disembunyikan saat motor melaju & muncul saat parkir
    holder.standar = standarNodes;
    holder.setStandar = (tampil) => {
      const show = !!tampil;
      for (const n of standarNodes) n.visible = show;
      // Parkir (standar turun): tegak di standar tengah (y=0). Melaju (standar naik): KEDUA ban rata di aspal y=0!
      pivot.rotation.x = show ? 0 : rideRotX;
      pivot.position.y = show ? 0 : rideY;
    };
    holder.setStandar(true);

    // Plat nomor depan & belakang custom tajam (ala B 4 RMY / G 4 BUT)
    if (o.plat && papan) {
      const mPlat = papan(o.plat, 512, 160, '#14151a', '#f4f4f2', 110, { tepi: '#f4f4f2' });
      const back = new THREE.Mesh(pl(0.24, 0.085), mPlat);
      back.position.set(0, 0.56, -panjang * 0.485);
      back.rotation.set(-0.28, Math.PI, 0);
      back.userData.lepas = 1;
      pivot.add(back);

      const front = new THREE.Mesh(pl(0.20, 0.070), mPlat);
      front.position.set(0, 0.635, panjang * 0.355);
      front.rotation.set(-0.34, 0, 0);
      front.userData.lepas = 1;
      pivot.add(front);
    }

    // Bayangan kontak 2-lapis: oval bodi lembut + 2 bercak gelap ketat tepat di bawah ban depan & belakang!
    const tex = (A._texBayangNmax ||= cv(256, 256, (c) => {
      const gr = c.createRadialGradient(128, 128, 10, 128, 128, 126);
      gr.addColorStop(0, 'rgba(0,0,0,0.96)');
      gr.addColorStop(0.45, 'rgba(0,0,0,0.58)');
      gr.addColorStop(0.78, 'rgba(0,0,0,0.18)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gr; c.fillRect(0, 0, 256, 256);
    }));
    const mkShadow = (w, l, z, op) => {
      const q = new THREE.Mesh(
        pl(w, l),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: op, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
      );
      q.rotation.x = -Math.PI / 2;
      q.position.set(0, 0.005, z);
      q.castShadow = q.receiveShadow = false;
      q.userData.ndSkip = true;
      g.add(q);
    };
    mkShadow(0.78, panjang * 1.06, 0, 0.78);   // bayangan lembut di bawah bodi
    mkShadow(0.28, 0.42, zDepan, 0.90);        // kontak ketat ban depan
    mkShadow(0.32, 0.48, zBelakang, 0.92);     // kontak ketat ban belakang

    // Kaki/penyangga tambahan untuk tampilan melaju tidak perlu (nmaxHD.setStandar diatur di world.js)
    holder.siap = true;
    return holder;
  }).catch((e) => { console.warn('[nmaxHD]', e.message); return holder; });

  window._GLB_PENDING = window._GLB_PENDING || [];
  window._GLB_PENDING.push(p);
  return holder;
}
