import * as THREE from 'three';
import { VehicleKind } from '../types/game';
import { ProceduralTextureSet } from './textures';
import { getTerrainHeight, PLAYABLE_HALF, WATER_LEVEL_Y } from './terrain';
import { BoxCollider, VehicleSpawnDef } from './worldBuilder';

export interface DoorPivotDef {
  pivot: THREE.Object3D;
  axis: 'x' | 'y' | 'z';
  closedAngle: number;
  openAngle: number;
}

export interface VehicleEntity {
  uid: string;
  kind: VehicleKind;
  name: string;
  group: THREE.Group;
  bodyTilt: THREE.Group;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  yaw: number;
  pitch: number;
  roll: number;
  speed: number;
  hullHp: number;
  maxHullHp: number;
  missiles: number;
  maxMissiles: number;
  missileCooldown: number;
  gunCooldown: number;
  turretYaw: number;
  // Animated subparts
  mainRotor?: THREE.Object3D;
  tailRotor?: THREE.Object3D;
  turret?: THREE.Object3D;
  cannonPivot?: THREE.Object3D;
  wheels: THREE.Object3D[];
  afterburners: THREE.Mesh[];
  doorPivots: DoorPivotDef[];
  doorOpenProgress: number;
  doorHoldTimer: number;
  muzzlePoint: THREE.Object3D;
  grounded: boolean;
}

export interface CombatDroneEntity {
  active: boolean;
  group: THREE.Group;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  yaw: number;
  pitch: number;
  rotors: THREE.Object3D[];
  muzzlePoint: THREE.Object3D;
  missiles: number;
  maxMissiles: number;
  missileCooldown: number;
  gunCooldown: number;
  hullHp: number;
  maxHullHp: number;
}

export interface ActiveMissile {
  mesh: THREE.Group;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  blastRadius: number;
  damage: number;
  sourceLabel: string;
}

export interface ShockwaveEffect {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  maxScale: number;
}

