import * as THREE from 'three';

export const WORLD_SIZE = 960; // 960m x 960m total terrain
export const PLAYABLE_HALF = 375; // 750m x 750m playable open-world sector
export const WATER_LEVEL_Y = -0.35;

export interface POIDef {
  id: string;
  name: string;
  x: number;
  z: number;
  plateauHeight: number;
  radius: number;
  blendRadius: number;
}

export interface BridgeDef {
  id: string;
  name: string;
  z: number;
  centerX: number;
  length: number;
  width: number;
  deckY: number;
}

export const MAP_POIS: POIDef[] = [
  {
    id: 'alpha',
    name: 'Base Militar Alpha',
    x: 0,
    z: 35,
    plateauHeight: 2.2,
    radius: 44,
    blendRadius: 72,
  },
  {
    id: 'aeropuerto',
    name: 'Aeropuerto Militar Bravo',
    x: 205,
    z: 175,
    plateauHeight: 2.6,
    radius: 74,
    blendRadius: 108,
  },
  {
    id: 'sierra',
    name: 'Puesto Radar Sierra',
    x: -205,
    z: -170,
    plateauHeight: 20.0,
    radius: 32,
    blendRadius: 65,
  },
  {
    id: 'delta',
    name: 'Depósito Industrial Delta',
    x: 195,
    z: -80,
    plateauHeight: 3.5,
    radius: 44,
    blendRadius: 74,
  },
  {
    id: 'ruinas',
    name: 'Pueblo del Río',
    x: -185,
    z: 155,
    plateauHeight: 2.4,
    radius: 52,
    blendRadius: 82,
  },
  {
    id: 'aldea',
    name: 'Aldea Horizonte',
    x: 92,
    z: -185,
    plateauHeight: 3.8,
    radius: 44,
    blendRadius: 72,
  },
  {
    id: 'norte',
    name: 'Búnker Paso Norte',
    x: 15,
    z: -245,
    plateauHeight: 9.0,
    radius: 36,
    blendRadius: 65,
  },
];

/** Winding natural river center X coordinate as a function of Z */
export function getRiverCenterX(z: number): number {
  return -72 + Math.sin(z * 0.0115) * 44 + Math.cos(z * 0.005) * 14;
}

export const RIVER_HALF_WIDTH = 13.5;

export const BRIDGE_DEFS: BridgeDef[] = [
  {
    id: 'bridge_south',
    name: 'Puente Sur del Río',
    z: 105,
    centerX: getRiverCenterX(105),
    length: 44,
    width: 9.2,
    deckY: 2.35,
  },
  {
    id: 'bridge_center',
    name: 'Puente Central Valle',
    z: -18,
    centerX: getRiverCenterX(-18),
    length: 44,
    width: 9.2,
    deckY: 2.35,
  },
  {
    id: 'bridge_north',
    name: 'Puente Norte Sierra',
    z: -162,
    centerX: getRiverCenterX(-162),
    length: 44,
    width: 9.2,
    deckY: 2.65,
  },
];

// Tactical road segments connecting POIs, Villages, Bridges & Airport
export const ROAD_SEGMENTS: Array<[number, number, number, number]> = [
  [0, 35, BRIDGE_DEFS[0].centerX + 20, 105], // Alpha -> Puente Sur East
  [BRIDGE_DEFS[0].centerX - 20, 105, -185, 155], // Puente Sur West -> Pueblo del Río
  [0, 35, 205, 175], // Alpha -> Aeropuerto Militar Bravo
  [0, 35, 195, -80], // Alpha -> Delta
  [0, 35, BRIDGE_DEFS[1].centerX + 20, -18], // Alpha -> Puente Central
  [BRIDGE_DEFS[1].centerX - 20, -18, -185, 155], // Puente Central -> Pueblo
  [0, 35, 92, -185], // Alpha -> Aldea Horizonte
  [92, -185, 195, -80], // Aldea -> Delta
  [92, -185, 15, -245], // Aldea -> Bunker Norte
  [15, -245, BRIDGE_DEFS[2].centerX + 20, -162], // Bunker Norte -> Puente Norte
  [BRIDGE_DEFS[2].centerX - 20, -162, -205, -170], // Puente Norte -> Radar Sierra
];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function distToSegment(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number
): number {
  const vx = bx - ax;
  const vz = bz - az;
  const wx = px - ax;
  const wz = pz - az;
  const lenSq = vx * vx + vz * vz;
  const t = lenSq > 0 ? Math.max(0, Math.min(1, (wx * vx + wz * vz) / lenSq)) : 0;
  const cx = ax + t * vx;
  const cz = az + t * vz;
  return Math.hypot(px - cx, pz - cz);
}

