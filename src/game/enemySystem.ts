import * as THREE from 'three';
import { animateCharacterRig, buildCharacterRig, CharacterRig } from './characterModel';
import { getRiverDistance, getTerrainHeight, MAP_POIS, RIVER_HALF_WIDTH, WATER_LEVEL_Y } from './terrain';
import { ProceduralTextureSet } from './textures';
import { buildWeaponModel } from './weapons';
import { BoxCollider } from './worldBuilder';

export interface EnemyEntity {
  id: number;
  rig: CharacterRig;
  group: THREE.Group;
  muzzleFlash: THREE.Mesh;
  bodyHitbox: THREE.Mesh;
  headHitbox: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  yaw: number;
  hp: number;
  maxHp: number;
  state: 'patrol' | 'alert' | 'dead';
  homeX: number;
  homeZ: number;
  patrolTargetX: number;
  patrolTargetZ: number;
  fireCooldown: number;
  strafeDir: number;
  strafeTimer: number;
  deadTimer: number;
  flashTimer: number;
  hitFlashTimer: number;
  recoilKick: number;
  poiName: string;
}

export class EnemyManager {
  public enemies: EnemyEntity[] = [];
  public hitboxMeshes: THREE.Object3D[] = [];
  public wave = 1;

  private nextId = 1;
  private elapsed = 0;
  private container = new THREE.Group();
  private raycaster = new THREE.Raycaster();

  private matHitbox: THREE.MeshBasicMaterial;
  private matMuzzle: THREE.MeshBasicMaterial;

  private _dir = new THREE.Vector3();
  private _origin = new THREE.Vector3();

  constructor(private scene: THREE.Scene, private textures: ProceduralTextureSet) {
    this.scene.add(this.container);
    this.matHitbox = new THREE.MeshBasicMaterial({
      visible: false,
    });
    this.matMuzzle = new THREE.MeshBasicMaterial({
      color: 0xffb703,
      transparent: true,
      opacity: 0.92,
    });
  }

