// glb.js: pemuat model 3D .glb (glTF 2.0 biner) murni tanpa npm install / tanpa CDN.
// Cocok untuk memuat motor sport/klasik, mobil, atau properti super detail hasil Blender, Tripo, atau aset berlisensi ke dalam dunia 2.5D.
// Pemakaian di web/world.js (di dalam bangun()):
//   import { muatGLB } from './glb.js';
//   muatGLB(A, 'motorSport', './models/motor-sport.glb', { panjang: 2.05, putarY: 0, bayang: true, env: 1.45 });
// Setelah itu tinggal tampilkan lewat world.p seperti properti biasa: world.p.motorSport = { p: [0, 0, 0], r: [0, 0.3, 0] }.
import * as THREE from './lib/three.module.js';

const COMP_ARR = {
  5120: Int8Array,
  5121: Uint8Array,
  5122: Int16Array,
  5123: Uint16Array,
  5125: Uint32Array,
  5126: Float32Array,
};
const TYPE_SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 };

/** Baca binary GLB (glTF 2.0) menjadi THREE.Group lengkap dengan material PBR & tekstur tertanam */
export async function parseGLB(buffer, o = {}) {
  const dv = new DataView(buffer);
  const magic = dv.getUint32(0, true);
  if (magic !== 0x46546C67) throw new Error('Bukan berkas .glb (glTF 2.0 biner) yang sah');
  const version = dv.getUint32(4, true);
  if (version !== 2) throw new Error('Hanya mendukung glTF versi 2');
  const totalLen = dv.getUint32(8, true);

  let off = 12, json = null, bin = null;
  const td = new TextDecoder();
  while (off < totalLen) {
    const chunkLen = dv.getUint32(off, true);
    const chunkType = dv.getUint32(off + 4, true);
    const start = off + 8;
    if (chunkType === 0x4E4F534A) json = JSON.parse(td.decode(new Uint8Array(buffer, start, chunkLen)));
    else if (chunkType === 0x004E4942) bin = new Uint8Array(buffer, start, chunkLen);
    off = start + chunkLen;
  }
  if (!json) throw new Error('Chunk JSON di dalam .glb tidak ditemukan');

  const getView = (i) => {
    const bv = json.bufferViews[i];
    const start = bv.byteOffset || 0;
    return bin.subarray(start, start + bv.byteLength);
  };
  const getAccessor = (i) => {
    const ac = json.accessors[i];
    const bv = json.bufferViews[ac.bufferView];
    const Ctor = COMP_ARR[ac.componentType];
    const nComp = TYPE_SIZE[ac.type];
    const byteOff = (bv.byteOffset || 0) + (ac.byteOffset || 0);
    const stride = bv.byteStride || 0;
    const count = ac.count;
    if (!stride || stride === Ctor.BYTES_PER_ELEMENT * nComp) {
      return { array: new Ctor(buffer.slice(bin.byteOffset + byteOff, bin.byteOffset + byteOff + count * nComp * Ctor.BYTES_PER_ELEMENT)), nComp, count };
    }
    const out = new Ctor(count * nComp);
    const src = new DataView(buffer, bin.byteOffset + byteOff);
    for (let k = 0; k < count; k++) {
      for (let c = 0; c < nComp; c++) {
        const p = k * stride + c * Ctor.BYTES_PER_ELEMENT;
        out[k * nComp + c] =
          ac.componentType === 5126 ? src.getFloat32(p, true) :
          ac.componentType === 5125 ? src.getUint32(p, true) :
          ac.componentType === 5123 ? src.getUint16(p, true) :
          ac.componentType === 5122 ? src.getInt16(p, true) :
          ac.componentType === 5121 ? src.getUint8(p) : src.getInt8(p);
      }
    }
    return { array: out, nComp, count };
  };

  // Tekstur tertanam (bufferView -> Blob -> ImageBitmap/CanvasTexture)
  const texCache = new Map();
  const getTex = async (texInfo, srgb = false) => {
    if (!texInfo || texInfo.index === undefined) return null;
    const key = `${texInfo.index}|${srgb ? 1 : 0}`;
    if (texCache.has(key)) return texCache.get(key);
    const txDef = json.textures[texInfo.index];
    const imDef = json.images?.[txDef.source];
    if (!imDef || imDef.bufferView === undefined) return null;
    const blob = new Blob([getView(imDef.bufferView)], { type: imDef.mimeType || 'image/png' });
    const bmp = await createImageBitmap(blob);
    const tex = new THREE.Texture(bmp);
    tex.flipY = false;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    texCache.set(key, tex);
    return tex;
  };

  // Material PBR Metallic-Roughness
  const mats = [];
  for (const mt of json.materials || []) {
    const pbr = mt.pbrMetallicRoughness || {};
    const c = pbr.baseColorFactor || [1, 1, 1, 1];
    const em = mt.emissiveFactor || [0, 0, 0];
    const map = await getTex(pbr.baseColorTexture, true);
    const mrMap = await getTex(pbr.metallicRoughnessTexture, false);
    const nMap = await getTex(mt.normalTexture, false);
    const eMap = await getTex(mt.emissiveTexture, true);
    const alphaBlend = mt.alphaMode === 'BLEND';
    const alphaMask = mt.alphaMode === 'MASK';
    const m = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(c[0], c[1], c[2]),
      metalness: pbr.metallicFactor ?? 1.0,
      roughness: pbr.roughnessFactor ?? 1.0,
      ...(map ? { map } : {}),
      ...(mrMap ? { metalnessMap: mrMap, roughnessMap: mrMap } : {}),
      ...(nMap ? { normalMap: nMap } : {}),
      ...(eMap ? { emissiveMap: eMap } : {}),
      emissive: new THREE.Color(em[0], em[1], em[2]),
      emissiveIntensity: (em[0] || em[1] || em[2] || eMap) ? (o.emisi ?? 1.8) : 0,
      envMapIntensity: o.env ?? 1.35,
      clearcoat: o.clearcoat ?? 0,
      clearcoatRoughness: 0.08,
      transparent: alphaBlend || c[3] < 0.99,
      opacity: c[3],
      ...(alphaMask ? { alphaTest: mt.alphaCutoff ?? 0.5 } : {}),
      side: mt.doubleSided ? THREE.DoubleSide : THREE.FrontSide,
    });
    mats.push(m);
  }
  const fallbackMat = new THREE.MeshStandardMaterial({ color: '#cccccc', roughness: 0.5, metalness: 0.2, envMapIntensity: o.env ?? 1.2 });

  const buildMesh = (mi) => {
    const def = json.meshes[mi];
    const grp = new THREE.Group();
    for (const pr of def.primitives || []) {
      const geo = new THREE.BufferGeometry();
      const at = pr.attributes || {};
      if (at.POSITION !== undefined) {
        const a = getAccessor(at.POSITION);
        geo.setAttribute('position', new THREE.BufferAttribute(a.array, a.nComp));
      }
      if (at.NORMAL !== undefined) {
        const a = getAccessor(at.NORMAL);
        geo.setAttribute('normal', new THREE.BufferAttribute(a.array, a.nComp));
      }
      if (at.TEXCOORD_0 !== undefined) {
        const a = getAccessor(at.TEXCOORD_0);
        geo.setAttribute('uv', new THREE.BufferAttribute(a.array, a.nComp));
      }
      if (at.COLOR_0 !== undefined) {
        const a = getAccessor(at.COLOR_0);
        geo.setAttribute('color', new THREE.BufferAttribute(a.array, a.nComp));
      }
      if (pr.indices !== undefined) {
        const a = getAccessor(pr.indices);
        geo.setIndex(new THREE.BufferAttribute(a.array, 1));
      }
      if (!geo.attributes.normal) geo.computeVertexNormals();
      const mat = pr.material !== undefined ? (mats[pr.material] || fallbackMat) : fallbackMat;
      if (at.COLOR_0 !== undefined && !mat.vertexColors) {
        const mc = mat.clone(); mc.vertexColors = true;
        const mesh = new THREE.Mesh(geo, mc);
        mesh.castShadow = mesh.receiveShadow = true;
        grp.add(mesh);
      } else {
        const mesh = new THREE.Mesh(geo, mat);
        mesh.castShadow = mesh.receiveShadow = true;
        grp.add(mesh);
      }
    }
    return grp;
  };

  const buildNode = (ni) => {
    const nd = json.nodes[ni];
    const grp = new THREE.Group();
    if (nd.name) grp.name = nd.name;
    if (nd.matrix) {
      const mt = new THREE.Matrix4().fromArray(nd.matrix);
      mt.decompose(grp.position, grp.quaternion, grp.scale);
    } else {
      if (nd.translation) grp.position.set(...nd.translation);
      if (nd.rotation) grp.quaternion.set(...nd.rotation);
      if (nd.scale) grp.scale.set(...nd.scale);
    }
    if (nd.mesh !== undefined) grp.add(buildMesh(nd.mesh));
    for (const ci of nd.children || []) grp.add(buildNode(ci));
    return grp;
  };

  const root = new THREE.Group();
  const sc = json.scenes?.[json.scene ?? 0];
  for (const ni of sc?.nodes || []) root.add(buildNode(ni));
  return root;
}

