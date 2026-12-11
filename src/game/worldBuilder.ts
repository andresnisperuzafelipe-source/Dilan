import * as THREE from 'three';
import { VehicleKind, WeaponId } from '../types/game';
import { ProceduralTextureSet } from './textures';
import {
  BRIDGE_DEFS,
  getRiverCenterX,
  getRiverDistance,
  getRoadFactor,
  getTerrainHeight,
  getTerrainSlope,
  MAP_POIS,
  PLAYABLE_HALF,
  RIVER_HALF_WIDTH,
  WATER_LEVEL_Y,
} from './terrain';
import { buildWeaponModel, WEAPON_DEFS } from './weapons';

export interface BoxCollider {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
  disabled?: boolean;
}

export interface InteractiveOpening {
  uid: string;
  kind: 'door' | 'window';
  x: number;
  y: number;
  z: number;
  pivot: THREE.Group;
  closedAngle: number;
  openAngle: number;
  isOpen: boolean;
  progress: number;
  collider?: BoxCollider;
}

export interface WorldPickup {
  uid: string;
  kind: 'weapon' | 'ammo' | 'medkit' | 'armor';
  weaponId?: WeaponId;
  x: number;
  y: number;
  z: number;
  group: THREE.Group;
  floatObj: THREE.Object3D;
  beaconMesh: THREE.Mesh;
  active: boolean;
  respawnTimer: number;
}

export interface VehicleSpawnDef {
  uid: string;
  kind: VehicleKind;
  name: string;
  x: number;
  z: number;
  yaw: number;
}

export interface BuiltWorld {
  worldGroup: THREE.Group;
  colliders: BoxCollider[];
  raycastMeshes: THREE.Object3D[];
  pickups: WorldPickup[];
  openings: InteractiveOpening[];
  findNearestOpening: (x: number, y: number, z: number) => InteractiveOpening | null;
  toggleOpening: (uid: string) => InteractiveOpening | null;
  updateOpenings: (dt: number) => void;
  vehicleSpawns: VehicleSpawnDef[];
  radarDish: THREE.Object3D;
  waterMesh: THREE.Mesh;
  dispose: () => void;
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function buildOpenWorld(
  textures: ProceduralTextureSet,
  highDetail: boolean
): BuiltWorld {
  const worldGroup = new THREE.Group();
  const colliders: BoxCollider[] = [];
  const raycastMeshes: THREE.Object3D[] = [];
  const pickups: WorldPickup[] = [];
  const openings: InteractiveOpening[] = [];
  let openingSeq = 0;

  const matConcrete = new THREE.MeshStandardMaterial({
    color: 0x999c98,
    map: textures.concrete,
    bumpMap: textures.concreteBump,
    bumpScale: 0.04,
    roughness: 0.88,
    metalness: 0.06,
  });

  const matDarkConcrete = new THREE.MeshStandardMaterial({
    color: 0x5c5f5d,
    map: textures.concrete,
    roughness: 0.9,
    metalness: 0.08,
  });

  const matAsphalt = new THREE.MeshStandardMaterial({
    color: 0x3b3e42,
    map: textures.asphalt,
    roughness: 0.84,
    metalness: 0.06,
  });

  const matSteelDark = new THREE.MeshStandardMaterial({
    color: 0x2d3238,
    map: textures.gunMetal,
    roughness: 0.42,
    metalness: 0.78,
  });

  const matSandbag = new THREE.MeshStandardMaterial({
    color: 0xb3a588,
    map: textures.sandbag,
    roughness: 0.94,
    metalness: 0.02,
  });

  const matWoodCrate = new THREE.MeshStandardMaterial({
    color: 0x6f573b,
    map: textures.wood,
    roughness: 0.82,
    metalness: 0.06,
  });

  const matOliveTruck = new THREE.MeshStandardMaterial({
    color: 0x454d38,
    roughness: 0.68,
    metalness: 0.25,
  });

  const matRubber = new THREE.MeshStandardMaterial({
    color: 0x1a1b1d,
    roughness: 0.88,
    metalness: 0.05,
  });

  const matHouseWallColors = [0xd6cbbd, 0xcab39b, 0xbfd0d6, 0xd8c3a5];
  const matHouseWalls = matHouseWallColors.map(
    (c) =>
      new THREE.MeshStandardMaterial({
        color: c,
        map: textures.brickWall,
        roughness: 0.86,
        metalness: 0.04,
      })
  );

  const matRoofTile = new THREE.MeshStandardMaterial({
    color: 0xa14d3b,
    map: textures.roofTile,
    roughness: 0.78,
    metalness: 0.08,
  });

  const matRoofSlate = new THREE.MeshStandardMaterial({
    color: 0x4b5563,
    map: textures.roofTile,
    roughness: 0.72,
    metalness: 0.14,
  });

  const matWindowGlass = new THREE.MeshStandardMaterial({
    color: 0x365973,
    emissive: 0x1e293b,
    emissiveIntensity: 0.35,
    roughness: 0.1,
    metalness: 0.78,
    transparent: true,
    opacity: 0.62,
  });

  const matWoodDoor = new THREE.MeshStandardMaterial({
    color: 0x5c3c24,
    map: textures.wood,
    roughness: 0.76,
    metalness: 0.06,
  });

  const matWoodTrim = new THREE.MeshStandardMaterial({
    color: 0x422b19,
    map: textures.wood,
    roughness: 0.82,
    metalness: 0.04,
  });

  const matBrass = new THREE.MeshStandardMaterial({
    color: 0xd4a34a,
    roughness: 0.32,
    metalness: 0.85,
  });

  const containerColors = [0x3d4c3b, 0x7c362c, 0x354759, 0x6d5f47];
  const containerMaterials = containerColors.map(
    (c) =>
      new THREE.MeshStandardMaterial({
        color: c,
        map: textures.corrugatedMetal,
        bumpMap: textures.corrugatedBump,
        bumpScale: 0.06,
        roughness: 0.62,
        metalness: 0.48,
      })
  );

  const addBox = (
    parent: THREE.Object3D,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    registerCollider = true,
    castShadow = true,
    worldOffset = new THREE.Vector3()
  ) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    raycastMeshes.push(mesh);

    if (registerCollider) {
      const wx = worldOffset.x + x;
      const wy = worldOffset.y + y;
      const wz = worldOffset.z + z;
      colliders.push({
        minX: wx - w * 0.5,
        maxX: wx + w * 0.5,
        minY: wy - h * 0.5,
        maxY: wy + h * 0.5,
        minZ: wz - d * 0.5,
        maxZ: wz + d * 0.5,
      });
    }
    return mesh;
  };