function buildHelicopterMesh(textures: ProceduralTextureSet) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const matBlack = new THREE.MeshStandardMaterial({
    color: 0x1a1d22,
    map: textures.gunMetal,
    roughness: 0.42,
    metalness: 0.62,
  });
  const matGlass = new THREE.MeshStandardMaterial({
    color: 0x13202b,
    roughness: 0.12,
    metalness: 0.85,
  });
  const matMetal = new THREE.MeshStandardMaterial({
    color: 0x3b4048,
    roughness: 0.35,
    metalness: 0.82,
  });

  // Aerodynamic matte-black fuselage (aligned -Z forward)
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.45, 4.4), matBlack);
  hull.position.set(0, 1.35, 0.2);
  hull.castShadow = true;
  hull.receiveShadow = true;
  body.add(hull);

  // Tapered curved nose & panoramic cockpit glass
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.95, 14, 12), matBlack);
  nose.scale.set(0.9, 0.78, 1.55);
  nose.position.set(0, 1.18, -2.05);
  nose.castShadow = true;
  body.add(nose);

  const cockpitGlass = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.85, 1.75), matGlass);
  cockpitGlass.position.set(0, 1.52, -1.65);
  cockpitGlass.rotation.x = 0.28;
  body.add(cockpitGlass);

  // Overhead turbine cowling + twin side exhaust pipes
  const cowling = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.62, 2.3), matBlack);
  cowling.position.set(0, 2.25, 0.45);
  cowling.castShadow = true;
  body.add(cowling);

  for (const sx of [-0.45, 0.45]) {
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.75, 10), matMetal);
    exhaust.rotation.x = Math.PI * 0.5;
    exhaust.position.set(sx, 2.22, 1.75);
    body.add(exhaust);
  }

  // Slender Tail Boom + Horizontal Stabilizers + Vertical Fin
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.38, 5.2, 10), matBlack);
  boom.rotation.x = Math.PI * 0.5;
  boom.position.set(0, 1.55, 4.5);
  boom.castShadow = true;
  body.add(boom);

  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.55, 0.85), matBlack);
  fin.position.set(0, 2.05, 6.85);
  fin.rotation.x = 0.25;
  body.add(fin);

  const hStab = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.45), matBlack);
  hStab.position.set(0, 1.52, 5.95);
  body.add(hStab);

  // Tubular Landing Skids
  for (const sx of [-0.95, 0.95]) {
    const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 4.1, 8), matBlack);
    skid.rotation.x = Math.PI * 0.5;
    skid.position.set(sx, 0.12, -0.15);
    body.add(skid);

    for (const sz of [-1.0, 0.9]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.95, 8), matBlack);
      strut.position.set(sx * 0.85, 0.55, sz);
      strut.rotation.z = sx > 0 ? 0.22 : -0.22;
      body.add(strut);
    }
  }

  // Twin side Rocket / Minigun Pods
  for (const sx of [-1.15, 1.15]) {
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.45), matMetal);
    pylon.position.set(sx * 0.85, 1.05, -0.3);
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.45, 10), matBlack);
    pod.rotation.x = Math.PI * 0.5;
    pod.position.set(sx, 1.0, -0.4);
    body.add(pylon, pod);
  }

  const matInterior = new THREE.MeshStandardMaterial({ color: 0x0f1115, roughness: 0.8 });

  // Openable Side Cabin Doors (Left & Right hinged forward) + Interior Cockpit Seats
  const doorPivots: DoorPivotDef[] = [];
  for (const sx of [-1, 1]) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.65, 0.42), matInterior);
    seat.position.set(sx * 0.42, 1.15, -0.5);
    body.add(seat);

    const doorPivot = new THREE.Group();
    doorPivot.position.set(sx * 0.89, 1.38, -0.82);
    body.add(doorPivot);

    const lowerPanel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 1.18), matBlack);
    lowerPanel.position.set(0, -0.22, 0.59);
    const doorWin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.46, 1.05), matGlass);
    doorWin.position.set(0, 0.34, 0.59);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.04, 0.16), matMetal);
    handle.position.set(sx * 0.02, -0.02, 0.98);
    doorPivot.add(lowerPanel, doorWin, handle);

    doorPivots.push({
      pivot: doorPivot,
      axis: 'y',
      closedAngle: 0,
      openAngle: sx * 1.18,
    });
  }

  // Main 3-Blade Rotor
  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, 2.75, 0.15);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.48, 10), matMetal);
  mast.position.set(0, -0.18, 0);
  mainRotor.add(mast);
  for (let i = 0; i < 3; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 5.2), matBlack);
    blade.position.set(0, 0.04, 0);
    const pivot = new THREE.Group();
    pivot.rotation.y = (i * Math.PI * 2) / 3;
    blade.position.z = 2.5;
    pivot.add(blade);
    mainRotor.add(pivot);
  }
  body.add(mainRotor);

  // Tail Rotor
  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.22, 1.68, 6.9);
  for (let i = 0; i < 2; i++) {
    const tb = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.35, 0.13), matBlack);
    tb.rotation.x = (i * Math.PI) / 2;
    tailRotor.add(tb);
  }
  body.add(tailRotor);

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0.9, -3.5);
  body.add(muzzlePoint);

  return { root, body, mainRotor, tailRotor, doorPivots, muzzlePoint };
}

