import * as THREE from 'three';
import { ActiveWeather, GraphicsQuality, WeatherMode } from '../types/game';

interface WeatherPreset {
  skyColor: THREE.Color;
  fogColor: THREE.Color;
  fogDensity: number;
  sunColor: THREE.Color;
  sunIntensity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  sunElevation: number; // radians
  rainOpacity: number;
  dustOpacity: number;
  exposure: number;
}

const WEATHER_PRESETS: Record<ActiveWeather, WeatherPreset> = {
  clear: {
    skyColor: new THREE.Color(0x7fb4dc),
    fogColor: new THREE.Color(0xa6c8e0),
    fogDensity: 0.0018,
    sunColor: new THREE.Color(0xfff1d6),
    sunIntensity: 2.35,
    hemiSky: new THREE.Color(0x9ed0f5),
    hemiGround: new THREE.Color(0x4b4636),
    hemiIntensity: 0.85,
    sunElevation: 0.82,
    rainOpacity: 0,
    dustOpacity: 0,
    exposure: 1.08,
  },
  fog: {
    skyColor: new THREE.Color(0x8e99a2),
    fogColor: new THREE.Color(0x95a0a8),
    fogDensity: 0.0078,
    sunColor: new THREE.Color(0xdbe3ea),
    sunIntensity: 1.2,
    hemiSky: new THREE.Color(0xaab4bc),
    hemiGround: new THREE.Color(0x484d45),
    hemiIntensity: 0.95,
    sunElevation: 0.55,
    rainOpacity: 0,
    dustOpacity: 0.1,
    exposure: 1.0,
  },
  rain: {
    skyColor: new THREE.Color(0x4f5c68),
    fogColor: new THREE.Color(0x55626d),
    fogDensity: 0.0052,
    sunColor: new THREE.Color(0xb8c9d9),
    sunIntensity: 1.05,
    hemiSky: new THREE.Color(0x6d7e8d),
    hemiGround: new THREE.Color(0x303630),
    hemiIntensity: 0.85,
    sunElevation: 0.65,
    rainOpacity: 0.52,
    dustOpacity: 0,
    exposure: 0.98,
  },
  storm: {
    skyColor: new THREE.Color(0x28323d),
    fogColor: new THREE.Color(0x2e3944),
    fogDensity: 0.0068,
    sunColor: new THREE.Color(0x8aa2b8),
    sunIntensity: 0.72,
    hemiSky: new THREE.Color(0x4a5968),
    hemiGround: new THREE.Color(0x222624),
    hemiIntensity: 0.75,
    sunElevation: 0.45,
    rainOpacity: 0.72,
    dustOpacity: 0,
    exposure: 0.95,
  },
  dusk: {
    skyColor: new THREE.Color(0xc47348),
    fogColor: new THREE.Color(0xb8754e),
    fogDensity: 0.0038,
    sunColor: new THREE.Color(0xff9d52),
    sunIntensity: 2.1,
    hemiSky: new THREE.Color(0xd8885c),
    hemiGround: new THREE.Color(0x463529),
    hemiIntensity: 0.8,
    sunElevation: 0.24,
    rainOpacity: 0,
    dustOpacity: 0.36,
    exposure: 1.06,
  },
};

const AUTO_CYCLE: ActiveWeather[] = ['clear', 'fog', 'rain', 'storm', 'dusk'];
const MAX_RAIN = 2600;
const MAX_DUST = 550;

export class DynamicWeatherSystem {
  public activeWeather: ActiveWeather = 'clear';
  private cycleIdx = 0;
  private cycleTimer = 0;
  private readonly cycleDuration = 42; // seconds per auto weather phase

  private currentFogDensity = 0.0018;
  private currentExposure = 1.08;
  private currentSunElev = 0.82;
  private currentRainOpacity = 0;
  private currentDustOpacity = 0;

  private lightningTimer = 6;
  private lightningFlash = 0;
  private quality: GraphicsQuality = 'standard';

  private rainSegments: THREE.LineSegments;
  private rainMat: THREE.LineBasicMaterial;
  private rainPositions: Float32Array;
  private rainSpeeds: Float32Array;

  private dustPoints: THREE.Points;
  private dustMat: THREE.PointsMaterial;
  private dustPositions: Float32Array;

  private skyColor = new THREE.Color(0x7fb4dc);
  private fogColor = new THREE.Color(0xa6c8e0);
  private fog: THREE.FogExp2;

