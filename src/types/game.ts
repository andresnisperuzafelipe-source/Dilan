export type GraphicsQuality = 'smooth' | 'low' | 'standard' | 'high';
export type FpsLimit = 30 | 60 | 120;
export type WeatherMode = 'auto' | 'clear' | 'fog' | 'rain' | 'storm' | 'dusk';
export type ActiveWeather = 'clear' | 'fog' | 'rain' | 'storm' | 'dusk';
export type ControlMode = 'auto' | 'mobile' | 'desktop';
export type Posture = 'stand' | 'crouch' | 'prone';
export type CameraPerspective = 'first' | 'third';
export type ScopeType = 'iron' | '2x' | '4x' | '8x';

export type VehicleKind = 'car' | 'tank' | 'helicopter' | 'jet';
export type ActiveControlMode = 'foot' | VehicleKind | 'drone';

export type WeaponId =
  | 'm9'
  | 'm4a1'
  | 'ak47'
  | 'mp5'
  | 'spas12'
  | 'msr700'
  | 'm249'
  | 'thompson'
  | 'plasma'
  | 'an94'
  | 'groza'
  | 'svd'
  | 'winchester'
  | 'deagle'
  | 'm590'
  | 'ac80'
  | 'p90'
  | 'scar'
  | 'woodpecker'
  | 'mp40'
  | 'ump'
  | 'm1887'
  | 'm1014'
  | 'mag7';

export type WeaponCategory =
  | 'Pistola'
  | 'Fusil de Asalto'
  | 'Subfusil'
  | 'Escopeta'
  | 'Francotirador'
  | 'Tirador'
  | 'Ametralladora'
  | 'Energía';

export type TouchControlId =
  | 'joystick'
  | 'fireRight'
  | 'fireLeft'
  | 'ads'
  | 'jump'
  | 'crouch'
  | 'prone'
  | 'sprint'
  | 'reload'
  | 'switchWeapon'
  | 'medkit'
  | 'backpack'
  | 'map'
  | 'equip'
  | 'cameraView'
  | 'scopeSwitch'
  | 'vehicleAction'
  | 'missileFire'
  | 'droneToggle'
  | 'pause';

export interface TouchControlConfig {
  id: TouchControlId;
  label: string;
  xPct: number;
  yPct: number;
  scale: number;
  opacity: number;
  visible: boolean;
}

export type CustomHudLayout = Record<TouchControlId, TouchControlConfig>;

export interface GameSettings {
  graphics: GraphicsQuality;
  autoAntiLag: boolean;
  fpsLimit: FpsLimit;
  sensitivity: number;
  touchSensitivity: number;
  adsMultiplier: number;
  weatherMode: WeatherMode;
  controlMode: ControlMode;
  muted: boolean;
  volume: number;
  fov: number;
  showFps: boolean;
  enemyCount: number;
}

export interface WeaponDef {
  id: WeaponId;
  name: string;
  category: WeaponCategory;
  damage: number;
  headshotMult: number;
  fireRate: number;
  automatic: boolean;
  magSize: number;
  startReserve: number;
  reloadTime: number;
  pellets: number;
  hipSpread: number;
  adsSpread: number;
  recoilPitch: number;
  recoilYaw: number;
  range: number;
  adsFov: number;
  hasScopeOverlay?: boolean;
  defaultScope?: ScopeType;
  suppressed?: boolean;
  isPlasma?: boolean;
  moveSpeedMult: number;
  colorAccent: string;
}

export interface WeaponSlotState {
  id: WeaponId;
  ammoInMag: number;
  reserveAmmo: number;
  scopeType: ScopeType;
}

export interface MinimapMarker {
  x: number;
  z: number;
  kind: 'weapon' | 'ammo' | 'medkit' | 'enemy' | 'poi' | 'vehicle';
  label?: string;
}

export type TacticalAlertTone = 'combat' | 'warning' | 'vehicle' | 'supply' | 'kill';

export interface TacticalAlert {
  id: number;
  title: string;
  detail: string;
  tone: TacticalAlertTone;
  timestamp: number;
}

export interface KillBannerInfo {
  id: number;
  text: string;
  weaponName: string;
  poiName: string;
  isHeadshot: boolean;
  timestamp: number;
}

export interface KillFeedItem {
  id: number;
  kind: 'kill' | 'dispatch';
  text: string;
  isHeadshot: boolean;
  weaponName: string;
  timestamp: number;
}

export interface NearbyPickupInfo {
  uid: string;
  kind: 'weapon' | 'ammo' | 'medkit' | 'armor' | 'door' | 'window';
  label: string;
  sublabel: string;
  weaponId?: WeaponId;
}

export interface NearbyVehicleInfo {
  uid: string;
  kind: VehicleKind;
  name: string;
}

export interface VehicleHUDState {
  kind: VehicleKind | 'drone';
  name: string;
  speedKmh: number;
  altitude: number;
  hullHp: number;
  maxHullHp: number;
  missilesCount: number;
  maxMissiles: number;
  missileCooldownPct: number;
  canFireBullets: boolean;
  canFireMissiles: boolean;
}

export interface HUDState {
  health: number;
  maxHealth: number;
  armor: number;
  maxArmor: number;
  medkitsCount: number;
  armorPlatesCount: number;
  stamina: number;
  posture: Posture;
  cameraPerspective: CameraPerspective;
  activeControlMode: ActiveControlMode;
  vehicle: VehicleHUDState | null;
  nearbyVehicle: NearbyVehicleInfo | null;
  isSprinting: boolean;
  sprintLocked: boolean;
  isCrouching: boolean;
  isProne: boolean;
  isADS: boolean;
  isReloading: boolean;
  reloadProgress: number;
  flashlightOn: boolean;
  activeSlot: 0 | 1;
  slots: [WeaponSlotState, WeaponSlotState | null];
  currentFps: number;
  kills: number;
  headshots: number;
  wave: number;
  enemiesAlive: number;
  compassYaw: number;
  playerX: number;
  playerZ: number;
  currentPoi: string;
  activeWeather: ActiveWeather;
  timeOfDayLabel: string;
  crosshairSpread: number;
  nearbyPickup: NearbyPickupInfo | null;
  hitmarkerActive: boolean;
  hitmarkerHeadshot: boolean;
  hitmarkerKill: boolean;
  damageFlash: number;
  damageAngle: number;
  killFeed: KillFeedItem[];
  tacticalAlerts: TacticalAlert[];
  killBanner: KillBannerInfo | null;
  minimapMarkers: MinimapMarker[];
  hasScopeOverlay: boolean;
  activeScope: ScopeType;
  pointerLocked: boolean;
}