function buildFighterJetMesh(textures: ProceduralTextureSet) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const matCamoLight = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    map: textures.concrete,
    roughness: 0.45,
    metalness: 0.35,
  });
  const matCamoMid = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.5,
    metalness: 0.35,
  });
  const matCanopy = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.08,
    metalness: 0.92,
  });
  const matNozzle = new THREE.MeshStandardMaterial({
    color: 0x1e2229,
    map: textures.gunMetal,
    roughness: 0.3,
    metalness: 0.88,
  });
  const matAfterburner = new THREE.MeshBasicMaterial({
    color: 0xf97316,
    transparent: true,
    opacity: 0.85,
  });

  // Main fuselage (-Z forward)
  const fuselage = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.05, 8.8), matCamoLight);
  fuselage.position.set(0, 1.25, 0);
  fuselage.castShadow = true;
  body.add(fuselage);

  // Sharp Fighter Nose Cone
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.68, 3.6, 12), matCamoLight);
  nose.rotation.x = -Math.PI * 0.5;
  nose.position.set(0, 1.18, -6.1);
  nose.castShadow = true;
  body.add(nose);

  // Cockpit Interior Tub, Ejection Seat & Rear-Hinged Openable Bubble Canopy
  const cockpitTub = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.25, 2.3),
    new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.75 })
  );
  cockpitTub.position.set(0, 1.72, -2.5);
  const ejectionSeat = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.75, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.7 })
  );
  ejectionSeat.position.set(0, 1.98, -1.85);
  body.add(cockpitTub, ejectionSeat);

  const canopyPivot = new THREE.Group();
  canopyPivot.position.set(0, 1.76, -1.05);
  body.add(canopyPivot);

  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.65, 14, 10), matCanopy);
  canopy.scale.set(0.85, 0.72, 2.35);
  canopy.position.set(0, 0.04, -1.45);
  const canopyFrame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 2.85), matNozzle);
  canopyFrame.position.set(0, -0.02, -1.45);
  canopyPivot.add(canopy, canopyFrame);

  const doorPivots: DoorPivotDef[] = [
    {
      pivot: canopyPivot,
      axis: 'x',
      closedAngle: 0,
      openAngle: 0.68,
    },
  ];

  // Swept Delta Main Wings
  for (const sx of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.14, 3.4), matCamoMid);
    wing.position.set(sx * 2.55, 1.18, 0.9);
    wing.rotation.y = sx * 0.46;
    wing.castShadow = true;
    body.add(wing);

    // Forward Canards
    const canard = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.09, 1.05), matCamoLight);
    canard.position.set(sx * 1.3, 1.24, -2.1);
    canard.rotation.y = sx * 0.42;
    body.add(canard);

    // Under-wing Missile Rails & Sidewinder Missiles
    const missile = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 2.0, 8),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
    );
    missile.rotation.x = Math.PI * 0.5;
    missile.position.set(sx * 2.8, 0.96, 0.9);
    body.add(missile);

    // Twin Vertical Tail Fins with Tricolor Insignia (Yellow / Blue / Red)
    const tailBase = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.15, 1.65), matCamoLight);
    tailBase.position.set(sx * 1.02, 2.28, 3.65);
    tailBase.rotation.z = -sx * 0.18;
    tailBase.castShadow = true;
    body.add(tailBase);

    const stripeY = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.55, 1.35),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    stripeY.position.set(sx * 1.02, 2.5, 3.65);
    stripeY.rotation.z = -sx * 0.18;
    const stripeB = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.45, 1.2),
      new THREE.MeshBasicMaterial({ color: 0x1d4ed8 })
    );
    stripeB.position.set(sx * 1.02, 2.05, 3.65);
    stripeB.rotation.z = -sx * 0.18;
    const stripeR = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.45, 1.05),
      new THREE.MeshBasicMaterial({ color: 0xdc2626 })
    );
    stripeR.position.set(sx * 1.02, 2.95, 3.72);
    stripeR.rotation.z = -sx * 0.18;
    body.add(stripeY, stripeB, stripeR);
  }

  // Twin Jet Exhaust Nozzles + Afterburner Glow Cones
  const afterburners: THREE.Mesh[] = [];
  for (const sx of [-0.52, 0.52]) {
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 1.2, 12), matNozzle);
    nozzle.rotation.x = Math.PI * 0.5;
    nozzle.position.set(sx, 1.2, 4.75);
    body.add(nozzle);

    const burner = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.9, 10), matAfterburner);
    burner.rotation.x = Math.PI * 0.5;
    burner.position.set(sx, 1.2, 6.2);
    burner.visible = false;
    body.add(burner);
    afterburners.push(burner);
  }

  // Tricycle Landing Skids/Wheels
  const matWheel = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  for (const [wx, wz] of [
    [0, -3.5],
    [-1.1, 1.2],
    [1.1, 1.2],
  ]) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.75, 8), matNozzle);
    strut.position.set(wx, 0.52, wz);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.18, 12), matWheel);
    wheel.rotation.z = Math.PI * 0.5;
    wheel.position.set(wx, 0.28, wz);
    body.add(strut, wheel);
  }

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 1.05, -7.8);
  body.add(muzzlePoint);

  return { root, body, afterburners, doorPivots, muzzlePoint };
}