  private createSoldierGroup(id: number): {
    rig: CharacterRig;
    group: THREE.Group;
    muzzleFlash: THREE.Mesh;
    bodyHitbox: THREE.Mesh;
    headHitbox: THREE.Mesh;
  } {
    const rig = buildCharacterRig(this.textures, 'enemy');
    const group = rig.root;

    // Attach tactical rifle to enemy's right hand mount (rotated PI around Y so barrel points +Z)
    const builtGun = buildWeaponModel('ak47', this.textures.wood, this.textures.gunMetal);
    builtGun.group.rotation.y = Math.PI;
    builtGun.group.scale.setScalar(0.95);
    builtGun.group.position.set(-0.02, 0.02, 0.1);
    rig.weaponMount.add(builtGun.group);

    const muzzleFlash = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.11, 0),
      this.matMuzzle
    );
    muzzleFlash.position.copy(builtGun.muzzleAnchor.position);
    muzzleFlash.visible = false;
    builtGun.group.add(muzzleFlash);

    // Invisible Hitboxes for accurate raycasting
    const bodyHitbox = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.32, 0.56), this.matHitbox);
    bodyHitbox.position.set(0, 0.78, 0);
    bodyHitbox.userData = { enemyId: id, isHead: false };
    group.add(bodyHitbox);

    const headHitbox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.42), this.matHitbox);
    headHitbox.position.set(0, 1.66, 0);
    headHitbox.userData = { enemyId: id, isHead: true };
    group.add(headHitbox);

    return { rig, group, muzzleFlash, bodyHitbox, headHitbox };
  }

  public spawnInitialSquads(targetCount = 28) {
    this.clearAll();
    this.wave = 1;
    const total = Math.max(6, Math.min(80, Math.round(targetCount)));
    const poiCount = MAP_POIS.length;
    const basePerPoi = Math.floor(total / poiCount);
    let remainder = total % poiCount;

    // Spawn squads across every POI (keeping a fair distance from player start at 0, 2)
    for (const poi of MAP_POIS) {
      const count = basePerPoi + (remainder > 0 ? 1 : 0);
      if (remainder > 0) remainder--;
      for (let i = 0; i < count; i++) {
        const angle = (i / Math.max(1, count)) * Math.PI * 2 + 0.4;
        const dist = poi.id === 'alpha' ? 28 + (i % 3) * 11 : 12 + (i % 4) * 7;
        const sx = poi.x + Math.cos(angle) * dist;
        const sz = poi.z + Math.sin(angle) * dist;
        this.spawnEnemy(sx, sz, poi.name);
      }
    }
  }

  public adjustTargetCount(targetCount: number, playerPos: THREE.Vector3) {
    const total = Math.max(6, Math.min(80, Math.round(targetCount)));
    const alive = this.enemies.filter((e) => e.state !== 'dead');
    if (alive.length > total) {
      // Remove farthest enemies down to targetCount
      const sorted = [...alive].sort(
        (a, b) =>
          Math.hypot(b.x - playerPos.x, b.z - playerPos.z) -
          Math.hypot(a.x - playerPos.x, a.z - playerPos.z)
      );
      const excess = alive.length - total;
      for (let k = 0; k < excess; k++) {
        const victim = sorted[k];
        this.disposeEnemyGroup(victim.group);
        const idxB = this.hitboxMeshes.indexOf(victim.bodyHitbox);
        if (idxB >= 0) this.hitboxMeshes.splice(idxB, 1);
        const idxH = this.hitboxMeshes.indexOf(victim.headHitbox);
        if (idxH >= 0) this.hitboxMeshes.splice(idxH, 1);
        const eIdx = this.enemies.indexOf(victim);
        if (eIdx >= 0) this.enemies.splice(eIdx, 1);
      }
    } else if (alive.length < total) {
      const need = total - alive.length;
      const validPois = MAP_POIS.filter(
        (poi) => Math.hypot(playerPos.x - poi.x, playerPos.z - poi.z) >= 42
      );
      const pool = validPois.length > 0 ? validPois : MAP_POIS;
      for (let k = 0; k < need; k++) {
        const poi = pool[k % pool.length];
        const ang = Math.random() * Math.PI * 2;
        const r = 12 + Math.random() * 14;
        this.spawnEnemy(poi.x + Math.cos(ang) * r, poi.z + Math.sin(ang) * r, poi.name);
      }
    }
  }

  private spawnEnemy(x: number, z: number, poiName: string) {
    // Nudge out of river water if near shoreline
    let sx = x;
    if (getRiverDistance(sx, z) < RIVER_HALF_WIDTH + 2) {
      sx += 18;
    }
    const id = this.nextId++;
    const y = Math.max(WATER_LEVEL_Y + 0.3, getTerrainHeight(sx, z));
    const { rig, group, muzzleFlash, bodyHitbox, headHitbox } = this.createSoldierGroup(id);
    group.position.set(sx, y, z);
    this.container.add(group);
    x = sx;

    this.hitboxMeshes.push(bodyHitbox, headHitbox);
    const maxHp = 100 + (this.wave - 1) * 15;
    this.enemies.push({
      id,
      rig,
      group,
      muzzleFlash,
      bodyHitbox,
      headHitbox,
      x,
      y,
      z,
      yaw: Math.random() * Math.PI * 2,
      hp: maxHp,
      maxHp,
      state: 'patrol',
      homeX: x,
      homeZ: z,
      patrolTargetX: x + (Math.random() - 0.5) * 20,
      patrolTargetZ: z + (Math.random() - 0.5) * 20,
      fireCooldown: 0.8 + Math.random() * 1.0,
      strafeDir: Math.random() > 0.5 ? 1 : -1,
      strafeTimer: 1.5,
      deadTimer: 0,
      flashTimer: 0,
      hitFlashTimer: 0,
      recoilKick: 0,
      poiName,
    });
  }

  public damageEnemy(
    enemyId: number,
    damage: number
  ): { hit: boolean; killed: boolean; poiName: string } {
    const enemy = this.enemies.find((e) => e.id === enemyId);
    if (!enemy || enemy.state === 'dead') {
      return { hit: false, killed: false, poiName: '' };
    }
    enemy.hp -= damage;
    enemy.state = 'alert';
    enemy.hitFlashTimer = 0.09;

    if (enemy.hp <= 0) {
      enemy.hp = 0;
      enemy.state = 'dead';
      enemy.deadTimer = 4.0;
      enemy.muzzleFlash.visible = false;
      enemy.bodyHitbox.visible = false;
      enemy.headHitbox.visible = false;
      return { hit: true, killed: true, poiName: enemy.poiName };
    }
    return { hit: true, killed: false, poiName: enemy.poiName };
  }

  public alertNearby(x: number, z: number, radius: number) {
    for (const e of this.enemies) {
      if (e.state === 'patrol' && Math.hypot(e.x - x, e.z - z) < radius) {
        e.state = 'alert';
      }
    }
  }

  public update(
    dt: number,
    playerPos: THREE.Vector3,
    worldRayMeshes: THREE.Object3D[],
    colliders: BoxCollider[],
    onEnemyShoot: (
      origin: THREE.Vector3,
      target: THREE.Vector3,
      hitPlayer: boolean,
      damage: number,
      dist: number
    ) => void,
    targetCount = 28
  ) {
    this.elapsed += dt;
    let aliveCount = 0;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.state === 'dead') {
        e.deadTimer -= dt;
        e.group.rotation.x = THREE.MathUtils.lerp(e.group.rotation.x, -Math.PI * 0.48, 8 * dt);
        e.group.position.y = getTerrainHeight(e.x, e.z) + 0.15;
        if (e.deadTimer <= 0) {
          this.disposeEnemyGroup(e.group);
          const idxB = this.hitboxMeshes.indexOf(e.bodyHitbox);
          if (idxB >= 0) this.hitboxMeshes.splice(idxB, 1);
          const idxH = this.hitboxMeshes.indexOf(e.headHitbox);
          if (idxH >= 0) this.hitboxMeshes.splice(idxH, 1);
          this.enemies.splice(i, 1);
        }
        continue;
      }

      aliveCount++;

      if (e.flashTimer > 0) {
        e.flashTimer -= dt;
        if (e.flashTimer <= 0) e.muzzleFlash.visible = false;
      }
      if (e.recoilKick > 0) {
        e.recoilKick = Math.max(0, e.recoilKick - dt * 0.45);
      }

      const dx = playerPos.x - e.x;
      const dz = playerPos.z - e.z;
      const distToPlayer = Math.hypot(dx, dz);

      if (distToPlayer < 85 && e.state === 'patrol') {
        e.state = 'alert';
      }

      let moveX = 0;
      let moveZ = 0;
      let moveSpeed = 0;

      if (e.state === 'patrol') {
        const pdx = e.patrolTargetX - e.x;
        const pdz = e.patrolTargetZ - e.z;
        const pDist = Math.hypot(pdx, pdz);
        if (pDist < 2.2) {
          e.patrolTargetX = e.homeX + (Math.random() - 0.5) * 26;
          e.patrolTargetZ = e.homeZ + (Math.random() - 0.5) * 26;
        } else {
          const spd = 2.4;
          moveSpeed = spd;
          moveX = (pdx / pDist) * spd * dt;
          moveZ = (pdz / pDist) * spd * dt;
          e.yaw = Math.atan2(pdx, pdz);
        }
      } else {
        const targetYaw = Math.atan2(dx, dz);
        e.yaw = targetYaw;

        e.strafeTimer -= dt;
        if (e.strafeTimer <= 0) {
          e.strafeTimer = 1.4 + Math.random() * 1.6;
          e.strafeDir = -e.strafeDir;
        }

        const dirX = dx / Math.max(0.01, distToPlayer);
        const dirZ = dz / Math.max(0.01, distToPlayer);
        const perpX = -dirZ * e.strafeDir;
        const perpZ = dirX * e.strafeDir;

        if (distToPlayer > 28) {
          moveX = (dirX * 3.8 + perpX * 1.4) * dt;
          moveZ = (dirZ * 3.8 + perpZ * 1.4) * dt;
          moveSpeed = 4.05;
        } else if (distToPlayer > 11) {
          moveX = perpX * 2.5 * dt;
          moveZ = perpZ * 2.5 * dt;
          moveSpeed = 2.5;
        } else {
          moveX = (-dirX * 2.0 + perpX * 2.2) * dt;
          moveZ = (-dirZ * 2.0 + perpZ * 2.2) * dt;
          moveSpeed = 2.9;
        }

        // Combat firing with line-of-sight check
        e.fireCooldown -= dt;
        if (e.fireCooldown <= 0 && distToPlayer < 115) {
          e.fireCooldown = 0.65 + Math.random() * 0.75;

          this._origin.set(e.x, e.y + 1.4, e.z);
          this._dir.set(playerPos.x - e.x, playerPos.y - (e.y + 1.4), playerPos.z - e.z).normalize();

          this.raycaster.set(this._origin, this._dir);
          this.raycaster.far = distToPlayer;
          const blocked = this.raycaster.intersectObjects(worldRayMeshes, false);

          if (blocked.length === 0) {
            e.muzzleFlash.visible = true;
            e.flashTimer = 0.06;
            e.recoilKick = 0.05;

            const hitChance = Math.max(0.18, 0.72 - distToPlayer * 0.005);
            const hitPlayer = Math.random() < hitChance;
            const spread = hitPlayer ? 0.15 : 1.6;
            const aimTarget = new THREE.Vector3(
              playerPos.x + (Math.random() - 0.5) * spread,
              playerPos.y - 0.25 + (Math.random() - 0.5) * spread * 0.6,
              playerPos.z + (Math.random() - 0.5) * spread
            );
            const dmg = 8 + Math.min(6, this.wave);
            onEnemyShoot(this._origin.clone(), aimTarget, hitPlayer, dmg, distToPlayer);
          }
        }
      }

      // Apply movement with basic collider avoidance
      const nextX = e.x + moveX;
      const nextZ = e.z + moveZ;
      let blockedX = false;
      let blockedZ = false;
      for (const c of colliders) {
        if (c.disabled) continue;
        if (e.y + 1.6 > c.minY && e.y < c.maxY) {
          if (nextX + 0.45 > c.minX && nextX - 0.45 < c.maxX && e.z + 0.45 > c.minZ && e.z - 0.45 < c.maxZ) {
            blockedX = true;
          }
          if (e.x + 0.45 > c.minX && e.x - 0.45 < c.maxX && nextZ + 0.45 > c.minZ && nextZ - 0.45 < c.maxZ) {
            blockedZ = true;
          }
        }
      }
      // Prevent walking into deep river water unless crossing a bridge deck
      const nextGround = getTerrainHeight(nextX, nextZ);
      let onBridge = false;
      for (const c of colliders) {
        if (c.disabled) continue;
        if (nextX > c.minX && nextX < c.maxX && nextZ > c.minZ && nextZ < c.maxZ && c.maxY > 1.8) {
          onBridge = true;
          break;
        }
      }
      if (!onBridge && nextGround < WATER_LEVEL_Y + 0.1) {
        blockedX = true;
        blockedZ = true;
      }
      if (!blockedX) e.x = nextX;
      if (!blockedZ) e.z = nextZ;

      e.y = getTerrainHeight(e.x, e.z);
      for (const c of colliders) {
        if (c.disabled) continue;
        if (e.x > c.minX && e.x < c.maxX && e.z > c.minZ && e.z < c.maxZ && c.maxY > e.y && e.y >= c.maxY - 2.6) {
          e.y = c.maxY;
        }
      }
      e.group.position.set(e.x, e.y, e.z);
      e.group.rotation.y = e.yaw;

      // Animate articulated limbs, torso, head & aim pitch
      const aimPitch =
        e.state === 'alert'
          ? THREE.MathUtils.clamp(
              Math.atan2(playerPos.y - (e.y + 1.45), Math.max(1, distToPlayer)),
              -0.55,
              0.55
            )
          : 0;

      animateCharacterRig(
        e.rig,
        {
          speed: blockedX && blockedZ ? 0 : moveSpeed,
          isSprinting: e.state === 'alert' && distToPlayer > 28,
          posture: 'stand',
          isADS: e.state === 'alert',
          aimPitch,
          recoil: e.recoilKick,
          grounded: true,
        },
        dt,
        this.elapsed + e.id * 0.7
      );
    }

    // Spawn next reinforcement wave when fewer than 2 enemies remain
    if (aliveCount <= 2) {
      this.wave++;
      const total = Math.max(6, Math.min(80, Math.round(targetCount)));
      const validPois = MAP_POIS.filter(
        (poi) => Math.hypot(playerPos.x - poi.x, playerPos.z - poi.z) >= 45
      );
      const pool = validPois.length > 0 ? validPois : MAP_POIS;
      const toSpawn = Math.max(0, total - aliveCount);
      for (let k = 0; k < toSpawn; k++) {
        const poi = pool[k % pool.length];
        const ang = Math.random() * Math.PI * 2;
        const r = 10 + Math.random() * 14;
        this.spawnEnemy(poi.x + Math.cos(ang) * r, poi.z + Math.sin(ang) * r, poi.name);
      }
    }
  }

  private disposeEnemyGroup(group: THREE.Group) {
    this.container.remove(group);
    group.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry.dispose();
        if (Array.isArray(m.material)) {
          m.material.forEach((mat) => mat.dispose());
        } else if (m.material !== this.matHitbox && m.material !== this.matMuzzle) {
          m.material.dispose();
        }
      }
    });
  }

  public clearAll() {
    for (const e of this.enemies) {
      this.disposeEnemyGroup(e.group);
    }
    this.enemies = [];
    this.hitboxMeshes = [];
  }

  public dispose() {
    this.clearAll();
    this.matHitbox.dispose();
    this.matMuzzle.dispose();
  }
}