export function getRiverDistance(x: number, z: number): number {
  return Math.abs(x - getRiverCenterX(z));
}

export function getRoadFactor(x: number, z: number): number {
  let minDist = 9999;
  for (const [ax, az, bx, bz] of ROAD_SEGMENTS) {
    const d = distToSegment(x, z, ax, az, bx, bz);
    if (d < minDist) minDist = d;
  }
  return 1 - smoothstep(3.4, 7.2, minDist);
}

function rawNoiseHeight(x: number, z: number): number {
  const macro =
    Math.sin(x * 0.009) * Math.cos(z * 0.0085) * 10.5 +
    Math.sin((x + z) * 0.0055) * 7.2;
  const ridge = Math.abs(Math.sin(x * 0.015 - z * 0.011)) * 6.0 - 1.8;
  const micro =
    Math.sin(x * 0.045) * Math.cos(z * 0.048) * 1.2 +
    Math.cos(x * 0.09 + z * 0.07) * 0.4;

  let h = macro + ridge + micro + 2.6;

  // Natural perimeter mountain ring outside playable radius
  const radial = Math.max(Math.abs(x), Math.abs(z));
  if (radial > PLAYABLE_HALF - 10) {
    const rim = smoothstep(PLAYABLE_HALF - 10, WORLD_SIZE * 0.5, radial);
    h += rim * 48 + Math.sin(x * 0.06) * Math.cos(z * 0.06) * rim * 10;
  }

  return h;
}

export function getTerrainHeight(x: number, z: number): number {
  let h = rawNoiseHeight(x, z);

  // Blend POI plateaus cleanly
  for (const poi of MAP_POIS) {
    const d = Math.hypot(x - poi.x, z - poi.z);
    if (d < poi.blendRadius) {
      const w = 1 - smoothstep(poi.radius, poi.blendRadius, d);
      h = h * (1 - w) + poi.plateauHeight * w;
    }
  }

  // Smoothly carve winding river valley & riverbed
  const riverDist = getRiverDistance(x, z);
  if (riverDist < 28) {
    // Riverbank plateau near bridges so approaches match deck height
    let bridgeWeight = 0;
    let bridgeDeck = 2.35;
    for (const br of BRIDGE_DEFS) {
      const dz = Math.abs(z - br.z);
      if (dz < 16 && riverDist > 12) {
        const bw = (1 - smoothstep(6, 16, dz)) * (1 - smoothstep(18, 28, riverDist));
        if (bw > bridgeWeight) {
          bridgeWeight = bw;
          bridgeDeck = br.deckY - 0.15;
        }
      }
    }

    const bankFlatten = 1 - smoothstep(14, 28, riverDist);
    h = h * (1 - bankFlatten * 0.85) + 1.85 * (bankFlatten * 0.85);

    if (bridgeWeight > 0.01) {
      h = h * (1 - bridgeWeight) + bridgeDeck * bridgeWeight;
    }

    if (riverDist < RIVER_HALF_WIDTH + 4.5) {
      const bedFactor = 1 - smoothstep(7.5, RIVER_HALF_WIDTH + 4.5, riverDist);
      const bedDepth = -2.6 + Math.sin(x * 0.25) * 0.25;
      h = h * (1 - bedFactor) + bedDepth * bedFactor;
    }
  }

  // Smooth micro bumps on roads
  const road = getRoadFactor(x, z);
  if (road > 0.01 && riverDist > RIVER_HALF_WIDTH + 2) {
    const avg =
      (rawNoiseHeight(x + 6, z) +
        rawNoiseHeight(x - 6, z) +
        rawNoiseHeight(x, z + 6) +
        rawNoiseHeight(x, z - 6)) *
      0.25;
    h = h * (1 - road * 0.22) + avg * (road * 0.22);
  }

  return h;
}