/**
 * Muat model .glb langsung ke world.p[nama].
 * Menunggu otomatis sebelum frame 0 dirender lewat window._GLB_PENDING.
 * o = { tinggi, panjang, putarY: 0, bayang: true, env: 1.35, emisi: 1.8, clearcoat: 0 }
 */
export function muatGLB(A, nama, url, o = {}) {
  const g = A.pr(nama);
  const p = fetch(url)
    .then((r) => { if (!r.ok) throw new Error(`Gagal memuat ${url} (${r.status})`); return r.arrayBuffer(); })
    .then((buf) => parseGLB(buf, o))
    .then((isi) => {
      if (o.putarY) isi.rotation.y = o.putarY;
      isi.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(isi);
      const sz = box.getSize(new THREE.Vector3());
      const ctr = box.getCenter(new THREE.Vector3());
      // skala otomatis ke ukuran nyata (meter)
      let sk = o.skala || 1;
      if (o.panjang && sz.z > 1e-4) sk = o.panjang / Math.max(sz.x, sz.z);
      else if (o.tinggi && sz.y > 1e-4) sk = o.tinggi / sz.y;
      isi.scale.setScalar(sk);
      // pusatkan x/z dan dudukkan alas tepat di y = 0 (tidak mengambang!)
      isi.position.set(-ctr.x * sk, -box.min.y * sk, -ctr.z * sk);
      g.add(isi);
      // bayangan kontak lembut di bawah model
      if (o.bayang !== false) {
        const tex = (A._texBayang ||= A.cv(256, 256, (c) => {
          const gr = c.createRadialGradient(128, 128, 6, 128, 128, 126);
          gr.addColorStop(0, 'rgba(0,0,0,0.92)');
          gr.addColorStop(0.45, 'rgba(0,0,0,0.48)');
          gr.addColorStop(0.78, 'rgba(0,0,0,0.14)');
          gr.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = gr; c.fillRect(0, 0, 256, 256);
        }));
        const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
        const q = new THREE.Mesh(A.pl(Math.max(0.4, sz.x * sk * 1.15), Math.max(0.4, sz.z * sk * 1.15)), m);
        q.rotation.x = -Math.PI / 2; q.position.y = 0.005;
        q.castShadow = q.receiveShadow = false; q.userData.ndSkip = true;
        g.add(q);
      }
      return g;
    })
    .catch((e) => { console.warn('[muatGLB]', e.message); return g; });

  window._GLB_PENDING = window._GLB_PENDING || [];
  window._GLB_PENDING.push(p);
  return g;
}
