import * as THREE from 'three';
import { Posture } from '../types/game';
import { ProceduralTextureSet } from './textures';

export interface CharacterRig {
  root: THREE.Group;
  pelvis: THREE.Group;
  torso: THREE.Group;
  headGroup: THREE.Group;
  leftShoulder: THREE.Group;
  leftElbow: THREE.Group;
  rightShoulder: THREE.Group;
  rightElbow: THREE.Group;
  weaponMount: THREE.Group;
  backWeaponMount: THREE.Group;
  leftHip: THREE.Group;
  leftKnee: THREE.Group;
  leftAnkle: THREE.Group;
  rightHip: THREE.Group;
  rightKnee: THREE.Group;
  rightAnkle: THREE.Group;
  walkPhase: number;
}

export interface CharacterAnimInput {
  speed: number;
  strafeSpeed?: number;
  isSprinting: boolean;
  posture: Posture;
  isADS: boolean;
  aimPitch: number;
  recoil: number;
  grounded: boolean;
  isReloading?: boolean;
  reloadProgress?: number;
  landingBounce?: number;
}

export interface FirstPersonArms {
  group: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
}

export function buildCharacterRig(
  textures: ProceduralTextureSet,
  variant: 'player' | 'enemy'
): CharacterRig {
  const root = new THREE.Group();
  const isPlayer = variant === 'player';

  const matSuit = new THREE.MeshStandardMaterial({
    color: isPlayer ? 0x22262e : 0x32382c,
    map: textures.tacticalFabric,
    roughness: 0.72,
    metalness: 0.14,
  });

  const matPants = new THREE.MeshStandardMaterial({
    color: isPlayer ? 0x1b1e23 : 0x2c3127,
    map: textures.tacticalFabric,
    roughness: 0.78,
    metalness: 0.08,
  });

  const matArmor = new THREE.MeshStandardMaterial({
    color: isPlayer ? 0x181c22 : 0x232622,
    map: textures.gunMetal,
    roughness: 0.36,
    metalness: 0.65,
  });

  const matAccent = new THREE.MeshStandardMaterial({
    color: isPlayer ? 0x06b6d4 : 0x6b4228,
    emissive: isPlayer ? 0x0ea5e9 : 0x000000,
    emissiveIntensity: isPlayer ? 1.45 : 0,
    roughness: 0.25,
    metalness: 0.4,
  });

  const matSkin = new THREE.MeshStandardMaterial({
    color: 0xf4cfb8,
    map: textures.skin,
    roughness: 0.58,
    metalness: 0.02,
  });

  const matHair = new THREE.MeshStandardMaterial({
    color: 0x19181b,
    map: textures.hair,
    roughness: 0.85,
  });

  const matMask = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.oniMask,
    roughness: 0.42,
    metalness: 0.25,
  });

  const matHarness = new THREE.MeshStandardMaterial({
    color: 0x4c473c,
    roughness: 0.84,
    metalness: 0.08,
  });

  const matBoot = new THREE.MeshStandardMaterial({
    color: 0x131518,
    roughness: 0.62,
    metalness: 0.22,
  });

  // Pelvis (athletic hip proportions)
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.94, 0);
  root.add(pelvis);

  const pelvisMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.142, 0.17, 14),
    matPants
  );
  pelvisMesh.scale.set(1.06, 1, 0.82);
  pelvisMesh.castShadow = true;
  pelvis.add(pelvisMesh);

  // Tactical waist belt + buckle + pouches
  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.06, 14),
    matHarness
  );
  belt.scale.set(1.06, 1, 0.84);
  belt.position.set(0, 0.045, 0);
  pelvis.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.045, 0.02), matArmor);
  buckle.position.set(0, 0.045, 0.135);
  pelvis.add(buckle);

  // Torso (natural human V-taper waist -> shoulders)
  const torso = new THREE.Group();
  torso.position.set(0, 0.09, 0);
  pelvis.add(torso);

  const abdomen = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.145, 0.24, 14),
    matSuit
  );
  abdomen.scale.set(1.05, 1, 0.78);
  abdomen.position.set(0, 0.12, 0);
  abdomen.castShadow = true;
  torso.add(abdomen);

  const ribcage = new THREE.Mesh(
    new THREE.CylinderGeometry(0.195, 0.17, 0.27, 14),
    matSuit
  );
  ribcage.scale.set(1.12, 1, 0.76);
  ribcage.position.set(0, 0.34, 0);
  ribcage.castShadow = true;
  torso.add(ribcage);

  // Sculpted pectoral armor plates + glowing cyan core (player) or tactical rig (enemy)
  const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.25, 0.19), matArmor);
  chestPlate.position.set(0, 0.35, 0.01);
  chestPlate.castShadow = true;
  torso.add(chestPlate);

  const plateL = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.145, 0.045), matArmor);
  plateL.position.set(-0.088, 0.37, 0.105);
  plateL.rotation.y = 0.15;
  const plateR = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.145, 0.045), matArmor);
  plateR.position.set(0.088, 0.37, 0.105);
  plateR.rotation.y = -0.15;
  torso.add(plateL, plateR);

  const chestCore = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.055, 0.036), matAccent);
  chestCore.position.set(0, 0.36, 0.115);
  torso.add(chestCore);

  // Spine plate + backpack sling + Holstered Secondary Weapon Mount on back!
  const backPack = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.085), matArmor);
  backPack.position.set(0, 0.34, -0.125);
  backPack.castShadow = true;
  torso.add(backPack);

  const backWeaponMount = new THREE.Group();
  backWeaponMount.position.set(-0.04, 0.33, -0.18);
  backWeaponMount.rotation.set(0, Math.PI * 0.5, -0.68);
  torso.add(backWeaponMount);

  // Neck & Sculpted Human Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.51, 0);
  torso.add(headGroup);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.068, 0.10, 12), matSkin);
  neck.position.set(0, 0.04, 0);
  headGroup.add(neck);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.124, 16, 14), matSkin);
  cranium.scale.set(0.9, 1.12, 1.0);
  cranium.position.set(0, 0.185, 0.01);
  cranium.castShadow = true;
  headGroup.add(cranium);

  // Sculpted jawline + nose bridge for natural human silhouette
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.11), matSkin);
  jaw.position.set(0, 0.125, 0.045);
  headGroup.add(jaw);

  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.044, 0.032), matSkin);
  nose.position.set(0, 0.182, 0.126);
  nose.rotation.x = -0.18;
  headGroup.add(nose);

  // Ears
  const earL = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), matSkin);
  earL.scale.set(0.42, 1, 0.68);
  earL.position.set(-0.114, 0.182, -0.008);
  const earR = earL.clone();
  earR.position.x = 0.114;
  headGroup.add(earL, earR);

  // Eyes & Brows
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xf4f4f0 });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x1a1715 });
  for (const sx of [-0.04, 0.04]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), eyeWhiteMat);
    eye.position.set(sx, 0.20, 0.115);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 6), pupilMat);
    pupil.position.set(sx, 0.20, 0.125);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.009, 0.016), matHair);
    brow.position.set(sx, 0.224, 0.118);
    brow.rotation.z = sx < 0 ? -0.14 : 0.14;
    headGroup.add(eye, pupil, brow);
  }

  if (isPlayer) {
    // Oni Half-Mask on lower face
    const mask = new THREE.Mesh(
      new THREE.CylinderGeometry(0.116, 0.098, 0.112, 14, 1, false, -Math.PI * 0.45, Math.PI * 0.9),
      matMask
    );
    mask.position.set(0, 0.14, 0.025);
    headGroup.add(mask);

    // Messy tactical hair + headband + trailing ties
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
      matHair
    );
    hairCap.position.set(0, 0.205, -0.004);
    headGroup.add(hairCap);

    for (let i = -2; i <= 2; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.082, 6), matHair);
      spike.position.set(i * 0.036, 0.295, 0.055 - Math.abs(i) * 0.014);
      spike.rotation.x = 0.65;
      spike.rotation.z = -i * 0.18;
      headGroup.add(spike);
    }

    const headband = new THREE.Mesh(
      new THREE.CylinderGeometry(0.126, 0.126, 0.028, 16),
      matArmor
    );
    headband.position.set(0, 0.242, 0.01);
    headGroup.add(headband);

    // Trailing headband ribbons
    const ribbonL = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.14, 0.008), matAccent);
    ribbonL.position.set(-0.04, 0.18, -0.15);
    ribbonL.rotation.set(0.38, 0, 0.18);
    const ribbonR = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.11, 0.008), matArmor);
    ribbonR.position.set(0.03, 0.19, -0.15);
    ribbonR.rotation.set(0.32, 0, -0.15);
    headGroup.add(ribbonL, ribbonR);
  } else {
    // Enemy tactical combat helmet + dark ballistic visor
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.138, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
      matArmor
    );
    helmet.position.set(0, 0.202, 0);
    helmet.castShadow = true;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.058, 0.11), matBoot);
    visor.position.set(0, 0.195, 0.088);
    const balaclava = new THREE.Mesh(
      new THREE.CylinderGeometry(0.112, 0.10, 0.10, 12),
      matSuit
    );
    balaclava.position.set(0, 0.135, 0.02);
    headGroup.add(helmet, visor, balaclava);
  }

  // Arms helper (Shoulder -> Athletic Upper Arm -> Elbow -> Tapered Forearm -> Gloved Hand)
  const buildArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.225, 0.44, 0);
    torso.add(shoulder);

    const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), matArmor);
    pauldron.castShadow = true;
    shoulder.add(pauldron);

    const shoulderGlow = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.036, 0.055), matAccent);
    shoulderGlow.position.set(side * 0.05, 0.01, 0);
    shoulder.add(shoulderGlow);

    // Muscular bare skin / fitted sleeve upper arm
    const upperArm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.048, 0.19, 6, 10),
      isPlayer ? matSkin : matSuit
    );
    upperArm.position.set(0, -0.14, 0);
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.27, 0);
    shoulder.add(elbow);

    const elbowPad = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), matArmor);
    elbow.add(elbowPad);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.036, 0.24, 10), matArmor);
    forearm.position.set(0, -0.12, 0);
    forearm.castShadow = true;
    elbow.add(forearm);

    const forearmStrip = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.15, 0.018), matAccent);
    forearmStrip.position.set(side * 0.036, -0.11, 0);
    elbow.add(forearmStrip);

    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.076, 0.068), matBoot);
    hand.position.set(0, -0.26, 0.01);
    elbow.add(hand);

    return { shoulder, elbow };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Weapon mount attached to right hand
  const weaponMount = new THREE.Group();
  weaponMount.position.set(0, -0.26, 0.04);
  rightArm.elbow.add(weaponMount);

  // Legs helper (Hip -> Thigh -> Knee -> Shin -> Ankle -> Tactical Boot)
  const buildLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.098, -0.05, 0);
    pelvis.add(hip);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.064, 0.42, 12), matPants);
    thigh.position.set(0, -0.21, 0);
    thigh.castShadow = true;
    hip.add(thigh);

    // Cargo pocket + holster strap
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.14, 0.11), matPants);
    pocket.position.set(side * 0.068, -0.22, 0);
    hip.add(pocket);

    const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.08, 0.05, 12), matHarness);
    strap.position.set(0, -0.17, 0);
    hip.add(strap);

    if (isPlayer && side === -1) {
      const thighGlow = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.11, 0.036), matAccent);
      thighGlow.position.set(-0.055, -0.25, 0.045);
      hip.add(thighGlow);
    }

    const knee = new THREE.Group();
    knee.position.set(0, -0.42, 0);
    hip.add(knee);

    const kneePad = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), matArmor);
    kneePad.position.set(0, 0, 0.022);
    knee.add(kneePad);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.048, 0.39, 12), matArmor);
    shin.position.set(0, -0.2, 0);
    shin.castShadow = true;
    knee.add(shin);

    const ankle = new THREE.Group();
    ankle.position.set(0, -0.40, 0);
    knee.add(ankle);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.095, 0.225), matBoot);
    boot.position.set(0, -0.025, 0.048);
    boot.castShadow = true;
    ankle.add(boot);

    if (isPlayer) {
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.106, 0.022, 0.235), matAccent);
      sole.position.set(0, -0.068, 0.048);
      ankle.add(sole);
    }

    return { hip, knee, ankle };
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  return {
    root,
    pelvis,
    torso,
    headGroup,
    leftShoulder: leftArm.shoulder,
    leftElbow: leftArm.elbow,
    rightShoulder: rightArm.shoulder,
    rightElbow: rightArm.elbow,
    weaponMount,
    backWeaponMount,
    leftHip: leftLeg.hip,
    leftKnee: leftLeg.knee,
    leftAnkle: leftLeg.ankle,
    rightHip: rightLeg.hip,
    rightKnee: rightLeg.knee,
    rightAnkle: rightLeg.ankle,
    walkPhase: 0,
  };
}

