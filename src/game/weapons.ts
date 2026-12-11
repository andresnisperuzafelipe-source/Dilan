import * as THREE from 'three';
import { ScopeType, WeaponDef, WeaponId } from '../types/game';

export const WEAPON_DEFS: Record<WeaponId, WeaponDef> = {
  // --- 18 REQUESTED WEAPONS + 6 CORE FAVORITES ---
  thompson: {
    id: 'thompson',
    name: 'Thompson',
    category: 'Subfusil',
    damage: 27,
    headshotMult: 1.9,
    fireRate: 750,
    automatic: true,
    magSize: 50,
    startReserve: 200,
    reloadTime: 2.1,
    pellets: 1,
    hipSpread: 0.024,
    adsSpread: 0.006,
    recoilPitch: 0.017,
    recoilYaw: 0.012,
    range: 165,
    adsFov: 56,
    defaultScope: 'iron',
    moveSpeedMult: 0.99,
    colorAccent: '#d97706',
  },
  plasma: {
    id: 'plasma',
    name: 'Plasma',
    category: 'Energía',
    damage: 39,
    headshotMult: 2.2,
    fireRate: 640,
    automatic: true,
    magSize: 40,
    startReserve: 200,
    reloadTime: 1.85,
    pellets: 1,
    hipSpread: 0.015,
    adsSpread: 0.002,
    recoilPitch: 0.014,
    recoilYaw: 0.006,
    range: 280,
    adsFov: 46,
    defaultScope: '4x',
    isPlasma: true,
    moveSpeedMult: 0.98,
    colorAccent: '#06b6d4',
  },
  an94: {
    id: 'an94',
    name: 'AN94',
    category: 'Fusil de Asalto',
    damage: 36,
    headshotMult: 2.05,
    fireRate: 680,
    automatic: true,
    magSize: 30,
    startReserve: 150,
    reloadTime: 1.8,
    pellets: 1,
    hipSpread: 0.023,
    adsSpread: 0.003,
    recoilPitch: 0.018,
    recoilYaw: 0.009,
    range: 260,
    adsFov: 48,
    defaultScope: '4x',
    moveSpeedMult: 0.96,
    colorAccent: '#94a3b8',
  },
  groza: {
    id: 'groza',
    name: 'Groza',
    category: 'Fusil de Asalto',
    damage: 41,
    headshotMult: 2.1,
    fireRate: 710,
    automatic: true,
    magSize: 30,
    startReserve: 150,
    reloadTime: 1.7,
    pellets: 1,
    hipSpread: 0.024,
    adsSpread: 0.004,
    recoilPitch: 0.022,
    recoilYaw: 0.011,
    range: 235,
    adsFov: 48,
    defaultScope: '2x',
    moveSpeedMult: 0.98,
    colorAccent: '#f59e0b',
  },
  svd: {
    id: 'svd',
    name: 'SVD Dragunov',
    category: 'Francotirador',
    damage: 92,
    headshotMult: 2.6,
    fireRate: 135,
    automatic: false,
    magSize: 10,
    startReserve: 40,
    reloadTime: 2.2,
    pellets: 1,
    hipSpread: 0.06,
    adsSpread: 0.001,
    recoilPitch: 0.055,
    recoilYaw: 0.012,
    range: 450,
    adsFov: 20,
    hasScopeOverlay: true,
    defaultScope: '8x',
    moveSpeedMult: 0.91,
    colorAccent: '#10b981',
  },
  mp5: {
    id: 'mp5',
    name: 'MP5',
    category: 'Subfusil',
    damage: 25,
    headshotMult: 1.9,
    fireRate: 850,
    automatic: true,
    magSize: 35,
    startReserve: 175,
    reloadTime: 1.5,
    pellets: 1,
    hipSpread: 0.016,
    adsSpread: 0.004,
    recoilPitch: 0.012,
    recoilYaw: 0.007,
    range: 165,
    adsFov: 52,
    defaultScope: '2x',
    moveSpeedMult: 1.02,
    colorAccent: '#38bdf8',
  },
  winchester: {
    id: 'winchester',
    name: 'Winchester',
    category: 'Tirador',
    damage: 74,
    headshotMult: 2.4,
    fireRate: 110,
    automatic: false,
    magSize: 8,
    startReserve: 40,
    reloadTime: 2.0,
    pellets: 1,
    hipSpread: 0.036,
    adsSpread: 0.002,
    recoilPitch: 0.044,
    recoilYaw: 0.01,
    range: 310,
    adsFov: 44,
    defaultScope: '2x',
    moveSpeedMult: 0.96,
    colorAccent: '#b45309',
  },
  deagle: {
    id: 'deagle',
    name: 'Desert Eagle',
    category: 'Pistola',
    damage: 56,
    headshotMult: 2.4,
    fireRate: 210,
    automatic: false,
    magSize: 7,
    startReserve: 49,
    reloadTime: 1.45,
    pellets: 1,
    hipSpread: 0.022,
    adsSpread: 0.003,
    recoilPitch: 0.048,
    recoilYaw: 0.014,
    range: 175,
    adsFov: 58,
    defaultScope: 'iron',
    moveSpeedMult: 1.04,
    colorAccent: '#e2e8f0',
  },
  m590: {
    id: 'm590',
    name: 'M590',
    category: 'Escopeta',
    damage: 22,
    headshotMult: 1.5,
    fireRate: 90,
    automatic: false,
    magSize: 8,
    startReserve: 40,
    reloadTime: 2.1,
    pellets: 8,
    hipSpread: 0.068,
    adsSpread: 0.044,
    recoilPitch: 0.065,
    recoilYaw: 0.022,
    range: 68,
    adsFov: 58,
    defaultScope: 'iron',
    moveSpeedMult: 0.95,
    colorAccent: '#ef4444',
  },
  ac80: {
    id: 'ac80',
    name: 'AC80',
    category: 'Tirador',
    damage: 68,
    headshotMult: 2.3,
    fireRate: 210,
    automatic: false,
    magSize: 15,
    startReserve: 60,
    reloadTime: 1.9,
    pellets: 1,
    hipSpread: 0.035,
    adsSpread: 0.002,
    recoilPitch: 0.038,
    recoilYaw: 0.009,
    range: 340,
    adsFov: 36,
    defaultScope: '4x',
    moveSpeedMult: 0.95,
    colorAccent: '#ca8a04',
  },
  p90: {
    id: 'p90',
    name: 'P90',
    category: 'Subfusil',
    damage: 23,
    headshotMult: 1.85,
    fireRate: 920,
    automatic: true,
    magSize: 50,
    startReserve: 200,
    reloadTime: 1.8,
    pellets: 1,
    hipSpread: 0.018,
    adsSpread: 0.004,
    recoilPitch: 0.011,
    recoilYaw: 0.008,
    range: 170,
    adsFov: 52,
    defaultScope: '2x',
    moveSpeedMult: 1.03,
    colorAccent: '#38bdf8',
  },
  scar: {
    id: 'scar',
    name: 'SCAR-L',
    category: 'Fusil de Asalto',
    damage: 38,
    headshotMult: 2.0,
    fireRate: 630,
    automatic: true,
    magSize: 30,
    startReserve: 150,
    reloadTime: 1.75,
    pellets: 1,
    hipSpread: 0.021,
    adsSpread: 0.003,
    recoilPitch: 0.018,
    recoilYaw: 0.008,
    range: 265,
    adsFov: 48,
    defaultScope: '4x',
    moveSpeedMult: 0.96,
    colorAccent: '#eab308',
  },
  woodpecker: {
    id: 'woodpecker',
    name: 'Woodpecker',
    category: 'Tirador',
    damage: 78,
    headshotMult: 2.5,
    fireRate: 175,
    automatic: false,
    magSize: 12,
    startReserve: 48,
    reloadTime: 2.0,
    pellets: 1,
    hipSpread: 0.04,
    adsSpread: 0.0015,
    recoilPitch: 0.044,
    recoilYaw: 0.01,
    range: 360,
    adsFov: 28,
    hasScopeOverlay: true,
    defaultScope: '4x',
    moveSpeedMult: 0.94,
    colorAccent: '#22c55e',
  },
  mp40: {
    id: 'mp40',
    name: 'MP40',
    category: 'Subfusil',
    damage: 26,
    headshotMult: 1.9,
    fireRate: 780,
    automatic: true,
    magSize: 32,
    startReserve: 160,
    reloadTime: 1.55,
    pellets: 1,
    hipSpread: 0.017,
    adsSpread: 0.005,
    recoilPitch: 0.013,
    recoilYaw: 0.008,
    range: 155,
    adsFov: 56,
    defaultScope: 'iron',
    moveSpeedMult: 1.03,
    colorAccent: '#dc2626',
  },
  ump: {
    id: 'ump',
    name: 'UMP-45',
    category: 'Subfusil',
    damage: 31,
    headshotMult: 1.95,
    fireRate: 640,
    automatic: true,
    magSize: 28,
    startReserve: 140,
    reloadTime: 1.6,
    pellets: 1,
    hipSpread: 0.018,
    adsSpread: 0.004,
    recoilPitch: 0.016,
    recoilYaw: 0.008,
    range: 185,
    adsFov: 52,
    defaultScope: '2x',
    moveSpeedMult: 1.01,
    colorAccent: '#60a5fa',
  },
  m1887: {
    id: 'm1887',
    name: 'M1887',
    category: 'Escopeta',
    damage: 28,
    headshotMult: 1.6,
    fireRate: 75,
    automatic: false,
    magSize: 2,
    startReserve: 30,
    reloadTime: 1.7,
    pellets: 8,
    hipSpread: 0.055,
    adsSpread: 0.036,
    recoilPitch: 0.075,
    recoilYaw: 0.02,
    range: 62,
    adsFov: 58,
    defaultScope: 'iron',
    moveSpeedMult: 0.99,
    colorAccent: '#f97316',
  },
  m1014: {
    id: 'm1014',
    name: 'M1014',
    category: 'Escopeta',
    damage: 20,
    headshotMult: 1.5,
    fireRate: 190,
    automatic: false,
    magSize: 7,
    startReserve: 35,
    reloadTime: 2.2,
    pellets: 7,
    hipSpread: 0.072,
    adsSpread: 0.048,
    recoilPitch: 0.055,
    recoilYaw: 0.018,
    range: 62,
    adsFov: 58,
    defaultScope: 'iron',
    moveSpeedMult: 0.95,
    colorAccent: '#ef4444',
  },
  mag7: {
    id: 'mag7',
    name: 'MAG-7',
    category: 'Escopeta',
    damage: 24,
    headshotMult: 1.55,
    fireRate: 140,
    automatic: false,
    magSize: 5,
    startReserve: 35,
    reloadTime: 1.65,
    pellets: 7,
    hipSpread: 0.062,
    adsSpread: 0.04,
    recoilPitch: 0.06,
    recoilYaw: 0.02,
    range: 58,
    adsFov: 58,
    defaultScope: 'iron',
    moveSpeedMult: 0.99,
    colorAccent: '#f43f5e',
  },

  // --- ORIGINAL FAVORITES ---
  m9: {
    id: 'm9',
    name: 'M9 Táctica',
    category: 'Pistola',
    damage: 28,
    headshotMult: 2.2,
    fireRate: 360,
    automatic: false,
    magSize: 15,
    startReserve: 75,
    reloadTime: 1.35,
    pellets: 1,
    hipSpread: 0.018,
    adsSpread: 0.004,
    recoilPitch: 0.024,
    recoilYaw: 0.008,
    range: 140,
    adsFov: 60,
    defaultScope: 'iron',
    moveSpeedMult: 1.04,
    colorAccent: '#94a3b8',
  },
  m4a1: {
    id: 'm4a1',
    name: 'M4A1 Táctico',
    category: 'Fusil de Asalto',
    damage: 34,
    headshotMult: 2.0,
    fireRate: 720,
    automatic: true,
    magSize: 30,
    startReserve: 150,
    reloadTime: 1.75,
    pellets: 1,
    hipSpread: 0.025,
    adsSpread: 0.003,
    recoilPitch: 0.019,
    recoilYaw: 0.009,
    range: 260,
    adsFov: 48,
    defaultScope: '4x',
    moveSpeedMult: 0.96,
    colorAccent: '#f59e0b',
  },
  ak47: {
    id: 'ak47',
    name: 'AK-47 Vanguardia',
    category: 'Fusil de Asalto',
    damage: 44,
    headshotMult: 2.1,
    fireRate: 580,
    automatic: true,
    magSize: 30,
    startReserve: 120,
    reloadTime: 2.0,
    pellets: 1,
    hipSpread: 0.032,
    adsSpread: 0.005,
    recoilPitch: 0.032,
    recoilYaw: 0.016,
    range: 250,
    adsFov: 50,
    defaultScope: '2x',
    moveSpeedMult: 0.94,
    colorAccent: '#ea580c',
  },
  spas12: {
    id: 'spas12',
    name: 'SPAS-12 Táctica',
    category: 'Escopeta',
    damage: 21,
    headshotMult: 1.5,
    fireRate: 95,
    automatic: false,
    magSize: 8,
    startReserve: 40,
    reloadTime: 2.1,
    pellets: 8,
    hipSpread: 0.068,
    adsSpread: 0.044,
    recoilPitch: 0.065,
    recoilYaw: 0.022,
    range: 68,
    adsFov: 58,
    defaultScope: 'iron',
    moveSpeedMult: 0.95,
    colorAccent: '#ef4444',
  },
  msr700: {
    id: 'msr700',
    name: 'MSR-700 Francotirador',
    category: 'Francotirador',
    damage: 115,
    headshotMult: 2.8,
    fireRate: 48,
    automatic: false,
    magSize: 5,
    startReserve: 25,
    reloadTime: 2.4,
    pellets: 1,
    hipSpread: 0.075,
    adsSpread: 0.0005,
    recoilPitch: 0.085,
    recoilYaw: 0.014,
    range: 480,
    adsFov: 17,
    hasScopeOverlay: true,
    defaultScope: '8x',
    moveSpeedMult: 0.9,
    colorAccent: '#10b981',
  },
  m249: {
    id: 'm249',
    name: 'M249 SAW',
    category: 'Ametralladora',
    damage: 32,
    headshotMult: 1.8,
    fireRate: 780,
    automatic: true,
    magSize: 100,
    startReserve: 200,
    reloadTime: 3.1,
    pellets: 1,
    hipSpread: 0.042,
    adsSpread: 0.008,
    recoilPitch: 0.021,
    recoilYaw: 0.017,
    range: 240,
    adsFov: 52,
    defaultScope: '2x',
    moveSpeedMult: 0.85,
    colorAccent: '#eab308',
  },
};