function buildWarTankMesh(textures: ProceduralTextureSet) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const matArmorGreen = new THREE.MeshStandardMaterial({
    color: 0x4b6b33,
    map: textures.concrete,
    roughness: 0.58,
    metalness: 0.28,
  });
  const matTrack = new THREE.MeshStandardMaterial({
    color: 0x1d1f21,
    map: textures.gunMetal,
    roughness: 0.85,
    metalness: 0.35,
  });

  // Lower & Sloped Upper Hull
  const hull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.98, 6.4), matArmorGreen);
  hull.position.set(0, 1.02, 0);
  hull.castShadow = true;
  hull.receiveShadow = true;
  body.add(hull);

  const glacis = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.55, 1.65), matArmorGreen);
  glacis.position.set(0, 1.15, -2.95);
  glacis.rotation.x = 0.42;
  body.add(glacis);

  // Armored Track Sponsons & 6 Road Wheels per side
  const wheels: THREE.Object3D[] = [];
  const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.46, 14);
  wheelGeo.rotateZ(Math.PI * 0.5);
  for (const sx of [-1.62, 1.62]) {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 6.6), matArmorGreen);
    skirt.position.set(sx, 0.92, 0);
    skirt.castShadow = true;
    body.add(skirt);

    const track = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.82, 6.45), matTrack);
    track.position.set(sx, 0.46, 0);
    body.add(track);

    for (let w = 0; w < 6; w++) {
      const wheel = new THREE.Mesh(wheelGeo, matArmorGreen);
      wheel.position.set(sx * 1.02, 0.44, -2.35 + w * 0.94);
      body.add(wheel);
      wheels.push(wheel);
    }
  }

  // Rotating 360° Turret + Reactive Armor Cheeks
  const turret = new THREE.Group();
  turret.position.set(0, 1.65, 0.25);
  body.add(turret);

  const turretBody = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.88, 3.0), matArmorGreen);
  turretBody.position.set(0, 0.38, 0.2);
  turretBody.castShadow = true;
  turret.add(turretBody);

  const bustle = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.68, 1.35), matArmorGreen);
  bustle.position.set(0, 0.42, 1.85);
  turret.add(bustle);

  // Commander cupola + Openable Armored Hatch Lid + roof MG + whip antenna
  const cupola = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.28, 12), matArmorGreen);
  cupola.position.set(0.55, 0.92, 0.2);
  const hatchWell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.06, 12),
    new THREE.MeshStandardMaterial({ color: 0x0d0f12, roughness: 0.9 })
  );
  hatchWell.position.set(0.55, 1.05, 0.2);
  const hatchPivot = new THREE.Group();
  hatchPivot.position.set(0.55, 1.08, 0.56);
  const hatchLid = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 12), matArmorGreen);
  hatchLid.position.set(0, 0.02, -0.36);
  hatchPivot.add(hatchLid);
  const mg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.25, 8), matTrack);
  mg.rotation.x = Math.PI * 0.5;
  mg.position.set(0.55, 1.15, -0.45);
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.025, 2.2, 6), matTrack);
  antenna.position.set(-0.75, 1.85, 1.7);
  antenna.rotation.x = 0.14;
  turret.add(cupola, hatchWell, hatchPivot, mg, antenna);

  const doorPivots: DoorPivotDef[] = [
    {
      pivot: hatchPivot,
      axis: 'x',
      closedAngle: 0,
      openAngle: 1.65,
    },
  ];

  // Long 120mm Smoothbore Main Cannon
  const cannonPivot = new THREE.Group();
  cannonPivot.position.set(0, 0.42, -1.25);
  turret.add(cannonPivot);

  const mantlet = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.52, 0.65), matArmorGreen);
  cannonPivot.add(mantlet);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 4.9, 12), matArmorGreen);
  barrel.rotation.x = Math.PI * 0.5;
  barrel.position.set(0, 0, -2.55);
  barrel.castShadow = true;
  cannonPivot.add(barrel);

  const evacuator = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.68, 12), matArmorGreen);
  evacuator.rotation.x = Math.PI * 0.5;
  evacuator.position.set(0, 0, -2.1);
  cannonPivot.add(evacuator);

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0, -5.2);
  cannonPivot.add(muzzlePoint);

  return { root, body, turret, cannonPivot, wheels, doorPivots, muzzlePoint };
}