export function buildFirstPersonArms(textures: ProceduralTextureSet): FirstPersonArms {
  const g = new THREE.Group();
  const leftArm = new THREE.Group();
  const rightArm = new THREE.Group();
  g.add(leftArm, rightArm);

  const matSkin = new THREE.MeshStandardMaterial({
    color: 0xf4cfb8,
    map: textures.skin,
    roughness: 0.58,
  });
  const matArmor = new THREE.MeshStandardMaterial({
    color: 0x1b1f25,
    map: textures.gunMetal,
    roughness: 0.4,
    metalness: 0.6,
  });
  const matCyan = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.35,
  });
  const matGlove = new THREE.MeshStandardMaterial({
    color: 0x16181c,
    roughness: 0.72,
  });

  // Left support arm reaching up to handguard (moves dynamically during reload!)
  const leftForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.048, 0.34, 10), matSkin);
  leftForearm.position.set(-0.15, -0.14, -0.02);
  leftForearm.rotation.set(1.05, 0.2, -0.45);
  leftArm.add(leftForearm);

  const leftBracer = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.03, 0.14), matArmor);
  leftBracer.position.set(-0.08, -0.08, -0.1);
  leftBracer.rotation.set(0.35, -0.35, 0);
  leftArm.add(leftBracer);

  const leftCyan = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.015, 0.1), matCyan);
  leftCyan.position.set(-0.105, -0.075, -0.1);
  leftCyan.rotation.set(0.35, -0.35, 0);
  leftArm.add(leftCyan);

  const leftGlove = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.078), matGlove);
  leftGlove.position.set(-0.015, -0.025, -0.16);
  leftArm.add(leftGlove);

  // Right trigger arm
  const rightForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.048, 0.3, 10), matArmor);
  rightForearm.position.set(0.09, -0.13, 0.16);
  rightForearm.rotation.set(1.25, -0.1, 0.25);
  rightArm.add(rightForearm);

  const rightCyan = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.015, 0.1), matCyan);
  rightCyan.position.set(0.11, -0.11, 0.14);
  rightCyan.rotation.set(0.3, 0.15, 0);
  rightArm.add(rightCyan);

  const rightGlove = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.062, 0.074), matGlove);
  rightGlove.position.set(0, -0.06, 0.06);
  rightArm.add(rightGlove);

  return { group: g, leftArm, rightArm };
}