  constructor(
    private scene: THREE.Scene,
    private renderer: THREE.WebGLRenderer,
    private sunLight: THREE.DirectionalLight,
    private hemiLight: THREE.HemisphereLight,
    particleTex: THREE.Texture,
    private onThunder?: () => void
  ) {
    this.scene.background = this.skyColor;
    this.fog = new THREE.FogExp2(this.fogColor.getHex(), this.currentFogDensity);
    this.scene.fog = this.fog;

    // Rain particle streaks
    const rainGeo = new THREE.BufferGeometry();
    this.rainPositions = new Float32Array(MAX_RAIN * 6);
    this.rainSpeeds = new Float32Array(MAX_RAIN);
    for (let i = 0; i < MAX_RAIN; i++) {
      const rx = (Math.random() - 0.5) * 68;
      const ry = Math.random() * 32;
      const rz = (Math.random() - 0.5) * 68;
      const len = 0.7 + Math.random() * 0.5;
      this.rainPositions[i * 6] = rx;
      this.rainPositions[i * 6 + 1] = ry;
      this.rainPositions[i * 6 + 2] = rz;
      this.rainPositions[i * 6 + 3] = rx - 0.12;
      this.rainPositions[i * 6 + 4] = ry - len;
      this.rainPositions[i * 6 + 5] = rz - 0.06;
      this.rainSpeeds[i] = 28 + Math.random() * 12;
    }
    rainGeo.setAttribute('position', new THREE.BufferAttribute(this.rainPositions, 3));
    this.rainMat = new THREE.LineBasicMaterial({
      color: 0xcbe0f0,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.rainSegments = new THREE.LineSegments(rainGeo, this.rainMat);
    this.rainSegments.frustumCulled = false;
    this.rainSegments.visible = false;
    this.scene.add(this.rainSegments);

    // Dust / Atmospheric motes
    const dustGeo = new THREE.BufferGeometry();
    this.dustPositions = new Float32Array(MAX_DUST * 3);
    for (let i = 0; i < MAX_DUST; i++) {
      this.dustPositions[i * 3] = (Math.random() - 0.5) * 60;
      this.dustPositions[i * 3 + 1] = Math.random() * 14;
      this.dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 60;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(this.dustPositions, 3));
    this.dustMat = new THREE.PointsMaterial({
      color: 0xe6b587,
      map: particleTex,
      size: 0.45,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.dustPoints = new THREE.Points(dustGeo, this.dustMat);
    this.dustPoints.frustumCulled = false;
    this.dustPoints.visible = false;
    this.scene.add(this.dustPoints);
  }

  public setQuality(quality: GraphicsQuality) {
    this.quality = quality;
    const rainCount =
      quality === 'smooth' ? 0 : quality === 'low' ? 650 : quality === 'standard' ? 1500 : MAX_RAIN;
    this.rainSegments.geometry.setDrawRange(0, rainCount * 2);
    const dustCount =
      quality === 'smooth' ? 0 : quality === 'low' ? 140 : quality === 'standard' ? 320 : MAX_DUST;
    this.dustPoints.geometry.setDrawRange(0, dustCount);
    if (quality === 'smooth') {
      this.rainSegments.visible = false;
      this.dustPoints.visible = false;
    }
  }

  public getTimeOfDayLabel(): string {
    switch (this.activeWeather) {
      case 'clear':
        return '13:40 · Despejado';
      case 'fog':
        return '07:15 · Niebla Táctica';
      case 'rain':
        return '16:20 · Lluvia Intensa';
      case 'storm':
        return '19:45 · Tormenta Eléctrica';
      case 'dusk':
        return '18:10 · Ocaso Árido';
    }
  }

  public update(dt: number, mode: WeatherMode, playerPos: THREE.Vector3, elapsed: number) {
    if (mode === 'auto') {
      this.cycleTimer += dt;
      if (this.cycleTimer >= this.cycleDuration) {
        this.cycleTimer = 0;
        this.cycleIdx = (this.cycleIdx + 1) % AUTO_CYCLE.length;
      }
      this.activeWeather = AUTO_CYCLE[this.cycleIdx];
    } else {
      this.activeWeather = mode;
    }

    const preset = WEATHER_PRESETS[this.activeWeather];
    const blend = 1 - Math.exp(-0.7 * dt);

    this.skyColor.lerp(preset.skyColor, blend);
    this.fogColor.lerp(preset.fogColor, blend);
    this.fog.color.copy(this.fogColor);

    const qualityFogScale =
      this.quality === 'smooth'
        ? 1.48
        : this.quality === 'low'
        ? 1.32
        : this.quality === 'standard'
        ? 1.08
        : 0.95;
    this.currentFogDensity = THREE.MathUtils.lerp(
      this.currentFogDensity,
      preset.fogDensity * qualityFogScale,
      blend
    );
    this.fog.density = this.currentFogDensity;

    this.sunLight.color.lerp(preset.sunColor, blend);
    this.sunLight.intensity = THREE.MathUtils.lerp(this.sunLight.intensity, preset.sunIntensity, blend);
    this.hemiLight.color.lerp(preset.hemiSky, blend);
    this.hemiLight.groundColor.lerp(preset.hemiGround, blend);
    this.hemiLight.intensity = THREE.MathUtils.lerp(this.hemiLight.intensity, preset.hemiIntensity, blend);

    this.currentSunElev = THREE.MathUtils.lerp(this.currentSunElev, preset.sunElevation, blend);
    this.currentExposure = THREE.MathUtils.lerp(this.currentExposure, preset.exposure, blend);
    this.currentRainOpacity = THREE.MathUtils.lerp(this.currentRainOpacity, preset.rainOpacity, blend);
    this.currentDustOpacity = THREE.MathUtils.lerp(this.currentDustOpacity, preset.dustOpacity, blend);

    // Lightning in storm mode
    if (this.activeWeather === 'storm') {
      this.lightningTimer -= dt;
      if (this.lightningTimer <= 0) {
        this.lightningTimer = 4.5 + Math.random() * 8.5;
        this.lightningFlash = 1.0;
        this.onThunder?.();
      }
    }
    if (this.lightningFlash > 0.01) {
      this.lightningFlash *= Math.exp(-9 * dt);
      this.skyColor.lerp(new THREE.Color(0xcce2ff), this.lightningFlash * 0.65);
      this.fog.color.copy(this.skyColor);
      this.sunLight.intensity += this.lightningFlash * 4.2;
      this.renderer.toneMappingExposure = this.currentExposure + this.lightningFlash * 0.45;
    } else {
      this.renderer.toneMappingExposure = this.currentExposure;
    }

    // Keep Directional Sun Light centered around player for crisp shadows anywhere on the 960m map!
    const sunAzimuth = 0.72 + elapsed * 0.008;
    const sunDist = 110;
    const sunX = playerPos.x + Math.cos(sunAzimuth) * Math.cos(this.currentSunElev) * sunDist;
    const sunY = playerPos.y + Math.sin(this.currentSunElev) * sunDist;
    const sunZ = playerPos.z + Math.sin(sunAzimuth) * Math.cos(this.currentSunElev) * sunDist;
    this.sunLight.position.set(sunX, sunY, sunZ);
    this.sunLight.target.position.set(playerPos.x, playerPos.y, playerPos.z);
    this.sunLight.target.updateMatrixWorld();

    // Update rain particles around player
    this.rainSegments.visible = this.quality !== 'smooth' && this.currentRainOpacity > 0.02;
    if (this.rainSegments.visible) {
      this.rainMat.opacity = this.currentRainOpacity;
      this.rainSegments.position.set(playerPos.x, playerPos.y - 2, playerPos.z);
      const count =
        this.quality === 'low' ? 650 : this.quality === 'standard' ? 1500 : MAX_RAIN;
      const windX = this.activeWeather === 'storm' ? -4.8 : -1.5;
      for (let i = 0; i < count; i++) {
        const idx = i * 6;
        const speed = this.rainSpeeds[i];
        this.rainPositions[idx] += windX * dt;
        this.rainPositions[idx + 1] -= speed * dt;
        this.rainPositions[idx + 3] += windX * dt;
        this.rainPositions[idx + 4] -= speed * dt;

        if (this.rainPositions[idx + 1] < -2) {
          const rx = (Math.random() - 0.5) * 68;
          const ry = 26 + Math.random() * 6;
          const rz = (Math.random() - 0.5) * 68;
          const len = this.activeWeather === 'storm' ? 1.15 : 0.8;
          this.rainPositions[idx] = rx;
          this.rainPositions[idx + 1] = ry;
          this.rainPositions[idx + 2] = rz;
          this.rainPositions[idx + 3] = rx + windX * 0.04;
          this.rainPositions[idx + 4] = ry - len;
          this.rainPositions[idx + 5] = rz - 0.05;
        }
      }
      this.rainSegments.geometry.attributes.position.needsUpdate = true;
    }

    // Update dust motes around player
    this.dustPoints.visible = this.quality !== 'smooth' && this.currentDustOpacity > 0.02;
    if (this.dustPoints.visible) {
      this.dustMat.opacity = this.currentDustOpacity;
      this.dustPoints.position.set(playerPos.x, playerPos.y - 1, playerPos.z);
      const count =
        this.quality === 'low' ? 140 : this.quality === 'standard' ? 320 : MAX_DUST;
      for (let i = 0; i < count; i++) {
        const idx = i * 3;
        this.dustPositions[idx] += 3.5 * dt;
        this.dustPositions[idx + 1] += Math.sin(elapsed * 1.5 + i) * 0.4 * dt;
        if (this.dustPositions[idx] > 30) {
          this.dustPositions[idx] = -30;
        }
      }
      this.dustPoints.geometry.attributes.position.needsUpdate = true;
    }
  }

  public dispose() {
    this.rainSegments.geometry.dispose();
    this.rainMat.dispose();
    this.dustPoints.geometry.dispose();
    this.dustMat.dispose();
  }
}