function buildArmoredCarMesh(textures: ProceduralTextureSet) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const matBody = new THREE.MeshStandardMaterial({
    color: 0x3b4436,
    map: textures.concrete,
    roughness: 0.55,
    metalness: 0.35,
  });
  const matTrim = new THREE.MeshStandardMaterial({
    color: 0x1c1f24,
    map: textures.gunMetal,
    roughness: 0.6,
    metalness: 0.55,
  });
  const matGlass = new THREE.MeshStandardMaterial({
    color: 0x15222e,
    roughness: 0.12,
    metalness: 0.85,
  });
  const matTire = new THREE.MeshStandardMaterial({ color: 0x161719, roughness: 0.88 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.55, 4.7), matTrim);
  chassis.position.set(0, 0.62, 0);
  chassis.castShadow = true;
  body.add(chassis);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.72, 1.55), matBody);
  hood.position.set(0, 1.12, -1.55);
  hood.castShadow = true;
  body.add(hood);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.96, 1.15, 2.15), matBody);
  cabin.position.set(0, 1.48, 0.15);
  cabin.castShadow = true;
  body.add(cabin);

  const bed = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.75, 1.3), matBody);
  bed.position.set(0, 1.18, 1.72);
  body.add(bed);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.54, 0.14), matGlass);
  windshield.position.set(0, 1.64, -0.92);
  windshield.rotation.x = -0.25;
  body.add(windshield);

  // Roof tactical bar & headlights
  const roofRack = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.14, 1.2), matTrim);
  roofRack.position.set(0, 2.12, 0.25);
  body.add(roofRack);

  const headMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  for (const hx of [-0.72, 0.72]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.1), headMat);
    hl.position.set(hx, 1.08, -2.35);
    body.add(hl);
  }

  // 4 Rugged Off-Road Wheels
  const wheels: THREE.Object3D[] = [];
  const wheelGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.36, 16);
  wheelGeo.rotateZ(Math.PI * 0.5);
  for (const [wx, wz] of [
    [-1.02, -1.45],
    [1.02, -1.45],
    [-1.02, 1.45],
    [1.02, 1.45],
  ]) {
    const wheel = new THREE.Mesh(wheelGeo, matTire);
    wheel.position.set(wx, 0.46, wz);
    wheel.castShadow = true;
    body.add(wheel);
    wheels.push(wheel);
  }

  // Openable Left & Right Armored Cab Doors with Interior Detail
  const doorPivots: DoorPivotDef[] = [];
  for (const sx of [-1, 1]) {
    const cabDoorPivot = new THREE.Group();
    cabDoorPivot.position.set(sx * 0.99, 1.38, -0.68);
    body.add(cabDoorPivot);

    const doorLower = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.62, 1.24), matBody);
    doorLower.position.set(0, -0.1, 0.62);
    const doorWin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 1.05), matGlass);
    doorWin.position.set(0, 0.36, 0.62);
    const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.04, 0.18), matTrim);
    doorHandle.position.set(sx * 0.03, 0.08, 1.02);
    cabDoorPivot.add(doorLower, doorWin, doorHandle);

    doorPivots.push({
      pivot: cabDoorPivot,
      axis: 'y',
      closedAngle: 0,
      openAngle: sx * 1.15,
    });
  }

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 2.25, -0.6);
  body.add(muzzlePoint);

  return { root, body, wheels, doorPivots, muzzlePoint };
}

function buildCombatDroneMesh(textures: ProceduralTextureSet) {
  const g = new THREE.Group();
  const matSlate = new THREE.MeshStandardMaterial({
    color: 0x363b42,
    map: textures.gunMetal,
    roughness: 0.42,
    metalness: 0.55,
  });
  const matYellow = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 });
  const matRedLed = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const matGreenLed = new THREE.MeshBasicMaterial({ color: 0x22c55e });
  const matProp = new THREE.MeshStandardMaterial({
    color: 0x111317,
    transparent: true,
    opacity: 0.85,
  });

  // Central fuselage
  const core = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.58), matSlate);
  g.add(core);

  // Stabilized Belly Gimbal Camera
  const gimbal = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.85 })
  );
  gimbal.position.set(0, -0.1, -0.22);
  g.add(gimbal);

  // 4 Diagonal Arms + Spinning Rotors + Nav LEDs
  const rotors: THREE.Object3D[] = [];
  const arms: Array<[number, number, boolean]> = [
    [-0.36, -0.34, true],
    [0.36, -0.34, true],
    [-0.34, 0.34, false],
    [0.34, 0.34, false],
  ];
  for (const [ax, az, isFront] of arms) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.045, 0.48), matSlate);
    arm.position.set(ax * 0.52, 0.02, az * 0.52);
    arm.rotation.y = Math.atan2(ax, az);
    g.add(arm);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.05, 0.08), matYellow);
    stripe.position.set(ax * 0.68, 0.02, az * 0.68);
    stripe.rotation.y = Math.atan2(ax, az);
    g.add(stripe);

    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.08, 8), matSlate);
    motor.position.set(ax, 0.04, az);
    g.add(motor);

    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.025, 6, 6),
      isFront ? matRedLed : matGreenLed
    );
    led.position.set(ax, 0.01, az);
    g.add(led);

    const rotorGrp = new THREE.Group();
    rotorGrp.position.set(ax, 0.09, az);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.008, 0.045), matProp);
    rotorGrp.add(blade);
    g.add(rotorGrp);
    rotors.push(rotorGrp);
  }

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, -0.12, -0.35);
  g.add(muzzlePoint);

  return { group: g, rotors, muzzlePoint };
}

