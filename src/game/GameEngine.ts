import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ActiveControlMode,
  CameraPerspective,
  GameSettings,
  HUDState,
  KillBannerInfo,
  KillFeedItem,
  MinimapMarker,
  NearbyPickupInfo,
  NearbyVehicleInfo,
  Posture,
  ScopeType,
  TacticalAlert,
  TacticalAlertTone,
  VehicleHUDState,
  WeaponId,
  WeaponSlotState,
} from '../types/game';
import { TacticalAudioEngine } from './audio';
import {
  animateCharacterRig,
  buildCharacterRig,
  buildFirstPersonArms,
  CharacterRig,
  FirstPersonArms,
} from './characterModel';
import { EnemyManager } from './enemySystem';
import {
  getNearestPoiName,
  getRiverDistance,
  getRoadFactor,
  getTerrainHeight,
  MAP_POIS,
  PLAYABLE_HALF,
  RIVER_HALF_WIDTH,
  WATER_LEVEL_Y,
  buildTerrainMesh,
} from './terrain';
import { createProceduralTextures, ProceduralTextureSet } from './textures';
import { VehicleEntity, VehicleManager } from './vehicles';
import {
  buildWeaponModel,
  BuiltWeaponModel,
  getScopeFov,
  WEAPON_DEFS,
} from './weapons';
import { DynamicWeatherSystem } from './weather';
import { buildOpenWorld, BuiltWorld, WorldPickup } from './worldBuilder';

interface TracerEffect {
  line: THREE.Line;
  life: number;
}

interface SparkEffect {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
}

export type EnginePhase = 'title' | 'playing' | 'paused' | 'gameover';

export class TacticalGameEngine {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;

  private textures: ProceduralTextureSet;
  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private flashlight: THREE.SpotLight;
  private muzzleLight: THREE.PointLight;

  private terrainMesh: THREE.Mesh;
  private terrainMat: THREE.MeshStandardMaterial;
  private world: BuiltWorld;
  private weather: DynamicWeatherSystem;
  private enemyMgr: EnemyManager;
  private vehicleMgr: VehicleManager;
  public audio = new TacticalAudioEngine();

  private activeVehicle: VehicleEntity | null = null;
  private antiLagScale = 1.0;
  private lowFpsStreak = 0;

  private viewmodelGroup = new THREE.Group();
  private fpArms: FirstPersonArms;
  private viewmodels: Partial<Record<WeaponId, BuiltWeaponModel>> = {};
  private currentViewmodel: BuiltWeaponModel | null = null;
  private muzzleFlashMesh: THREE.Mesh;

  private playerRig: CharacterRig;
  private thirdPersonWeapons: Partial<Record<WeaponId, BuiltWeaponModel>> = {};
  private currentThirdPersonWeapon: BuiltWeaponModel | null = null;
  private backHolsterWeapons: Partial<Record<WeaponId, BuiltWeaponModel>> = {};
  private currentBackWeapon: BuiltWeaponModel | null = null;
  private cameraPerspective: CameraPerspective = 'first';
  private camRaycaster = new THREE.Raycaster();

  private tracers: TracerEffect[] = [];
  private sparks: SparkEffect[] = [];

  // Lifecycle & loop
  private frameId = 0;
  private disposed = false;
  private phase: EnginePhase = 'title';
  private settings: GameSettings;
  private lastTime = performance.now();
  private lastRenderTime = performance.now();
  private elapsed = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;
  private measuredFps = 60;
  private hudEmitTimer = 0;

  // Input state
  private keys: Record<string, boolean> = {};
  private mouseDownLeft = false;
  private mouseDownRight = false;
  private semiShotPending = false;
  private pointerLocked = false;
  private touchControlsActive = false;
  private touchMoveX = 0;
  private touchMoveY = 0;
  private touchFiring = false;
  private touchAscend = false;
  private touchDescend = false;

  // Player state
  private playerPos = new THREE.Vector3(0, 10, 4);
  private playerVel = new THREE.Vector3();
  private yaw = 0;
  private pitch = 0;
  private grounded = true;
  private coyoteTimer = 0;
  private landingBounce = 0;
  private health = 100;
  private maxHealth = 100;
  private armor = 50;
  private maxArmor = 100;
  private medkitsCount = 2;
  private armorPlatesCount = 1;
  private stamina = 100;
  private outOfCombatTimer = 0;
  private posture: Posture = 'stand';
  private currentEyeHeight = 1.72;
  private sprintLocked = false;
  private isADS = false;
  private flashlightOn = false;

  // Weapons & combat state
  private activeSlot: 0 | 1 = 0;
  private slots: [WeaponSlotState, WeaponSlotState | null] = [
    { id: 'm4a1', ammoInMag: 30, reserveAmmo: 150, scopeType: '4x' },
    { id: 'mp5', ammoInMag: 35, reserveAmmo: 175, scopeType: '2x' },
  ];
  private fireCooldown = 0;
  private isReloading = false;
  private reloadTimer = 0;
  private reloadDuration = 1.5;

  // Procedural viewmodel & camera feel
  private recoilPitch = 0;
  private recoilYaw = 0;
  private weaponKickZ = 0;
  private bobTimer = 0;
  private stepTimer = 0;
  private swayX = 0;
  private swayY = 0;
  private muzzleFlashTimer = 0;
  private hitmarkerTimer = 0;
  private hitmarkerHeadshot = false;
  private hitmarkerKill = false;
  private damageFlash = 0;
  private damageAngle = 0;
  private kills = 0;
  private headshots = 0;
  private killFeed: KillFeedItem[] = [];
  private tacticalAlerts: TacticalAlert[] = [];
  private killBanner: KillBannerInfo | null = null;
  private lastTrackedWave = 1;
  private lastArmorAlertAt = 0;
  private lastVehicleDmgAlertAt = 0;
  private nextKillId = 1;

  private raycaster = new THREE.Raycaster();
  private _euler = new THREE.Euler(0, 0, 0, 'YXZ');
  private _forward = new THREE.Vector3();
  private _right = new THREE.Vector3();
  private _lookDir = new THREE.Vector3();
  private _tmpVec = new THREE.Vector3();

  private onHudUpdate: (hud: HUDState) => void;
  private onPhaseChange: (phase: EnginePhase) => void;

  constructor(
    private mountEl: HTMLElement,
    initialSettings: GameSettings,
    callbacks: {
      onHudUpdate: (hud: HUDState) => void;
      onPhaseChange: (phase: EnginePhase) => void;
    }
  ) {
    this.settings = { ...initialSettings };
    this.onHudUpdate = callbacks.onHudUpdate;
    this.onPhaseChange = callbacks.onPhaseChange;

    // Detect software WebGL (SwiftShader / llvmpipe / WARP)
    this.isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl && this.settings.graphics !== 'low' && this.settings.graphics !== 'smooth',
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(mountEl.clientWidth || window.innerWidth, mountEl.clientHeight || window.innerHeight);

    mountEl.innerHTML = '';
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    mountEl.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();

    // Studio/Outdoor PMREM environment reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const aspect = (mountEl.clientWidth || window.innerWidth) / (mountEl.clientHeight || window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(this.settings.fov, aspect, 0.08, 520);
    this.scene.add(this.camera);

    // Lighting rig
    this.hemiLight = new THREE.HemisphereLight(0x9ed0f5, 0x4b4636, 0.85);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff1d6, 2.35);
    this.sunLight.castShadow = !this.isSoftwareGl && (this.settings.graphics === 'standard' || this.settings.graphics === 'high');
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 260;
    const d = 85;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0006;
    this.sunLight.shadow.normalBias = 0.03;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Tactical Weapon Flashlight
    this.flashlight = new THREE.SpotLight(0xfff6e0, 0, 68, Math.PI / 5.5, 0.45, 1.4);
    this.flashlight.position.set(0.15, -0.1, -0.3);
    this.flashlight.target.position.set(0, -0.1, -15);
    this.camera.add(this.flashlight);
    this.camera.add(this.flashlight.target);

    // Muzzle flash light
    this.muzzleLight = new THREE.PointLight(0xffaa33, 0, 14, 2);
    this.muzzleLight.position.set(0.15, -0.1, -0.8);
    this.camera.add(this.muzzleLight);

    // Procedural textures, terrain, and open world
    this.textures = createProceduralTextures(this.renderer);
    const highDetail = this.settings.graphics === 'high';
    const terr = buildTerrainMesh(this.textures.terrainDetail, highDetail);
    this.terrainMesh = terr.mesh;
    this.terrainMat = terr.material;
    this.scene.add(this.terrainMesh);

    this.world = buildOpenWorld(this.textures, highDetail);
    this.scene.add(this.world.worldGroup);

    this.weather = new DynamicWeatherSystem(
      this.scene,
      this.renderer,
      this.sunLight,
      this.hemiLight,
      this.textures.particleSoft,
      () => this.audio.playThunder()
    );

    this.enemyMgr = new EnemyManager(this.scene, this.textures);
    this.enemyMgr.spawnInitialSquads(this.settings.enemyCount);

    this.vehicleMgr = new VehicleManager(this.scene, this.textures);
    this.vehicleMgr.spawnAll(this.world.vehicleSpawns, this.world.colliders);

    // First-person weapon viewmodel + articulated armored arms
    this.camera.add(this.viewmodelGroup);
    this.fpArms = buildFirstPersonArms(this.textures);
    this.viewmodelGroup.add(this.fpArms.group);