  const addContactShadow = (x: number, y: number, z: number, sx: number, sz: number) => {
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(sx, sz),
      new THREE.MeshBasicMaterial({
        map: textures.radialShadow,
        transparent: true,
        depthWrite: false,
        opacity: 0.55,
      })
    );
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(x, y + 0.03, z);
    worldGroup.add(plane);
  };

  // ========================================================
  // 0. WINDING RIVER WATER MESH & 3 STEEL BRIDGES
  // ========================================================
  const riverSegsZ = 140;
  const riverHalfWidth = 17.5;
  const riverLength = 880;
  const riverGeo = new THREE.PlaneGeometry(riverHalfWidth * 2, riverLength, 6, riverSegsZ);
  riverGeo.rotateX(-Math.PI / 2);
  const rPos = riverGeo.attributes.position;
  for (let i = 0; i < rPos.count; i++) {
    const localX = rPos.getX(i);
    const z = rPos.getZ(i);
    rPos.setX(i, getRiverCenterX(z) + localX);
    rPos.setY(i, WATER_LEVEL_Y);
  }
  riverGeo.computeVertexNormals();
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x267594,
    map: textures.riverWater,
    roughness: 0.16,
    metalness: 0.42,
    transparent: true,
    opacity: 0.88,
  });
  const waterMesh = new THREE.Mesh(riverGeo, waterMat);
  waterMesh.receiveShadow = true;
  worldGroup.add(waterMesh);

  // Build 3 Concrete & Steel Truss Bridges across the river
  for (const br of BRIDGE_DEFS) {
    const bg = new THREE.Group();
    bg.position.set(br.centerX, br.deckY, br.z);
    worldGroup.add(bg);
    const off = new THREE.Vector3(br.centerX, br.deckY, br.z);

    // Main bridge road deck (drivable + walkable!)
    addBox(bg, br.length, 0.55, br.width, 0, -0.275, 0, matAsphalt, true, true, off);

    // White road dashes
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    for (let sx = -16; sx <= 16; sx += 8) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.04, 0.25), stripeMat);
      dash.position.set(sx, 0.02, 0);
      bg.add(dash);
    }

    // Concrete piers into riverbed
    for (const px of [-14, 0, 14]) {
      addBox(bg, 2.2, 6.5, br.width - 0.8, px, -3.6, 0, matDarkConcrete, true, true, off);
    }

    // Side guardrails
    addBox(bg, br.length, 1.05, 0.35, 0, 0.52, -br.width * 0.5 + 0.18, matSteelDark, true, true, off);
    addBox(bg, br.length, 1.05, 0.35, 0, 0.52, br.width * 0.5 - 0.18, matSteelDark, true, true, off);

    // Steel truss vertical posts + overhead beams
    for (let px = -18; px <= 18; px += 9) {
      addBox(bg, 0.35, 4.4, 0.35, px, 2.2, -br.width * 0.5 + 0.2, matSteelDark, false, true, off);
      addBox(bg, 0.35, 4.4, 0.35, px, 2.2, br.width * 0.5 - 0.2, matSteelDark, false, true, off);
      addBox(bg, 0.32, 0.32, br.width - 0.2, px, 4.4, 0, matSteelDark, false, true, off);
    }
    addBox(bg, br.length - 6, 0.34, 0.34, 0, 4.4, -br.width * 0.5 + 0.2, matSteelDark, false, true, off);
    addBox(bg, br.length - 6, 0.34, 0.34, 0, 4.4, br.width * 0.5 - 0.2, matSteelDark, false, true, off);
  }

  // Helper: Military Hangar
  const buildHangar = (hx: number, hz: number, rotY: number, scale = 1) => {
    const hy = getTerrainHeight(hx, hz);
    const g = new THREE.Group();
    g.position.set(hx, hy, hz);
    g.rotation.y = rotY;
    worldGroup.add(g);

    const W = 14 * scale;
    const H = 6.2 * scale;
    const D = 18 * scale;

    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(W + 1.2, 0.25, D + 1.2),
      matDarkConcrete
    );
    slab.position.set(0, 0.12, 0);
    slab.receiveShadow = true;
    g.add(slab);

    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    const addLocalSolid = (
      lx: number,
      ly: number,
      lz: number,
      w: number,
      h: number,
      d: number,
      mat: THREE.Material
    ) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(lx, ly, lz);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      g.add(mesh);
      raycastMeshes.push(mesh);

      const wx = hx + lx * cos + lz * sin;
      const wz = hz - lx * sin + lz * cos;
      const bw = Math.abs(w * cos) + Math.abs(d * sin);
      const bd = Math.abs(w * sin) + Math.abs(d * cos);
      colliders.push({
        minX: wx - bw * 0.5,
        maxX: wx + bw * 0.5,
        minY: hy + ly - h * 0.5,
        maxY: hy + ly + h * 0.5,
        minZ: wz - bd * 0.5,
        maxZ: wz + bd * 0.5,
      });
    };

    addLocalSolid(-W * 0.5 + 0.25, H * 0.5, 0, 0.5, H, D, containerMaterials[2]);
    addLocalSolid(W * 0.5 - 0.25, H * 0.5, 0, 0.5, H, D, containerMaterials[2]);
    addLocalSolid(0, H + 0.2, 0, W + 0.8, 0.4, D + 0.6, matSteelDark);
    for (let z = -D * 0.34; z <= D * 0.34; z += D * 0.34) {
      addLocalSolid(-W * 0.5 + 0.6, H * 0.5, z, 0.35, H, 0.35, matSteelDark);
      addLocalSolid(W * 0.5 - 0.6, H * 0.5, z, 0.35, H, 0.35, matSteelDark);
    }
    addLocalSolid(-W * 0.22, 0.65, -2.5, 1.8, 1.3, 1.8, matWoodCrate);
    addLocalSolid(W * 0.22, 0.65, 3.0, 2.2, 1.3, 1.5, matConcrete);
  };

  // Helper: Realistic Pitched-Roof Village House (enterable with openable doors, windows, porch, interior & fence)
  const buildTownHouse = (
    hx: number,
    hz: number,
    rotY: number,
    variantIdx: number,
    twoStory = false
  ) => {
    const hy = getTerrainHeight(hx, hz);
    const g = new THREE.Group();
    g.position.set(hx, hy, hz);
    g.rotation.y = rotY;
    worldGroup.add(g);

    const W = twoStory ? 9.4 : 8.2;
    const H = twoStory ? 6.4 : 3.7;
    const D = twoStory ? 8.2 : 7.2;
    const wallMat = matHouseWalls[variantIdx % matHouseWalls.length];
    const roofMat = variantIdx % 2 === 0 ? matRoofTile : matRoofSlate;
    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);

    const toWorldXZ = (lx: number, lz: number) => ({
      wx: hx + lx * cos + lz * sin,
      wz: hz - lx * sin + lz * cos,
    });

    const addPart = (
      lx: number,
      ly: number,
      lz: number,
      w: number,
      h: number,
      d: number,
      mat: THREE.Material,
      registerCol = true
    ): BoxCollider | undefined => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(lx, ly, lz);
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
      raycastMeshes.push(m);

      if (registerCol) {
        const { wx, wz } = toWorldXZ(lx, lz);
        const bw = Math.abs(w * cos) + Math.abs(d * sin);
        const bd = Math.abs(w * sin) + Math.abs(d * cos);
        const col: BoxCollider = {
          minX: wx - bw * 0.5,
          maxX: wx + bw * 0.5,
          minY: hy + ly - h * 0.5,
          maxY: hy + ly + h * 0.5,
          minZ: wz - bd * 0.5,
          maxZ: wz + bd * 0.5,
        };
        colliders.push(col);
        return col;
      }
      return undefined;
    };

    // Foundation slab, interior hardwood plank floor & front porch steps
    addPart(0, 0.14, 0, W + 0.6, 0.28, D + 0.6, matDarkConcrete, false);
    addPart(0, 0.29, 0, W - 0.72, 0.04, D - 0.72, matWoodCrate, false);
    addPart(0, 0.12, D * 0.5 + 0.9, 4.0, 0.24, 1.7, matWoodCrate, false);
    addPart(0, 0.06, D * 0.5 + 1.95, 2.4, 0.12, 0.55, matConcrete, false);
    // Porch pillars
    for (const px of [-1.75, 1.75]) {
      addPart(px, 1.55, D * 0.5 + 1.55, 0.16, 2.75, 0.16, matWoodTrim, false);
    }
    addPart(0, 2.95, D * 0.5 + 0.9, 4.1, 0.16, 1.75, roofMat, false);

    // Back wall (with rear window cutout)
    addPart(-W * 0.31, H * 0.5, -D * 0.5 + 0.18, W * 0.38, H, 0.36, wallMat);
    addPart(W * 0.31, H * 0.5, -D * 0.5 + 0.18, W * 0.38, H, 0.36, wallMat);
    addPart(0, 0.65, -D * 0.5 + 0.18, W * 0.26, 1.3, 0.36, wallMat);
    addPart(0, H - 0.65, -D * 0.5 + 0.18, W * 0.26, 1.3, 0.36, wallMat);

    // Side walls (with real central window cutouts!)
    for (const sx of [-1, 1]) {
      const wxLocal = sx * (W * 0.5 - 0.18);
      addPart(wxLocal, H * 0.5, -D * 0.31, 0.36, H, D * 0.38, wallMat);
      addPart(wxLocal, H * 0.5, D * 0.31, 0.36, H, D * 0.38, wallMat);
      addPart(wxLocal, 0.65, 0, 0.36, 1.3, D * 0.26, wallMat);
      addPart(wxLocal, H - 0.65, 0, 0.36, 1.3, D * 0.26, wallMat);
    }

    // Front wall with real doorway & real flanking window cutouts
    const doorW = 1.45;
    const doorH = 2.38;
    const winW = 1.35;
    const winH = 1.15;
    const winX = W * 0.3;
    const fz = D * 0.5 - 0.18;

    // Jamb piers between doorway and windows, and outer corners
    const innerPierW = Math.max(0.45, winX - winW * 0.5 - doorW * 0.5);
    const innerPierX = doorW * 0.5 + innerPierW * 0.5;
    const outerPierW = Math.max(0.45, W * 0.5 - (winX + winW * 0.5));
    const outerPierX = W * 0.5 - outerPierW * 0.5;

    for (const sx of [-1, 1]) {
      addPart(sx * innerPierX, H * 0.5, fz, innerPierW, H, 0.36, wallMat);
      addPart(sx * outerPierX, H * 0.5, fz, outerPierW, H, 0.36, wallMat);
      // Below & above front windows
      addPart(sx * winX, 0.65, fz, winW + 0.06, 1.3, 0.36, wallMat);
      addPart(sx * winX, H - (H - (1.3 + winH)) * 0.5, fz, winW + 0.06, H - (1.3 + winH), 0.36, wallMat);
    }
    // Door lintel
    addPart(0, doorH + (H - doorH) * 0.5, fz, doorW + 0.12, H - doorH, 0.36, wallMat);

    // Door Wooden Frame (Jambs & Header)
    addPart(-doorW * 0.5 - 0.05, doorH * 0.5 + 0.14, fz, 0.1, doorH, 0.42, matWoodTrim, false);
    addPart(doorW * 0.5 + 0.05, doorH * 0.5 + 0.14, fz, 0.1, doorH, 0.42, matWoodTrim, false);
    addPart(0, doorH + 0.18, fz, doorW + 0.2, 0.1, 0.42, matWoodTrim, false);

    // Interactive Hinged Front Door
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-doorW * 0.5, 0.28, fz);
    g.add(doorPivot);

    const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.04, doorH - 0.04, 0.1), matWoodDoor);
    doorPanel.position.set(doorW * 0.5, (doorH - 0.04) * 0.5, 0);
    doorPanel.castShadow = true;
    doorPanel.receiveShadow = true;
    doorPivot.add(doorPanel);
    raycastMeshes.push(doorPanel);

    const doorInset = new THREE.Mesh(new THREE.BoxGeometry(doorW * 0.64, 0.55, 0.12), matWindowGlass);
    doorInset.position.set(doorW * 0.5, doorH * 0.68, 0);
    doorPivot.add(doorInset);

    const handleF = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.18), matBrass);
    handleF.position.set(doorW - 0.18, 1.05, 0);
    doorPivot.add(handleF);

    const doorWorld = toWorldXZ(0, fz);
    const dw = Math.abs(doorW * cos) + Math.abs(0.32 * sin);
    const dd = Math.abs(doorW * sin) + Math.abs(0.32 * cos);
    const doorCollider: BoxCollider = {
      minX: doorWorld.wx - dw * 0.5,
      maxX: doorWorld.wx + dw * 0.5,
      minY: hy + 0.26,
      maxY: hy + doorH + 0.28,
      minZ: doorWorld.wz - dd * 0.5,
      maxZ: doorWorld.wz + dd * 0.5,
      disabled: false,
    };
    colliders.push(doorCollider);
    openings.push({
      uid: `door_${++openingSeq}`,
      kind: 'door',
      x: doorWorld.wx,
      y: hy + 1.2,
      z: doorWorld.wz,
      pivot: doorPivot,
      closedAngle: 0,
      openAngle: -Math.PI * 0.52,
      isOpen: false,
      progress: 0,
      collider: doorCollider,
    });

    // Helper: Interactive Hinged Casement Window
    const addInteractiveWindow = (
      lx: number,
      ly: number,
      lz: number,
      width: number,
      height: number,
      faceRotY: number,
      openDir: 1 | -1
    ) => {
      const wg = new THREE.Group();
      wg.position.set(lx, ly, lz);
      wg.rotation.y = faceRotY;
      g.add(wg);

      // Outer wooden sill & frame
      const sill = new THREE.Mesh(new THREE.BoxGeometry(width + 0.18, 0.08, 0.48), matWoodTrim);
      sill.position.set(0, -height * 0.5 - 0.02, 0);
      const topFrame = new THREE.Mesh(new THREE.BoxGeometry(width + 0.12, 0.07, 0.42), matWoodTrim);
      topFrame.position.set(0, height * 0.5 + 0.02, 0);
      wg.add(sill, topFrame);

      // Hinged Sash Pivot
      const wPivot = new THREE.Group();
      wPivot.position.set(-width * 0.5, 0, 0.12);
      wg.add(wPivot);

      const glassPane = new THREE.Mesh(new THREE.BoxGeometry(width - 0.08, height - 0.08, 0.05), matWindowGlass);
      glassPane.position.set(width * 0.5, 0, 0);
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, height - 0.04, 0.07), matWoodTrim);
      vBar.position.set(width * 0.5, 0, 0);
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(width - 0.04, 0.05, 0.07), matWoodTrim);
      hBar.position.set(width * 0.5, 0, 0);
      const latch = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.11), matBrass);
      latch.position.set(width - 0.1, 0, 0);
      wPivot.add(glassPane, vBar, hBar, latch);
      raycastMeshes.push(glassPane);

      const wWorld = toWorldXZ(lx, lz);
      openings.push({
        uid: `win_${++openingSeq}`,
        kind: 'window',
        x: wWorld.wx,
        y: hy + ly,
        z: wWorld.wz,
        pivot: wPivot,
        closedAngle: 0,
        openAngle: openDir * Math.PI * 0.46,
        isOpen: false,
        progress: 0,
      });
    };

    // Front Openable Windows + Second Story Windows
    for (const sx of [-1, 1]) {
      addInteractiveWindow(sx * winX, 1.88, fz, winW, winH, 0, sx === -1 ? -1 : 1);
      if (twoStory) {
        const upperWin = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.15, 0.44), matWindowGlass);
        upperWin.position.set(sx * winX, 4.85, fz);
        g.add(upperWin);
      }
    }
    // Side & Back Openable Windows
    addInteractiveWindow(-W * 0.5 + 0.18, 1.88, 0, D * 0.24, winH, -Math.PI * 0.5, -1);
    addInteractiveWindow(W * 0.5 - 0.18, 1.88, 0, D * 0.24, winH, Math.PI * 0.5, 1);
    addInteractiveWindow(0, 1.88, -D * 0.5 + 0.18, W * 0.24, winH, Math.PI, 1);

    // Interior furniture (tactical table, crates & second-floor balcony)
    addPart(-W * 0.24, 0.72, -0.4, 1.5, 0.08, 0.9, matWoodDoor, false);
    for (const lx of [-0.65, 0.65]) {
      for (const lz of [-0.35, 0.35]) {
        addPart(-W * 0.24 + lx, 0.48, -0.4 + lz, 0.08, 0.44, 0.08, matWoodTrim, false);
      }
    }
    addPart(W * 0.26, 0.62, -D * 0.28, 0.95, 0.7, 0.95, matWoodCrate, true);
    if (twoStory) {
      addPart(0, 3.3, -0.5, W - 0.6, 0.25, D - 1.2, matWoodCrate, false);
    }

    // Yard Wooden Picket Fence around Sides
    for (const sx of [-1, 1]) {
      addPart(sx * (W * 0.5 + 1.6), 0.48, 0.5, 0.12, 0.92, D + 1.4, matWoodTrim, false);
    }

    // Pitched Gable Roof (2 angled sloped planes + ridge cap)
    const roofPitch = 0.44;
    const roofSlopeW = W * 0.58;
    const roofSlopeL = D + 0.9;
    const roofL = new THREE.Mesh(
      new THREE.BoxGeometry(roofSlopeW, 0.24, roofSlopeL),
      roofMat
    );
    roofL.position.set(-W * 0.25, H + 0.9, 0);
    roofL.rotation.z = roofPitch;
    roofL.castShadow = true;
    roofL.receiveShadow = true;

    const roofR = new THREE.Mesh(
      new THREE.BoxGeometry(roofSlopeW, 0.24, roofSlopeL),
      roofMat
    );
    roofR.position.set(W * 0.25, H + 0.9, 0);
    roofR.rotation.z = -roofPitch;
    roofR.castShadow = true;
    roofR.receiveShadow = true;

    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.28, roofSlopeL), matWoodCrate);
    ridge.position.set(0, H + 1.85, 0);
    g.add(roofL, roofR, ridge);
    raycastMeshes.push(roofL, roofR);

    // Chimney
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.6, 0.75), matDarkConcrete);
    chimney.position.set(W * 0.28, H + 1.9, -D * 0.22);
    g.add(chimney);

    addContactShadow(hx, hy, hz, W + 2.5, D + 2.5);
  };

  // Helper: Realistic Village & Base Streetlamp
  const matLampBulb = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
  const buildStreetLamp = (lx: number, lz: number, rotY = 0) => {
    const ly = getTerrainHeight(lx, lz);
    const g = new THREE.Group();
    g.position.set(lx, ly, lz);
    g.rotation.y = rotY;
    worldGroup.add(g);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 5.2, 8), matSteelDark);
    pole.position.set(0, 2.6, 0);
    pole.castShadow = true;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1.3), matSteelDark);
    arm.position.set(0, 5.15, 0.55);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.54), matSteelDark);
    head.position.set(0, 5.12, 1.15);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.42), matLampBulb);
    bulb.position.set(0, 5.04, 1.15);
    g.add(pole, arm, head, bulb);
  };

  // Helper: Shipping Container
  const buildContainer = (
    cx: number,
    cz: number,
    rotY: number,
    colorIdx: number,
    elevation = 0
  ) => {
    const cy = getTerrainHeight(cx, cz) + elevation;
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    g.rotation.y = rotY;
    worldGroup.add(g);

    const W = 2.6;
    const H = 2.7;
    const D = 6.2;
    const mat = containerMaterials[colorIdx % containerMaterials.length];

    const body = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), mat);
    body.position.set(0, H * 0.5, 0);
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);
    raycastMeshes.push(body);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(W + 0.08, 0.16, D + 0.08), matSteelDark);
    frame.position.set(0, 0.08, 0);
    g.add(frame);
    const roofTrim = new THREE.Mesh(
      new THREE.BoxGeometry(W + 0.08, 0.14, D + 0.08),
      matSteelDark
    );
    roofTrim.position.set(0, H - 0.07, 0);
    g.add(roofTrim);

    if (elevation === 0) addContactShadow(cx, cy, cz, 4.2, 7.8);

    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    const bw = Math.abs(W * cos) + Math.abs(D * sin);
    const bd = Math.abs(W * sin) + Math.abs(D * cos);
    colliders.push({
      minX: cx - bw * 0.5,
      maxX: cx + bw * 0.5,
      minY: cy,
      maxY: cy + H,
      minZ: cz - bd * 0.5,
      maxZ: cz + bd * 0.5,
    });
  };

  // Helper: Watchtower
  const buildWatchtower = (tx: number, tz: number) => {
    const ty = getTerrainHeight(tx, tz);
    const g = new THREE.Group();
    g.position.set(tx, ty, tz);
    worldGroup.add(g);
    const off = new THREE.Vector3(tx, ty, tz);

    const H = 6.5;
    for (const sx of [-1.4, 1.4]) {
      for (const sz of [-1.4, 1.4]) {
        addBox(g, 0.32, H, 0.32, sx, H * 0.5, sz, matSteelDark, true, true, off);
      }
    }
    addBox(g, 3.8, 0.28, 3.8, 0, H, 0, matDarkConcrete, true, true, off);
    addBox(g, 3.8, 1.0, 0.2, 0, H + 0.6, 1.8, matWoodCrate, true, true, off);
    addBox(g, 3.8, 1.0, 0.2, 0, H + 0.6, -1.8, matWoodCrate, true, true, off);
    addBox(g, 0.2, 1.0, 3.6, -1.8, H + 0.6, 0, matWoodCrate, true, true, off);
    addBox(g, 0.2, 1.0, 3.6, 1.8, H + 0.6, 0, matWoodCrate, true, true, off);
    for (const sx of [-1.7, 1.7]) {
      for (const sz of [-1.7, 1.7]) {
        addBox(g, 0.16, 2.4, 0.16, sx, H + 1.3, sz, matSteelDark, false, true, off);
      }
    }
    addBox(g, 4.2, 0.22, 4.2, 0, H + 2.55, 0, containerMaterials[0], false, true, off);
    addContactShadow(tx, ty, tz, 4.8, 4.8);
  };

  // Helper: Cover Wall
  const buildCoverWall = (x: number, z: number, rotY: number, isSandbag = false) => {
    const y = getTerrainHeight(x, z);
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    worldGroup.add(g);

    const W = 3.8;
    const H = 1.25;
    const D = 0.75;
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(W, H, D),
      isSandbag ? matSandbag : matConcrete
    );
    m.position.set(0, H * 0.5, 0);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    raycastMeshes.push(m);

    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    const bw = Math.abs(W * cos) + Math.abs(D * sin);
    const bd = Math.abs(W * sin) + Math.abs(D * cos);
    colliders.push({
      minX: x - bw * 0.5,
      maxX: x + bw * 0.5,
      minY: y,
      maxY: y + H,
      minZ: z - bd * 0.5,
      maxZ: z + bd * 0.5,
    });
  };

  // Helper: Helipad
  const buildHelipad = (hx: number, hz: number) => {
    const hy = getTerrainHeight(hx, hz);
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(7.6, 8.0, 0.18, 24),
      matDarkConcrete
    );
    pad.position.set(hx, hy + 0.09, hz);
    pad.receiveShadow = true;
    worldGroup.add(pad);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(5.8, 6.4, 32),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(hx, hy + 0.2, hz);
    worldGroup.add(ring);

    const hMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const barL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.03, 4.2), hMat);
    barL.position.set(hx - 1.5, hy + 0.21, hz);
    const barR = barL.clone();
    barR.position.x = hx + 1.5;
    const barMid = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.03, 0.65), hMat);
    barMid.position.set(hx, hy + 0.21, hz);
    worldGroup.add(barL, barR, barMid);
  };

  // ========================================================
  // 1. POI: BASE MILITAR ALPHA (0, 35)
  // ========================================================
  buildHangar(-22, 32, Math.PI * 0.5);
  buildHangar(22, 42, -Math.PI * 0.5);
  buildWatchtower(-30, 10);
  buildWatchtower(30, 10);
  buildCoverWall(0, 8, 0, true);
  buildCoverWall(-7, 10, 0.25, false);
  buildCoverWall(7, 10, -0.25, false);
  buildCoverWall(0, 62, 0, true);
  buildContainer(-24, 58, 0.1, 0);
  buildContainer(24, 18, 0.4, 1);
  buildHelipad(0, 36);

  // ========================================================
  // 2. POI: AEROPUERTO MILITAR BRAVO (205, 175)
  // ========================================================
  const ax = 205;
  const az = 175;
  const ay = getTerrainHeight(ax, az);

  // 135m Paved Asphalt Runway
  const runway = new THREE.Mesh(new THREE.BoxGeometry(126, 0.18, 17), matAsphalt);
  runway.position.set(ax, ay + 0.09, az);
  runway.receiveShadow = true;
  worldGroup.add(runway);
  raycastMeshes.push(runway);

  // White Centerline Dashes & Threshold Zebra Stripes
  const lineWhiteMat = new THREE.MeshBasicMaterial({ color: 0xf5f5f4 });
  for (let rxPos = -50; rxPos <= 50; rxPos += 10) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.03, 0.45), lineWhiteMat);
    dash.position.set(ax + rxPos, ay + 0.2, az);
    worldGroup.add(dash);
  }
  for (const endX of [-58, 58]) {
    for (let rzPos = -6; rzPos <= 6; rzPos += 2.4) {
      const zStripe = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.03, 1.0), lineWhiteMat);
      zStripe.position.set(ax + endX, ay + 0.2, az + rzPos);
      worldGroup.add(zStripe);
    }
  }
  // Edge runway beacon lights
  const edgeBlueMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  for (let lx = -58; lx <= 58; lx += 14.5) {
    for (const lz of [-8.8, 8.8]) {
      const lMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.35, 8), edgeBlueMat);
      lMesh.position.set(ax + lx, ay + 0.22, az + lz);
      worldGroup.add(lMesh);
    }
  }

  // Airport Jet Hangars & Helipad
  buildHangar(ax - 24, az - 24, 0, 1.15);
  buildHangar(ax + 12, az - 24, 0, 1.15);
  buildHelipad(ax - 32, az + 24);

  // Air Traffic Control Tower
  const towerX = ax + 38;
  const towerZ = az - 22;
  const towerG = new THREE.Group();
  towerG.position.set(towerX, ay, towerZ);
  worldGroup.add(towerG);
  const tOff = new THREE.Vector3(towerX, ay, towerZ);
  addBox(towerG, 5.2, 11.5, 5.2, 0, 5.75, 0, matConcrete, true, true, tOff);
  addBox(towerG, 7.6, 0.5, 7.6, 0, 11.7, 0, matDarkConcrete, true, true, tOff);
  addBox(towerG, 7.2, 2.8, 7.2, 0, 13.3, 0, matWindowGlass, true, true, tOff);
  addBox(towerG, 8.2, 0.6, 8.2, 0, 15.0, 0, matSteelDark, true, true, tOff);
  const beaconCone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.2, 3.2, 8),
    matSteelDark
  );
  beaconCone.position.set(0, 16.8, 0);
  towerG.add(beaconCone);

  // ========================================================
  // 3. POI: PUESTO RADAR SIERRA (-205, -170)
  // ========================================================
  const rx = -205;
  const rz = -170;
  const ry = getTerrainHeight(rx, rz);
  const radarBase = new THREE.Group();
  radarBase.position.set(rx, ry, rz);
  worldGroup.add(radarBase);

  const rOff = new THREE.Vector3(rx, ry, rz);
  addBox(radarBase, 9.5, 3.2, 7.5, -8, 1.6, 4, matConcrete, true, true, rOff);
  addBox(radarBase, 10.2, 0.4, 8.2, -8, 3.4, 4, matDarkConcrete, true, true, rOff);
  addBox(radarBase, 3.4, 5.5, 3.4, 6, 2.75, -2, matSteelDark, true, true, rOff);

  const radarDish = new THREE.Group();
  radarDish.position.set(6, 5.8, -2);
  radarBase.add(radarDish);
  const dishBowl = new THREE.Mesh(
    new THREE.SphereGeometry(3.2, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.38),
    matConcrete
  );
  dishBowl.rotation.x = Math.PI * 0.68;
  dishBowl.castShadow = true;
  radarDish.add(dishBowl);
  const feedHorn = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 2.2, 8), matSteelDark);
  feedHorn.position.set(0, 0.6, 1.3);
  feedHorn.rotation.x = Math.PI * 0.35;
  radarDish.add(feedHorn);

  buildWatchtower(rx + 14, rz + 12);
  buildCoverWall(rx - 14, rz - 10, 0.5, true);
  buildCoverWall(rx + 2, rz + 14, 0, false);

  // ========================================================
  // 4. POI: DEPÓSITO INDUSTRIAL DELTA (195, -80)
  // ========================================================
  const dx = 195;
  const dz = -80;
  buildContainer(dx - 12, dz - 10, 0, 0);
  buildContainer(dx - 12, dz - 10, 0.04, 1, 2.7);
  buildContainer(dx - 3, dz - 14, Math.PI * 0.5, 2);
  buildContainer(dx + 12, dz - 4, 0.15, 3);
  buildContainer(dx + 16, dz + 8, -0.2, 0);
  buildContainer(dx - 14, dz + 12, Math.PI * 0.48, 2);
  buildCoverWall(dx - 4, dz + 4, 0.3, false);

  const dy = getTerrainHeight(dx, dz);
  for (let i = 0; i < 3; i++) {
    const sx = dx + 20;
    const sz = dz - 18 + i * 7.5;
    const silo = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 2.6, 8.2, 16),
      containerMaterials[3]
    );
    silo.position.set(sx, dy + 4.1, sz);
    silo.castShadow = true;
    silo.receiveShadow = true;
    worldGroup.add(silo);
    raycastMeshes.push(silo);
    colliders.push({
      minX: sx - 2.6,
      maxX: sx + 2.6,
      minY: dy,
      maxY: dy + 8.2,
      minZ: sz - 2.6,
      maxZ: sz + 2.6,
    });
  }

  // ========================================================
  // 5. POI: PUEBLO DEL RÍO (-185, 155) — EXPANDED VILLAGE (7 HOUSES!)
  // ========================================================
  buildTownHouse(-205, 138, 0.15, 0, true);
  buildTownHouse(-182, 134, -0.08, 1, false);
  buildTownHouse(-158, 140, -0.35, 2, false);
  buildTownHouse(-206, 168, 1.5, 3, false);
  buildTownHouse(-162, 172, -1.65, 0, true);
  buildTownHouse(-184, 184, Math.PI, 2, false);
  buildTownHouse(-145, 158, -1.45, 1, false);
  buildCoverWall(-175, 155, 0.2, true);
  buildCoverWall(-148, 132, 1.2, false);
  buildStreetLamp(-194, 146, 0.2);
  buildStreetLamp(-168, 152, -0.4);
  buildStreetLamp(-182, 172, Math.PI);

  // ========================================================
  // 6. POI: ALDEA HORIZONTE (92, -185) — 6 MORE VILLAGE HOUSES!
  // ========================================================
  buildTownHouse(72, -198, 0.1, 2, true);
  buildTownHouse(96, -202, -0.15, 0, false);
  buildTownHouse(118, -194, -0.5, 3, false);
  buildTownHouse(76, -168, 3.0, 1, false);
  buildTownHouse(102, -166, 2.9, 2, true);
  buildTownHouse(122, -172, -1.6, 0, false);
  buildCoverWall(92, -185, 0, true);
  buildStreetLamp(84, -185, 0);
  buildStreetLamp(110, -184, Math.PI);

  // Riverside Hamlet Houses near Central Bridge (-34, -22)
  buildTownHouse(-34, -4, 0.4, 3, false);
  buildTownHouse(-28, -36, 2.8, 1, false);
  buildStreetLamp(-15, 22, 0.5);
  buildStreetLamp(15, 22, -0.5);

  // ========================================================
  // 7. POI: BÚNKER PASO NORTE (15, -245)
  // ========================================================
  const nx = 15;
  const nz = -245;
  const ny = getTerrainHeight(nx, nz);
  const bunkerG = new THREE.Group();
  bunkerG.position.set(nx, ny, nz);
  worldGroup.add(bunkerG);
  const nOff = new THREE.Vector3(nx, ny, nz);
  addBox(bunkerG, 14, 3.4, 2.2, 0, 1.7, -8, matDarkConcrete, true, true, nOff);
  addBox(bunkerG, 2.4, 3.4, 10, -7, 1.7, -3, matDarkConcrete, true, true, nOff);
  addBox(bunkerG, 2.4, 3.4, 10, 7, 1.7, -3, matDarkConcrete, true, true, nOff);
  addBox(bunkerG, 16.5, 0.7, 12.5, 0, 3.75, -3, matConcrete, true, true, nOff);
  buildWatchtower(nx - 16, nz + 4);
  buildWatchtower(nx + 16, nz + 4);
  buildCoverWall(nx - 6, nz + 12, 0.2, true);
  buildCoverWall(nx + 6, nz + 12, -0.2, true);

  // ========================================================
  // 8. INSTANCED PINE FOREST (REALISTIC LAYERED LEAVES), SCRUB TUFTS & BOULDERS
  // ========================================================
  const rng = seededRand(20261210);
  const treeCount = highDetail ? 560 : 380;
  const rockCount = highDetail ? 220 : 140;
  const grassCount = highDetail ? 900 : 420;

  const trunkGeo = new THREE.CylinderGeometry(0.16, 0.44, 4.8, 8);
  trunkGeo.translate(0, 2.4, 0);
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x523c2c,
    map: textures.wood,
    roughness: 0.94,
    metalness: 0.02,
  });
  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  trunkInst.castShadow = highDetail;
  trunkInst.receiveShadow = true;

  // Build layered crossed leaf/needle bough geometry with real UVs for alpha-tested foliageLeaf texture
  const buildFoliageCanopyGeo = (
    yBase: number,
    yTop: number,
    radius: number,
    layers: number
  ): THREE.BufferGeometry => {
    const positions: number[] = [];
    const normals: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    let vOff = 0;

    const pushPlane = (
      x0: number, y0: number, z0: number,
      x1: number, y1: number, z1: number,
      x2: number, y2: number, z2: number,
      x3: number, y3: number, z3: number
    ) => {
      positions.push(x0, y0, z0, x1, y1, z1, x2, y2, z2, x3, y3, z3);
      const ax = x1 - x0, ay = y1 - y0, az = z1 - z0;
      const bx = x2 - x0, by = y2 - y0, bz = z2 - z0;
      const nx = ay * bz - az * by;
      const ny = az * bx - ax * bz;
      const nz = ax * by - ay * bx;
      const len = Math.hypot(nx, ny, nz) || 1;
      for (let k = 0; k < 4; k++) {
        normals.push(nx / len, Math.abs(ny / len) * 0.6 + 0.4, nz / len);
      }
      uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
      indices.push(vOff, vOff + 1, vOff + 2, vOff, vOff + 2, vOff + 3);
      vOff += 4;
    };

    for (let l = 0; l < layers; l++) {
      const t = l / Math.max(1, layers - 1);
      const yBottom = THREE.MathUtils.lerp(yBase, yTop - 1.35, t);
      const yUpper = yBottom + (yTop - yBase) * 0.56;
      const r = radius * (1 - t * 0.44);
      const angBase = l * 0.62;

      // Crossed vertical-angled bough planes + tilted skirt cards
      for (let p = 0; p < 3; p++) {
        const ang = angBase + (p * Math.PI) / 3;
        const c = Math.cos(ang);
        const s = Math.sin(ang);
        pushPlane(
          -c * r, yBottom, -s * r,
          c * r, yBottom, s * r,
          c * r * 0.25, yUpper, s * r * 0.25,
          -c * r * 0.25, yUpper, -s * r * 0.25
        );
      }

      // Drooping radial branch bough disc
      const skirtY = yBottom + 0.35;
      const tipY = yBottom - 0.38;
      const sr = r * 0.96;
      pushPlane(
        -sr, tipY, -sr * 0.7,
        sr, tipY, -sr * 0.7,
        sr * 0.7, skirtY, sr,
        -sr * 0.7, skirtY, sr
      );
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(indices);
    return g;
  };

  const crownGeo1 = buildFoliageCanopyGeo(2.8, 6.8, 2.65, 3);
  const crownGeo2 = buildFoliageCanopyGeo(5.6, 9.2, 1.85, 2);
  const crownMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.foliageLeaf,
    alphaTest: 0.36,
    side: THREE.DoubleSide,
    roughness: 0.84,
    metalness: 0.02,
  });
  const crownInst = new THREE.InstancedMesh(crownGeo1, crownMat, treeCount);
  crownInst.castShadow = highDetail;
  crownInst.receiveShadow = true;

  const crownInst2 = new THREE.InstancedMesh(crownGeo2, crownMat, treeCount);
  crownInst2.castShadow = false;
  crownInst2.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const cColor = new THREE.Color();
  let tIdx = 0;
  let attempts = 0;

  while (tIdx < treeCount && attempts < treeCount * 9) {
    attempts++;
    const x = (rng() - 0.5) * (PLAYABLE_HALF * 2 - 20);
    const z = (rng() - 0.5) * (PLAYABLE_HALF * 2 - 20);

    if (getRiverDistance(x, z) < RIVER_HALF_WIDTH + 6.5) continue;
    if (getRoadFactor(x, z) > 0.1) continue;
    let inPoi = false;
    for (const poi of MAP_POIS) {
      if (Math.hypot(x - poi.x, z - poi.z) < poi.radius + 10) {
        inPoi = true;
        break;
      }
    }
    if (inPoi) continue;
    if (getTerrainSlope(x, z) > 0.85) continue;

    const y = getTerrainHeight(x, z);
    const s = 0.82 + rng() * 0.68;

    dummy.position.set(x, y - 0.15, z);
    dummy.rotation.set((rng() - 0.5) * 0.04, rng() * Math.PI * 2, (rng() - 0.5) * 0.04);
    dummy.scale.set(s, s * (0.92 + rng() * 0.25), s);
    dummy.updateMatrix();

    trunkInst.setMatrixAt(tIdx, dummy.matrix);
    crownInst.setMatrixAt(tIdx, dummy.matrix);
    crownInst2.setMatrixAt(tIdx, dummy.matrix);

    cColor.setHSL(0.28 + (rng() - 0.5) * 0.05, 0.24 + rng() * 0.12, 0.76 + rng() * 0.24);
    crownInst.setColorAt(tIdx, cColor);
    crownInst2.setColorAt(tIdx, cColor.clone().multiplyScalar(1.06));

    colliders.push({
      minX: x - 0.42 * s,
      maxX: x + 0.42 * s,
      minY: y,
      maxY: y + 4.5 * s,
      minZ: z - 0.42 * s,
      maxZ: z + 0.42 * s,
    });

    tIdx++;
  }
  trunkInst.count = tIdx;
  crownInst.count = tIdx;
  crownInst2.count = tIdx;
  trunkInst.instanceMatrix.needsUpdate = true;
  crownInst.instanceMatrix.needsUpdate = true;
  crownInst2.instanceMatrix.needsUpdate = true;
  if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;
  if (crownInst2.instanceColor) crownInst2.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  crownInst.computeBoundingSphere();
  crownInst2.computeBoundingSphere();
  worldGroup.add(trunkInst, crownInst, crownInst2);
  raycastMeshes.push(trunkInst);

  // Low Ground Foliage Shrubs & Meadow Grass Tufts (realistic ground cover)
  const grassGeo = buildFoliageCanopyGeo(0, 1.15, 0.85, 1);
  const grassMat = new THREE.MeshStandardMaterial({
    color: 0xdff0c4,
    map: textures.foliageLeaf,
    alphaTest: 0.4,
    side: THREE.DoubleSide,
    roughness: 0.88,
    metalness: 0.0,
  });
  const grassInst = new THREE.InstancedMesh(grassGeo, grassMat, grassCount);
  grassInst.receiveShadow = true;
  let gIdx = 0;
  for (let i = 0; i < grassCount * 4 && gIdx < grassCount; i++) {
    const x = (rng() - 0.5) * (PLAYABLE_HALF * 2 - 18);
    const z = (rng() - 0.5) * (PLAYABLE_HALF * 2 - 18);
    const rDist = getRiverDistance(x, z);
    if (rDist < RIVER_HALF_WIDTH + 0.8) continue;
    if (getRoadFactor(x, z) > 0.08) continue;
    if (getTerrainSlope(x, z) > 0.72) continue;
    const y = getTerrainHeight(x, z);
    const s = rDist < RIVER_HALF_WIDTH + 5 ? 0.75 + rng() * 0.7 : 0.48 + rng() * 0.65;
    dummy.position.set(x, y - 0.08, z);
    dummy.rotation.set(0, rng() * Math.PI * 2, 0);
    dummy.scale.set(s, s * 0.9, s);
    dummy.updateMatrix();
    grassInst.setMatrixAt(gIdx, dummy.matrix);
    gIdx++;
  }
  grassInst.count = gIdx;
  grassInst.instanceMatrix.needsUpdate = true;
  grassInst.computeBoundingSphere();
  worldGroup.add(grassInst);

  const rockGeo = new THREE.DodecahedronGeometry(1.4, 1);
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x676965,
    map: textures.concrete,
    roughness: 0.92,
    metalness: 0.05,
  });
  const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
  rockInst.castShadow = highDetail;
  rockInst.receiveShadow = true;

  let rIdx = 0;
  for (let i = 0; i < rockCount * 4 && rIdx < rockCount; i++) {
    const x = (rng() - 0.5) * (PLAYABLE_HALF * 2 - 20);
    const z = (rng() - 0.5) * (PLAYABLE_HALF * 2 - 20);
    if (getRiverDistance(x, z) < RIVER_HALF_WIDTH + 4) continue;
    if (getRoadFactor(x, z) > 0.1) continue;
    let nearPoiCenter = false;
    for (const poi of MAP_POIS) {
      if (Math.hypot(x - poi.x, z - poi.z) < poi.radius + 4) {
        nearPoiCenter = true;
        break;
      }
    }
    if (nearPoiCenter) continue;

    const y = getTerrainHeight(x, z);
    const sx = 0.8 + rng() * 1.8;
    const sy = 0.6 + rng() * 1.1;
    const sz = 0.8 + rng() * 1.7;

    dummy.position.set(x, y + sy * 0.35, z);
    dummy.rotation.set(rng() * 0.4, rng() * Math.PI * 2, rng() * 0.4);
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    rockInst.setMatrixAt(rIdx, dummy.matrix);

    const shade = 0.78 + rng() * 0.35;
    cColor.setRGB(shade, shade, shade * 0.98);
    rockInst.setColorAt(rIdx, cColor);

    if (sx > 1.2) {
      colliders.push({
        minX: x - sx * 1.1,
        maxX: x + sx * 1.1,
        minY: y,
        maxY: y + sy * 1.5,
        minZ: z - sz * 1.1,
        maxZ: z + sz * 1.1,
      });
    }
    rIdx++;
  }
  rockInst.count = rIdx;
  rockInst.instanceMatrix.needsUpdate = true;
  if (rockInst.instanceColor) rockInst.instanceColor.needsUpdate = true;
  rockInst.computeBoundingSphere();
  worldGroup.add(rockInst);
  raycastMeshes.push(rockInst);

  // ========================================================
  // 9. VEHICLE SPAWN LOCATIONS (JETS, HELIS, TANKS & CARS)
  // ========================================================
  const vehicleSpawns: VehicleSpawnDef[] = [
    // Right near Base Militar Alpha so player can jump straight into action!
    { uid: 'heli_alpha', kind: 'helicopter', name: 'Helicóptero Táctico H-125', x: 0, z: 36, yaw: Math.PI },
    { uid: 'car_alpha', kind: 'car', name: 'Blindado 4x4 Táctico', x: -11, z: 18, yaw: 0.4 },
    { uid: 'tank_alpha', kind: 'tank', name: 'Tanque de Guerra T-90M', x: 12, z: 54, yaw: -0.6 },
    // Aeropuerto Militar Bravo (Jets + Heli + Car)
    { uid: 'jet_bravo_1', kind: 'jet', name: 'Caza Su-30 Interceptor', x: 170, z: 175, yaw: -Math.PI * 0.5 },
    { uid: 'jet_bravo_2', kind: 'jet', name: 'Caza Su-30 Interceptor', x: 220, z: 175, yaw: -Math.PI * 0.5 },
    { uid: 'heli_bravo', kind: 'helicopter', name: 'Helicóptero Táctico H-125', x: 173, z: 199, yaw: 0 },
    { uid: 'car_bravo', kind: 'car', name: 'Blindado 4x4 Táctico', x: 244, z: 158, yaw: Math.PI * 0.8 },
    // Tank & Car at Pueblo del Río / Aldea Horizonte / Búnker Norte
    { uid: 'car_pueblo', kind: 'car', name: 'Blindado 4x4 Táctico', x: -170, z: 152, yaw: 1.2 },
    { uid: 'tank_norte', kind: 'tank', name: 'Tanque de Guerra T-90M', x: 15, z: -222, yaw: 0.1 },
    { uid: 'car_aldea', kind: 'car', name: 'Blindado 4x4 Táctico', x: 92, z: -182, yaw: 2.2 },
  ];

  // ========================================================
  // 10. SCATTERED WEAPON DROPS, AMMO & MEDKITS ACROSS MAP
  // ========================================================
  const spawnPickup = (
    uid: string,
    kind: 'weapon' | 'ammo' | 'medkit' | 'armor',
    x: number,
    z: number,
    weaponId?: WeaponId
  ) => {
    const y = getTerrainHeight(x, z);
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const crate = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.52, 0.72),
      kind === 'medkit'
        ? new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.5, metalness: 0.15 })
        : kind === 'armor'
        ? new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.55, metalness: 0.35 })
        : matOliveTruck
    );
    crate.position.set(0, 0.26, 0);
    crate.castShadow = true;
    crate.receiveShadow = true;
    group.add(crate);

    const band = new THREE.Mesh(
      new THREE.BoxGeometry(1.19, 0.08, 0.76),
      kind === 'medkit'
        ? new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 })
        : matSteelDark
    );
    band.position.set(0, 0.45, 0);
    group.add(band);

    const floatObj = new THREE.Group();
    floatObj.position.set(0, 0.92, 0);
    group.add(floatObj);

    let beaconColor = 0xf59e0b;
    if (kind === 'weapon' && weaponId) {
      const built = buildWeaponModel(weaponId, textures.wood, textures.gunMetal);
      built.group.scale.setScalar(1.45);
      built.group.rotation.y = Math.PI * 0.5;
      floatObj.add(built.group);
      beaconColor = new THREE.Color(WEAPON_DEFS[weaponId].colorAccent).getHex();
    } else if (kind === 'ammo') {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.32, 0.28),
        new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45, metalness: 0.5 })
      );
      floatObj.add(box);
      beaconColor = 0xfbbf24;
    } else if (kind === 'medkit') {
      const cross1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.14, 0.14),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x7f1d1d })
      );
      const cross2 = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.4, 0.14),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x7f1d1d })
      );
      floatObj.add(cross1, cross2);
      beaconColor = 0xef4444;
    } else {
      const plate = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.44, 0.12),
        new THREE.MeshStandardMaterial({ color: 0x3b82f6, metalness: 0.5, roughness: 0.35 })
      );
      floatObj.add(plate);
      beaconColor = 0x38bdf8;
    }

    const beaconMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.22, 6.5, 10, 1, true),
      new THREE.MeshBasicMaterial({
        color: beaconColor,
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    beaconMesh.position.set(0, 3.5, 0);
    group.add(beaconMesh);

    addContactShadow(x, y, z, 1.8, 1.4);
    worldGroup.add(group);

    pickups.push({
      uid,
      kind,
      weaponId,
      x,
      y,
      z,
      group,
      floatObj,
      beaconMesh,
      active: true,
      respawnTimer: 0,
    });
  };

  const weaponSpawns: Array<[WeaponId, number, number]> = [
    ['plasma', 3.5, 12.5],
    ['scar', -3.5, 12.5],
    ['deagle', 0, 14.5],
    ['mp5', 8.5, 22],
    ['thompson', -8.5, 24],
    ['groza', 6.2, 29],
    ['an94', -6.2, 29],
    ['m1887', -6.2, 43],
    ['p90', 6.2, 43],
    ['svd', 0, 49],
    ['mp40', -11, 52],
    ['ump', 2.5, 55],
    ['m4a1', -14, 16],
    ['woodpecker', -50, -32],
    ['winchester', 85, -18],
    ['ac80', 98, -178],
    ['m590', 48, 64],
    ['mag7', 196, 154],
    ['msr700', -195, -162],
    ['ac80', -212, -172],
    ['mp5', -192, -178],
    ['plasma', -208, -152],
    ['m249', 190, -78],
    ['m1014', 206, -92],
    ['mag7', 184, -68],
    ['scar', 192, -60],
    ['ak47', -178, 150],
    ['spas12', -192, 162],
    ['m590', -164, 160],
    ['thompson', -182, 174],
    ['woodpecker', 15, -238],
    ['svd', 28, -252],
    ['groza', 4, -250],
    ['m1014', 86, -190],
  ];

  weaponSpawns.forEach(([wId, wx, wz], i) => {
    spawnPickup(`wpn_${i}_${wId}`, 'weapon', wx, wz, wId);
  });

  const supplySpawns: Array<['ammo' | 'medkit' | 'armor', number, number]> = [
    ['ammo', 5, 30],
    ['armor', -5, 42],
    ['medkit', 14, 34],
    ['ammo', -200, -165],
    ['medkit', -210, -158],
    ['ammo', 198, -82],
    ['armor', 188, -86],
    ['medkit', -172, 152],
    ['ammo', -188, 162],
    ['medkit', 15, -242],
    ['armor', 24, -240],
    ['medkit', 94, -180],
    ['ammo', 202, 155],
    ['armor', 214, 155],
  ];

  supplySpawns.forEach(([kind, sx, sz], i) => {
    spawnPickup(`sup_${i}_${kind}`, kind, sx, sz);
  });

  const findNearestOpening = (x: number, y: number, z: number): InteractiveOpening | null => {
    let best: InteractiveOpening | null = null;
    let bestDist = 2.95;
    for (const op of openings) {
      const d = Math.hypot(op.x - x, op.z - z);
      if (d < bestDist && Math.abs(op.y - y) < 2.6) {
        bestDist = d;
        best = op;
      }
    }
    return best;
  };

  const toggleOpening = (uid: string): InteractiveOpening | null => {
    const op = openings.find((o) => o.uid === uid);
    if (!op) return null;
    op.isOpen = !op.isOpen;
    if (op.collider) {
      op.collider.disabled = op.isOpen;
    }
    return op;
  };

  const updateOpenings = (dt: number) => {
    const rate = 6.5;
    for (const op of openings) {
      const target = op.isOpen ? 1 : 0;
      if (Math.abs(op.progress - target) > 0.002) {
        op.progress = THREE.MathUtils.damp(op.progress, target, rate, dt);
        op.pivot.rotation.y = THREE.MathUtils.lerp(op.closedAngle, op.openAngle, op.progress);
      }
    }
  };

  const dispose = () => {
    worldGroup.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry.dispose();
        if (Array.isArray(m.material)) {
          m.material.forEach((mat) => mat.dispose());
        } else {
          m.material.dispose();
        }
      }
    });
  };

  return {
    worldGroup,
    colliders,
    raycastMeshes,
    pickups,
    openings,
    findNearestOpening,
    toggleOpening,
    updateOpenings,
    vehicleSpawns,
    radarDish,
    waterMesh,
    dispose,
  };
}