export class VehicleManager {
  public vehicles: VehicleEntity[] = [];
  public drone: CombatDroneEntity;
  public activeMissiles: ActiveMissile[] = [];
  public shockwaves: ShockwaveEffect[] = [];

  private container = new THREE.Group();
  private _fwd = new THREE.Vector3();

  constructor(private scene: THREE.Scene, private textures: ProceduralTextureSet) {
    this.scene.add(this.container);
    const dBuilt = buildCombatDroneMesh(textures);
    dBuilt.group.visible = false;
    this.container.add(dBuilt.group);

    this.drone = {
      active: false,
      group: dBuilt.group,
      pos: new THREE.Vector3(),
      vel: new THREE.Vector3(),
      yaw: 0,
      pitch: 0,
      rotors: dBuilt.rotors,
      muzzlePoint: dBuilt.muzzlePoint,
      missiles: 6,
      maxMissiles: 6,
      missileCooldown: 0,
      gunCooldown: 0,
      hullHp: 100,
      maxHullHp: 100,
    };
  }

  public spawnAll(spawns: VehicleSpawnDef[], colliders: BoxCollider[]) {
    this.clearVehicles();
    for (const sp of spawns) {
      const y = this.getSurfaceHeight(sp.x, sp.z, colliders);
      let group = new THREE.Group();
      let bodyTilt = new THREE.Group();
      let mainRotor: THREE.Object3D | undefined;
      let tailRotor: THREE.Object3D | undefined;
      let turret: THREE.Object3D | undefined;
      let cannonPivot: THREE.Object3D | undefined;
      let wheels: THREE.Object3D[] = [];
      let afterburners: THREE.Mesh[] = [];
      let doorPivots: DoorPivotDef[] = [];
      let muzzlePoint = new THREE.Object3D();
      let maxHullHp = 300;
      let maxMissiles = 0;

      if (sp.kind === 'helicopter') {
        const built = buildHelicopterMesh(this.textures);
        group = built.root;
        bodyTilt = built.body;
        mainRotor = built.mainRotor;
        tailRotor = built.tailRotor;
        doorPivots = built.doorPivots;
        muzzlePoint = built.muzzlePoint;
        maxHullHp = 450;
        maxMissiles = 16;
      } else if (sp.kind === 'jet') {
        const built = buildFighterJetMesh(this.textures);
        group = built.root;
        bodyTilt = built.body;
        afterburners = built.afterburners;
        doorPivots = built.doorPivots;
        muzzlePoint = built.muzzlePoint;
        maxHullHp = 520;
        maxMissiles = 12;
      } else if (sp.kind === 'tank') {
        const built = buildWarTankMesh(this.textures);
        group = built.root;
        bodyTilt = built.body;
        turret = built.turret;
        cannonPivot = built.cannonPivot;
        wheels = built.wheels;
        doorPivots = built.doorPivots;
        muzzlePoint = built.muzzlePoint;
        maxHullHp = 900;
        maxMissiles = 24;
      } else {
        const built = buildArmoredCarMesh(this.textures);
        group = built.root;
        bodyTilt = built.body;
        wheels = built.wheels;
        doorPivots = built.doorPivots;
        muzzlePoint = built.muzzlePoint;
        maxHullHp = 320;
        maxMissiles = 0;
      }

      const pos = new THREE.Vector3(sp.x, y, sp.z);
      group.position.copy(pos);
      group.rotation.y = sp.yaw;
      this.container.add(group);

      this.vehicles.push({
        uid: sp.uid,
        kind: sp.kind,
        name: sp.name,
        group,
        bodyTilt,
        pos,
        vel: new THREE.Vector3(),
        yaw: sp.yaw,
        pitch: 0,
        roll: 0,
        speed: 0,
        hullHp: maxHullHp,
        maxHullHp,
        missiles: maxMissiles,
        maxMissiles,
        missileCooldown: 0,
        gunCooldown: 0,
        turretYaw: sp.yaw,
        mainRotor,
        tailRotor,
        turret,
        cannonPivot,
        wheels,
        afterburners,
        doorPivots,
        doorOpenProgress: 0,
        doorHoldTimer: 0,
        muzzlePoint,
        grounded: true,
      });
    }
  }

  public triggerVehicleDoorSequence(v: VehicleEntity, duration = 1.9) {
    v.doorHoldTimer = Math.max(v.doorHoldTimer, duration);
  }