    this.muzzleFlashMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.055, 0),
      new THREE.MeshBasicMaterial({
        color: 0xffd166,
        transparent: true,
        opacity: 0.92,
      })
    );
    this.muzzleFlashMesh.visible = false;
    this.viewmodelGroup.add(this.muzzleFlashMesh);

    // Third-person / Title screen realistic articulated player character
    this.playerRig = buildCharacterRig(this.textures, 'player');
    this.playerRig.root.visible = true;
    this.scene.add(this.playerRig.root);

    this.equipViewmodel('m4a1');
    this.resetPlayerState();
    this.applySettings(this.settings);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.startLoop();
  }

  private applyScopeVisibility(model: BuiltWeaponModel | null, scope: ScopeType) {
    if (!model) return;
    model.scopeAttachments['2x'].visible = scope === '2x';
    model.scopeAttachments['4x'].visible = scope === '4x';
    model.scopeAttachments['8x'].visible = scope === '8x';
  }

  private syncBackHolsterWeapon() {
    const otherSlot = this.slots[this.activeSlot === 0 ? 1 : 0];
    if (this.currentBackWeapon) {
      this.currentBackWeapon.group.visible = false;
      this.currentBackWeapon = null;
    }
    if (!otherSlot) return;
    if (!this.backHolsterWeapons[otherSlot.id]) {
      const builtBack = buildWeaponModel(
        otherSlot.id,
        this.textures.wood,
        this.textures.gunMetal,
        otherSlot.scopeType
      );
      builtBack.group.scale.setScalar(0.92);
      this.playerRig.backWeaponMount.add(builtBack.group);
      this.backHolsterWeapons[otherSlot.id] = builtBack;
    }
    this.currentBackWeapon = this.backHolsterWeapons[otherSlot.id]!;
    this.currentBackWeapon.group.visible = true;
    this.applyScopeVisibility(this.currentBackWeapon, otherSlot.scopeType);
  }

  private equipViewmodel(id: WeaponId) {
    const slotScope = this.getActiveSlot()?.scopeType ?? WEAPON_DEFS[id].defaultScope ?? 'iron';
    if (this.currentViewmodel) {
      this.currentViewmodel.group.visible = false;
    }
    if (!this.viewmodels[id]) {
      const built = buildWeaponModel(id, this.textures.wood, this.textures.gunMetal, slotScope);
      this.viewmodelGroup.add(built.group);
      this.viewmodels[id] = built;
    }
    this.currentViewmodel = this.viewmodels[id]!;
    this.currentViewmodel.group.visible = true;
    this.applyScopeVisibility(this.currentViewmodel, slotScope);

    // Also equip matching 3rd-person weapon inside playerRig.weaponMount
    if (this.currentThirdPersonWeapon) {
      this.currentThirdPersonWeapon.group.visible = false;
    }
    if (!this.thirdPersonWeapons[id]) {
      const built3p = buildWeaponModel(id, this.textures.wood, this.textures.gunMetal, slotScope);
      built3p.group.rotation.y = Math.PI;
      built3p.group.scale.setScalar(0.95);
      built3p.group.position.set(-0.02, 0.02, 0.1);
      this.playerRig.weaponMount.add(built3p.group);
      this.thirdPersonWeapons[id] = built3p;
    }
    this.currentThirdPersonWeapon = this.thirdPersonWeapons[id]!;
    this.currentThirdPersonWeapon.group.visible = true;
    this.applyScopeVisibility(this.currentThirdPersonWeapon, slotScope);

    this.syncBackHolsterWeapon();
  }

  public resetPlayerState() {
    const startX = 0;
    const startZ = 2;
    this.playerPos.set(startX, getTerrainHeight(startX, startZ) + 1.72, startZ);
    this.playerVel.set(0, 0, 0);
    this.yaw = Math.PI; // Look south into Base Militar Alpha
    this.pitch = -0.02;
    this.health = 100;
    this.armor = 50;
    this.medkitsCount = 2;
    this.armorPlatesCount = 1;
    this.stamina = 100;
    this.posture = 'stand';
    this.currentEyeHeight = 1.72;
    this.sprintLocked = false;
    this.kills = 0;
    this.headshots = 0;
    this.killFeed = [];
    this.tacticalAlerts = [];
    this.killBanner = null;
    this.lastTrackedWave = 1;
    this.lastArmorAlertAt = 0;
    this.lastVehicleDmgAlertAt = 0;
    this.activeSlot = 0;
    this.slots = [
      { id: 'm4a1', ammoInMag: 30, reserveAmmo: 150, scopeType: '4x' },
      { id: 'mp5', ammoInMag: 35, reserveAmmo: 175, scopeType: '2x' },
    ];
    this.isReloading = false;
    this.isADS = false;
    this.landingBounce = 0;
    this.activeVehicle = null;
    this.vehicleMgr.recallDrone();
    this.vehicleMgr.spawnAll(this.world.vehicleSpawns, this.world.colliders);
    this.equipViewmodel('m4a1');
    this.enemyMgr.spawnInitialSquads(this.settings.enemyCount);
    for (const op of this.world.openings) {
      op.isOpen = false;
      op.progress = 0;
      op.pivot.rotation.y = op.closedAngle;
      if (op.collider) op.collider.disabled = false;
    }
    for (const p of this.world.pickups) {
      p.active = true;
      p.group.visible = true;
    }
  }

  public startGame() {
    this.audio.unlock();
    this.resetPlayerState();
    this.phase = 'playing';
    this.viewmodelGroup.visible = true;
    this.onPhaseChange('playing');
    this.pushTacticalAlert(
      'OPERACIÓN ACTIVA · OLEADA 1',
      'Sector Valle Sierra bajo alerta hostil. Vehículos listos en Base Alpha y Aeropuerto.',
      'combat',
      true
    );
    if (!this.touchControlsActive) {
      this.requestPointerLock();
    }
    this.emitHud(true);
  }

  public resumeGame() {
    this.audio.unlock();
    this.phase = 'playing';
    this.viewmodelGroup.visible = !this.activeVehicle && !this.vehicleMgr.drone.active;
    this.onPhaseChange('playing');
    if (!this.touchControlsActive) {
      this.requestPointerLock();
    }
  }

  public pauseGame() {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      this.keys = {};
      this.mouseDownLeft = false;
      this.mouseDownRight = false;
      this.touchFiring = false;
      this.touchAscend = false;
      this.touchDescend = false;
      this.touchMoveX = 0;
      this.touchMoveY = 0;
      this.isADS = false;
      if (document.pointerLockElement === this.renderer.domElement) {
        document.exitPointerLock();
      }
      this.onPhaseChange('paused');
    }
  }

  public returnToTitle() {
    this.phase = 'title';
    this.keys = {};
    this.mouseDownLeft = false;
    this.mouseDownRight = false;
    this.touchFiring = false;
    this.touchAscend = false;
    this.touchDescend = false;
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.activeVehicle = null;
    this.vehicleMgr.recallDrone();
    this.vehicleMgr.spawnAll(this.world.vehicleSpawns, this.world.colliders);
    if (document.pointerLockElement === this.renderer.domElement) {
      document.exitPointerLock();
    }
    this.onPhaseChange('title');
  }

  public setTouchControlsActive(active: boolean) {
    this.touchControlsActive = active;
    if (active && document.pointerLockElement === this.renderer.domElement) {
      document.exitPointerLock();
    }
    this.emitHud(true);
  }

  // Virtual Mobile Controls API
  public setTouchMove(x: number, y: number) {
    this.touchMoveX = THREE.MathUtils.clamp(x, -1, 1);
    this.touchMoveY = THREE.MathUtils.clamp(y, -1, 1);
  }

  public addTouchLookDelta(dx: number, dy: number) {
    if (this.phase !== 'playing') return;
    const sensScale = this.settings.touchSensitivity * 0.000032;
    const slot = this.getActiveSlot();
    let adsFactor = 1;
    if (this.isADS) {
      const s = slot.scopeType;
      const scopeMult = s === '8x' ? 0.28 : s === '4x' ? 0.45 : s === '2x' ? 0.65 : 0.76;
      adsFactor = this.settings.adsMultiplier * scopeMult;
    }
    this.yaw -= dx * sensScale * adsFactor;
    this.pitch -= dy * sensScale * adsFactor;
    this.pitch = THREE.MathUtils.clamp(this.pitch, -Math.PI * 0.47, Math.PI * 0.47);
  }

  public setTouchFiring(active: boolean) {
    this.audio.unlock();
    if (active && !this.touchFiring) {
      this.semiShotPending = true;
    }
    this.touchFiring = active;
  }

  public setTouchAscend(active: boolean) {
    this.touchAscend = active;
  }

  public setTouchDescend(active: boolean) {
    this.touchDescend = active;
  }

  public toggleAds() {
    this.audio.unlock();
    if (this.activeVehicle || this.vehicleMgr.drone.active) {
      this.fireVehicleOrDroneMissile();
      return;
    }
    this.isADS = !this.isADS;
    this.emitHud(true);
  }

  public triggerJump() {
    this.audio.unlock();
    if (this.phase !== 'playing') return;
    if (this.activeVehicle || this.vehicleMgr.drone.active) return;
    if (this.posture === 'prone') {
      this.posture = 'crouch';
      this.emitHud(true);
      return;
    }
    if (this.grounded || this.coyoteTimer > 0) {
      this.playerVel.y = 7.4;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.posture = 'stand';
      this.emitHud(true);
    }
  }

  public toggleCrouch() {
    if (this.phase !== 'playing') return;
    if (this.activeVehicle || this.vehicleMgr.drone.active) return;
    this.posture = this.posture === 'crouch' ? 'stand' : 'crouch';
    this.sprintLocked = false;
    this.emitHud(true);
  }

  public toggleProne() {
    if (this.phase !== 'playing') return;
    if (this.activeVehicle || this.vehicleMgr.drone.active) return;
    this.posture = this.posture === 'prone' ? 'stand' : 'prone';
    this.sprintLocked = false;
    this.emitHud(true);
  }

  public toggleSprintLock() {
    if (this.phase !== 'playing') return;
    this.sprintLocked = !this.sprintLocked;
    if (this.sprintLocked) {
      this.posture = 'stand';
      this.isADS = false;
    }
    this.emitHud(true);
  }

  public triggerReload() {
    if (this.activeVehicle || this.vehicleMgr.drone.active) return;
    this.startReload();
  }

  public triggerSwitchWeapon() {
    if (this.activeVehicle || this.vehicleMgr.drone.active) return;
    if (this.slots[1]) {
      this.switchSlot(this.activeSlot === 0 ? 1 : 0);
    }
  }

  public triggerEquip() {
    this.tryEquipNearby();
  }

  public toggleVehicle() {
    if (this.phase !== 'playing') return;
    this.audio.unlock();
    if (this.vehicleMgr.drone.active) {
      this.vehicleMgr.recallDrone();
    }
    if (this.activeVehicle) {
      this.exitVehicle();
      return;
    }
    const near = this.vehicleMgr.findNearestVehicle(
      this.playerPos.x,
      this.playerPos.y - this.currentEyeHeight,
      this.playerPos.z
    );
    if (near) {
      this.enterVehicle(near);
    }
  }

  public toggleDrone() {
    if (this.phase !== 'playing') return;
    this.audio.unlock();
    if (this.vehicleMgr.drone.active) {
      this.vehicleMgr.recallDrone();
      this.pushKillFeed('Dron MQ-9 recogido', false, 'Dron');
      this.pushTacticalAlert('DRON RECOGIDO', 'Enlace aéreo desconectado. Modo infantería.', 'vehicle', false);
      this.emitHud(true);
      return;
    }
    if (this.activeVehicle) {
      this.exitVehicle();
    }
    this.isADS = false;
    this.isReloading = false;
    this.vehicleMgr.deployDrone(this.playerPos, this.yaw);
    this.audio.playPickup();
    this.pushKillFeed('Dron MQ-9 desplegado', false, 'Dron MQ-9');
    this.pushTacticalAlert(
      'ENLACE DRON MQ-9 ACTIVO',
      'Armamento aéreo y lanzamisiles guiados listos para combate.',
      'vehicle',
      true
    );
    this.emitHud(true);
  }

  public triggerMissileFire() {
    if (this.phase !== 'playing') return;
    this.audio.unlock();
    this.fireVehicleOrDroneMissile();
  }

  private enterVehicle(v: VehicleEntity) {
    this.activeVehicle = v;
    this.isADS = false;
    this.isReloading = false;
    this.sprintLocked = false;
    this.yaw = v.yaw;
    this.pitch = v.kind === 'jet' ? 0.04 : -0.06;
    this.vehicleMgr.triggerVehicleDoorSequence(v, 1.5);
    this.audio.playVehicleHatch(true);
    this.pushKillFeed(`En cabina: ${v.name}`, false, 'Vehículo');
    const detail =
      v.kind === 'jet'
        ? 'Cañón rotativo 30mm y misiles aire-tierra armados.'
        : v.kind === 'helicopter'
        ? 'Minigun M134 y cohetes tácticos en línea.'
        : v.kind === 'tank'
        ? 'Cañón principal 120mm HE y ametralladora coaxial listos.'
        : 'Torreta 7.62mm y tracción 4x4 blindada operativa.';
    this.pushTacticalAlert(`SISTEMAS EN LÍNEA · ${v.name.toUpperCase()}`, detail, 'vehicle', true);
    this.emitHud(true);
  }

  private exitVehicle() {
    const v = this.activeVehicle;
    if (!v) return;
    this.activeVehicle = null;
    this.vehicleMgr.triggerVehicleDoorSequence(v, 2.2);
    // Place operator safely beside vehicle on ground/bridge
    const exitX = v.pos.x + Math.cos(v.yaw) * 3.8;
    const exitZ = v.pos.z - Math.sin(v.yaw) * 3.8;
    const clampedX = THREE.MathUtils.clamp(exitX, -PLAYABLE_HALF, PLAYABLE_HALF);
    const clampedZ = THREE.MathUtils.clamp(exitZ, -PLAYABLE_HALF, PLAYABLE_HALF);
    const floor = this.vehicleMgr.getSurfaceHeight(clampedX, clampedZ, this.world.colliders, v.pos.y + 4);
    this.playerPos.set(clampedX, Math.max(floor, WATER_LEVEL_Y + 0.1) + 1.72, clampedZ);
    this.playerVel.set(0, 0, 0);
    this.grounded = true;
    this.pitch = 0;
    this.audio.playVehicleHatch(false);
    this.pushKillFeed(`Desembarco de ${v.name}`, false, 'Vehículo');
    this.emitHud(true);
  }

  public toggleCameraPerspective() {
    if (this.phase !== 'playing') return;
    this.cameraPerspective = this.cameraPerspective === 'first' ? 'third' : 'first';
    this.audio.playPickup();
    this.emitHud(true);
  }

  public cycleScope() {
    if (this.phase !== 'playing') return;
    const order: ScopeType[] = ['iron', '2x', '4x', '8x'];
    const slot = this.getActiveSlot();
    const next = order[(order.indexOf(slot.scopeType) + 1) % order.length];
    slot.scopeType = next;
    this.applyScopeVisibility(this.currentViewmodel, next);
    this.applyScopeVisibility(this.currentThirdPersonWeapon, next);
    this.audio.playPickup();
    const label =
      next === 'iron' ? 'Sin Mira' : next === '8x' ? 'Mira Francotirador 8X' : `Mira ${next.toUpperCase()}`;
    this.pushKillFeed(`Óptica: ${label}`, false, WEAPON_DEFS[slot.id].name);
    this.emitHud(true);
  }

  public equipFromArmory(weaponId: WeaponId, scope: ScopeType, slotIdx: 0 | 1) {
    const def = WEAPON_DEFS[weaponId];
    this.slots[slotIdx] = {
      id: weaponId,
      ammoInMag: def.magSize,
      reserveAmmo: def.startReserve,
      scopeType: scope,
    };
    this.activeSlot = slotIdx;
    this.isReloading = false;
    this.equipViewmodel(weaponId);
    this.audio.playPickup();
    this.pushKillFeed(`Armería: ${def.name} (${scope.toUpperCase()})`, false, 'Armería');
    this.pushTacticalAlert(
      `ARMAMENTO EQUIPADO · ${def.name.toUpperCase()}`,
      `${def.category} · Óptica ${scope === 'iron' ? 'Hierro' : scope.toUpperCase()} · Cargador ${def.magSize}`,
      'supply',
      false
    );
    this.emitHud(true);
  }

  public useMedkit(): boolean {
    if (this.medkitsCount <= 0 || this.health >= this.maxHealth) return false;
    this.medkitsCount--;
    this.health = Math.min(this.maxHealth, this.health + 55);
    this.audio.playPickup();
    this.pushKillFeed('Botiquín usado (+55 Salud)', false, 'Mochila');
    this.emitHud(true);
    return true;
  }

  public useArmorPlate(): boolean {
    if (this.armorPlatesCount <= 0 || this.armor >= this.maxArmor) return false;
    this.armorPlatesCount--;
    this.armor = Math.min(this.maxArmor, this.armor + 50);
    this.audio.playPickup();
    this.pushKillFeed('Placa blindaje equipada (+50)', false, 'Mochila');
    this.emitHud(true);
    return true;
  }

  public requestPointerLock() {
    if (
      this.phase === 'playing' &&
      !this.touchControlsActive &&
      document.pointerLockElement !== this.renderer.domElement
    ) {
      this.renderer.domElement.requestPointerLock?.();
    }
  }

  private getBasePixelRatio(): number {
    if (this.isSoftwareGl) return 1;
    if (this.settings.graphics === 'smooth') return 0.72;
    if (this.settings.graphics === 'low') return 0.85;
    if (this.settings.graphics === 'standard') return Math.min(window.devicePixelRatio, 1.25);
    return Math.min(window.devicePixelRatio, 2);
  }

  public applySettings(next: GameSettings) {
    const prevEnemyCount = this.settings.enemyCount;
    this.settings = { ...next };
    this.antiLagScale = 1.0;
    this.lowFpsStreak = 0;
    this.audio.setMuted(next.muted);
    this.audio.setVolume(next.volume);
    this.weather.setQuality(next.graphics);

    if (prevEnemyCount !== next.enemyCount) {
      this.enemyMgr.adjustTargetCount(next.enemyCount, this.playerPos);
      if (this.phase === 'playing') this.emitHud(true);
    }

    if (this.isSoftwareGl) {
      this.renderer.setPixelRatio(1);
      this.renderer.shadowMap.enabled = false;
      this.sunLight.castShadow = false;
    } else {
      if (next.graphics === 'smooth') {
        this.renderer.setPixelRatio(0.72);
        this.renderer.shadowMap.enabled = false;
        this.sunLight.castShadow = false;
        this.camera.far = 250;
      } else if (next.graphics === 'low') {
        this.renderer.setPixelRatio(0.85);
        this.renderer.shadowMap.enabled = false;
        this.sunLight.castShadow = false;
        this.camera.far = 310;
      } else if (next.graphics === 'standard') {
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
        this.renderer.shadowMap.enabled = true;
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.set(1024, 1024);
        this.sunLight.shadow.map?.dispose();
        this.sunLight.shadow.map = null;
        this.camera.far = 480;
      } else {
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.set(2048, 2048);
        this.sunLight.shadow.map?.dispose();
        this.sunLight.shadow.map = null;
        this.camera.far = 680;
      }
    }
    this.camera.updateProjectionMatrix();
  }

  private onKeyDown = (e: KeyboardEvent) => {
    this.keys[e.code] = true;
    if (e.code === 'Escape') {
      if (this.phase === 'playing') {
        this.pauseGame();
      }
      return;
    }
    if (this.phase !== 'playing') return;

    if (e.code === 'Digit1') this.switchSlot(0);
    if (e.code === 'Digit2') this.switchSlot(1);
    if (e.code === 'KeyR') this.triggerReload();
    if (e.code === 'KeyE') {
      if (this.activeVehicle) {
        this.exitVehicle();
      } else {
        const nearV = !this.vehicleMgr.drone.active
          ? this.vehicleMgr.findNearestVehicle(
              this.playerPos.x,
              this.playerPos.y - this.currentEyeHeight,
              this.playerPos.z
            )
          : null;
        const nearP = this.findNearbyPickup();
        const nearOp = this.world.findNearestOpening(
          this.playerPos.x,
          this.playerPos.y - this.currentEyeHeight + 1.0,
          this.playerPos.z
        );
        const interactObj = nearP ?? nearOp;
        const distInteract = interactObj
          ? Math.hypot(interactObj.x - this.playerPos.x, interactObj.z - this.playerPos.z)
          : 999;
        const distVeh = nearV
          ? Math.hypot(nearV.pos.x - this.playerPos.x, nearV.pos.z - this.playerPos.z)
          : 999;

        if (interactObj && (!nearV || distInteract < distVeh - 0.5)) {
          this.tryEquipNearby();
        } else if (nearV) {
          this.enterVehicle(nearV);
        } else {
          this.tryEquipNearby();
        }
      }
    }
    if (e.code === 'KeyF') {
      this.flashlightOn = !this.flashlightOn;
      this.flashlight.intensity = this.flashlightOn ? 4.5 : 0;
      this.audio.playPickup();
    }
    if (e.code === 'KeyC' || e.code === 'ControlLeft') {
      this.toggleCrouch();
    }
    if (e.code === 'KeyZ') {
      this.toggleProne();
    }
    if (e.code === 'KeyH') {
      this.useMedkit();
    }
    if (e.code === 'KeyQ') {
      this.toggleDrone();
    }
    if (e.code === 'KeyG') {
      this.fireVehicleOrDroneMissile();
    }
    if (e.code === 'KeyV') {
      this.toggleCameraPerspective();
    }
    if (e.code === 'KeyT') {
      this.cycleScope();
    }
    if (e.code === 'Space') {
      this.triggerJump();
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  private onBlur = () => {
    this.keys = {};
    this.mouseDownLeft = false;
    this.mouseDownRight = false;
    this.touchFiring = false;
    this.touchAscend = false;
    this.touchDescend = false;
    this.touchMoveX = 0;
    this.touchMoveY = 0;
  };

  private onMouseDown = (e: MouseEvent) => {
    if (this.phase !== 'playing' || this.touchControlsActive) return;
    this.audio.unlock();
    if (!this.pointerLocked) {
      this.requestPointerLock();
      return;
    }
    if (e.button === 0) {
      this.mouseDownLeft = true;
      this.semiShotPending = true;
    } else if (e.button === 2) {
      this.mouseDownRight = true;
      if (this.activeVehicle || this.vehicleMgr.drone.active) {
        this.fireVehicleOrDroneMissile();
      } else {
        this.isADS = true;
      }
    }
  };

  private onMouseUp = (e: MouseEvent) => {
    if (e.button === 0) this.mouseDownLeft = false;
    if (e.button === 2) {
      this.mouseDownRight = false;
      this.isADS = false;
    }
  };

  private onMouseMove = (e: MouseEvent) => {
    if (this.phase !== 'playing' || !this.pointerLocked) return;

    // Sensitivity 1 to 400 (100 = 0.0024 rad/px; 400 = 0.0096 rad/px)
    const sensScale = this.settings.sensitivity * 0.000024;
    const slot = this.getActiveSlot();
    let adsFactor = 1;
    if (this.isADS) {
      const s = slot.scopeType;
      const scopeMult = s === '8x' ? 0.28 : s === '4x' ? 0.45 : s === '2x' ? 0.65 : 0.76;
      adsFactor = this.settings.adsMultiplier * scopeMult;
    }

    const dx = e.movementX || 0;
    const dy = e.movementY || 0;

    this.yaw -= dx * sensScale * adsFactor;
    this.pitch -= dy * sensScale * adsFactor;
    this.pitch = THREE.MathUtils.clamp(this.pitch, -Math.PI * 0.47, Math.PI * 0.47);

    // Weapon sway feedback
    this.swayX = THREE.MathUtils.clamp(this.swayX - dx * 0.00025, -0.028, 0.028);
    this.swayY = THREE.MathUtils.clamp(this.swayY + dy * 0.00025, -0.028, 0.028);
  };

  private onWheel = (e: WheelEvent) => {
    if (this.phase !== 'playing') return;
    if (Math.abs(e.deltaY) > 4 && this.slots[1]) {
      this.switchSlot(this.activeSlot === 0 ? 1 : 0);
    }
  };

  private onPointerLockChange = () => {
    this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
    if (!this.pointerLocked && this.phase === 'playing') {
      this.keys = {};
      this.mouseDownLeft = false;
      this.mouseDownRight = false;
      this.isADS = false;
    }
    this.emitHud(true);
  };

  private onContextMenu = (e: MouseEvent) => e.preventDefault();

  private onResize = () => {
    const w = this.mountEl.clientWidth || window.innerWidth;
    const h = this.mountEl.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private bindEvents() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    window.addEventListener('resize', this.onResize);
    document.addEventListener('pointerlockchange', this.onPointerLockChange);
    document.addEventListener('mousemove', this.onMouseMove);
    const dom = this.renderer.domElement;
    dom.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mouseup', this.onMouseUp);
    dom.addEventListener('wheel', this.onWheel, { passive: true });
    dom.addEventListener('contextmenu', this.onContextMenu);
  }

  private getActiveSlot(): WeaponSlotState {
    return this.slots[this.activeSlot] || this.slots[0];
  }

  private switchSlot(slotIdx: 0 | 1) {
    if (!this.slots[slotIdx] || this.activeSlot === slotIdx) return;
    this.activeSlot = slotIdx;
    this.isReloading = false;
    this.isADS = false;
    this.equipViewmodel(this.slots[slotIdx]!.id);
    this.audio.playPickup();
    this.emitHud(true);
  }

  private startReload() {
    const slot = this.getActiveSlot();
    const def = WEAPON_DEFS[slot.id];
    if (this.isReloading || slot.ammoInMag >= def.magSize || slot.reserveAmmo <= 0) return;
    this.isReloading = true;
    this.isADS = false;
    this.reloadDuration = def.reloadTime;
    this.reloadTimer = def.reloadTime;
    this.audio.playReload(slot.id);
  }

  private findNearbyPickup(): WorldPickup | null {
    let best: WorldPickup | null = null;
    let bestDist = 3.2;
    for (const p of this.world.pickups) {
      if (!p.active) continue;
      const d = Math.hypot(p.x - this.playerPos.x, p.z - this.playerPos.z);
      if (d < bestDist && Math.abs(p.y - (this.playerPos.y - 1.5)) < 3.0) {
        bestDist = d;
        best = p;
      }
    }
    return best;
  }

  private tryEquipNearby() {
    const p = this.findNearbyPickup();
    if (!p) {
      const op = this.world.findNearestOpening(
        this.playerPos.x,
        this.playerPos.y - this.currentEyeHeight + 1.0,
        this.playerPos.z
      );
      if (op) {
        const toggled = this.world.toggleOpening(op.uid);
        if (toggled) {
          this.audio.playDoorToggle(toggled.isOpen);
          this.pushKillFeed(
            `${toggled.kind === 'door' ? 'Puerta' : 'Ventana'} ${toggled.isOpen ? 'abierta' : 'cerrada'}`,
            false,
            'Vivienda'
          );
          this.emitHud(true);
        }
      }
      return;
    }

    if (p.kind === 'weapon' && p.weaponId) {
      const def = WEAPON_DEFS[p.weaponId];
      // If we already carry this weapon, refill its ammo!
      const existingIdx = this.slots.findIndex((s) => s?.id === p.weaponId);
      if (existingIdx >= 0) {
        const s = this.slots[existingIdx]!;
        s.reserveAmmo += def.magSize * 2;
      } else {
        // Equip into active slot (or slot 0)
        const targetIdx = this.activeSlot;
        this.slots[targetIdx] = {
          id: p.weaponId,
          ammoInMag: def.magSize,
          reserveAmmo: def.startReserve,
          scopeType: def.defaultScope ?? 'iron',
        };
        this.isReloading = false;
        this.equipViewmodel(p.weaponId);
      }
      p.active = false;
      p.group.visible = false;
      p.respawnTimer = 35;
      this.audio.playPickup();
      this.pushKillFeed(`Equipado: ${def.name}`, false, def.category);
    } else if (p.kind === 'ammo') {
      for (const s of this.slots) {
        if (s) {
          s.reserveAmmo += WEAPON_DEFS[s.id].magSize * 2;
        }
      }
      p.active = false;
      p.group.visible = false;
      p.respawnTimer = 25;
      this.audio.playPickup();
    } else if (p.kind === 'medkit') {
      if (this.medkitsCount < 5) {
        this.medkitsCount++;
        p.active = false;
        p.group.visible = false;
        p.respawnTimer = 25;
        this.audio.playPickup();
        this.pushKillFeed('Botiquín guardado en mochila', false, 'Suministro');
      } else if (this.health < this.maxHealth) {
        this.health = Math.min(this.maxHealth, this.health + 55);
        p.active = false;
        p.group.visible = false;
        p.respawnTimer = 25;
        this.audio.playPickup();
      }
    } else if (p.kind === 'armor') {
      if (this.armorPlatesCount < 4) {
        this.armorPlatesCount++;
        p.active = false;
        p.group.visible = false;
        p.respawnTimer = 28;
        this.audio.playPickup();
        this.pushKillFeed('Placa guardada en mochila', false, 'Blindaje');
      } else if (this.armor < this.maxArmor) {
        this.armor = Math.min(this.maxArmor, this.armor + 50);
        p.active = false;
        p.group.visible = false;
        p.respawnTimer = 28;
        this.audio.playPickup();
      }
    }
    this.emitHud(true);
  }

  private pushKillFeed(
    text: string,
    isHeadshot: boolean,
    weaponName: string,
    kind: 'kill' | 'dispatch' = 'dispatch'
  ) {
    this.killFeed.unshift({
      id: this.nextKillId++,
      kind,
      text,
      isHeadshot,
      weaponName,
      timestamp: performance.now(),
    });
    if (this.killFeed.length > 4) this.killFeed.length = 4;
  }

  private pushTacticalAlert(
    title: string,
    detail: string,
    tone: TacticalAlertTone,
    playSfx = false
  ) {
    this.tacticalAlerts.unshift({
      id: this.nextKillId++,
      title,
      detail,
      tone,
      timestamp: performance.now(),
    });
    if (this.tacticalAlerts.length > 2) this.tacticalAlerts.length = 2;
    if (playSfx) {
      this.audio.playAlertTone(tone);
    }
  }

  private triggerKillBanner(text: string, weaponName: string, poiName: string, isHeadshot: boolean) {
    this.killBanner = {
      id: this.nextKillId++,
      text,
      weaponName,
      poiName,
      isHeadshot,
      timestamp: performance.now(),
    };
  }

  private fireWeapon() {
    const slot = this.getActiveSlot();
    const def = WEAPON_DEFS[slot.id];

    if (this.isReloading) return;
    if (slot.ammoInMag <= 0) {
      this.startReload();
      return;
    }

    slot.ammoInMag--;
    this.fireCooldown = 60 / def.fireRate;
    this.outOfCombatTimer = 0;

    // Audio & Muzzle Flash
    this.audio.playGunshot(def.id, 1);
    if (!def.suppressed) {
      this.muzzleFlashTimer = 0.045;
      this.muzzleLight.color.setHex(def.isPlasma ? 0x22d3ee : 0xffaa33);
      this.muzzleLight.intensity = 4.2;
      (this.muzzleFlashMesh.material as THREE.MeshBasicMaterial).color.setHex(
        def.isPlasma ? 0x22d3ee : 0xffd166
      );
      this.enemyMgr.alertNearby(this.playerPos.x, this.playerPos.z, 75);
    }

    // Recoil & Kickback
    const adsRecoilMult = this.isADS ? 0.62 : 1.0;
    this.recoilPitch += def.recoilPitch * adsRecoilMult;
    this.recoilYaw += (Math.random() - 0.5) * 2 * def.recoilYaw * adsRecoilMult;
    this.weaponKickZ = Math.min(0.11, this.weaponKickZ + 0.055);

    // Muzzle world origin for tracers
    const muzzleOrigin = new THREE.Vector3();
    if (this.cameraPerspective === 'third' && this.currentThirdPersonWeapon) {
      this.currentThirdPersonWeapon.muzzleAnchor.getWorldPosition(muzzleOrigin);
    } else if (this.currentViewmodel) {
      this.currentViewmodel.muzzleAnchor.getWorldPosition(muzzleOrigin);
    } else {
      muzzleOrigin.copy(this.camera.position);
    }

    // Raycast targets: world geometry + terrain + enemy hitboxes
    const targets: THREE.Object3D[] = [
      this.terrainMesh,
      ...this.world.raycastMeshes,
      ...this.enemyMgr.hitboxMeshes,
    ];

    const spread = this.isADS ? def.adsSpread : def.hipSpread;
    let landedAnyHit = false;
    let landedHeadshot = false;
    let landedKill = false;
    const tracerColor = def.isPlasma ? 0x22d3ee : 0xffd166;

    for (let p = 0; p < def.pellets; p++) {
      const dir = new THREE.Vector3(
        (Math.random() - 0.5) * spread * 2,
        (Math.random() - 0.5) * spread * 2,
        -1
      ).normalize();
      dir.applyQuaternion(this.camera.quaternion);

      this.raycaster.set(this.camera.position, dir);
      this.raycaster.far = def.range;
      const hits = this.raycaster.intersectObjects(targets, false);

      let endPoint = this.camera.position.clone().addScaledVector(dir, Math.min(def.range, 160));
      if (hits.length > 0) {
        const hit = hits[0];
        endPoint = hit.point;
        const ud = hit.object.userData as { enemyId?: number; isHead?: boolean };
        if (ud && typeof ud.enemyId === 'number') {
          const isHead = Boolean(ud.isHead);
          const dmg = Math.round(def.damage * (isHead ? def.headshotMult : 1));
          const res = this.enemyMgr.damageEnemy(ud.enemyId, dmg);
          if (res.hit) {
            landedAnyHit = true;
            if (isHead) landedHeadshot = true;
            this.spawnSparks(hit.point, 0xef4444, 4);
            if (res.killed) {
              landedKill = true;
              this.kills++;
              if (isHead) this.headshots++;
              this.pushKillFeed(`Hostil abatido (${res.poiName})`, isHead, def.name, 'kill');
              this.triggerKillBanner(
                isHead ? 'TIRO A LA CABEZA' : 'BAJA CONFIRMADA',
                def.name,
                res.poiName,
                isHead
              );
            }
          }
        } else {
          this.spawnSparks(hit.point, def.isPlasma ? 0x22d3ee : 0xfbbf24, 3);
        }
      }

      if (p % 2 === 0 || def.pellets === 1) {
        this.spawnTracer(muzzleOrigin, endPoint, tracerColor);
      }
    }

    if (landedAnyHit) {
      this.hitmarkerTimer = 0.14;
      this.hitmarkerHeadshot = landedHeadshot;
      this.hitmarkerKill = landedKill;
      this.audio.playHitmarker(landedHeadshot || landedKill);
    }

    if (slot.ammoInMag === 0 && slot.reserveAmmo > 0) {
      this.startReload();
    }
    this.emitHud(true);
  }

  private fireVehicleOrDroneBullets() {
    const targets: THREE.Object3D[] = [
      this.terrainMesh,
      ...this.world.raycastMeshes,
      ...this.enemyMgr.hitboxMeshes,
    ];

    if (this.vehicleMgr.drone.active) {
      const d = this.vehicleMgr.drone;
      if (d.gunCooldown > 0) return;
      d.gunCooldown = 0.1;
      this.audio.playVehicleGunshot('drone');
      const muzzle = new THREE.Vector3();
      d.muzzlePoint.getWorldPosition(muzzle);
      const dir = new THREE.Vector3(
        (Math.random() - 0.5) * 0.025,
        (Math.random() - 0.5) * 0.025,
        -1
      )
        .normalize()
        .applyQuaternion(this.camera.quaternion);
      this.raycaster.set(this.camera.position, dir);
      this.raycaster.far = 260;
      const hits = this.raycaster.intersectObjects(targets, false);
      let endPt = this.camera.position.clone().addScaledVector(dir, 200);
      if (hits.length > 0) {
        endPt = hits[0].point;
        this.applyRayHitDamage(hits[0], 28, 'Dron MQ-9');
      }
      this.spawnTracer(muzzle, endPt, 0x38bdf8);
      return;
    }

    const v = this.activeVehicle;
    if (!v || v.gunCooldown > 0) return;

    const rate = v.kind === 'jet' ? 0.075 : v.kind === 'helicopter' ? 0.08 : v.kind === 'tank' ? 0.11 : 0.095;
    const dmg = v.kind === 'jet' ? 42 : v.kind === 'helicopter' ? 36 : v.kind === 'tank' ? 32 : 28;

    v.gunCooldown = rate;
    this.audio.playVehicleGunshot(v.kind);
    this.enemyMgr.alertNearby(v.pos.x, v.pos.z, 110);

    const muzzle = new THREE.Vector3();
    v.muzzlePoint.getWorldPosition(muzzle);

    const dir = new THREE.Vector3(
      (Math.random() - 0.5) * 0.03,
      (Math.random() - 0.5) * 0.03,
      -1
    )
      .normalize()
      .applyQuaternion(this.camera.quaternion);

    this.raycaster.set(this.camera.position, dir);
    this.raycaster.far = 380;
    const hits = this.raycaster.intersectObjects(targets, false);
    let endPt = this.camera.position.clone().addScaledVector(dir, 260);
    if (hits.length > 0) {
      endPt = hits[0].point;
      this.applyRayHitDamage(hits[0], dmg, v.name);
    }
    this.spawnTracer(muzzle, endPt, 0xfbbf24);
  }

  private fireVehicleOrDroneMissile() {
    if (this.vehicleMgr.drone.active) {
      const d = this.vehicleMgr.drone;
      if (d.missileCooldown > 0 || d.missiles <= 0) return;
      d.missiles--;
      d.missileCooldown = 1.6;
      const origin = new THREE.Vector3();
      d.muzzlePoint.getWorldPosition(origin);
      const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
      this.audio.playMissileLaunch();
      this.vehicleMgr.spawnMissileProjectile(origin, dir, 95, 9.5, 145, 'Misil de Dron');
      this.emitHud(true);
      return;
    }

    const v = this.activeVehicle;
    if (!v || v.maxMissiles <= 0) return;
    if (v.missileCooldown > 0 || v.missiles <= 0) return;

    v.missiles--;
    v.missileCooldown = v.kind === 'jet' ? 1.15 : v.kind === 'helicopter' ? 0.95 : 1.85;
    const origin = new THREE.Vector3();
    v.muzzlePoint.getWorldPosition(origin);
    const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
    this.audio.playMissileLaunch();

    const isTank = v.kind === 'tank';
    const speed = isTank ? 120 : v.kind === 'jet' ? 145 : 105;
    const radius = isTank ? 11.5 : v.kind === 'jet' ? 15.0 : 10.5;
    const damage = isTank ? 195 : v.kind === 'jet' ? 220 : 165;
    this.vehicleMgr.spawnMissileProjectile(origin, dir, speed, radius, damage, v.name, isTank);
    this.emitHud(true);
  }

  private applyRayHitDamage(hit: THREE.Intersection, dmg: number, weaponLabel: string) {
    const ud = hit.object.userData as { enemyId?: number; isHead?: boolean };
    if (ud && typeof ud.enemyId === 'number') {
      const isHead = Boolean(ud.isHead);
      const res = this.enemyMgr.damageEnemy(ud.enemyId, Math.round(dmg * (isHead ? 1.6 : 1)));
      if (res.hit) {
        this.spawnSparks(hit.point, 0xef4444, 4);
        this.hitmarkerTimer = 0.14;
        this.hitmarkerHeadshot = isHead;
        this.hitmarkerKill = res.killed;
        this.audio.playHitmarker(isHead || res.killed);
        if (res.killed) {
          this.kills++;
          if (isHead) this.headshots++;
          this.pushKillFeed(`Hostil abatido (${res.poiName})`, isHead, weaponLabel, 'kill');
          this.triggerKillBanner(
            isHead ? 'TIRO A LA CABEZA' : 'BAJA CONFIRMADA',
            weaponLabel,
            res.poiName,
            isHead
          );
        }
      }
    } else {
      this.spawnSparks(hit.point, 0xfbbf24, 3);
    }
  }

  private spawnTracer(start: THREE.Vector3, end: THREE.Vector3, colorHex: number) {
    const geo = new THREE.BufferGeometry().setFromPoints([start, end]);
    const mat = new THREE.LineBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.78,
    });
    const line = new THREE.Line(geo, mat);
    this.scene.add(line);
    this.tracers.push({ line, life: 0.065 });
  }

  private spawnSparks(pos: THREE.Vector3, colorHex: number, count: number) {
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.06, 0.06),
        new THREE.MeshBasicMaterial({ color: colorHex })
      );
      m.position.copy(pos);
      this.scene.add(m);
      this.sparks.push({
        mesh: m,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 6,
          Math.random() * 4 + 1,
          (Math.random() - 0.5) * 6
        ),
        life: 0.25,
      });
    }
  }

  private resolveHorizontalCollisions(nx: number, nz: number, footY: number, eyeHeight: number) {
    const r = 0.42;
    let x = nx;
    let z = nz;
    const headY = footY + eyeHeight + 0.15;

    for (const c of this.world.colliders) {
      if (c.disabled) continue;
      if (headY <= c.minY || footY >= c.maxY - 0.35) continue;
      if (x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ) {
        const penLeft = x + r - c.minX;
        const penRight = c.maxX - (x - r);
        const penFront = z + r - c.minZ;
        const penBack = c.maxZ - (z - r);
        const minPen = Math.min(penLeft, penRight, penFront, penBack);

        if (minPen === penLeft) x = c.minX - r;
        else if (minPen === penRight) x = c.maxX + r;
        else if (minPen === penFront) z = c.minZ - r;
        else z = c.maxZ + r;
      }
    }

    // Playable world boundary clamp (natural perimeter mountains)
    x = THREE.MathUtils.clamp(x, -PLAYABLE_HALF, PLAYABLE_HALF);
    z = THREE.MathUtils.clamp(z, -PLAYABLE_HALF, PLAYABLE_HALF);
    return { x, z };
  }

  private getFloorHeightAt(x: number, z: number, currentFootY: number): number {
    let h = getTerrainHeight(x, z);
    const r = 0.36;
    for (const c of this.world.colliders) {
      if (c.disabled) continue;
      if (x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ) {
        // Standable top surface if player feet are near or above top
        if (currentFootY >= c.maxY - 0.55 && c.maxY > h) {
          h = c.maxY;
        }
      }
    }
    return h;
  }

  private updateSimulation(dt: number) {
    this.elapsed += dt;

    // Spin Radar Dish at Sierra, animate openable house doors/windows & flow animated river water
    this.world.radarDish.rotation.y += dt * 0.45;
    this.textures.riverWater.offset.y -= dt * 0.28;
    this.world.updateOpenings(dt);

    // Update Pickups rotation & respawn timers
    for (const p of this.world.pickups) {
      if (p.active) {
        p.floatObj.rotation.y += dt * 1.4;
        p.floatObj.position.y = 0.92 + Math.sin(this.elapsed * 2.6 + p.x) * 0.08;
      } else {
        p.respawnTimer -= dt;
        if (p.respawnTimer <= 0) {
          p.active = true;
          p.group.visible = true;
        }
      }
    }

    // Update Tracers & Sparks
    for (let i = this.tracers.length - 1; i >= 0; i--) {
      const t = this.tracers[i];
      t.life -= dt;
      if (t.life <= 0) {
        this.scene.remove(t.line);
        t.line.geometry.dispose();
        (t.line.material as THREE.Material).dispose();
        this.tracers.splice(i, 1);
      }
    }
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      s.vel.y -= 14 * dt;
      s.mesh.position.addScaledVector(s.vel, dt);
      if (s.life <= 0) {
        this.scene.remove(s.mesh);
        s.mesh.geometry.dispose();
        (s.mesh.material as THREE.Material).dispose();
        this.sparks.splice(i, 1);
      }
    }

    // Update idle vehicles (auto-opening doors/hatches on proximity), missiles, tank shells & blast AoE damage
    this._tmpVec.set(this.playerPos.x, this.playerPos.y - this.currentEyeHeight, this.playerPos.z);
    this.vehicleMgr.updateIdleAndProjectiles(
      dt,
      this.activeVehicle,
      this.world.colliders,
      (hitPos, radius, damage, label) => {
        const distToCam = hitPos.distanceTo(this.camera.position);
        this.audio.playExplosion(Math.max(0.15, 1 - distToCam / 240));
        this.spawnSparks(hitPos, 0xf97316, 12);
        this.enemyMgr.alertNearby(hitPos.x, hitPos.z, 130);

        let anyKill = false;
        let anyHit = false;
        for (const e of [...this.enemyMgr.enemies]) {
          if (e.state === 'dead') continue;
          const d = Math.hypot(e.x - hitPos.x, e.y + 1 - hitPos.y, e.z - hitPos.z);
          if (d <= radius) {
            const splashDmg = Math.round(damage * Math.max(0.25, 1 - d / (radius * 1.15)));
            const res = this.enemyMgr.damageEnemy(e.id, splashDmg);
            if (res.hit) {
              anyHit = true;
              if (res.killed) {
                anyKill = true;
                this.kills++;
                this.pushKillFeed(`Baja explosiva (${res.poiName})`, false, label, 'kill');
                this.triggerKillBanner('IMPACTO EXPLOSIVO', label, res.poiName, false);
              }
            }
          }
        }
        if (anyHit) {
          this.hitmarkerTimer = 0.18;
          this.hitmarkerHeadshot = false;
          this.hitmarkerKill = anyKill;
          this.audio.playHitmarker(anyKill);
        }
      },
      this.phase === 'playing' ? this._tmpVec : undefined
    );

    // Title screen showcase: realistic articulated operator standing in Base Alpha in front of tactical helicopter
    if (this.phase === 'title') {
      this.viewmodelGroup.visible = false;
      this.playerRig.root.visible = true;
      const basePosY = getTerrainHeight(-2.6, 26);
      this.playerRig.root.position.set(-2.6, basePosY, 26);
      this.playerRig.root.rotation.y = 0.28;
      animateCharacterRig(
        this.playerRig,
        {
          speed: 0,
          isSprinting: false,
          posture: 'stand',
          isADS: false,
          aimPitch: 0,
          recoil: 0,
          grounded: true,
        },
        dt,
        this.elapsed
      );

      const orbitAngle = Math.sin(this.elapsed * 0.24) * 0.42 + 0.35;
      const camX = -2.6 + Math.sin(orbitAngle) * 4.2;
      const camZ = 26 + Math.cos(orbitAngle) * 4.2;
      const camY = basePosY + 1.55 + Math.sin(this.elapsed * 0.4) * 0.08;
      this.camera.position.set(camX, camY, camZ);
      this.camera.lookAt(-3.2, basePosY + 1.12, 26.5);
      this.weather.update(dt, this.settings.weatherMode, this.camera.position, this.elapsed);
      return;
    }

    if (this.phase !== 'playing') {
      this.weather.update(dt, this.settings.weatherMode, this.playerPos, this.elapsed);
      return;
    }

    // Branch 1: Piloting Helicopter, Fighter Jet, Tank, or Armored Car
    if (this.activeVehicle) {
      this.updateActiveVehicleControl(dt);
      this.updateEnemiesAndWeather(dt);
      return;
    }

    // Branch 2: Operating Combat Drone remotely
    if (this.vehicleMgr.drone.active) {
      this.updateDroneControl(dt);
      this.updateEnemiesAndWeather(dt);
      return;
    }

    // Player Movement & Physics (Keyboard + Virtual Joystick)
    const slot = this.getActiveSlot();
    const wDef = WEAPON_DEFS[slot.id];

    const keyForward = (this.keys['KeyW'] ? 1 : 0) - (this.keys['KeyS'] ? 1 : 0);
    const keyRight = (this.keys['KeyD'] ? 1 : 0) - (this.keys['KeyA'] ? 1 : 0);
    const moveForward = THREE.MathUtils.clamp(keyForward + this.touchMoveY, -1, 1);
    const moveRight = THREE.MathUtils.clamp(keyRight + this.touchMoveX, -1, 1);
    const isMoving = Math.abs(moveForward) > 0.05 || Math.abs(moveRight) > 0.05;

    const wantsSprint =
      (Boolean(this.keys['ShiftLeft'] || this.keys['ShiftRight']) || this.sprintLocked || this.touchMoveY > 0.88) &&
      moveForward > 0.25 &&
      !this.isADS &&
      this.posture === 'stand' &&
      this.stamina > 5;

    if (wantsSprint && isMoving) {
      this.stamina = Math.max(0, this.stamina - 22 * dt);
    } else {
      this.stamina = Math.min(100, this.stamina + 16 * dt);
    }

    const baseSpeed = wantsSprint
      ? 9.8
      : this.posture === 'prone'
      ? 1.95
      : this.posture === 'crouch'
      ? 3.4
      : this.isADS
      ? 4.0
      : 6.2;
    const wadingInRiver =
      getRiverDistance(this.playerPos.x, this.playerPos.z) < RIVER_HALF_WIDTH &&
      this.playerPos.y - this.currentEyeHeight < WATER_LEVEL_Y + 0.15;
    const speed = baseSpeed * wDef.moveSpeedMult * (wadingInRiver ? 0.68 : 1);

    this._forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
    this._right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw)).normalize();

    this._tmpVec.set(0, 0, 0);
    if (Math.abs(moveForward) > 0.01) this._tmpVec.addScaledVector(this._forward, moveForward);
    if (Math.abs(moveRight) > 0.01) this._tmpVec.addScaledVector(this._right, moveRight);
    if (this._tmpVec.lengthSq() > 1) this._tmpVec.normalize();

    const accel = this.grounded ? 18 : 6;
    this.playerVel.x = THREE.MathUtils.lerp(this.playerVel.x, this._tmpVec.x * speed, 1 - Math.exp(-accel * dt));
    this.playerVel.z = THREE.MathUtils.lerp(this.playerVel.z, this._tmpVec.z * speed, 1 - Math.exp(-accel * dt));

    // Gravity
    this.playerVel.y -= 20.5 * dt;

    const targetEyeHeight =
      this.posture === 'prone' ? 0.56 : this.posture === 'crouch' ? 1.12 : 1.72;
    this.currentEyeHeight = THREE.MathUtils.damp(this.currentEyeHeight, targetEyeHeight, 12, dt);
    const eyeHeight = this.currentEyeHeight;
    const footY = this.playerPos.y - eyeHeight;

    const nextPos = this.resolveHorizontalCollisions(
      this.playerPos.x + this.playerVel.x * dt,
      this.playerPos.z + this.playerVel.z * dt,
      footY,
      eyeHeight
    );
    this.playerPos.x = nextPos.x;
    this.playerPos.z = nextPos.z;
    this.playerPos.y += this.playerVel.y * dt;

    const floorY = this.getFloorHeightAt(this.playerPos.x, this.playerPos.z, footY);
    const wasGrounded = this.grounded;
    if (this.playerPos.y <= floorY + eyeHeight) {
      if (!wasGrounded && this.playerVel.y < -3.0) {
        this.landingBounce = Math.min(1, Math.abs(this.playerVel.y) / 14);
      }
      this.playerPos.y = floorY + eyeHeight;
      this.playerVel.y = 0;
      this.grounded = true;
      this.coyoteTimer = 0.12;
    } else {
      this.grounded = false;
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }
    this.landingBounce = THREE.MathUtils.damp(this.landingBounce, 0, 11, dt);

    // Footstep sound
    const horizSpeed = Math.hypot(this.playerVel.x, this.playerVel.z);
    if (this.grounded && horizSpeed > 1.8) {
      this.bobTimer += dt * (wantsSprint ? 13 : 8.5);
      this.stepTimer -= dt;
      if (this.stepTimer <= 0) {
        this.stepTimer = wantsSprint ? 0.31 : 0.48;
        this.audio.playFootstep(getRoadFactor(this.playerPos.x, this.playerPos.z) > 0.2);
      }
    } else {
      this.bobTimer = THREE.MathUtils.lerp(this.bobTimer, 0, 5 * dt);
    }

    // Weapon Cooldown & Firing
    if (this.fireCooldown > 0) this.fireCooldown -= dt;
    if (this.isReloading) {
      this.reloadTimer -= dt;
      if (this.reloadTimer <= 0) {
        this.isReloading = false;
        const needed = wDef.magSize - slot.ammoInMag;
        const take = Math.min(needed, slot.reserveAmmo);
        slot.ammoInMag += take;
        slot.reserveAmmo -= take;
        this.emitHud(true);
      }
    }

    const canFire = this.pointerLocked || this.touchControlsActive;
    const holdingFire = this.mouseDownLeft || this.touchFiring;
    if (canFire && this.fireCooldown <= 0) {
      if (wDef.automatic && holdingFire) {
        this.fireWeapon();
      } else if (!wDef.automatic && this.semiShotPending) {
        this.semiShotPending = false;
        this.fireWeapon();
      }
    } else {
      this.semiShotPending = false;
    }

    // Recoil recovery & Camera Orientation
    this.recoilPitch = THREE.MathUtils.damp(this.recoilPitch, 0, 12, dt);
    this.recoilYaw = THREE.MathUtils.damp(this.recoilYaw, 0, 12, dt);
    this.weaponKickZ = THREE.MathUtils.damp(this.weaponKickZ, 0, 16, dt);
    this.swayX = THREE.MathUtils.damp(this.swayX, 0, 10, dt);
    this.swayY = THREE.MathUtils.damp(this.swayY, 0, 10, dt);

    this._euler.set(
      THREE.MathUtils.clamp(this.pitch + this.recoilPitch, -Math.PI * 0.48, Math.PI * 0.48),
      this.yaw + this.recoilYaw,
      0,
      'YXZ'
    );
    this.camera.quaternion.setFromEuler(this._euler);

    // Update articulated 3rd-person player character rig every frame (including reload motion)
    const playerFootY = this.playerPos.y - eyeHeight;
    const isSprintingNow = wantsSprint && isMoving && horizSpeed > 5.0;
    const strafeVel = this.playerVel.dot(this._right);
    const reloadProgress = this.isReloading
      ? Math.max(0, Math.min(1, 1 - this.reloadTimer / Math.max(0.1, this.reloadDuration)))
      : 0;
    this.playerRig.root.position.set(this.playerPos.x, playerFootY, this.playerPos.z);
    this.playerRig.root.rotation.y = this.yaw + Math.PI;
    animateCharacterRig(
      this.playerRig,
      {
        speed: horizSpeed,
        strafeSpeed: strafeVel,
        isSprinting: isSprintingNow,
        posture: this.posture,
        isADS: this.isADS,
        aimPitch: this.pitch,
        recoil: this.weaponKickZ,
        grounded: this.grounded,
        isReloading: this.isReloading,
        reloadProgress,
        landingBounce: this.landingBounce,
      },
      dt,
      this.elapsed
    );

    if (this.currentThirdPersonWeapon) {
      const m3p = this.currentThirdPersonWeapon;
      if (this.isReloading) {
        const magOut =
          reloadProgress < 0.25
            ? reloadProgress / 0.25
            : reloadProgress < 0.55
            ? 1
            : reloadProgress < 0.78
            ? 1 - (reloadProgress - 0.55) / 0.23
            : 0;
        m3p.magGroup.position.set(
          m3p.magRestPos.x,
          m3p.magRestPos.y - magOut * 0.16,
          m3p.magRestPos.z
        );
      } else {
        m3p.magGroup.position.copy(m3p.magRestPos);
      }
    }

    const activeScope = slot.scopeType;
    const scopeOverlayActive = this.isADS && activeScope !== 'iron';

    if (scopeOverlayActive) {
      // Optical Scope (2x / 4x / 8x) snapped to eye camera in both 1P and 3P
      this.playerRig.root.visible = false;
      this.viewmodelGroup.visible = false;
      this.camera.position.copy(this.playerPos);
    } else if (this.cameraPerspective === 'third') {
      this.playerRig.root.visible = true;
      this.viewmodelGroup.visible = false;

      // Over-the-shoulder 3rd person camera with world collision pull-in
      this._lookDir.set(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
      const desiredDist = this.isADS ? 1.85 : 3.25;
      const rightOffset = this.isADS ? 0.62 : 0.56;
      const upOffset = this.posture === 'prone' ? 0.40 : 0.18;

      this._tmpVec
        .copy(this.playerPos)
        .addScaledVector(this._right, rightOffset);
      this._tmpVec.y += upOffset;

      const camDesired = this._tmpVec.clone().addScaledVector(this._lookDir, -desiredDist);
      const rayDir = camDesired.clone().sub(this._tmpVec);
      const rayLen = rayDir.length();
      if (rayLen > 0.1) {
        rayDir.divideScalar(rayLen);
        this.camRaycaster.set(this._tmpVec, rayDir);
        this.camRaycaster.far = rayLen;
        const hits = this.camRaycaster.intersectObjects(
          [this.terrainMesh, ...this.world.raycastMeshes],
          false
        );
        if (hits.length > 0 && hits[0].distance < rayLen) {
          const safeDist = Math.max(0.65, hits[0].distance - 0.25);
          this.camera.position.copy(this._tmpVec).addScaledVector(rayDir, safeDist);
        } else {
          this.camera.position.copy(camDesired);
        }
      } else {
        this.camera.position.copy(camDesired);
      }

      const minCamY = getTerrainHeight(this.camera.position.x, this.camera.position.z) + 0.45;
      if (this.camera.position.y < minCamY) {
        this.camera.position.y = minCamY;
      }
    } else {
      this.playerRig.root.visible = false;
      this.camera.position.copy(this.playerPos);
      if (this.grounded && horizSpeed > 2) {
        this.camera.position.y += Math.sin(this.bobTimer * 2) * (wantsSprint ? 0.045 : 0.02);
      }
      this.viewmodelGroup.visible = true;
    }

    // Smooth ADS FOV zoom based on equipped Scope (Iron / 2x / 4x / 8x)
    const targetFov = this.isADS
      ? getScopeFov(wDef, activeScope)
      : this.settings.fov + (wantsSprint ? 5 : 0);
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 14, dt);
      this.camera.updateProjectionMatrix();
    }

    // Viewmodel positioning (ADS vs Hip vs Reload)
    if (this.currentViewmodel) {
      const targetPos = this.isADS ? this.currentViewmodel.adsOffset : this.currentViewmodel.hipOffset;
      const bobX = this.grounded && horizSpeed > 1.5 && !this.isADS ? Math.cos(this.bobTimer) * 0.015 : 0;
      const bobY = this.grounded && horizSpeed > 1.5 && !this.isADS ? Math.abs(Math.sin(this.bobTimer)) * 0.016 : 0;

      const reloadTilt = this.isReloading ? Math.sin(reloadProgress * Math.PI) : 0;
      const reloadDrop = reloadTilt * 0.085;

      this.viewmodelGroup.position.x = THREE.MathUtils.damp(
        this.viewmodelGroup.position.x,
        targetPos.x + bobX + (this.isADS ? 0 : this.swayX) - reloadTilt * 0.04,
        16,
        dt
      );
      this.viewmodelGroup.position.y = THREE.MathUtils.damp(
        this.viewmodelGroup.position.y,
        targetPos.y - bobY + (this.isADS ? 0 : this.swayY) - reloadDrop - this.landingBounce * 0.035,
        16,
        dt
      );
      this.viewmodelGroup.position.z = THREE.MathUtils.damp(
        this.viewmodelGroup.position.z,
        targetPos.z + this.weaponKickZ,
        18,
        dt
      );

      this.viewmodelGroup.rotation.x = THREE.MathUtils.damp(
        this.viewmodelGroup.rotation.x,
        this.isReloading ? -0.26 * reloadTilt : this.recoilPitch * 0.55,
        14,
        dt
      );
      this.viewmodelGroup.rotation.z = THREE.MathUtils.damp(
        this.viewmodelGroup.rotation.z,
        this.isReloading ? 0.34 * reloadTilt : wantsSprint && !this.isADS ? 0.18 : 0,
        12,
        dt
      );

      // Visible 1st-person magazine drop/insert, bolt racking & support left-arm choreography
      const vm = this.currentViewmodel;
      if (this.isReloading) {
        const magDropFactor =
          reloadProgress < 0.28
            ? reloadProgress / 0.28
            : reloadProgress < 0.56
            ? 1 - (reloadProgress - 0.28) / 0.28
            : 0;
        vm.magGroup.position.set(
          vm.magRestPos.x - magDropFactor * 0.03,
          vm.magRestPos.y - magDropFactor * 0.19,
          vm.magRestPos.z + magDropFactor * 0.02
        );
        vm.magGroup.rotation.z = magDropFactor * 0.25;

        const boltPull =
          reloadProgress > 0.62 && reloadProgress < 0.9
            ? Math.sin(((reloadProgress - 0.62) / 0.28) * Math.PI)
            : 0;
        vm.boltMesh.position.z = vm.boltRestZ + boltPull * 0.058;

        if (reloadProgress < 0.62) {
          this.fpArms.leftArm.position.set(-0.04 * magDropFactor, -0.15 * magDropFactor, 0.04 * magDropFactor);
          this.fpArms.leftArm.rotation.set(0.32 * magDropFactor, 0.15 * magDropFactor, -0.25 * magDropFactor);
        } else {
          this.fpArms.leftArm.position.set(-0.03 * boltPull, 0.055 * boltPull, 0.075 * boltPull);
          this.fpArms.leftArm.rotation.set(-0.22 * boltPull, -0.18 * boltPull, 0.25 * boltPull);
        }
      } else {
        vm.magGroup.position.copy(vm.magRestPos);
        vm.magGroup.rotation.set(0, 0, 0);
        vm.boltMesh.position.z = vm.boltRestZ + Math.min(0.05, this.weaponKickZ * 0.72);
        this.fpArms.leftArm.position.x = THREE.MathUtils.damp(this.fpArms.leftArm.position.x, 0, 14, dt);
        this.fpArms.leftArm.position.y = THREE.MathUtils.damp(this.fpArms.leftArm.position.y, 0, 14, dt);
        this.fpArms.leftArm.position.z = THREE.MathUtils.damp(this.fpArms.leftArm.position.z, 0, 14, dt);
        this.fpArms.leftArm.rotation.x = THREE.MathUtils.damp(this.fpArms.leftArm.rotation.x, 0, 14, dt);
        this.fpArms.leftArm.rotation.y = THREE.MathUtils.damp(this.fpArms.leftArm.rotation.y, 0, 14, dt);
        this.fpArms.leftArm.rotation.z = THREE.MathUtils.damp(this.fpArms.leftArm.rotation.z, 0, 14, dt);
      }

      // Muzzle flash sprite positioning
      if (this.muzzleFlashTimer > 0) {
        this.muzzleFlashTimer -= dt;
        this.muzzleFlashMesh.visible = !this.isADS;
        this.muzzleFlashMesh.position.copy(this.currentViewmodel.muzzleAnchor.position);
        this.muzzleFlashMesh.rotation.z += dt * 40;
      } else {
        this.muzzleFlashMesh.visible = false;
        this.muzzleLight.intensity = THREE.MathUtils.damp(this.muzzleLight.intensity, 0, 24, dt);
      }
    }

    // Update Enemy Squad AI, Weather & Timers
    this.updateEnemiesAndWeather(dt);
  }

  private updateActiveVehicleControl(dt: number) {
    const v = this.activeVehicle!;
    this.viewmodelGroup.visible = false;
    this.playerRig.root.visible = false;

    const keyForward = (this.keys['KeyW'] ? 1 : 0) - (this.keys['KeyS'] ? 1 : 0);
    const keyRight = (this.keys['KeyD'] ? 1 : 0) - (this.keys['KeyA'] ? 1 : 0);
    const moveForward = THREE.MathUtils.clamp(keyForward + this.touchMoveY, -1, 1);
    const moveRight = THREE.MathUtils.clamp(keyRight + this.touchMoveX, -1, 1);
    const ascendInput = this.keys['Space'] || this.touchAscend;
    const descendInput = this.keys['KeyC'] || this.keys['ControlLeft'] || this.touchDescend;

    if (v.kind === 'car' || v.kind === 'tank') {
      const maxFwd = v.kind === 'car' ? 30 : 17.5;
      const turnRate = v.kind === 'car' ? 1.85 : 1.35;
      const targetSpeed = moveForward * maxFwd;
      v.speed = THREE.MathUtils.lerp(v.speed, targetSpeed, 1 - Math.exp(-4.5 * dt));

      const steerFactor = Math.abs(v.speed) > 0.6 || v.kind === 'tank' ? 1 : 0.35;
      const reverseFlip = v.speed < -0.5 ? -1 : 1;
      v.yaw -= moveRight * turnRate * steerFactor * reverseFlip * dt;

      const fwdX = -Math.sin(v.yaw);
      const fwdZ = -Math.cos(v.yaw);
      const nextX = THREE.MathUtils.clamp(v.pos.x + fwdX * v.speed * dt, -PLAYABLE_HALF, PLAYABLE_HALF);
      const nextZ = THREE.MathUtils.clamp(v.pos.z + fwdZ * v.speed * dt, -PLAYABLE_HALF, PLAYABLE_HALF);

      // Push gently around tall solid buildings while allowing bridge decks
      let blocked = false;
      const vRadius = v.kind === 'tank' ? 2.2 : 1.5;
      for (const c of this.world.colliders) {
        if (c.disabled) continue;
        if (v.pos.y + 2.2 > c.minY && v.pos.y + 0.5 < c.maxY && c.maxY - c.minY > 1.2) {
          if (nextX + vRadius > c.minX && nextX - vRadius < c.maxX && nextZ + vRadius > c.minZ && nextZ - vRadius < c.maxZ) {
            blocked = true;
            break;
          }
        }
      }
      if (!blocked) {
        v.pos.x = nextX;
        v.pos.z = nextZ;
      } else {
        v.speed *= -0.2;
      }

      const floorY = this.vehicleMgr.getSurfaceHeight(v.pos.x, v.pos.z, this.world.colliders, v.pos.y + 2.5);
      v.pos.y = THREE.MathUtils.lerp(v.pos.y, floorY, 1 - Math.exp(-16 * dt));
      v.grounded = true;
      v.group.position.copy(v.pos);
      v.group.rotation.y = v.yaw;

      for (const w of v.wheels) {
        w.rotation.x -= v.speed * dt * 1.8;
      }

      if (v.kind === 'tank' && v.turret) {
        v.turret.rotation.y = this.yaw - v.yaw;
        if (v.cannonPivot) {
          v.cannonPivot.rotation.x = THREE.MathUtils.clamp(this.pitch, -0.18, 0.42);
        }
      }
    } else if (v.kind === 'helicopter') {
      if (v.mainRotor) v.mainRotor.rotation.y += dt * 26;
      if (v.tailRotor) v.tailRotor.rotation.x += dt * 32;

      v.yaw = THREE.MathUtils.lerp(v.yaw, this.yaw, 1 - Math.exp(-5 * dt));
      const hFwd = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
      const hRight = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

      const targetVel = new THREE.Vector3()
        .addScaledVector(hFwd, moveForward * 34)
        .addScaledVector(hRight, moveRight * 26);

      v.vel.x = THREE.MathUtils.lerp(v.vel.x, targetVel.x, 1 - Math.exp(-3.2 * dt));
      v.vel.z = THREE.MathUtils.lerp(v.vel.z, targetVel.z, 1 - Math.exp(-3.2 * dt));

      const vertTarget = ascendInput ? 15 : descendInput ? -13 : 0;
      v.vel.y = THREE.MathUtils.lerp(v.vel.y, vertTarget, 1 - Math.exp(-4.5 * dt));

      v.pos.addScaledVector(v.vel, dt);
      this.vehicleMgr.clampWorld(v.pos);

      const floorY = this.vehicleMgr.getSurfaceHeight(v.pos.x, v.pos.z, this.world.colliders, v.pos.y + 2);
      if (v.pos.y <= floorY) {
        v.pos.y = floorY;
        if (v.vel.y < 0) v.vel.y = 0;
        v.grounded = true;
      } else {
        v.grounded = false;
      }
      v.pos.y = Math.min(210, v.pos.y);

      v.speed = Math.hypot(v.vel.x, v.vel.z);
      v.pitch = THREE.MathUtils.lerp(v.pitch, -moveForward * 0.24, 1 - Math.exp(-6 * dt));
      v.roll = THREE.MathUtils.lerp(v.roll, -moveRight * 0.28, 1 - Math.exp(-6 * dt));

      v.group.position.copy(v.pos);
      v.group.rotation.y = v.yaw;
      v.bodyTilt.rotation.set(v.pitch, 0, v.roll);
    } else if (v.kind === 'jet') {
      const boosting = Boolean(this.keys['ShiftLeft'] || this.keys['Space']) || moveForward > 0.25 || this.touchAscend;
      const braking = moveForward < -0.2 || Boolean(this.keys['KeyC']) || this.touchDescend;
      const floorY = this.vehicleMgr.getSurfaceHeight(v.pos.x, v.pos.z, this.world.colliders, v.pos.y + 3);
      const isAirborne = v.pos.y > floorY + 0.8;

      const targetSpeed = boosting ? 68 : braking ? (isAirborne ? 18 : 0) : isAirborne ? 36 : 0;
      v.speed = THREE.MathUtils.lerp(v.speed, targetSpeed, 1 - Math.exp(-2.4 * dt));

      v.afterburners.forEach((b) => {
        b.visible = boosting && v.speed > 18;
        if (b.visible) {
          b.scale.set(1, 0.85 + Math.sin(this.elapsed * 38) * 0.2, 1);
        }
      });

      const prevYaw = v.yaw;
      v.yaw = THREE.MathUtils.lerp(v.yaw, this.yaw, 1 - Math.exp(-3.4 * dt));
      const targetPitch = isAirborne || boosting ? THREE.MathUtils.clamp(this.pitch, -0.82, 0.82) : 0;
      v.pitch = THREE.MathUtils.lerp(v.pitch, targetPitch, 1 - Math.exp(-4.5 * dt));

      const yawRate = (v.yaw - prevYaw) / Math.max(0.001, dt);
      const targetRoll = isAirborne ? THREE.MathUtils.clamp(yawRate * 0.55 - moveRight * 0.55, -0.85, 0.85) : 0;
      v.roll = THREE.MathUtils.lerp(v.roll, targetRoll, 1 - Math.exp(-5 * dt));

      const cosP = Math.cos(v.pitch);
      const fwd = new THREE.Vector3(
        -Math.sin(v.yaw) * cosP,
        Math.sin(v.pitch),
        -Math.cos(v.yaw) * cosP
      );
      v.vel.copy(fwd).multiplyScalar(v.speed);
      v.pos.addScaledVector(v.vel, dt);
      this.vehicleMgr.clampWorld(v.pos);

      const nextFloor = this.vehicleMgr.getSurfaceHeight(v.pos.x, v.pos.z, this.world.colliders, v.pos.y + 3);
      if (v.pos.y <= nextFloor) {
        v.pos.y = nextFloor;
        if (v.pitch < 0) v.pitch = 0;
        v.grounded = true;
      } else {
        v.grounded = false;
      }
      v.pos.y = Math.min(260, v.pos.y);

      v.group.position.copy(v.pos);
      v.group.rotation.y = v.yaw;
      v.bodyTilt.rotation.set(v.pitch, 0, v.roll);
    }

    // Keep player position synced inside vehicle
    this.playerPos.set(v.pos.x, v.pos.y + 1.8, v.pos.z);

    // Camera follow & orientation
    this._euler.set(THREE.MathUtils.clamp(this.pitch, -Math.PI * 0.45, Math.PI * 0.45), this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(this._euler);
    const lookBack = new THREE.Vector3(0, 0, 1).applyQuaternion(this.camera.quaternion);
    const camDist = v.kind === 'jet' ? 14.5 : v.kind === 'helicopter' ? 12.2 : v.kind === 'tank' ? 9.6 : 7.8;
    const camUp = v.kind === 'jet' ? 3.8 : v.kind === 'helicopter' ? 3.6 : 3.2;

    this.camera.position
      .copy(v.pos)
      .add(new THREE.Vector3(0, camUp, 0))
      .addScaledVector(lookBack, camDist);

    const minCamY = getTerrainHeight(this.camera.position.x, this.camera.position.z) + 0.8;
    if (this.camera.position.y < minCamY) this.camera.position.y = minCamY;

    // Smooth dynamic FOV for speed
    const targetFov = this.settings.fov + (v.kind === 'jet' && v.speed > 45 ? 11 : v.speed > 18 ? 4 : 0);
    if (Math.abs(this.camera.fov - targetFov) > 0.1) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 8, dt);
      this.camera.updateProjectionMatrix();
    }

    // Vehicle Firing (Left-Click / Touch Fire = Bullets; Right-Click / G / Missile btn = Missiles/Shells)
    const canFire = this.pointerLocked || this.touchControlsActive;
    if (canFire && (this.mouseDownLeft || this.touchFiring)) {
      this.fireVehicleOrDroneBullets();
    }
    this.semiShotPending = false;
  }

  private updateDroneControl(dt: number) {
    const d = this.vehicleMgr.drone;
    this.viewmodelGroup.visible = false;
    this.playerRig.root.visible = true;

    const keyForward = (this.keys['KeyW'] ? 1 : 0) - (this.keys['KeyS'] ? 1 : 0);
    const keyRight = (this.keys['KeyD'] ? 1 : 0) - (this.keys['KeyA'] ? 1 : 0);
    const moveForward = THREE.MathUtils.clamp(keyForward + this.touchMoveY, -1, 1);
    const moveRight = THREE.MathUtils.clamp(keyRight + this.touchMoveX, -1, 1);
    const ascendInput = this.keys['Space'] || this.touchAscend;
    const descendInput = this.keys['KeyC'] || this.keys['ControlLeft'] || this.touchDescend;

    d.yaw = this.yaw;
    d.pitch = this.pitch;

    const hFwd = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const hRight = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const targetVel = new THREE.Vector3()
      .addScaledVector(hFwd, moveForward * 24)
      .addScaledVector(hRight, moveRight * 22);

    d.vel.x = THREE.MathUtils.lerp(d.vel.x, targetVel.x, 1 - Math.exp(-8 * dt));
    d.vel.z = THREE.MathUtils.lerp(d.vel.z, targetVel.z, 1 - Math.exp(-8 * dt));
    const vertTarget = ascendInput ? 13 : descendInput ? -12 : 0;
    d.vel.y = THREE.MathUtils.lerp(d.vel.y, vertTarget, 1 - Math.exp(-8 * dt));

    d.pos.addScaledVector(d.vel, dt);
    this.vehicleMgr.clampWorld(d.pos);
    const minY = this.vehicleMgr.getSurfaceHeight(d.pos.x, d.pos.z, this.world.colliders, d.pos.y + 1) + 0.85;
    d.pos.y = THREE.MathUtils.clamp(d.pos.y, minY, 195);

    d.group.position.copy(d.pos);
    d.group.rotation.set(-moveForward * 0.18, d.yaw, -moveRight * 0.2);

    // Drone camera positioned cleanly over gimbal
    this._euler.set(THREE.MathUtils.clamp(this.pitch, -Math.PI * 0.45, Math.PI * 0.45), this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(this._euler);
    const lookBack = new THREE.Vector3(0, 0, 1).applyQuaternion(this.camera.quaternion);
    this.camera.position.copy(d.pos).add(new THREE.Vector3(0, 0.42, 0)).addScaledVector(lookBack, 1.45);

    const targetFov = this.settings.fov + 4;
    if (Math.abs(this.camera.fov - targetFov) > 0.1) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 10, dt);
      this.camera.updateProjectionMatrix();
    }

    const canFire = this.pointerLocked || this.touchControlsActive;
    if (canFire && (this.mouseDownLeft || this.touchFiring)) {
      this.fireVehicleOrDroneBullets();
    }
    this.semiShotPending = false;
  }

  private updateEnemiesAndWeather(dt: number) {
    // Timers for hitmarkers & damage vignette & health regen
    if (this.hitmarkerTimer > 0) this.hitmarkerTimer -= dt;
    if (this.damageFlash > 0) this.damageFlash = Math.max(0, this.damageFlash - dt * 2.2);

    this.outOfCombatTimer += dt;
    if (this.outOfCombatTimer > 4.5 && this.health < this.maxHealth) {
      this.health = Math.min(this.maxHealth, this.health + 14 * dt);
    }

    // Update Enemy Squad AI & Incoming Fire
    const worldSolidMeshes = [this.terrainMesh, ...this.world.raycastMeshes];
    const enemyTargetPos = this.vehicleMgr.drone.active ? this.playerPos : this.playerPos;
    const enemyGunPool: WeaponId[] = ['ak47', 'm4a1', 'scar', 'mp5', 'groza', 'an94'];
    this.enemyMgr.update(dt, enemyTargetPos, worldSolidMeshes, this.world.colliders, (origin, target, hitPlayer, dmg, dist) => {
      const gunIdx = Math.abs(Math.floor(origin.x + origin.z)) % enemyGunPool.length;
      this.audio.playGunshot(enemyGunPool[gunIdx], Math.max(0.08, 1 - dist / 135));
      this.spawnTracer(origin, target, 0xff5a36);

      if (hitPlayer && this.phase === 'playing') {
        if (this.activeVehicle) {
          this.activeVehicle.hullHp = Math.max(0, this.activeVehicle.hullHp - dmg);
          this.damageFlash = 0.35;
          const nowMs = performance.now();
          if (
            this.activeVehicle.hullHp > 0 &&
            this.activeVehicle.hullHp < this.activeVehicle.maxHullHp * 0.32 &&
            nowMs - this.lastVehicleDmgAlertAt > 6500
          ) {
            this.lastVehicleDmgAlertAt = nowMs;
            this.pushTacticalAlert(
              'ALERTA DE DAÑO CRÍTICO',
              `Blindaje de ${this.activeVehicle.name} bajo el 30%. Considera desembarcar.`,
              'warning',
              true
            );
          }
          if (this.activeVehicle.hullHp <= 0) {
            const destroyedPos = this.activeVehicle.pos.clone();
            this.vehicleMgr.spawnExplosion(destroyedPos, 7);
            this.audio.playExplosion(1);
            this.activeVehicle.hullHp = Math.round(this.activeVehicle.maxHullHp * 0.65);
            this.exitVehicle();
            this.health = Math.max(15, this.health - 30);
            this.pushTacticalAlert(
              'VEHÍCULO INUTILIZADO',
              'Has evacuado de emergencia bajo fuego enemigo.',
              'warning',
              true
            );
          }
          return;
        }

        this.outOfCombatTimer = 0;
        this.damageFlash = 0.85;
        const toShooterAngle = Math.atan2(origin.x - this.playerPos.x, origin.z - this.playerPos.z);
        this.damageAngle = toShooterAngle - this.yaw;
        this.audio.playPlayerDamage();

        const hadArmor = this.armor > 0;
        if (this.armor > 0) {
          const absorbed = Math.min(this.armor, dmg * 0.65);
          this.armor -= absorbed;
          this.health -= dmg - absorbed;
        } else {
          this.health -= dmg;
        }

        const nowMs = performance.now();
        if (hadArmor && this.armor <= 0 && nowMs - this.lastArmorAlertAt > 7000) {
          this.lastArmorAlertAt = nowMs;
          this.pushTacticalAlert(
            'BLINDAJE DESTRUIDO',
            'Chaleco balístico sin placas. Equipa una placa desde Mochila [B].',
            'warning',
            true
          );
        }

        if (this.health <= 0) {
          this.health = 0;
          this.phase = 'gameover';
          if (document.pointerLockElement === this.renderer.domElement) {
            document.exitPointerLock();
          }
          this.onPhaseChange('gameover');
          this.emitHud(true);
        }
      }
    }, this.settings.enemyCount);

    if (this.enemyMgr.wave > this.lastTrackedWave && this.phase === 'playing') {
      this.lastTrackedWave = this.enemyMgr.wave;
      this.pushTacticalAlert(
        `REFUERZOS HOSTILES · OLEADA ${this.lastTrackedWave}`,
        'Escuadrones enemigos avanzando sobre los puestos militares del valle.',
        'combat',
        true
      );
    }

    // Update Weather & Audio Ambience around camera focus
    this.weather.update(dt, this.settings.weatherMode, this.camera.position, this.elapsed);
    this.audio.updateWeatherAmbience(this.weather.activeWeather);
  }

  private emitHud(force = false) {
    if (!force && this.hudEmitTimer < 0.08) return;
    this.hudEmitTimer = 0;

    const activeSlotData = this.getActiveSlot();
    const wDef = WEAPON_DEFS[activeSlotData.id];
    const nearby = !this.activeVehicle && !this.vehicleMgr.drone.active ? this.findNearbyPickup() : null;
    const nearbyOpening =
      !this.activeVehicle && !this.vehicleMgr.drone.active && !nearby
        ? this.world.findNearestOpening(
            this.playerPos.x,
            this.playerPos.y - this.currentEyeHeight + 1.0,
            this.playerPos.z
          )
        : null;
    let nearbyInfo: NearbyPickupInfo | null = null;
    if (nearby) {
      if (nearby.kind === 'weapon' && nearby.weaponId) {
        const wd = WEAPON_DEFS[nearby.weaponId];
        nearbyInfo = {
          uid: nearby.uid,
          kind: 'weapon',
          label: `Equipar ${wd.name}`,
          sublabel: `${wd.category} · Daño ${wd.damage}`,
          weaponId: nearby.weaponId,
        };
      } else if (nearby.kind === 'ammo') {
        nearbyInfo = { uid: nearby.uid, kind: 'ammo', label: 'Recoger Munición', sublabel: '+2 Cargadores' };
      } else if (nearby.kind === 'medkit') {
        nearbyInfo = { uid: nearby.uid, kind: 'medkit', label: 'Usar Botiquín', sublabel: '+55 Salud' };
      } else {
        nearbyInfo = { uid: nearby.uid, kind: 'armor', label: 'Equipar Placa Blindaje', sublabel: '+50 Blindaje' };
      }
    } else if (nearbyOpening) {
      nearbyInfo = {
        uid: nearbyOpening.uid,
        kind: nearbyOpening.kind,
        label: nearbyOpening.isOpen
          ? nearbyOpening.kind === 'door'
            ? 'Cerrar Puerta'
            : 'Cerrar Ventana'
          : nearbyOpening.kind === 'door'
          ? 'Abrir Puerta'
          : 'Abrir Ventana',
        sublabel: 'Vivienda interactiva',
      };
    }

    const nearVeh =
      !this.activeVehicle && !this.vehicleMgr.drone.active
        ? this.vehicleMgr.findNearestVehicle(
            this.playerPos.x,
            this.playerPos.y - this.currentEyeHeight,
            this.playerPos.z
          )
        : null;
    const nearbyVehicle: NearbyVehicleInfo | null = nearVeh
      ? { uid: nearVeh.uid, kind: nearVeh.kind, name: nearVeh.name }
      : null;

    const activeControlMode: ActiveControlMode = this.vehicleMgr.drone.active
      ? 'drone'
      : this.activeVehicle
      ? this.activeVehicle.kind
      : 'foot';

    let vehicleHud: VehicleHUDState | null = null;
    if (this.vehicleMgr.drone.active) {
      const d = this.vehicleMgr.drone;
      const groundH = Math.max(WATER_LEVEL_Y, getTerrainHeight(d.pos.x, d.pos.z));
      vehicleHud = {
        kind: 'drone',
        name: 'Dron Táctico MQ-9',
        speedKmh: Math.round(d.vel.length() * 3.6),
        altitude: Math.max(0, Math.round(d.pos.y - groundH)),
        hullHp: d.hullHp,
        maxHullHp: d.maxHullHp,
        missilesCount: d.missiles,
        maxMissiles: d.maxMissiles,
        missileCooldownPct: Math.max(0, Math.min(1, d.missileCooldown / 1.6)),
        canFireBullets: true,
        canFireMissiles: true,
      };
    } else if (this.activeVehicle) {
      const v = this.activeVehicle;
      const groundH = Math.max(WATER_LEVEL_Y, getTerrainHeight(v.pos.x, v.pos.z));
      const maxCd = v.kind === 'jet' ? 1.15 : v.kind === 'helicopter' ? 0.95 : 1.85;
      vehicleHud = {
        kind: v.kind,
        name: v.name,
        speedKmh: Math.round(Math.abs(v.speed) * 3.6),
        altitude: Math.max(0, Math.round(v.pos.y - groundH)),
        hullHp: Math.round(v.hullHp),
        maxHullHp: v.maxHullHp,
        missilesCount: v.missiles,
        maxMissiles: v.maxMissiles,
        missileCooldownPct: v.maxMissiles > 0 ? Math.max(0, Math.min(1, v.missileCooldown / maxCd)) : 0,
        canFireBullets: true,
        canFireMissiles: v.maxMissiles > 0,
      };
    }

    const focusX = this.vehicleMgr.drone.active
      ? this.vehicleMgr.drone.pos.x
      : this.activeVehicle
      ? this.activeVehicle.pos.x
      : this.playerPos.x;
    const focusZ = this.vehicleMgr.drone.active
      ? this.vehicleMgr.drone.pos.z
      : this.activeVehicle
      ? this.activeVehicle.pos.z
      : this.playerPos.z;

    const markers: MinimapMarker[] = [];
    for (const poi of MAP_POIS) {
      markers.push({ x: poi.x, z: poi.z, kind: 'poi', label: poi.name });
    }
    for (const v of this.vehicleMgr.vehicles) {
      if (v !== this.activeVehicle) {
        markers.push({ x: v.pos.x, z: v.pos.z, kind: 'vehicle', label: v.name });
      }
    }
    for (const p of this.world.pickups) {
      if (!p.active) continue;
      if (Math.hypot(p.x - focusX, p.z - focusZ) < 160) {
        markers.push({
          x: p.x,
          z: p.z,
          kind: p.kind === 'weapon' ? 'weapon' : p.kind === 'ammo' ? 'ammo' : 'medkit',
        });
      }
    }
    for (const e of this.enemyMgr.enemies) {
      if (e.state !== 'dead' && Math.hypot(e.x - focusX, e.z - focusZ) < 180) {
        markers.push({ x: e.x, z: e.z, kind: 'enemy' });
      }
    }

    // Prune killfeed older than 5s, tactical alerts older than 4.4s, kill banner older than 1.85s
    const now = performance.now();
    this.killFeed = this.killFeed.filter((k) => now - k.timestamp < 5000);
    this.tacticalAlerts = this.tacticalAlerts.filter((a) => now - a.timestamp < 4400);
    if (this.killBanner && now - this.killBanner.timestamp > 1850) {
      this.killBanner = null;
    }

    const horizSpeed = Math.hypot(this.playerVel.x, this.playerVel.z);
    const spreadPx =
      activeControlMode !== 'foot'
        ? 8
        : (this.isADS ? wDef.adsSpread : wDef.hipSpread) * 520 +
          horizSpeed * (this.isADS ? 0.5 : 2.2) +
          this.recoilPitch * 220;

    this.onHudUpdate({
      health: Math.ceil(this.health),
      maxHealth: this.maxHealth,
      armor: Math.ceil(this.armor),
      maxArmor: this.maxArmor,
      medkitsCount: this.medkitsCount,
      armorPlatesCount: this.armorPlatesCount,
      stamina: Math.round(this.stamina),
      posture: this.posture,
      isSprinting: (Boolean(this.keys['ShiftLeft']) || this.sprintLocked) && horizSpeed > 6.8,
      sprintLocked: this.sprintLocked,
      isCrouching: this.posture === 'crouch',
      isProne: this.posture === 'prone',
      isADS: this.isADS,
      isReloading: this.isReloading,
      reloadProgress: this.isReloading ? 1 - this.reloadTimer / this.reloadDuration : 0,
      flashlightOn: this.flashlightOn,
      activeSlot: this.activeSlot,
      slots: [
        { ...this.slots[0] },
        this.slots[1] ? { ...this.slots[1] } : null,
      ],
      currentFps: this.measuredFps,
      kills: this.kills,
      headshots: this.headshots,
      wave: this.enemyMgr.wave,
      enemiesAlive: this.enemyMgr.enemies.filter((e) => e.state !== 'dead').length,
      compassYaw: this.yaw,
      playerX: focusX,
      playerZ: focusZ,
      currentPoi: getNearestPoiName(focusX, focusZ),
      activeWeather: this.weather.activeWeather,
      timeOfDayLabel: this.weather.getTimeOfDayLabel(),
      crosshairSpread: Math.max(4, Math.min(48, spreadPx)),
      nearbyPickup: nearbyInfo,
      nearbyVehicle,
      activeControlMode,
      vehicle: vehicleHud,
      hitmarkerActive: this.hitmarkerTimer > 0,
      hitmarkerHeadshot: this.hitmarkerHeadshot,
      hitmarkerKill: this.hitmarkerKill,
      damageFlash: this.damageFlash,
      damageAngle: this.damageAngle,
      killFeed: [...this.killFeed],
      tacticalAlerts: [...this.tacticalAlerts],
      killBanner: this.killBanner ? { ...this.killBanner } : null,
      minimapMarkers: markers,
      hasScopeOverlay: Boolean(activeControlMode === 'foot' && this.isADS && activeSlotData.scopeType !== 'iron'),
      activeScope: activeSlotData.scopeType,
      cameraPerspective: this.cameraPerspective,
      pointerLocked: this.pointerLocked,
    });
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private startLoop() {
    const tick = () => {
      if (this.disposed) return;

      const now = performance.now();
      const targetInterval = 1000 / this.settings.fpsLimit;

      // Real FPS Limiter (30 / 60 / 120 FPS) on GPU
      if (!this.isSoftwareGl && now - this.lastRenderTime < targetInterval - 1.2) {
        this.frameId = requestAnimationFrame(tick);
        return;
      }

      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      this.lastRenderTime = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      this.fpsAccum += rawDt;
      this.fpsFrames++;
      if (this.fpsAccum >= 0.4) {
        this.measuredFps = Math.min(this.settings.fpsLimit, Math.round(this.fpsFrames / this.fpsAccum));
        this.fpsAccum = 0;
        this.fpsFrames = 0;

        // Auto Anti-Lag Dynamic Resolution Scaler when FPS drops below target
        if (this.settings.autoAntiLag && !this.isSoftwareGl && this.phase === 'playing') {
          if (this.measuredFps < this.settings.fpsLimit * 0.74) {
            this.lowFpsStreak++;
            if (this.lowFpsStreak >= 3 && this.antiLagScale > 0.65) {
              this.antiLagScale = Math.max(0.65, this.antiLagScale - 0.1);
              this.renderer.setPixelRatio(this.getBasePixelRatio() * this.antiLagScale);
              this.lowFpsStreak = 0;
            }
          } else {
            this.lowFpsStreak = 0;
          }
        }
      }

      this.updateSimulation(dt);
      this.hudEmitTimer += dt;
      if (this.phase === 'playing') {
        this.emitHud(false);
      }

      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      tick();
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    window.removeEventListener('resize', this.onResize);
    document.removeEventListener('pointerlockchange', this.onPointerLockChange);
    document.removeEventListener('mousemove', this.onMouseMove);
    const dom = this.renderer.domElement;
    dom.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mouseup', this.onMouseUp);
    dom.removeEventListener('wheel', this.onWheel);
    dom.removeEventListener('contextmenu', this.onContextMenu);

    if (document.pointerLockElement === dom) {
      document.exitPointerLock();
    }

    this.terrainMesh.geometry.dispose();
    this.terrainMat.dispose();
    this.world.dispose();
    this.weather.dispose();
    this.enemyMgr.dispose();
    this.vehicleMgr.dispose();
    this.audio.dispose();

    const disposeGroup = (grp: THREE.Object3D) => {
      grp.traverse((obj) => {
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
    disposeGroup(this.viewmodelGroup);
    disposeGroup(this.playerRig.root);

    Object.values(this.textures).forEach((t) => t.dispose());
    this.renderer.dispose();
  }
}
