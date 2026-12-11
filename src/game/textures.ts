import * as THREE from 'three';

export interface ProceduralTextureSet {
  terrainDetail: THREE.CanvasTexture;
  concrete: THREE.CanvasTexture;
  concreteBump: THREE.CanvasTexture;
  corrugatedMetal: THREE.CanvasTexture;
  corrugatedBump: THREE.CanvasTexture;
  asphalt: THREE.CanvasTexture;
  wood: THREE.CanvasTexture;
  gunMetal: THREE.CanvasTexture;
  sandbag: THREE.CanvasTexture;
  radialShadow: THREE.CanvasTexture;
  particleSoft: THREE.CanvasTexture;
  skin: THREE.CanvasTexture;
  tacticalFabric: THREE.CanvasTexture;
  hair: THREE.CanvasTexture;
  oniMask: THREE.CanvasTexture;
  riverWater: THREE.CanvasTexture;
  brickWall: THREE.CanvasTexture;
  roofTile: THREE.CanvasTexture;
  foliageLeaf: THREE.CanvasTexture;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX: number,
  repeatY: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function hash2(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function createProceduralTextures(renderer: THREE.WebGLRenderer): ProceduralTextureSet {
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);

  // 1. High-detail Terrain micro-detail (grass blades + mineral pebbles)
  const [terrC, terrCtx] = makeCanvas(512, 512);
  terrCtx.fillStyle = '#cfcfc9';
  terrCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16000; i++) {
    const x = Math.floor(hash2(i, 1.3) * 512);
    const y = Math.floor(hash2(i, 7.9) * 512);
    const v = 160 + Math.floor(hash2(i, 3.1) * 78);
    terrCtx.fillStyle = `rgb(${v},${v + 3},${v - 4})`;
    terrCtx.fillRect(x, y, 2, 2);
  }
  for (let i = 0; i < 3600; i++) {
    const x = hash2(i, 11.7) * 512;
    const y = hash2(i, 19.3) * 512;
    terrCtx.strokeStyle = i % 2 === 0 ? 'rgba(65,86,52,0.34)' : 'rgba(245,245,232,0.22)';
    terrCtx.lineWidth = 1.1;
    terrCtx.beginPath();
    terrCtx.moveTo(x, y);
    terrCtx.lineTo(x + (hash2(i, 5.5) - 0.5) * 9, y - 6);
    terrCtx.stroke();
  }
  const terrainDetail = finalizeTexture(terrC, true, 120, 120, maxAniso);