  public getSurfaceHeight(x: number, z: number, colliders: BoxCollider[], currentY = 999): number {
    let h = getTerrainHeight(x, z);
    for (const c of colliders) {
      if (c.disabled) continue;
      if (x > c.minX && x < c.maxX && z > c.minZ && z < c.maxZ) {
        if (currentY >= c.maxY - 1.4 && c.maxY > h) {
          h = c.maxY;
        }
      }
    }
    return Math.max(WATER_LEVEL_Y - 0.6, h);
  }

  public findNearestVehicle(x: number, y: number, z: number): VehicleEntity | null {
    let best: VehicleEntity | null = null;
    let bestDist = 7.2;
    for (const v of this.vehicles) {
      const d = Math.hypot(v.pos.x - x, v.pos.z - z);
      if (d < bestDist && Math.abs(v.pos.y - y) < 5.5) {
        bestDist = d;
        best = v;
      }
    }
    return best;
  }

  public deployDrone(playerPos: THREE.Vector3, yaw: number) {
    this.drone.active = true;
    this.drone.pos.set(playerPos.x, playerPos.y + 1.8, playerPos.z);
    this.drone.vel.set(0, 0, 0);
    this.drone.yaw = yaw;
    this.drone.pitch = -0.12;
    this.drone.missiles = this.drone.maxMissiles;
    this.drone.group.position.copy(this.drone.pos);
    this.drone.group.visible = true;
  }

  public recallDrone() {
    this.drone.active = false;
    this.drone.group.visible = false;
  }