export interface BuiltWeaponModel {
  group: THREE.Group;
  muzzleAnchor: THREE.Object3D;
  adsOffset: THREE.Vector3;
  hipOffset: THREE.Vector3;
  scopeAttachments: Record<'2x' | '4x' | '8x', THREE.Group>;
  magGroup: THREE.Group;
  magRestPos: THREE.Vector3;
  boltMesh: THREE.Object3D;
  boltRestZ: number;
}

export function getScopeFov(weaponDef: WeaponDef, scope: ScopeType): number {
  if (scope === '8x') return 17;
  if (scope === '4x') return 29;
  if (scope === '2x') return 43;
  return weaponDef.adsFov;
}

export function buildWeaponModel(
  id: WeaponId,
  woodTex: THREE.Texture,
  gunTex: THREE.Texture,
  initialScope?: ScopeType
): BuiltWeaponModel {
  const group = new THREE.Group();

  const matSteel = new THREE.MeshStandardMaterial({
    color: 0x2a2e35,
    map: gunTex,
    metalness: 0.86,
    roughness: 0.28,
  });
  const matDarkSteel = new THREE.MeshStandardMaterial({
    color: 0x16181c,
    map: gunTex,
    metalness: 0.8,
    roughness: 0.38,
  });
  const matPolymer = new THREE.MeshStandardMaterial({
    color: 0x1d2024,
    metalness: 0.14,
    roughness: 0.72,
  });
  const matTan = new THREE.MeshStandardMaterial({
    color: 0xa69473,
    metalness: 0.2,
    roughness: 0.56,
  });
  const matWood = new THREE.MeshStandardMaterial({
    color: 0x8b5632,
    map: woodTex,
    metalness: 0.06,
    roughness: 0.58,
  });
  const matChrome = new THREE.MeshStandardMaterial({
    color: 0xd1dbe6,
    metalness: 0.94,
    roughness: 0.16,
  });
  const matWhiteSci = new THREE.MeshStandardMaterial({
    color: 0xdbe3ed,
    metalness: 0.38,
    roughness: 0.28,
  });
  const matCyanGlow = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.6,
  });
  const matAmberAccent = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    metalness: 0.35,
    roughness: 0.4,
  });
  const matRedBakelite = new THREE.MeshStandardMaterial({
    color: 0x8d2b22,
    roughness: 0.52,
    metalness: 0.12,
  });
  const matOpticGlass = new THREE.MeshPhysicalMaterial({
    color: 0x22d3ee,
    metalness: 0.15,
    roughness: 0.05,
    transparent: true,
    opacity: 0.52,
  });
  const matReticle = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
  });

  const addPart = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    rx = 0,
    ry = 0,
    rz = 0,
    parent: THREE.Object3D = group
  ) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = false;
    parent.add(m);
    return m;
  };

  // Helper: detailed Picatinny rail ridges along Z
  const addPicatinnyRail = (x: number, y: number, zStart: number, length: number) => {
    addPart(new THREE.BoxGeometry(0.024, 0.007, length), matDarkSteel, x, y, zStart);
    const teeth = Math.max(3, Math.floor(length / 0.022));
    for (let i = 0; i < teeth; i++) {
      const tz = zStart - length * 0.5 + 0.011 + i * (length / teeth);
      addPart(new THREE.BoxGeometry(0.028, 0.004, 0.009), matSteel, x, y + 0.005, tz);
    }
  };

  const magGroup = new THREE.Group();
  group.add(magGroup);
  const magRestPos = new THREE.Vector3(0, 0, 0);
  let boltMesh: THREE.Object3D = new THREE.Object3D();
  let boltRestZ = 0;

  // Helper: Trigger guard + curved trigger + ejection port + animated charging handle
  const addReceiverDetails = (xOffset = 0, yOffset = 0, zOffset = 0) => {
    addPart(new THREE.BoxGeometry(0.012, 0.005, 0.048), matDarkSteel, xOffset, yOffset - 0.036, zOffset + 0.02);
    addPart(new THREE.BoxGeometry(0.006, 0.02, 0.008), matChrome, xOffset, yOffset - 0.024, zOffset + 0.024, -0.25);
    // Ejection port on right side
    addPart(new THREE.BoxGeometry(0.004, 0.016, 0.055), matChrome, xOffset + 0.025, yOffset + 0.016, zOffset - 0.01);
    // Charging handle knob (tracked for visible bolt rack on reload)
    const handle = addPart(
      new THREE.CylinderGeometry(0.006, 0.006, 0.026, 8),
      matChrome,
      xOffset + 0.032,
      yOffset + 0.018,
      zOffset - 0.04,
      0,
      0,
      Math.PI / 2
    );
    boltMesh = handle;
    boltRestZ = zOffset - 0.04;
  };

  const muzzleAnchor = new THREE.Object3D();
  let adsOffset = new THREE.Vector3(0, -0.068, -0.26);
  let hipOffset = new THREE.Vector3(0.21, -0.20, -0.44);
  let scopeMountY = 0.056;
  let scopeMountZ = 0.01;

  if (id === 'm9' || id === 'deagle') {
    const isDeagle = id === 'deagle';
    const slideMat = isDeagle ? matChrome : matSteel;
    const slideGrp = new THREE.Group();
    slideGrp.position.set(0, 0.024, -0.03);
    addPart(new THREE.BoxGeometry(isDeagle ? 0.042 : 0.034, isDeagle ? 0.046 : 0.036, isDeagle ? 0.26 : 0.21), slideMat, 0, 0, 0, 0, 0, 0, slideGrp);
    if (isDeagle) {
      addPart(new THREE.BoxGeometry(0.026, 0.012, 0.24), matDarkSteel, 0, 0.026, -0.01, 0, 0, 0, slideGrp);
      addPart(new THREE.BoxGeometry(0.046, 0.016, 0.05), matDarkSteel, 0, 0.002, 0.07, 0, 0, 0, slideGrp);
    }
    group.add(slideGrp);
    boltMesh = slideGrp;
    boltRestZ = -0.03;

    addPart(new THREE.BoxGeometry(0.032, 0.024, isDeagle ? 0.22 : 0.19), isDeagle ? matChrome : matPolymer, 0, -0.004, -0.01);
    addPart(new THREE.BoxGeometry(0.032, 0.1, 0.046), matPolymer, 0, -0.056, 0.056, 0.24);
    // Detachable pistol magazine sticking cleanly out of grip base
    magRestPos.set(0, -0.072, 0.062);
    magGroup.position.copy(magRestPos);
    addPart(new THREE.BoxGeometry(0.022, 0.105, 0.036), matDarkSteel, 0, 0, 0, 0.24, 0, 0, magGroup);
    addPart(new THREE.BoxGeometry(0.028, 0.014, 0.044), matPolymer, 0, -0.054, 0.013, 0.24, 0, 0, magGroup);

    addPart(new THREE.BoxGeometry(0.012, 0.026, 0.045), matPolymer, 0, -0.024, 0.004);
    addPart(new THREE.CylinderGeometry(0.01, 0.01, 0.032, 12), matDarkSteel, 0, 0.024, isDeagle ? -0.165 : -0.132, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.014, 0.01, 0.012), matDarkSteel, 0, 0.05, 0.072);
    addPart(new THREE.BoxGeometry(0.005, 0.01, 0.008), matReticle, 0, 0.05, -0.125);

    scopeMountY = isDeagle ? 0.056 : 0.046;
    scopeMountZ = -0.01;
    muzzleAnchor.position.set(0, 0.024, isDeagle ? -0.19 : -0.155);
    adsOffset = new THREE.Vector3(0, -0.052, -0.32);
    hipOffset = new THREE.Vector3(0.18, -0.19, -0.36);
  } else if (id === 'thompson') {
    addPart(new THREE.BoxGeometry(0.048, 0.062, 0.27), matSteel, 0, 0.008, -0.01);
    addPicatinnyRail(0, 0.042, 0.0, 0.14);
    // Finned barrel + Cutts compensator
    addPart(new THREE.CylinderGeometry(0.012, 0.014, 0.28, 12), matDarkSteel, 0, 0.016, -0.26, Math.PI / 2);
    for (let k = 0; k < 5; k++) {
      addPart(new THREE.CylinderGeometry(0.019, 0.019, 0.008, 12), matSteel, 0, 0.016, -0.16 - k * 0.018, Math.PI / 2);
    }
    addPart(new THREE.CylinderGeometry(0.017, 0.017, 0.05, 10), matChrome, 0, 0.016, -0.41, Math.PI / 2);
    // Detachable Drum Magazine with ribs
    magRestPos.set(0, -0.076, -0.08);
    magGroup.position.copy(magRestPos);
    addPart(new THREE.CylinderGeometry(0.09, 0.09, 0.048, 20), matDarkSteel, 0, 0, 0, Math.PI / 2, 0, 0, magGroup);
    addPart(new THREE.CylinderGeometry(0.04, 0.04, 0.054, 14), matSteel, 0, 0, 0, Math.PI / 2, 0, 0, magGroup);

    addPart(new THREE.CylinderGeometry(0.018, 0.02, 0.098, 10), matWood, 0, -0.058, -0.23, -0.1);
    addPart(new THREE.BoxGeometry(0.03, 0.096, 0.042), matWood, 0, -0.058, 0.08, 0.28);
    addPart(new THREE.BoxGeometry(0.044, 0.096, 0.23), matWood, 0, -0.022, 0.23, 0.1);
    addReceiverDetails(0, 0.006, 0);
    scopeMountY = 0.048;
    scopeMountZ = 0.0;
    muzzleAnchor.position.set(0, 0.016, -0.44);
    adsOffset = new THREE.Vector3(0, -0.052, -0.27);
  } else if (id === 'plasma') {
    addPart(new THREE.BoxGeometry(0.056, 0.086, 0.38), matWhiteSci, 0, 0.008, -0.03);
    addPart(new THREE.BoxGeometry(0.062, 0.058, 0.25), matPolymer, 0, -0.005, -0.18);
    addPart(new THREE.BoxGeometry(0.064, 0.028, 0.18), matCyanGlow, 0, 0.016, -0.04);
    addPart(new THREE.CylinderGeometry(0.018, 0.018, 0.28, 12), matCyanGlow, 0, 0.016, -0.34, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.05, 0.072, 0.24), matWhiteSci, 0, 0.012, -0.33);
    // Detachable Cyan Plasma Energy Cell
    magRestPos.set(0, -0.078, -0.03);
    magGroup.position.copy(magRestPos);
    addPart(new THREE.BoxGeometry(0.028, 0.125, 0.055), matCyanGlow, 0, 0, 0, -0.15, 0, 0, magGroup);

    addPart(new THREE.BoxGeometry(0.042, 0.11, 0.22), matWhiteSci, 0, -0.012, 0.22);
    addPart(new THREE.BoxGeometry(0.026, 0.014, 0.26), matAmberAccent, 0, 0.056, -0.08);
    addReceiverDetails(0, 0.004, 0.02);
    scopeMountY = 0.065;
    scopeMountZ = 0.01;
    muzzleAnchor.position.set(0, 0.016, -0.49);
    adsOffset = new THREE.Vector3(0, -0.072, -0.25);
  } else if (id === 'mp40') {
    addPart(new THREE.CylinderGeometry(0.024, 0.024, 0.34, 12), matSteel, 0, 0.012, -0.04, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.038, 0.044, 0.22), matRedBakelite, 0, -0.012, -0.02);
    addPart(new THREE.CylinderGeometry(0.011, 0.011, 0.24, 10), matDarkSteel, 0, 0.014, -0.31, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.024, 0.016, 0.07), matDarkSteel, 0, -0.008, -0.29);
    // Detachable stick magazine
    magRestPos.set(0, -0.105, -0.12);
    magGroup.position.copy(magRestPos);
    addPart(new THREE.BoxGeometry(0.026, 0.165, 0.036), matSteel, 0, 0, 0, 0.05, 0, 0, magGroup);

    addPart(new THREE.BoxGeometry(0.03, 0.095, 0.042), matRedBakelite, 0, -0.06, 0.07, 0.28);
    addPart(new THREE.BoxGeometry(0.008, 0.008, 0.22), matChrome, -0.016, 0.0, 0.21);
    addPart(new THREE.BoxGeometry(0.008, 0.008, 0.22), matChrome, 0.016, 0.0, 0.21);
    addPart(new THREE.BoxGeometry(0.038, 0.08, 0.014), matDarkSteel, 0, -0.025, 0.32);
    addPicatinnyRail(0, 0.038, 0.0, 0.12);
    addReceiverDetails(0, 0.008, 0);
    scopeMountY = 0.044;
    scopeMountZ = 0.0;
    muzzleAnchor.position.set(0, 0.014, -0.44);
    adsOffset = new THREE.Vector3(0, -0.048, -0.25);
  } else if (id === 'p90') {
    addPart(new THREE.BoxGeometry(0.054, 0.115, 0.39), matPolymer, 0, -0.008, 0.02);
    // Translucent Amber Top Mag (ejects upward/sideways cleanly!)
    magRestPos.set(0, 0.056, -0.04);
    magGroup.position.copy(magRestPos);
    addPart(new THREE.BoxGeometry(0.046, 0.026, 0.26), matAmberAccent, 0, 0, 0, 0, 0, 0, magGroup);

    addPart(new THREE.BoxGeometry(0.034, 0.048, 0.04), matDarkSteel, 0, 0.05, 0.06);
    addPart(new THREE.CylinderGeometry(0.014, 0.014, 0.16, 12), matDarkSteel, 0, 0.018, -0.23, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.042, 0.025, 0.11), matDarkSteel, 0, 0.078, -0.05);
    addPicatinnyRail(0, 0.088, -0.05, 0.12);
    const p90Bolt = addPart(new THREE.BoxGeometry(0.014, 0.014, 0.022), matChrome, 0.03, 0.025, -0.1);
    boltMesh = p90Bolt;
    boltRestZ = -0.1;

    scopeMountY = 0.094;
    scopeMountZ = -0.04;
    muzzleAnchor.position.set(0, 0.018, -0.32);
    adsOffset = new THREE.Vector3(0, -0.082, -0.22);
    hipOffset = new THREE.Vector3(0.19, -0.19, -0.38);
  } else if (id === 'groza') {
    addPart(new THREE.BoxGeometry(0.048, 0.07, 0.35), matSteel, 0, 0.006, 0.04);
    addPart(new THREE.CylinderGeometry(0.02, 0.02, 0.24, 12), matDarkSteel, 0, 0.012, -0.24, Math.PI / 2);
    magRestPos.set(0, -0.085, 0.095);
    magGroup.position.copy(magRestPos);
    addPart(new THREE.BoxGeometry(0.028, 0.135, 0.056), matAmberAccent, 0, 0, 0, -0.2, 0, 0, magGroup);

    addPart(new THREE.BoxGeometry(0.03, 0.095, 0.042), matAmberAccent, 0, -0.062, -0.05, 0.25);
    addPart(new THREE.BoxGeometry(0.032, 0.042, 0.20), matSteel, 0, 0.062, 0.01);
    addPicatinnyRail(0, 0.084, 0.01, 0.18);
    addReceiverDetails(0, 0.005, 0.04);
    scopeMountY = 0.09;
    scopeMountZ = 0.01;
    muzzleAnchor.position.set(0, 0.012, -0.38);
    adsOffset = new THREE.Vector3(0, -0.066, -0.24);
  } else if (id === 'scar' || id === 'an94' || id === 'm4a1') {
    const isScar = id === 'scar';
    const isAn94 = id === 'an94';
    const bodyMat = isScar ? matTan : matSteel;
    const guardMat = isScar ? matTan : isAn94 ? matPolymer : matDarkSteel;

    addPart(new THREE.BoxGeometry(0.05, 0.072, 0.25), bodyMat, 0, 0.005, 0.01);
    addPicatinnyRail(0, 0.045, -0.07, 0.38);
    addPart(new THREE.BoxGeometry(0.052, 0.054, 0.25), guardMat, 0, 0.008, -0.22);
    for (let s = 0; s < 4; s++) {
      addPart(new THREE.BoxGeometry(0.056, 0.012, 0.022), matChrome, 0, 0.008, -0.14 - s * 0.045);
    }
    addPart(new THREE.BoxGeometry(0.012, 0.042, 0.025), matDarkSteel, 0, 0.032, -0.36);
    addPart(new THREE.CylinderGeometry(0.011, 0.011, 0.26, 12), matDarkSteel, 0, 0.012, -0.42, Math.PI / 2);
    addPart(new THREE.CylinderGeometry(0.016, 0.014, 0.06, 12), matChrome, 0, 0.012, -0.55, Math.PI / 2);

    // Detachable curved rifle magazine
    magRestPos.set(isAn94 ? 0.012 : 0, -0.082, -0.035);
    magGroup.position.copy(magRestPos);
    addPart(new THREE.BoxGeometry(0.026, 0.135, 0.058), isScar ? matTan : matDarkSteel, 0, 0, 0, -0.14, 0, isAn94 ? 0.12 : 0, magGroup);

    addPart(new THREE.BoxGeometry(0.03, 0.095, 0.042), matPolymer, 0, -0.064, 0.075, 0.28);
    addPart(new THREE.BoxGeometry(0.046, isScar ? 0.115 : 0.095, 0.21), bodyMat, 0, -0.014, 0.23);
    if (!isScar && !isAn94) {
      addPart(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 10), matDarkSteel, 0, 0.01, 0.19, Math.PI / 2);
    }
    addReceiverDetails(0, 0.004, 0);
    scopeMountY = 0.052;
    scopeMountZ = 0.0;
    muzzleAnchor.position.set(0, 0.012, -0.59);
    adsOffset = new THREE.Vector3(0, -0.072, -0.26);
  } else if (id === 'mp5' || id === 'ump') {
    const isUmp = id === 'ump';
    addPart(new THREE.BoxGeometry(0.046, 0.066, 0.24), isUmp ? matPolymer : matSteel, 0, 0.005, 0.0);
    addPicatinnyRail(0, 0.041, -0.01, 0.18);
    addPart(new THREE.CylinderGeometry(isUmp ? 0.016 : 0.022, isUmp ? 0.016 : 0.022, 0.24, 14), matPolymer, 0, 0.01, -0.22, Math.PI / 2);

    magRestPos.set(0, -0.09, -0.055);
    magGroup.position.copy(magRestPos);
    addPart(new THREE.BoxGeometry(0.024, 0.15, 0.038), matDarkSteel, 0, 0, 0, isUmp ? -0.04 : -0.18, 0, 0, magGroup);

    addPart(new THREE.BoxGeometry(0.028, 0.088, 0.04), matPolymer, 0, -0.058, 0.065, 0.26);
    addPart(new THREE.BoxGeometry(0.016, 0.014, 0.18), matPolymer, 0, 0.015, 0.20);
    addPart(new THREE.BoxGeometry(0.016, 0.014, 0.18), matPolymer, 0, -0.035, 0.20, 0.22);
    addPart(new THREE.BoxGeometry(0.028, 0.09, 0.022), matPolymer, 0, -0.012, 0.29);
    addReceiverDetails(0, 0.004, 0);
    scopeMountY = 0.048;
    scopeMountZ = 0.01;
    muzzleAnchor.position.set(0, 0.01, -0.36);
    adsOffset = new THREE.Vector3(0, -0.058, -0.24);
    hipOffset = new THREE.Vector3(0.19, -0.19, -0.39);
  } else if (id === 'ak47') {
    addPart(new THREE.BoxGeometry(0.048, 0.068, 0.24), matSteel, 0, 0.005, 0.0);
    addPicatinnyRail(0, 0.042, 0.01, 0.16);
    addPart(new THREE.BoxGeometry(0.046, 0.052, 0.21), matWood, 0, 0.006, -0.21);
    addPart(new THREE.CylinderGeometry(0.011, 0.011, 0.34, 12), matDarkSteel, 0, 0.005, -0.36, Math.PI / 2);
    addPart(new THREE.CylinderGeometry(0.009, 0.009, 0.16, 8), matSteel, 0, 0.025, -0.24, Math.PI / 2);
    addPart(new THREE.CylinderGeometry(0.014, 0.014, 0.042, 10), matChrome, 0, 0.005, -0.54, Math.PI / 2);

    magRestPos.set(0, -0.088, -0.06);
    magGroup.position.copy(magRestPos);
    addPart(new THREE.BoxGeometry(0.028, 0.145, 0.06), matDarkSteel, 0, 0, 0, -0.24, 0, 0, magGroup);

    addPart(new THREE.BoxGeometry(0.028, 0.092, 0.04), matWood, 0, -0.062, 0.075, 0.3);
    addPart(new THREE.BoxGeometry(0.042, 0.092, 0.22), matWood, 0, -0.015, 0.23, 0.08);
    addReceiverDetails(0, 0.004, 0);
    scopeMountY = 0.048;
    scopeMountZ = 0.01;
    muzzleAnchor.position.set(0, 0.005, -0.57);
    adsOffset = new THREE.Vector3(0, -0.056, -0.26);
  } else if (id === 'svd' || id === 'ac80' || id === 'woodpecker' || id === 'msr700') {
    const hasWood = id === 'svd' || id === 'ac80';
    const isWoodpecker = id === 'woodpecker';
    const bodyMat = hasWood ? matWood : isWoodpecker ? matTan : matTan;
    addPart(new THREE.BoxGeometry(0.05, 0.072, 0.30), isWoodpecker ? matDarkSteel : bodyMat, 0, 0.002, 0.0);
    addPicatinnyRail(0, 0.042, -0.02, 0.24);
    addPart(new THREE.BoxGeometry(0.048, 0.046, 0.24), bodyMat, 0, 0.006, -0.22);
    addPart(new THREE.CylinderGeometry(0.013, 0.017, 0.56, 14), matDarkSteel, 0, 0.018, -0.42, Math.PI / 2);
    addPart(new THREE.CylinderGeometry(0.019, 0.017, 0.06, 12), matChrome, 0, 0.018, -0.71, Math.PI / 2);

    magRestPos.set(0, -0.065, -0.04);
    magGroup.position.copy(magRestPos);
    addPart(new THREE.BoxGeometry(0.03, 0.09, 0.062), isWoodpecker ? matTan : matDarkSteel, 0, 0, 0, -0.1, 0, 0, magGroup);

    addPart(new THREE.BoxGeometry(0.032, 0.095, 0.042), bodyMat, 0, -0.062, 0.095, 0.24);
    addPart(new THREE.BoxGeometry(0.04, 0.026, 0.24), bodyMat, 0, 0.022, 0.25);
    addPart(new THREE.BoxGeometry(0.036, 0.022, 0.24), bodyMat, 0, -0.042, 0.25, -0.12);
    addPart(new THREE.BoxGeometry(0.044, 0.1, 0.028), matPolymer, 0, -0.01, 0.36);
    addReceiverDetails(0, 0.002, 0);
    scopeMountY = 0.048;
    scopeMountZ = -0.02;
    muzzleAnchor.position.set(0, 0.018, -0.75);
    adsOffset = new THREE.Vector3(0, -0.072, -0.18);
  } else if (id === 'winchester' || id === 'm1887') {
    const isM1887 = id === 'm1887';
    addPart(new THREE.BoxGeometry(0.044, 0.06, 0.24), matSteel, 0, 0.005, 0.0);
    addPicatinnyRail(0, 0.038, 0.0, 0.12);
    addPart(new THREE.CylinderGeometry(isM1887 ? 0.015 : 0.012, isM1887 ? 0.015 : 0.012, 0.44, 12), matDarkSteel, 0, 0.02, -0.32, Math.PI / 2);
    addPart(new THREE.CylinderGeometry(0.012, 0.012, 0.38, 10), matChrome, 0, -0.008, -0.29, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.046, 0.042, 0.2), matWood, 0, -0.01, -0.2);
    const leverLoop = addPart(new THREE.BoxGeometry(0.014, 0.055, 0.09), matChrome, 0, -0.045, 0.05);
    boltMesh = leverLoop;
    boltRestZ = 0.05;
    // Shell loading carrier underneath
    magRestPos.set(0, -0.035, -0.06);
    magGroup.position.copy(magRestPos);
    addPart(new THREE.CylinderGeometry(0.01, 0.01, 0.055, 10), matAmberAccent, 0, 0, 0, Math.PI / 2, 0, 0, magGroup);

    addPart(new THREE.BoxGeometry(0.042, 0.092, 0.22), matWood, 0, -0.018, 0.22, 0.12);
    scopeMountY = 0.044;
    scopeMountZ = 0.0;
    muzzleAnchor.position.set(0, 0.02, -0.56);
    adsOffset = new THREE.Vector3(0, -0.048, -0.26);
  } else if (id === 'spas12' || id === 'm590' || id === 'm1014' || id === 'mag7') {
    const isMag7 = id === 'mag7';
    addPart(new THREE.BoxGeometry(0.054, 0.072, 0.26), matSteel, 0, 0.004, 0.0);
    addPicatinnyRail(0, 0.042, 0.0, 0.14);
    addPart(new THREE.CylinderGeometry(0.016, 0.016, isMag7 ? 0.3 : 0.44, 14), matDarkSteel, 0, 0.022, isMag7 ? -0.24 : -0.33, Math.PI / 2);
    addPart(new THREE.CylinderGeometry(0.014, 0.014, isMag7 ? 0.24 : 0.4, 12), matChrome, 0, -0.012, isMag7 ? -0.21 : -0.31, Math.PI / 2);
    const pumpForend = addPart(new THREE.BoxGeometry(0.056, 0.048, 0.18), matPolymer, 0, -0.012, -0.22);
    boltMesh = pumpForend;
    boltRestZ = -0.22;

    if (isMag7) {
      magRestPos.set(0, -0.08, 0.08);
      magGroup.position.copy(magRestPos);
      addPart(new THREE.BoxGeometry(0.036, 0.12, 0.055), matSteel, 0, 0, 0, 0.2, 0, 0, magGroup);
    } else {
      magRestPos.set(0, -0.036, -0.04);
      magGroup.position.copy(magRestPos);
      addPart(new THREE.CylinderGeometry(0.011, 0.011, 0.06, 10), matRedBakelite, 0, 0, 0, Math.PI / 2, 0, 0, magGroup);
      addPart(new THREE.BoxGeometry(0.032, 0.095, 0.044), matPolymer, 0, -0.062, 0.085, 0.3);
      addPart(new THREE.BoxGeometry(0.044, 0.078, 0.21), matSteel, 0, -0.006, 0.22);
    }
    addPart(new THREE.BoxGeometry(0.008, 0.016, 0.012), matReticle, 0, 0.046, isMag7 ? -0.37 : -0.52);
    scopeMountY = 0.048;
    scopeMountZ = 0.0;
    muzzleAnchor.position.set(0, 0.022, isMag7 ? -0.41 : -0.56);
    adsOffset = new THREE.Vector3(0, -0.050, -0.26);
  } else {
    // M249 SAW
    addPart(new THREE.BoxGeometry(0.068, 0.082, 0.30), matSteel, 0, 0.005, 0.0);
    addPicatinnyRail(0, 0.049, 0.01, 0.2);
    addPart(new THREE.BoxGeometry(0.056, 0.058, 0.24), matPolymer, 0, 0.012, -0.25);
    addPart(new THREE.CylinderGeometry(0.015, 0.015, 0.36, 12), matDarkSteel, 0, 0.014, -0.44, Math.PI / 2);

    magRestPos.set(-0.025, -0.09, -0.04);
    magGroup.position.copy(magRestPos);
    addPart(new THREE.BoxGeometry(0.095, 0.115, 0.12), matTan, 0, 0, 0, 0, 0, 0, magGroup);
    addPart(new THREE.BoxGeometry(0.055, 0.018, 0.04), matChrome, -0.015, 0.105, 0, 0, 0, 0, magGroup);

    addPart(new THREE.BoxGeometry(0.032, 0.098, 0.044), matPolymer, 0, -0.065, 0.095, 0.28);
    addPart(new THREE.BoxGeometry(0.052, 0.105, 0.22), matPolymer, 0, -0.012, 0.24);
    addReceiverDetails(0, 0.005, 0);
    scopeMountY = 0.055;
    scopeMountZ = 0.01;
    muzzleAnchor.position.set(0, 0.014, -0.63);
    adsOffset = new THREE.Vector3(0, -0.068, -0.26);
  }

  // Build detachable 2x / 4x / 8x Optical Scope groups mounted on the Picatinny rail
  const scope2x = new THREE.Group();
  scope2x.position.set(0, scopeMountY + 0.022, scopeMountZ);
  addPart(new THREE.BoxGeometry(0.03, 0.014, 0.055), matDarkSteel, 0, -0.018, 0, 0, 0, 0, scope2x);
  addPart(new THREE.CylinderGeometry(0.024, 0.022, 0.11, 16), matDarkSteel, 0, 0.004, -0.005, Math.PI / 2, 0, 0, scope2x);
  addPart(new THREE.CylinderGeometry(0.008, 0.008, 0.012, 10), matSteel, 0, 0.028, -0.005, 0, 0, 0, scope2x); // top turret
  addPart(new THREE.CylinderGeometry(0.007, 0.007, 0.012, 10), matSteel, 0.026, 0.004, -0.005, 0, 0, Math.PI / 2, scope2x); // side turret
  addPart(new THREE.CircleGeometry(0.019, 14), matOpticGlass, 0, 0.004, 0.052, 0, 0, 0, scope2x);
  addPart(new THREE.CircleGeometry(0.019, 14), matOpticGlass, 0, 0.004, -0.062, 0, Math.PI, 0, scope2x);
  group.add(scope2x);

  const scope4x = new THREE.Group();
  scope4x.position.set(0, scopeMountY + 0.024, scopeMountZ);
  addPart(new THREE.BoxGeometry(0.032, 0.016, 0.085), matDarkSteel, 0, -0.018, 0, 0, 0, 0, scope4x);
  addPart(new THREE.CylinderGeometry(0.024, 0.028, 0.155, 18), matDarkSteel, 0, 0.005, -0.01, Math.PI / 2, 0, 0, scope4x);
  addPart(new THREE.CylinderGeometry(0.029, 0.029, 0.014, 16), matAmberAccent, 0, 0.005, -0.08, Math.PI / 2, 0, 0, scope4x); // ACOG rim
  addPart(new THREE.CylinderGeometry(0.009, 0.009, 0.014, 10), matSteel, 0, 0.032, -0.01, 0, 0, 0, scope4x);
  addPart(new THREE.CylinderGeometry(0.008, 0.008, 0.014, 10), matSteel, 0.028, 0.005, -0.01, 0, 0, Math.PI / 2, scope4x);
  addPart(new THREE.CircleGeometry(0.021, 16), matOpticGlass, 0, 0.005, 0.069, 0, 0, 0, scope4x);
  addPart(new THREE.CircleGeometry(0.025, 16), matOpticGlass, 0, 0.005, -0.089, 0, Math.PI, 0, scope4x);
  group.add(scope4x);

  const scope8x = new THREE.Group();
  scope8x.position.set(0, scopeMountY + 0.026, scopeMountZ - 0.015);
  addPart(new THREE.BoxGeometry(0.028, 0.016, 0.02), matSteel, 0, -0.018, 0.04, 0, 0, 0, scope8x);
  addPart(new THREE.BoxGeometry(0.028, 0.016, 0.02), matSteel, 0, -0.018, -0.06, 0, 0, 0, scope8x);
  addPart(new THREE.CylinderGeometry(0.022, 0.022, 0.25, 18), matDarkSteel, 0, 0.006, -0.015, Math.PI / 2, 0, 0, scope8x);
  addPart(new THREE.CylinderGeometry(0.027, 0.022, 0.07, 18), matDarkSteel, 0, 0.006, -0.14, Math.PI / 2, 0, 0, scope8x); // sunshade bell
  addPart(new THREE.CylinderGeometry(0.026, 0.022, 0.055, 18), matDarkSteel, 0, 0.006, 0.11, Math.PI / 2, 0, 0, scope8x); // ocular bell
  addPart(new THREE.CylinderGeometry(0.011, 0.011, 0.018, 12), matChrome, 0, 0.032, -0.01, 0, 0, 0, scope8x);
  addPart(new THREE.CylinderGeometry(0.01, 0.01, 0.018, 12), matChrome, 0.026, 0.006, -0.01, 0, 0, Math.PI / 2, scope8x);
  addPart(new THREE.CircleGeometry(0.023, 16), matOpticGlass, 0, 0.006, 0.139, 0, 0, 0, scope8x);
  addPart(new THREE.CircleGeometry(0.025, 16), matOpticGlass, 0, 0.006, -0.176, 0, Math.PI, 0, scope8x);
  group.add(scope8x);

  const activeScope = initialScope ?? WEAPON_DEFS[id].defaultScope ?? 'iron';
  scope2x.visible = activeScope === '2x';
  scope4x.visible = activeScope === '4x';
  scope8x.visible = activeScope === '8x';

  group.add(muzzleAnchor);
  return {
    group,
    muzzleAnchor,
    adsOffset,
    hipOffset,
    scopeAttachments: { '2x': scope2x, '4x': scope4x, '8x': scope8x },
    magGroup,
    magRestPos,
    boltMesh,
    boltRestZ,
  };
}