export function getTerrainSlope(x: number, z: number): number {
  const eps = 1.5;
  const hx1 = getTerrainHeight(x + eps, z);
  const hx2 = getTerrainHeight(x - eps, z);
  const hz1 = getTerrainHeight(x, z + eps);
  const hz2 = getTerrainHeight(x, z - eps);
  const dx = (hx1 - hx2) / (2 * eps);
  const dz = (hz1 - hz2) / (2 * eps);
  return Math.sqrt(dx * dx + dz * dz);
}

export function getNearestPoiName(x: number, z: number): string {
  if (getRiverDistance(x, z) < 18) {
    for (const br of BRIDGE_DEFS) {
      if (Math.abs(z - br.z) < 18) return br.name;
    }
    return 'Río Valle Horizonte';
  }
  let best = 'Sector Abierto — Valle Central';
  let bestDist = 9999;
  for (const poi of MAP_POIS) {
    const d = Math.hypot(x - poi.x, z - poi.z);
    if (d < poi.blendRadius + 18 && d < bestDist) {
      bestDist = d;
      best = poi.name;
    }
  }
  return best;
}

export function buildTerrainMesh(
  detailTex: THREE.CanvasTexture,
  highDetail: boolean
): { mesh: THREE.Mesh; material: THREE.MeshStandardMaterial } {
  const segments = highDetail ? 220 : 150;
  const geo = new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE, segments, segments);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const cGrass = new THREE.Color(0x4b6137);
  const cLush = new THREE.Color(0x3a4f2b);
  const cSand = new THREE.Color(0x9a8b68);
  const cDirt = new THREE.Color(0x6b5c46);
  const cRock = new THREE.Color(0x5b5d5a);
  const cRoad = new THREE.Color(0x4a4946);
  const cTmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = getTerrainHeight(x, z);
    pos.setY(i, y);

    const slope = getTerrainSlope(x, z);
    const road = getRoadFactor(x, z);
    const riverDist = getRiverDistance(x, z);

    const n = (Math.sin(x * 0.03) * Math.cos(z * 0.03) + 1) * 0.5;
    cTmp.copy(cGrass).lerp(cLush, n);

    // Riverbank sand / gravel transition
    if (riverDist < RIVER_HALF_WIDTH + 6) {
      const shore = 1 - smoothstep(RIVER_HALF_WIDTH - 2, RIVER_HALF_WIDTH + 6, riverDist);
      cTmp.lerp(cSand, shore * 0.92);
    }

    if (y < 1.8 && riverDist >= RIVER_HALF_WIDTH + 4) {
      cTmp.lerp(cDirt, smoothstep(1.8, -0.8, y) * 0.55);
    }

    const rockFactor = Math.max(
      smoothstep(0.45, 1.05, slope),
      smoothstep(16, 36, y) * 0.85
    );
    cTmp.lerp(cRock, Math.min(1, rockFactor));

    if (road > 0.05 && riverDist > RIVER_HALF_WIDTH + 1.5) {
      cTmp.lerp(cRoad, road * 0.92);
    }

    // Concrete / Asphalt aprons inside Alpha, Delta & Airport Bravo
    const dAlpha = Math.hypot(x - 0, z - 35);
    if (dAlpha < 38) {
      cTmp.lerp(cRoad, (1 - smoothstep(28, 38, dAlpha)) * 0.88);
    }
    const dDelta = Math.hypot(x - 195, z + 80);
    if (dDelta < 38) {
      cTmp.lerp(cRoad, (1 - smoothstep(30, 38, dDelta)) * 0.85);
    }
    const dAirport = Math.hypot(x - 205, z - 175);
    if (dAirport < 72) {
      cTmp.lerp(cRoad, (1 - smoothstep(56, 72, dAirport)) * 0.92);
    }

    colors[i * 3] = cTmp.r;
    colors[i * 3 + 1] = cTmp.g;
    colors[i * 3 + 2] = cTmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: detailTex,
    roughness: 0.9,
    metalness: 0.04,
  });

  const mesh = new THREE.Mesh(geo, material);
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  mesh.name = 'open_world_terrain';

  return { mesh, material };
}