export function animateCharacterRig(
  rig: CharacterRig,
  input: CharacterAnimInput,
  dt: number,
  elapsed: number
) {
  const blend = 1 - Math.exp(-15 * dt);
  const moving = input.speed > 0.35;

  if (moving) {
    rig.walkPhase += dt * (input.isSprinting ? 12.2 : input.posture === 'prone' ? 5.8 : 8.2);
  }

  const stride = moving ? Math.sin(rig.walkPhase) : 0;
  const strideCos = moving ? Math.cos(rig.walkPhase) : 1;

  // Pelvis Vertical Bounce & Lean (Fluid Athletic Sprint, Crouch, Breathing & Landing)
  const breathWave = Math.sin(elapsed * 2.2);
  const landComp = input.landingBounce ?? 0;
  let targetPelvisY = 0.94 - landComp * 0.18;
  let targetPelvisRotX = 0;
  let targetTorsoRotX = 0;

  if (input.posture === 'prone') {
    targetPelvisY = 0.22;
    targetPelvisRotX = Math.PI * 0.46;
    targetTorsoRotX = -0.25;
  } else if (input.posture === 'crouch') {
    targetPelvisY = (moving ? 0.58 + Math.abs(strideCos) * 0.03 : 0.60) - landComp * 0.1;
    targetTorsoRotX = moving ? 0.32 : 0.24;
  } else if (!input.grounded) {
    targetPelvisY = 0.98;
    targetTorsoRotX = 0.16;
  } else if (input.isSprinting) {
    targetPelvisY = 0.88 + Math.abs(strideCos) * 0.058;
    targetTorsoRotX = 0.36;
  } else if (moving) {
    targetPelvisY = 0.92 + Math.abs(strideCos) * 0.036;
    targetTorsoRotX = 0.11;
  } else {
    targetPelvisY = 0.94 + breathWave * 0.012 - landComp * 0.18;
  }

  rig.pelvis.position.y = THREE.MathUtils.lerp(rig.pelvis.position.y, targetPelvisY, blend);
  rig.pelvis.rotation.x = THREE.MathUtils.lerp(rig.pelvis.rotation.x, targetPelvisRotX, blend);

  // Subtle lateral strafe bank + idle weight shift
  const idleSwayZ = !moving && input.grounded ? Math.sin(elapsed * 1.1) * 0.018 : 0;
  const strafeBank = THREE.MathUtils.clamp(-(input.strafeSpeed ?? 0) * 0.022, -0.16, 0.16);
  rig.pelvis.rotation.z = THREE.MathUtils.lerp(rig.pelvis.rotation.z, strafeBank + idleSwayZ, blend);

  // Natural chest breathing expansion
  const breathScale = 1 + breathWave * (input.isSprinting ? 0.022 : 0.014);
  rig.torso.scale.set(breathScale, 1, breathScale);

  // Legs + Ankles Kinematics
  let lHipX = 0;
  let rHipX = 0;
  let lKneeX = 0;
  let rKneeX = 0;
  let lAnkleX = 0;
  let rAnkleX = 0;

  if (!input.grounded) {
    lHipX = -0.58;
    rHipX = 0.28;
    lKneeX = 0.95;
    rKneeX = 0.48;
    lAnkleX = 0.25;
    rAnkleX = 0.25;
  } else if (input.posture === 'prone') {
    lHipX = stride * 0.22;
    rHipX = -stride * 0.22;
    lKneeX = Math.max(0.15, -strideCos * 0.35);
    rKneeX = Math.max(0.15, strideCos * 0.35);
  } else if (input.posture === 'crouch') {
    const amp = moving ? 0.44 : 0;
    lHipX = -0.82 + stride * amp;
    rHipX = -0.82 - stride * amp;
    lKneeX = 1.38 + Math.max(0, -stride * 0.28);
    rKneeX = 1.38 + Math.max(0, stride * 0.28);
    lAnkleX = -0.45;
    rAnkleX = -0.45;
  } else if (moving) {
    const amp = input.isSprinting ? 0.98 : 0.6;
    lHipX = stride * amp;
    rHipX = -stride * amp;
    lKneeX = Math.max(0.06, -strideCos * (input.isSprinting ? 1.12 : 0.6) + 0.22);
    rKneeX = Math.max(0.06, strideCos * (input.isSprinting ? 1.12 : 0.6) + 0.22);
    lAnkleX = -stride * 0.25;
    rAnkleX = stride * 0.25;
  } else {
    lHipX = -0.05 + landComp * -0.25;
    rHipX = 0.05 + landComp * -0.25;
    lKneeX = 0.08 + landComp * 0.55;
    rKneeX = 0.08 + landComp * 0.55;
  }

  rig.leftHip.rotation.x = THREE.MathUtils.lerp(rig.leftHip.rotation.x, lHipX, blend);
  rig.rightHip.rotation.x = THREE.MathUtils.lerp(rig.rightHip.rotation.x, rHipX, blend);
  rig.leftKnee.rotation.x = THREE.MathUtils.lerp(rig.leftKnee.rotation.x, lKneeX, blend);
  rig.rightKnee.rotation.x = THREE.MathUtils.lerp(rig.rightKnee.rotation.x, rKneeX, blend);
  rig.leftAnkle.rotation.x = THREE.MathUtils.lerp(rig.leftAnkle.rotation.x, lAnkleX, blend);
  rig.rightAnkle.rotation.x = THREE.MathUtils.lerp(rig.rightAnkle.rotation.x, rAnkleX, blend);

  // Torso Counter-Twist & Tactical Head Scan
  const reloadTwist = input.isReloading ? 0.16 : 0;
  const torsoTwist = (moving ? stride * (input.isSprinting ? 0.18 : 0.07) : 0) + reloadTwist;
  rig.torso.rotation.x = THREE.MathUtils.lerp(rig.torso.rotation.x, targetTorsoRotX + landComp * 0.22, blend);
  rig.torso.rotation.y = THREE.MathUtils.lerp(rig.torso.rotation.y, torsoTwist, blend);

  const headAimX =
    input.posture === 'prone'
      ? -0.65
      : input.isReloading
      ? 0.24
      : input.isSprinting && !input.isADS
      ? -0.22
      : -input.aimPitch * 0.55;
  const headScanY =
    !moving && !input.isADS && !input.isReloading ? Math.sin(elapsed * 0.85) * 0.16 : input.isReloading ? -0.18 : 0;
  rig.headGroup.rotation.x = THREE.MathUtils.lerp(rig.headGroup.rotation.x, headAimX, blend);
  rig.headGroup.rotation.y = THREE.MathUtils.lerp(rig.headGroup.rotation.y, headScanY, blend);

  // Arms Kinematics: Reload > Sprint > Idle/Walk/ADS
  const sprintingFree = input.isSprinting && !input.isADS && !input.isReloading && input.recoil < 0.01;
  let rShX = -1.15 - input.aimPitch * 0.65 - input.recoil * 1.45;
  let rShY = -0.15;
  let rElbX = -0.55;
  let lShX = -1.1 - input.aimPitch * 0.65 - input.recoil * 1.15;
  let lShY = 0.52;
  let lElbX = -0.75;

  if (input.isReloading) {
    // Detailed 3rd-person magazine swap & bolt rack choreography
    const p = input.reloadProgress ?? 0;
    rShX = -0.88;
    rShY = -0.35;
    rElbX = -0.95;

    if (p < 0.45) {
      // Drop left hand to belt/mag pouch
      const k = Math.sin((p / 0.45) * Math.PI * 0.5);
      lShX = THREE.MathUtils.lerp(-1.05, -0.25, k);
      lShY = THREE.MathUtils.lerp(0.45, 0.05, k);
      lElbX = THREE.MathUtils.lerp(-0.8, -1.25, k);
    } else if (p < 0.78) {
      // Bring fresh mag upward and slam into weapon receiver
      const k = (p - 0.45) / 0.33;
      lShX = THREE.MathUtils.lerp(-0.25, -1.18, k);
      lShY = THREE.MathUtils.lerp(0.05, 0.58, k);
      lElbX = THREE.MathUtils.lerp(-1.25, -0.82, k);
    } else {
      // Rack charging handle back & return to ready grip
      const k = Math.sin(((p - 0.78) / 0.22) * Math.PI);
      lShX = -1.16 + k * 0.14;
      lShY = 0.52;
      lElbX = -0.8 - k * 0.35;
    }
  } else if (sprintingFree) {
    // Athletic counter-arm swing
    rShX = -0.25 - stride * 0.96;
    rShY = -0.12;
    rElbX = -1.18;
    lShX = -0.25 + stride * 0.96;
    lShY = 0.12;
    lElbX = -1.18;
  } else if (!input.isADS && !moving && input.recoil < 0.01) {
    const breath = breathWave * 0.03;
    rShX = -0.72 + breath;
    rElbX = -0.68;
    lShX = -0.66 + breath;
    lElbX = -0.78;
  } else if (moving && !input.isADS && input.posture !== 'prone') {
    rShX = -0.82 + stride * 0.2 - input.aimPitch * 0.4;
    lShX = -0.82 - stride * 0.32 - input.aimPitch * 0.4;
  }

  if (input.posture === 'prone' && !input.isReloading) {
    rShX = -1.45 - input.aimPitch * 0.4;
    lShX = -1.42 - input.aimPitch * 0.4;
    rElbX = -0.65;
    lElbX = -0.85;
  }

  rig.rightShoulder.rotation.x = THREE.MathUtils.lerp(rig.rightShoulder.rotation.x, rShX, blend);
  rig.rightShoulder.rotation.y = THREE.MathUtils.lerp(rig.rightShoulder.rotation.y, rShY, blend);
  rig.rightElbow.rotation.x = THREE.MathUtils.lerp(rig.rightElbow.rotation.x, rElbX, blend);

  rig.leftShoulder.rotation.x = THREE.MathUtils.lerp(rig.leftShoulder.rotation.x, lShX, blend);
  rig.leftShoulder.rotation.y = THREE.MathUtils.lerp(rig.leftShoulder.rotation.y, lShY, blend);
  rig.leftElbow.rotation.x = THREE.MathUtils.lerp(rig.leftElbow.rotation.x, lElbX, blend);

  rig.weaponMount.rotation.x = THREE.MathUtils.lerp(
    rig.weaponMount.rotation.x,
    input.isReloading ? 1.18 : sprintingFree ? 0.55 : 1.52,
    blend
  );
  rig.weaponMount.rotation.y = THREE.MathUtils.lerp(
    rig.weaponMount.rotation.y,
    input.isReloading ? 0.45 : sprintingFree ? 0.65 : 0.12,
    blend
  );
}