  // 2. Weathered tactical concrete + bump
  const [concC, concCtx] = makeCanvas(256, 256);
  const [concBC, concBCtx] = makeCanvas(256, 256);
  concCtx.fillStyle = '#858884';
  concCtx.fillRect(0, 0, 256, 256);
  concBCtx.fillStyle = '#808080';
  concBCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4500; i++) {
    const x = hash2(i, 2.1) * 256;
    const y = hash2(i, 4.4) * 256;
    const g = 96 + Math.floor(hash2(i, 8.2) * 56);
    concCtx.fillStyle = `rgba(${g},${g + 1},${g - 2},0.35)`;
    concCtx.fillRect(x, y, 3, 3);
    concBCtx.fillStyle = `rgba(${g},${g},${g},0.45)`;
    concBCtx.fillRect(x, y, 2, 2);
  }
  concCtx.strokeStyle = 'rgba(42,44,42,0.55)';
  concCtx.lineWidth = 2;
  concCtx.strokeRect(1, 1, 254, 254);
  concCtx.beginPath();
  concCtx.moveTo(0, 128);
  concCtx.lineTo(256, 128);
  concCtx.moveTo(128, 0);
  concCtx.lineTo(128, 256);
  concCtx.stroke();
  concBCtx.strokeStyle = '#303030';
  concBCtx.lineWidth = 3;
  concBCtx.strokeRect(1, 1, 254, 254);
  const concrete = finalizeTexture(concC, true, 2, 2, maxAniso);
  const concreteBump = finalizeTexture(concBC, false, 2, 2, maxAniso);

  // 3. Corrugated metal
  const [metC, metCtx] = makeCanvas(256, 256);
  const [metBC, metBCtx] = makeCanvas(256, 256);
  for (let x = 0; x < 256; x++) {
    const wave = Math.sin((x / 256) * Math.PI * 16);
    const shade = Math.floor(170 + wave * 38);
    metCtx.fillStyle = `rgb(${shade},${shade},${shade + 2})`;
    metCtx.fillRect(x, 0, 1, 256);
    const bShade = Math.floor(128 + wave * 95);
    metBCtx.fillStyle = `rgb(${bShade},${bShade},${bShade})`;
    metBCtx.fillRect(x, 0, 1, 256);
  }
  for (let i = 0; i < 400; i++) {
    const x = hash2(i, 9.1) * 256;
    const y = hash2(i, 12.6) * 256;
    metCtx.fillStyle = 'rgba(45,45,42,0.16)';
    metCtx.fillRect(x, y, 2, 10);
  }
  const corrugatedMetal = finalizeTexture(metC, true, 2, 1, maxAniso);
  const corrugatedBump = finalizeTexture(metBC, false, 2, 1, maxAniso);

  // 4. Asphalt
  const [aspC, aspCtx] = makeCanvas(256, 256);
  aspCtx.fillStyle = '#3a3d42';
  aspCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 6500; i++) {
    const x = hash2(i, 3.7) * 256;
    const y = hash2(i, 6.2) * 256;
    const g = 34 + Math.floor(hash2(i, 1.9) * 48);
    aspCtx.fillStyle = `rgb(${g},${g + 2},${g + 4})`;
    aspCtx.fillRect(x, y, 2, 2);
  }
  const asphalt = finalizeTexture(aspC, true, 6, 6, maxAniso);

  // 5. Walnut wood
  const [woodC, woodCtx] = makeCanvas(256, 256);
  woodCtx.fillStyle = '#5f3a21';
  woodCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const tone = Math.sin(y * 0.14) * 14 + (hash2(y, 4.1) - 0.5) * 18;
    const r = Math.max(40, Math.min(135, 92 + tone));
    const g = Math.max(25, Math.min(90, 56 + tone * 0.65));
    const b = Math.max(15, Math.min(55, 31 + tone * 0.4));
    woodCtx.fillStyle = `rgb(${r},${g},${b})`;
    woodCtx.fillRect(0, y, 256, 2);
  }
  const wood = finalizeTexture(woodC, true, 1, 1, maxAniso);

  // 6. Brushed gunmetal
  const [gunC, gunCtx] = makeCanvas(128, 128);
  gunCtx.fillStyle = '#2d3136';
  gunCtx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y++) {
    const v = 38 + Math.floor(hash2(y, 17.3) * 24);
    gunCtx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    gunCtx.fillRect(0, y, 128, 1);
  }
  const gunMetal = finalizeTexture(gunC, true, 2, 2, maxAniso);

  // 7. Sandbag weave
  const [sbC, sbCtx] = makeCanvas(128, 128);
  sbCtx.fillStyle = '#9c8f72';
  sbCtx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 4) {
    for (let x = 0; x < 128; x += 4) {
      const v = 135 + Math.floor(hash2(x, y) * 32);
      sbCtx.fillStyle = `rgb(${v},${v - 12},${v - 34})`;
      sbCtx.fillRect(x, y, 3, 3);
    }
  }
  const sandbag = finalizeTexture(sbC, true, 2, 2, maxAniso);

  // 8. Radial contact shadow
  const [shadC, shadCtx] = makeCanvas(128, 128);
  const grad = shadCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.58)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.28)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  shadCtx.fillStyle = grad;
  shadCtx.fillRect(0, 0, 128, 128);
  const radialShadow = new THREE.CanvasTexture(shadC);
  radialShadow.colorSpace = THREE.SRGBColorSpace;
  radialShadow.needsUpdate = true;

  // 9. Soft particle sprite
  const [partC, partCtx] = makeCanvas(64, 64);
  const pGrad = partCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
  pGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  pGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0.55)');
  pGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  partCtx.fillStyle = pGrad;
  partCtx.fillRect(0, 0, 64, 64);
  const particleSoft = new THREE.CanvasTexture(partC);
  particleSoft.colorSpace = THREE.SRGBColorSpace;
  particleSoft.needsUpdate = true;

  // 10. Realistic Human Skin Texture
  const [skinC, skinCtx] = makeCanvas(256, 256);
  const sGrad = skinCtx.createLinearGradient(0, 0, 0, 256);
  sGrad.addColorStop(0, '#dfb598');
  sGrad.addColorStop(0.5, '#cf9d7d');
  sGrad.addColorStop(1, '#b88263');
  skinCtx.fillStyle = sGrad;
  skinCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4800; i++) {
    const x = hash2(i, 5.1) * 256;
    const y = hash2(i, 8.7) * 256;
    const warm = hash2(i, 2.3) > 0.5;
    skinCtx.fillStyle = warm ? 'rgba(245, 200, 175, 0.14)' : 'rgba(145, 92, 68, 0.12)';
    skinCtx.fillRect(x, y, 2, 2);
  }
  const skin = finalizeTexture(skinC, true, 1, 1, maxAniso);

  // 11. Tactical Carbon-Kevlar Suit Fabric
  const [fabC, fabCtx] = makeCanvas(256, 256);
  fabCtx.fillStyle = '#20242a';
  fabCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 6) {
    for (let x = 0; x < 256; x += 6) {
      const alt = ((x + y) / 6) % 2 === 0;
      fabCtx.fillStyle = alt ? '#2b313a' : '#1a1e24';
      fabCtx.fillRect(x, y, 5, 5);
    }
  }
  fabCtx.strokeStyle = 'rgba(12, 14, 18, 0.7)';
  fabCtx.lineWidth = 2;
  fabCtx.strokeRect(4, 4, 248, 248);
  fabCtx.beginPath();
  fabCtx.moveTo(0, 128);
  fabCtx.lineTo(256, 128);
  fabCtx.stroke();
  const tacticalFabric = finalizeTexture(fabC, true, 2, 2, maxAniso);

  // 12. Realistic Dark Hair Strand Texture
  const [hairC, hairCtx] = makeCanvas(128, 128);
  hairCtx.fillStyle = '#171618';
  hairCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 650; i++) {
    const x = hash2(i, 1.4) * 128;
    const y = hash2(i, 9.2) * 128;
    const v = 18 + Math.floor(hash2(i, 3.8) * 32);
    hairCtx.strokeStyle = `rgb(${v},${v},${v + 4})`;
    hairCtx.lineWidth = 1;
    hairCtx.beginPath();
    hairCtx.moveTo(x, y);
    hairCtx.lineTo(x + (hash2(i, 6.6) - 0.5) * 6, y + 14);
    hairCtx.stroke();
  }
  const hair = finalizeTexture(hairC, true, 1, 1, maxAniso);

  // 13. Oni Tactical Half-Mask Texture
  const [maskC, maskCtx] = makeCanvas(256, 128);
  maskCtx.fillStyle = '#1b3638';
  maskCtx.fillRect(0, 0, 256, 128);
  maskCtx.fillStyle = '#8b2620';
  maskCtx.fillRect(10, 24, 52, 76);
  maskCtx.fillRect(194, 24, 52, 76);
  maskCtx.fillStyle = '#120e0e';
  maskCtx.fillRect(68, 48, 120, 44);
  maskCtx.fillStyle = '#ece6d5';
  for (let i = 0; i < 6; i++) {
    const fx = 76 + i * 20;
    maskCtx.beginPath();
    maskCtx.moveTo(fx, 48);
    maskCtx.lineTo(fx + 7, 74);
    maskCtx.lineTo(fx + 14, 48);
    maskCtx.fill();
    maskCtx.beginPath();
    maskCtx.moveTo(fx + 3, 92);
    maskCtx.lineTo(fx + 8, 68);
    maskCtx.lineTo(fx + 13, 92);
    maskCtx.fill();
  }
  const oniMask = finalizeTexture(maskC, true, 1, 1, maxAniso);

  // 14. Animated River Water Ripples Texture
  const [watC, watCtx] = makeCanvas(256, 256);
  const wGrad = watCtx.createLinearGradient(0, 0, 256, 256);
  wGrad.addColorStop(0, '#1c5d78');
  wGrad.addColorStop(0.5, '#247291');
  wGrad.addColorStop(1, '#19506a');
  watCtx.fillStyle = wGrad;
  watCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 650; i++) {
    const x = hash2(i, 1.7) * 256;
    const y = hash2(i, 4.9) * 256;
    const w = 10 + hash2(i, 7.1) * 28;
    watCtx.strokeStyle = i % 3 === 0 ? 'rgba(186, 230, 253, 0.25)' : 'rgba(12, 74, 110, 0.22)';
    watCtx.lineWidth = 1.5;
    watCtx.beginPath();
    watCtx.moveTo(x, y);
    watCtx.quadraticCurveTo(x + w * 0.5, y + 3, x + w, y);
    watCtx.stroke();
  }
  const riverWater = finalizeTexture(watC, true, 3, 28, maxAniso);

  // 15. Town House Stucco / Brick Wall Texture
  const [brkC, brkCtx] = makeCanvas(256, 256);
  brkCtx.fillStyle = '#c8bfb2';
  brkCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) {
    const offset = (y / 16) % 2 === 0 ? 0 : 16;
    for (let x = -16; x < 256; x += 32) {
      const shade = 180 + Math.floor(hash2(x, y) * 30);
      brkCtx.fillStyle = `rgb(${shade}, ${shade - 10}, ${shade - 22})`;
      brkCtx.fillRect(x + offset + 1, y + 1, 30, 14);
    }
  }
  const brickWall = finalizeTexture(brkC, true, 2, 1.5, maxAniso);

  // 16. Clay / Slate Roof Tile Texture
  const [rfC, rfCtx] = makeCanvas(256, 256);
  rfCtx.fillStyle = '#733b2d';
  rfCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 18) {
    rfCtx.fillStyle = 'rgba(30, 12, 8, 0.35)';
    rfCtx.fillRect(0, y, 256, 3);
    for (let x = 0; x < 256; x += 24) {
      const v = Math.floor(hash2(x, y) * 22);
      rfCtx.fillStyle = `rgba(${130 + v}, ${62 + v}, ${45 + v}, 0.45)`;
      rfCtx.fillRect(x + 1, y + 3, 21, 14);
    }
  }
  const roofTile = finalizeTexture(rfC, true, 3, 2, maxAniso);

  // 17. Alpha-tested Realistic Tree Foliage / Evergreen Bough Leaf Cluster Texture
  const [leafC, leafCtx] = makeCanvas(256, 256);
  leafCtx.clearRect(0, 0, 256, 256);
  // Central woody stem and radiating secondary twigs
  leafCtx.strokeStyle = '#3f2e1f';
  leafCtx.lineWidth = 5;
  leafCtx.beginPath();
  leafCtx.moveTo(128, 248);
  leafCtx.lineTo(128, 34);
  leafCtx.stroke();
  for (let b = 0; b < 10; b++) {
    const by = 220 - b * 19;
    const spread = 96 - b * 7;
    leafCtx.lineWidth = 2.6;
    leafCtx.beginPath();
    leafCtx.moveTo(128, by);
    leafCtx.lineTo(128 - spread * 0.72, by - 22);
    leafCtx.moveTo(128, by);
    leafCtx.lineTo(128 + spread * 0.72, by - 22);
    leafCtx.stroke();
  }
  // Layered leaf / needle clusters around boughs
  for (let i = 0; i < 950; i++) {
    const t = hash2(i, 1.8);
    const cy = 26 + t * 208;
    const maxW = 24 + Math.sin(t * Math.PI * 0.88) * 98;
    const cx = 128 + (hash2(i, 4.3) - 0.5) * 2 * maxW;
    const distNorm = Math.abs(cx - 128) / Math.max(12, maxW);
    if (distNorm > 0.96) continue;
    const ang = (hash2(i, 7.2) - 0.5) * 2.4 + (cx < 128 ? -0.65 : 0.65);
    const rx = 5 + hash2(i, 9.5) * 9;
    const ry = 2.5 + hash2(i, 12.1) * 4.5;
    const g = 78 + Math.floor((1 - t * 0.35) * 52 + hash2(i, 6.4) * 38);
    const r = 34 + Math.floor(hash2(i, 8.8) * 32);
    const b = 26 + Math.floor(hash2(i, 10.3) * 20);
    leafCtx.save();
    leafCtx.translate(cx, cy);
    leafCtx.rotate(ang);
    leafCtx.fillStyle = `rgb(${r},${g},${b})`;
    leafCtx.beginPath();
    leafCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    leafCtx.fill();
    leafCtx.restore();
  }
  const foliageLeaf = new THREE.CanvasTexture(leafC);
  foliageLeaf.colorSpace = THREE.SRGBColorSpace;
  foliageLeaf.anisotropy = maxAniso;
  foliageLeaf.needsUpdate = true;

  return {
    terrainDetail,
    concrete,
    concreteBump,
    corrugatedMetal,
    corrugatedBump,
    asphalt,
    wood,
    gunMetal,
    sandbag,
    radialShadow,
    particleSoft,
    skin,
    tacticalFabric,
    hair,
    oniMask,
    riverWater,
    brickWall,
    roofTile,
    foliageLeaf,
  };
}