  public spawnMissileProjectile(
    origin: THREE.Vector3,
    dir: THREE.Vector3,
    speed: number,
    blastRadius: number,
    damage: number,
    sourceLabel: string,
    isTankShell = false
  ) {
    const grp = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(isTankShell ? 0.1 : 0.08, isTankShell ? 0.1 : 0.08, 0.85, 8),
      new THREE.MeshStandardMaterial({
        color: isTankShell ? 0xd97706 : 0xf1f5f9,
        roughness: 0.35,
        metalness: 0.6,
      })
    );
    body.rotation.x = Math.PI * 0.5;
    grp.add(body);

    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.11, 0.65, 8),
      new THREE.MeshBasicMaterial({ color: 0xf97316 })
    );
    flame.rotation.x = -Math.PI * 0.5;
    flame.position.set(0, 0, 0.65);
    grp.add(flame);

    grp.position.copy(origin);
    grp.lookAt(origin.clone().add(dir));
    this.container.add(grp);

    this.activeMissiles.push({
      mesh: grp,
      pos: origin.clone(),
      vel: dir.clone().normalize().multiplyScalar(speed),
      life: 4.5,
      blastRadius,
      damage,
      sourceLabel,
    });
  }

  public spawnExplosion(pos: THREE.Vector3, radius: number) {
    const maxScale = Math.max(4.5, radius * 0.85);
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(1, 14, 12),
      new THREE.MeshBasicMaterial({
        color: 0xf97316,
        transparent: true,
        opacity: 0.88,
      })
    );
    sphere.position.copy(pos);
    this.container.add(sphere);
    this.shockwaves.push({
      mesh: sphere,
      life: 0.55,
      maxLife: 0.55,
      maxScale,
    });
  }

  public updateIdleAndProjectiles(
    dt: number,
    activeVehicle: VehicleEntity | null,
    colliders: BoxCollider[],
    onDetonate: (pos: THREE.Vector3, radius: number, damage: number, label: string) => void,
    playerFootPos?: THREE.Vector3
  ) {
    // Update ambient rotors, openable doors/canopies/hatches, and parked settling
    for (const v of this.vehicles) {
      if (v.gunCooldown > 0) v.gunCooldown -= dt;
      if (v.missileCooldown > 0) v.missileCooldown -= dt;
      if (v.doorHoldTimer > 0) v.doorHoldTimer = Math.max(0, v.doorHoldTimer - dt);

      const nearOnFoot = Boolean(
        playerFootPos &&
          v !== activeVehicle &&
          Math.hypot(v.pos.x - playerFootPos.x, v.pos.z - playerFootPos.z) < 6.8 &&
          Math.abs(v.pos.y - playerFootPos.y) < 4.5
      );
      const targetDoor = v.doorHoldTimer > 0 || nearOnFoot ? 1 : 0;
      if (Math.abs(v.doorOpenProgress - targetDoor) > 0.002) {
        v.doorOpenProgress = THREE.MathUtils.damp(v.doorOpenProgress, targetDoor, 6.2, dt);
        for (const dp of v.doorPivots) {
          dp.pivot.rotation[dp.axis] = THREE.MathUtils.lerp(
            dp.closedAngle,
            dp.openAngle,
            v.doorOpenProgress
          );
        }
      }

      if (v !== activeVehicle) {
        if (v.mainRotor && !v.grounded) {
          v.mainRotor.rotation.y += dt * 16;
        }
        if (v.tailRotor && !v.grounded) {
          v.tailRotor.rotation.x += dt * 20;
        }
        // Gentle settle down if an airborne heli/jet was exited
        if (!v.grounded && (v.kind === 'helicopter' || v.kind === 'jet')) {
          const floor = this.getSurfaceHeight(v.pos.x, v.pos.z, colliders, v.pos.y + 1);
          v.vel.y -= 9.5 * dt;
          v.pos.addScaledVector(v.vel, dt);
          v.vel.x *= Math.exp(-1.5 * dt);
          v.vel.z *= Math.exp(-1.5 * dt);
          if (v.pos.y <= floor) {
            v.pos.y = floor;
            v.vel.set(0, 0, 0);
            v.pitch = 0;
            v.roll = 0;
            v.grounded = true;
            v.afterburners.forEach((b) => (b.visible = false));
          }
          v.group.position.copy(v.pos);
          v.bodyTilt.rotation.set(v.pitch, 0, v.roll);
        }
      }
    }

    // Update Combat Drone rotors & cooldowns
    if (this.drone.active) {
      if (this.drone.gunCooldown > 0) this.drone.gunCooldown -= dt;
      if (this.drone.missileCooldown > 0) this.drone.missileCooldown -= dt;
      for (const r of this.drone.rotors) {
        r.rotation.y += dt * 32;
      }
    }

    // Update Active Missiles & Tank Shells
    for (let i = this.activeMissiles.length - 1; i >= 0; i--) {
      const m = this.activeMissiles[i];
      m.life -= dt;
      m.vel.y -= 5.2 * dt; // subtle gravity arc
      m.pos.addScaledVector(m.vel, dt);
      m.mesh.position.copy(m.pos);
      this._fwd.copy(m.pos).add(m.vel);
      m.mesh.lookAt(this._fwd);

      const groundY = Math.max(WATER_LEVEL_Y, getTerrainHeight(m.pos.x, m.pos.z));
      let hitCollider = false;
      for (const c of colliders) {
        if (c.disabled) continue;
        if (
          m.pos.x > c.minX &&
          m.pos.x < c.maxX &&
          m.pos.y > c.minY &&
          m.pos.y < c.maxY &&
          m.pos.z > c.minZ &&
          m.pos.z < c.maxZ
        ) {
          hitCollider = true;
          break;
        }
      }

      if (m.pos.y <= groundY || hitCollider || m.life <= 0) {
        const hitPos = m.pos.clone();
        if (hitPos.y < groundY) hitPos.y = groundY;
        this.spawnExplosion(hitPos, m.blastRadius);
        onDetonate(hitPos, m.blastRadius, m.damage, m.sourceLabel);

        this.container.remove(m.mesh);
        m.mesh.traverse((o) => {
          if ((o as THREE.Mesh).isMesh) {
            const mesh = o as THREE.Mesh;
            mesh.geometry.dispose();
            (mesh.material as THREE.Material).dispose();
          }
        });
        this.activeMissiles.splice(i, 1);
      }
    }

    // Update Shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.life -= dt;
      const t = 1 - Math.max(0, s.life / s.maxLife);
      const scale = 0.6 + t * s.maxScale;
      s.mesh.scale.setScalar(scale);
      (s.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - t) * 0.85);
      if (s.life <= 0) {
        this.container.remove(s.mesh);
        s.mesh.geometry.dispose();
        (s.mesh.material as THREE.Material).dispose();
        this.shockwaves.splice(i, 1);
      }
    }
  }

  public clampWorld(pos: THREE.Vector3) {
    pos.x = THREE.MathUtils.clamp(pos.x, -PLAYABLE_HALF, PLAYABLE_HALF);
    pos.z = THREE.MathUtils.clamp(pos.z, -PLAYABLE_HALF, PLAYABLE_HALF);
  }

  public clearVehicles() {
    for (const v of this.vehicles) {
      this.container.remove(v.group);
      v.group.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          const m = o as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
          else m.material.dispose();
        }
      });
    }
    this.vehicles = [];
  }

  public dispose() {
    this.clearVehicles();
    for (const m of this.activeMissiles) {
      this.container.remove(m.mesh);
    }
    for (const s of this.shockwaves) {
      this.container.remove(s.mesh);
    }
    this.scene.remove(this.container);
  }
}
