import { ActiveWeather, TacticalAlertTone, WeaponId } from '../types/game';

interface WeaponAudioProfile {
  /** Supersonic crack / muzzle blast start cutoff (Hz) */
  crackFreqStart: number;
  /** Muzzle blast end cutoff (Hz) */
  crackFreqEnd: number;
  /** Primary blast decay (seconds) */
  blastDecay: number;
  /** Muzzle blast volume */
  blastGain: number;
  /** Chamber punch oscillator start frequency (Hz) */
  bodyFreq: number;
  /** Chamber punch end frequency (Hz) */
  bodyEndFreq: number;
  /** Chamber punch duration (seconds) */
  bodyDecay: number;
  /** Chamber punch gain */
  bodyGain: number;
  /** Mechanical action / bolt / barrel resonance frequency (Hz) */
  mechFreq: number;
  /** Mechanical resonance Q factor */
  mechQ: number;
  /** Mechanical ping/clack gain */
  mechGain: number;
  /** Outdoor valley echo tail length (0 = dry, up to 0.55s) */
  tailDecay: number;
  /** Outdoor echo tail lowpass cutoff (Hz) */
  tailFreq: number;
  /** Tail volume */
  tailGain: number;
  /** Waveshaper grit amount (0..18) */
  grit: number;
  /** Special acoustic signatures */
  suppressed?: boolean;
  hyperBurst?: boolean;
  isPlasma?: boolean;
  leverRing?: boolean;
}

const WEAPON_AUDIO_PROFILES: Record<WeaponId, WeaponAudioProfile> = {
  // PISTOLS
  m9: {
    crackFreqStart: 2700,
    crackFreqEnd: 340,
    blastDecay: 0.11,
    blastGain: 0.54,
    bodyFreq: 185,
    bodyEndFreq: 48,
    bodyDecay: 0.065,
    bodyGain: 0.42,
    mechFreq: 1950,
    mechQ: 4.2,
    mechGain: 0.28,
    tailDecay: 0.14,
    tailFreq: 680,
    tailGain: 0.14,
    grit: 4.5,
  },
  deagle: {
    crackFreqStart: 3500,
    crackFreqEnd: 240,
    blastDecay: 0.25,
    blastGain: 0.88,
    bodyFreq: 96,
    bodyEndFreq: 32,
    bodyDecay: 0.13,
    bodyGain: 0.82,
    mechFreq: 1380,
    mechQ: 3.0,
    mechGain: 0.36,
    tailDecay: 0.36,
    tailFreq: 520,
    tailGain: 0.32,
    grit: 11.0,
  },

  // SMGs
  mp5: {
    crackFreqStart: 1280,
    crackFreqEnd: 260,
    blastDecay: 0.072,
    blastGain: 0.34,
    bodyFreq: 215,
    bodyEndFreq: 64,
    bodyDecay: 0.045,
    bodyGain: 0.28,
    mechFreq: 3200,
    mechQ: 5.5,
    mechGain: 0.32,
    tailDecay: 0.07,
    tailFreq: 480,
    tailGain: 0.08,
    grit: 2.2,
    suppressed: true,
  },
  mp40: {
    crackFreqStart: 1850,
    crackFreqEnd: 280,
    blastDecay: 0.105,
    blastGain: 0.48,
    bodyFreq: 148,
    bodyEndFreq: 52,
    bodyDecay: 0.065,
    bodyGain: 0.44,
    mechFreq: 920,
    mechQ: 4.8,
    mechGain: 0.35,
    tailDecay: 0.13,
    tailFreq: 550,
    tailGain: 0.14,
    grit: 5.5,
  },
  ump: {
    crackFreqStart: 1620,
    crackFreqEnd: 210,
    blastDecay: 0.125,
    blastGain: 0.56,
    bodyFreq: 122,
    bodyEndFreq: 44,
    bodyDecay: 0.085,
    bodyGain: 0.56,
    mechFreq: 1420,
    mechQ: 3.4,
    mechGain: 0.25,
    tailDecay: 0.16,
    tailFreq: 440,
    tailGain: 0.18,
    grit: 6.0,
  },
  thompson: {
    crackFreqStart: 2450,
    crackFreqEnd: 310,
    blastDecay: 0.135,
    blastGain: 0.6,
    bodyFreq: 136,
    bodyEndFreq: 46,
    bodyDecay: 0.08,
    bodyGain: 0.54,
    mechFreq: 2250,
    mechQ: 4.5,
    mechGain: 0.38,
    tailDecay: 0.18,
    tailFreq: 620,
    tailGain: 0.2,
    grit: 7.2,
  },
  p90: {
    crackFreqStart: 4400,
    crackFreqEnd: 460,
    blastDecay: 0.088,
    blastGain: 0.52,
    bodyFreq: 235,
    bodyEndFreq: 72,
    bodyDecay: 0.048,
    bodyGain: 0.34,
    mechFreq: 3750,
    mechQ: 6.0,
    mechGain: 0.34,
    tailDecay: 0.11,
    tailFreq: 920,
    tailGain: 0.16,
    grit: 4.0,
  },

  // ASSAULT RIFLES
  m4a1: {
    crackFreqStart: 3250,
    crackFreqEnd: 320,
    blastDecay: 0.145,
    blastGain: 0.68,
    bodyFreq: 158,
    bodyEndFreq: 46,
    bodyDecay: 0.085,
    bodyGain: 0.56,
    mechFreq: 2650,
    mechQ: 4.2,
    mechGain: 0.3,
    tailDecay: 0.24,
    tailFreq: 720,
    tailGain: 0.22,
    grit: 7.5,
  },
  scar: {
    crackFreqStart: 2600,
    crackFreqEnd: 240,
    blastDecay: 0.175,
    blastGain: 0.74,
    bodyFreq: 126,
    bodyEndFreq: 38,
    bodyDecay: 0.098,
    bodyGain: 0.68,
    mechFreq: 1680,
    mechQ: 3.5,
    mechGain: 0.32,
    tailDecay: 0.28,
    tailFreq: 620,
    tailGain: 0.26,
    grit: 9.0,
  },
  ak47: {
    crackFreqStart: 2050,
    crackFreqEnd: 195,
    blastDecay: 0.205,
    blastGain: 0.82,
    bodyFreq: 106,
    bodyEndFreq: 34,
    bodyDecay: 0.115,
    bodyGain: 0.78,
    mechFreq: 1220,
    mechQ: 4.6,
    mechGain: 0.4,
    tailDecay: 0.34,
    tailFreq: 540,
    tailGain: 0.3,
    grit: 13.0,
  },
  an94: {
    crackFreqStart: 3500,
    crackFreqEnd: 350,
    blastDecay: 0.13,
    blastGain: 0.66,
    bodyFreq: 166,
    bodyEndFreq: 52,
    bodyDecay: 0.075,
    bodyGain: 0.52,
    mechFreq: 2950,
    mechQ: 5.2,
    mechGain: 0.34,
    tailDecay: 0.22,
    tailFreq: 760,
    tailGain: 0.21,
    grit: 6.8,
    hyperBurst: true,
  },
  groza: {
    crackFreqStart: 1450,
    crackFreqEnd: 210,
    blastDecay: 0.135,
    blastGain: 0.54,
    bodyFreq: 118,
    bodyEndFreq: 42,
    bodyDecay: 0.095,
    bodyGain: 0.62,
    mechFreq: 2450,
    mechQ: 4.8,
    mechGain: 0.3,
    tailDecay: 0.17,
    tailFreq: 420,
    tailGain: 0.18,
    grit: 6.2,
    suppressed: true,
  },

  // SHOTGUNS
  spas12: {
    crackFreqStart: 2250,
    crackFreqEnd: 160,
    blastDecay: 0.29,
    blastGain: 0.92,
    bodyFreq: 82,
    bodyEndFreq: 26,
    bodyDecay: 0.16,
    bodyGain: 0.88,
    mechFreq: 1550,
    mechQ: 3.2,
    mechGain: 0.34,
    tailDecay: 0.42,
    tailFreq: 480,
    tailGain: 0.36,
    grit: 14.0,
  },
  m590: {
    crackFreqStart: 1800,
    crackFreqEnd: 140,
    blastDecay: 0.31,
    blastGain: 0.95,
    bodyFreq: 74,
    bodyEndFreq: 24,
    bodyDecay: 0.175,
    bodyGain: 0.92,
    mechFreq: 1120,
    mechQ: 2.8,
    mechGain: 0.32,
    tailDecay: 0.45,
    tailFreq: 420,
    tailGain: 0.38,
    grit: 15.0,
  },
  m1887: {
    crackFreqStart: 2500,
    crackFreqEnd: 155,
    blastDecay: 0.35,
    blastGain: 0.96,
    bodyFreq: 68,
    bodyEndFreq: 22,
    bodyDecay: 0.19,
    bodyGain: 0.95,
    mechFreq: 1920,
    mechQ: 5.5,
    mechGain: 0.4,
    tailDecay: 0.48,
    tailFreq: 510,
    tailGain: 0.4,
    grit: 16.0,
    leverRing: true,
  },
  m1014: {
    crackFreqStart: 2480,
    crackFreqEnd: 190,
    blastDecay: 0.23,
    blastGain: 0.86,
    bodyFreq: 92,
    bodyEndFreq: 30,
    bodyDecay: 0.13,
    bodyGain: 0.82,
    mechFreq: 1750,
    mechQ: 3.8,
    mechGain: 0.34,
    tailDecay: 0.32,
    tailFreq: 560,
    tailGain: 0.3,
    grit: 12.5,
  },
  mag7: {
    crackFreqStart: 2950,
    crackFreqEnd: 230,
    blastDecay: 0.21,
    blastGain: 0.85,
    bodyFreq: 102,
    bodyEndFreq: 34,
    bodyDecay: 0.115,
    bodyGain: 0.78,
    mechFreq: 2350,
    mechQ: 4.5,
    mechGain: 0.36,
    tailDecay: 0.29,
    tailFreq: 640,
    tailGain: 0.28,
    grit: 11.5,
  },

  // MARKSMAN & SNIPER RIFLES
  svd: {
    crackFreqStart: 3650,
    crackFreqEnd: 240,
    blastDecay: 0.32,
    blastGain: 0.88,
    bodyFreq: 98,
    bodyEndFreq: 28,
    bodyDecay: 0.145,
    bodyGain: 0.84,
    mechFreq: 2150,
    mechQ: 4.8,
    mechGain: 0.38,
    tailDecay: 0.46,
    tailFreq: 680,
    tailGain: 0.38,
    grit: 12.0,
  },
  msr700: {
    crackFreqStart: 4600,
    crackFreqEnd: 210,
    blastDecay: 0.39,
    blastGain: 1.0,
    bodyFreq: 66,
    bodyEndFreq: 22,
    bodyDecay: 0.2,
    bodyGain: 0.96,
    mechFreq: 2850,
    mechQ: 5.0,
    mechGain: 0.42,
    tailDecay: 0.56,
    tailFreq: 740,
    tailGain: 0.46,
    grit: 15.5,
  },
  ac80: {
    crackFreqStart: 3150,
    crackFreqEnd: 260,
    blastDecay: 0.25,
    blastGain: 0.8,
    bodyFreq: 118,
    bodyEndFreq: 36,
    bodyDecay: 0.115,
    bodyGain: 0.74,
    mechFreq: 2550,
    mechQ: 4.4,
    mechGain: 0.34,
    tailDecay: 0.36,
    tailFreq: 650,
    tailGain: 0.32,
    grit: 9.5,
  },
  woodpecker: {
    crackFreqStart: 3900,
    crackFreqEnd: 290,
    blastDecay: 0.27,
    blastGain: 0.84,
    bodyFreq: 110,
    bodyEndFreq: 34,
    bodyDecay: 0.125,
    bodyGain: 0.76,
    mechFreq: 3100,
    mechQ: 5.6,
    mechGain: 0.38,
    tailDecay: 0.4,
    tailFreq: 760,
    tailGain: 0.35,
    grit: 10.5,
  },
  winchester: {
    crackFreqStart: 2750,
    crackFreqEnd: 230,
    blastDecay: 0.28,
    blastGain: 0.84,
    bodyFreq: 105,
    bodyEndFreq: 32,
    bodyDecay: 0.135,
    bodyGain: 0.78,
    mechFreq: 1820,
    mechQ: 6.2,
    mechGain: 0.42,
    tailDecay: 0.42,
    tailFreq: 590,
    tailGain: 0.34,
    grit: 11.0,
    leverRing: true,
  },

  // LMG & ENERGY
  m249: {
    crackFreqStart: 2800,
    crackFreqEnd: 250,
    blastDecay: 0.185,
    blastGain: 0.78,
    bodyFreq: 132,
    bodyEndFreq: 42,
    bodyDecay: 0.095,
    bodyGain: 0.68,
    mechFreq: 2100,
    mechQ: 5.0,
    mechGain: 0.42,
    tailDecay: 0.28,
    tailFreq: 680,
    tailGain: 0.26,
    grit: 10.5,
  },
  plasma: {
    crackFreqStart: 4200,
    crackFreqEnd: 640,
    blastDecay: 0.16,
    blastGain: 0.52,
    bodyFreq: 980,
    bodyEndFreq: 145,
    bodyDecay: 0.15,
    bodyGain: 0.56,
    mechFreq: 3400,
    mechQ: 7.5,
    mechGain: 0.4,
    tailDecay: 0.22,
    tailFreq: 1650,
    tailGain: 0.22,
    grit: 6.0,
    isPlasma: true,
  },
};

export class TacticalAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private weatherGain: GainNode | null = null;
  private weatherFilter: BiquadFilterNode | null = null;
  private weatherSource: AudioBufferSourceNode | null = null;
  private shaperCurves = new Map<number, Float32Array<ArrayBuffer>>();

  private muted = false;
  private volume = 0.75;

  public unlock() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -14;
      this.compressor.knee.value = 12;
      this.compressor.ratio.value = 6;
      this.compressor.attack.value = 0.002;
      this.compressor.release.value = 0.14;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.compressor);
      this.compressor.connect(this.ctx.destination);

      // Create reusable 2s white noise buffer
      const sampleRate = this.ctx.sampleRate;
      const len = sampleRate * 2;
      this.noiseBuffer = this.ctx.createBuffer(1, len, sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      // Setup continuous ambient weather loop
      this.weatherGain = this.ctx.createGain();
      this.weatherGain.gain.value = 0;
      this.weatherFilter = this.ctx.createBiquadFilter();
      this.weatherFilter.type = 'bandpass';
      this.weatherFilter.frequency.value = 800;
      this.weatherFilter.Q.value = 0.7;

      this.weatherSource = this.ctx.createBufferSource();
      this.weatherSource.buffer = this.noiseBuffer;
      this.weatherSource.loop = true;
      this.weatherSource.connect(this.weatherFilter);
      this.weatherFilter.connect(this.weatherGain);
      this.weatherGain.connect(this.masterGain);
      this.weatherSource.start();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private getDistortionCurve(amount: number): Float32Array<ArrayBuffer> {
    const key = Math.round(amount * 10);
    const existing = this.shaperCurves.get(key);
    if (existing) return existing;

    const samples = 256;
    const buffer = new ArrayBuffer(samples * Float32Array.BYTES_PER_ELEMENT);
    const curve = new Float32Array(buffer);
    const deg = Math.PI / 180;
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
    }
    this.shaperCurves.set(key, curve);
    return curve;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, this.ctx.currentTime, 0.03);
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
    }
  }

  public updateWeatherAmbience(weather: ActiveWeather) {
    if (!this.ctx || !this.weatherGain || !this.weatherFilter) return;
    const now = this.ctx.currentTime;
    if (weather === 'rain') {
      this.weatherFilter.frequency.setTargetAtTime(1100, now, 0.5);
      this.weatherGain.gain.setTargetAtTime(0.11, now, 0.5);
    } else if (weather === 'storm') {
      this.weatherFilter.frequency.setTargetAtTime(750, now, 0.5);
      this.weatherGain.gain.setTargetAtTime(0.18, now, 0.5);
    } else if (weather === 'dusk') {
      this.weatherFilter.frequency.setTargetAtTime(420, now, 0.5);
      this.weatherGain.gain.setTargetAtTime(0.05, now, 0.5);
    } else {
      this.weatherGain.gain.setTargetAtTime(0.012, now, 0.5);
    }
  }

  public playGunshot(weaponId: WeaponId, distanceAttenuation = 1) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    const profile = WEAPON_AUDIO_PROFILES[weaponId] ?? WEAPON_AUDIO_PROFILES.m4a1;
    const now = this.ctx.currentTime;
    const att = Math.max(0.05, Math.min(1, distanceAttenuation));
    // Slight natural pitch variation per shot so automatic fire sounds organic, never robotic
    const jitter = 0.96 + Math.random() * 0.08;

    this.triggerBallisticLayers(profile, now, att, jitter);

    // AN-94 signature 1800 RPM 2-round hyperburst echo snap
    if (profile.hyperBurst) {
      this.triggerBallisticLayers(profile, now + 0.032, att * 0.72, jitter * 1.04);
    }
  }

  private triggerBallisticLayers(
    p: WeaponAudioProfile,
    startTime: number,
    att: number,
    jitter: number
  ) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const ctx = this.ctx;
    const out = this.masterGain;

    // Distance lowpass damping (far shots sound slightly warmer/deeper like real ballistics)
    const distFreqMult = 0.45 + 0.55 * att;

    // 1. Primary Muzzle Blast + Waveshaper Powder Grit
    const noiseOffset = Math.random() * 0.8;
    const blastSrc = ctx.createBufferSource();
    blastSrc.buffer = this.noiseBuffer;

    const shaper = ctx.createWaveShaper();
    shaper.curve = this.getDistortionCurve(p.grit);
    shaper.oversample = '2x';

    const blastFilter = ctx.createBiquadFilter();
    blastFilter.type = p.suppressed ? 'bandpass' : 'lowpass';
    blastFilter.Q.value = p.suppressed ? 1.4 : 0.9;
    blastFilter.frequency.setValueAtTime(p.crackFreqStart * jitter * distFreqMult, startTime);
    blastFilter.frequency.exponentialRampToValueAtTime(
      Math.max(90, p.crackFreqEnd * distFreqMult),
      startTime + p.blastDecay
    );

    const blastGain = ctx.createGain();
    blastGain.gain.setValueAtTime(Math.max(0.01, p.blastGain * att), startTime);
    blastGain.gain.exponentialRampToValueAtTime(0.001, startTime + p.blastDecay);

    blastSrc.connect(shaper);
    shaper.connect(blastFilter);
    blastFilter.connect(blastGain);
    blastGain.connect(out);
    blastSrc.start(startTime, noiseOffset, p.blastDecay + 0.03);

    // 2. Supersonic Firing Pin / Metallic Bolt Snap (0..22ms transient)
    if (att > 0.22) {
      const mechSrc = ctx.createBufferSource();
      mechSrc.buffer = this.noiseBuffer;
      const mechFilter = ctx.createBiquadFilter();
      mechFilter.type = 'bandpass';
      mechFilter.frequency.setValueAtTime(p.mechFreq * jitter, startTime);
      mechFilter.Q.value = p.mechQ;

      const mechGain = ctx.createGain();
      mechGain.gain.setValueAtTime(p.mechGain * att, startTime);
      mechGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.026);

      mechSrc.connect(mechFilter);
      mechFilter.connect(mechGain);
      mechGain.connect(out);
      mechSrc.start(startTime, Math.random() * 0.9, 0.032);
    }

    // 3. Chamber Sub-Bass Chest Punch (or Plasma Capacitor Sweep)
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    if (p.isPlasma) {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(p.bodyFreq * jitter, startTime);
      osc.frequency.exponentialRampToValueAtTime(p.bodyEndFreq, startTime + p.bodyDecay);

      // Secondary harmonic plasma FM shimmer
      const harmOsc = ctx.createOscillator();
      const harmGain = ctx.createGain();
      harmOsc.type = 'sine';
      harmOsc.frequency.setValueAtTime(1920 * jitter, startTime);
      harmOsc.frequency.exponentialRampToValueAtTime(420, startTime + 0.14);
      harmGain.gain.setValueAtTime(0.28 * att, startTime);
      harmGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.15);
      harmOsc.connect(harmGain);
      harmGain.connect(out);
      harmOsc.start(startTime);
      harmOsc.stop(startTime + 0.16);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(p.bodyFreq * jitter, startTime);
      osc.frequency.exponentialRampToValueAtTime(p.bodyEndFreq, startTime + p.bodyDecay);
    }
    oscGain.gain.setValueAtTime(p.bodyGain * att, startTime);
    oscGain.gain.exponentialRampToValueAtTime(0.001, startTime + p.bodyDecay + 0.01);
    osc.connect(oscGain);
    oscGain.connect(out);
    osc.start(startTime);
    osc.stop(startTime + p.bodyDecay + 0.02);

    // 4. Lever/Steel Barrel Ring for classic firearms (Winchester / M1887 / AK)
    if (p.leverRing && att > 0.35) {
      const ringOsc = ctx.createOscillator();
      const ringGain = ctx.createGain();
      ringOsc.type = 'sine';
      ringOsc.frequency.setValueAtTime(1180 * jitter, startTime + 0.015);
      ringOsc.frequency.exponentialRampToValueAtTime(740, startTime + 0.11);
      ringGain.gain.setValueAtTime(0.11 * att, startTime + 0.015);
      ringGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.12);
      ringOsc.connect(ringGain);
      ringGain.connect(out);
      ringOsc.start(startTime + 0.015);
      ringOsc.stop(startTime + 0.13);
    }

    // 5. Open-Valley Acoustic Tail / Reflection Echo
    if (p.tailDecay > 0.05) {
      const tailSrc = ctx.createBufferSource();
      tailSrc.buffer = this.noiseBuffer;
      const tailFilter = ctx.createBiquadFilter();
      tailFilter.type = 'lowpass';
      tailFilter.frequency.setValueAtTime(p.tailFreq * distFreqMult, startTime + 0.02);
      tailFilter.frequency.exponentialRampToValueAtTime(110, startTime + p.tailDecay);

      const tailGain = ctx.createGain();
      tailGain.gain.setValueAtTime(0.001, startTime);
      tailGain.gain.linearRampToValueAtTime(p.tailGain * att, startTime + 0.028);
      tailGain.gain.exponentialRampToValueAtTime(0.001, startTime + p.tailDecay);

      tailSrc.connect(tailFilter);
      tailFilter.connect(tailGain);
      tailGain.connect(out);
      tailSrc.start(startTime, Math.random() * 0.7, p.tailDecay + 0.03);
    }
  }

  public playVehicleGunshot(kind: 'jet' | 'helicopter' | 'tank' | 'car' | 'drone') {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const jitter = 0.95 + Math.random() * 0.1;

    const map: Record<typeof kind, WeaponAudioProfile> = {
      jet: {
        // 30mm GAU rotary autocannon
        crackFreqStart: 3100,
        crackFreqEnd: 170,
        blastDecay: 0.13,
        blastGain: 0.84,
        bodyFreq: 88,
        bodyEndFreq: 28,
        bodyDecay: 0.085,
        bodyGain: 0.85,
        mechFreq: 1600,
        mechQ: 3.0,
        mechGain: 0.36,
        tailDecay: 0.25,
        tailFreq: 520,
        tailGain: 0.28,
        grit: 14.0,
      },
      helicopter: {
        // M134 rapid 7.62 minigun
        crackFreqStart: 2700,
        crackFreqEnd: 260,
        blastDecay: 0.1,
        blastGain: 0.72,
        bodyFreq: 142,
        bodyEndFreq: 48,
        bodyDecay: 0.065,
        bodyGain: 0.62,
        mechFreq: 2500,
        mechQ: 4.5,
        mechGain: 0.35,
        tailDecay: 0.2,
        tailFreq: 640,
        tailGain: 0.22,
        grit: 10.0,
      },
      tank: {
        // Heavy 12.7mm coaxial MG
        crackFreqStart: 2250,
        crackFreqEnd: 175,
        blastDecay: 0.17,
        blastGain: 0.82,
        bodyFreq: 98,
        bodyEndFreq: 32,
        bodyDecay: 0.11,
        bodyGain: 0.78,
        mechFreq: 1320,
        mechQ: 4.0,
        mechGain: 0.36,
        tailDecay: 0.28,
        tailFreq: 480,
        tailGain: 0.28,
        grit: 13.0,
      },
      car: {
        // Turret 7.62 armored car MG
        crackFreqStart: 2450,
        crackFreqEnd: 230,
        blastDecay: 0.14,
        blastGain: 0.72,
        bodyFreq: 130,
        bodyEndFreq: 42,
        bodyDecay: 0.085,
        bodyGain: 0.64,
        mechFreq: 1950,
        mechQ: 4.2,
        mechGain: 0.34,
        tailDecay: 0.22,
        tailFreq: 580,
        tailGain: 0.22,
        grit: 9.5,
      },
      drone: {
        // Suppressed aerial tactical drone carbine
        crackFreqStart: 1650,
        crackFreqEnd: 310,
        blastDecay: 0.085,
        blastGain: 0.44,
        bodyFreq: 195,
        bodyEndFreq: 68,
        bodyDecay: 0.055,
        bodyGain: 0.36,
        mechFreq: 3350,
        mechQ: 5.5,
        mechGain: 0.32,
        tailDecay: 0.1,
        tailFreq: 560,
        tailGain: 0.11,
        grit: 4.0,
        suppressed: true,
      },
    };

    this.triggerBallisticLayers(map[kind], now, 0.95, jitter);
  }

  public playHitmarker(isHeadshot: boolean) {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = isHeadshot ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(isHeadshot ? 1740 : 1080, now);
    osc.frequency.exponentialRampToValueAtTime(isHeadshot ? 2450 : 640, now + 0.048);
    g.gain.setValueAtTime(isHeadshot ? 0.34 : 0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.058);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.062);
  }

  public playReload(weaponId?: WeaponId) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;

    const triggerClick = (offset: number, freq: number, dur: number, gainVal: number) => {
      if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = freq;
      filter.Q.value = 3.8;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(gainVal, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
      src.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      src.start(now + offset, Math.random() * 0.5, dur + 0.02);
    };

    if (weaponId === 'plasma') {
      // Sci-fi energy cell eject + capacitor charge hum
      triggerClick(0, 2600, 0.05, 0.22);
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now + 0.18);
      osc.frequency.exponentialRampToValueAtTime(1180, now + 0.55);
      g.gain.setValueAtTime(0.14, now + 0.18);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + 0.18);
      osc.stop(now + 0.6);
      return;
    }

    const isShotgun =
      weaponId === 'spas12' ||
      weaponId === 'm590' ||
      weaponId === 'm1887' ||
      weaponId === 'm1014' ||
      weaponId === 'mag7';
    if (isShotgun) {
      // Shell insertion + heavy pump rack
      triggerClick(0.0, 1450, 0.045, 0.22);
      triggerClick(0.24, 1550, 0.045, 0.22);
      triggerClick(0.46, 1180, 0.065, 0.3);
      triggerClick(0.56, 1950, 0.055, 0.32);
      return;
    }

    // Standard rifle / pistol / SMG: Mag out -> Mag seated -> Bolt / slide rack
    triggerClick(0.0, 1850, 0.04, 0.2);
    triggerClick(0.28, 1150, 0.055, 0.28);
    triggerClick(0.52, 2350, 0.055, 0.3);
  }

  public playAlertTone(tone: TacticalAlertTone) {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const pip = (offset: number, freq: number, dur: number, vol: number) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + offset);
      g.gain.setValueAtTime(vol, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + dur + 0.01);
    };

    if (tone === 'combat') {
      // Tactical military double-pip for new waves / combat alerts
      pip(0, 980, 0.065, 0.14);
      pip(0.09, 1320, 0.085, 0.16);
    } else if (tone === 'warning') {
      // Crisp low warning double-pulse
      pip(0, 420, 0.08, 0.18);
      pip(0.11, 340, 0.1, 0.18);
    } else if (tone === 'vehicle') {
      // Cockpit / avionics confirmation chirp
      pip(0, 740, 0.05, 0.13);
      pip(0.065, 1120, 0.075, 0.14);
    }
  }

  public playPickup() {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.09);
    g.gain.setValueAtTime(0.2, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playDoorToggle(opening: boolean) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    // Mechanical latch click
    const latch = this.ctx.createBufferSource();
    latch.buffer = this.noiseBuffer;
    const lFilter = this.ctx.createBiquadFilter();
    lFilter.type = 'bandpass';
    lFilter.frequency.value = opening ? 1650 : 980;
    lFilter.Q.value = 3.5;
    const lGain = this.ctx.createGain();
    lGain.gain.setValueAtTime(0.22, now);
    lGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    latch.connect(lFilter);
    lFilter.connect(lGain);
    lGain.connect(this.masterGain);
    latch.start(now, 0.1, 0.06);

    // Subtle hinge creak / swing sweep
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(opening ? 190 : 280, now + 0.03);
    osc.frequency.exponentialRampToValueAtTime(opening ? 295 : 135, now + 0.22);
    g.gain.setValueAtTime(0.08, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now + 0.03);
    osc.stop(now + 0.25);
  }

  public playVehicleHatch(opening: boolean) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    // Pneumatic / steel latch hiss + clunk
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(opening ? 1400 : 880, now);
    filter.frequency.exponentialRampToValueAtTime(opening ? 2200 : 420, now + 0.22);
    filter.Q.value = 2.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(now, 0.2, 0.25);
  }

  public playFootstep(onRoad: boolean) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = onRoad ? 650 : 380;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(now, Math.random() * 0.5, 0.075);
  }

  public playPlayerDamage() {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.14);
    g.gain.setValueAtTime(0.45, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playMissileLaunch() {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.38);
    filter.Q.value = 1.6;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.48, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(now, Math.random() * 0.4, 0.45);
  }

  public playExplosion(distanceAttenuation = 1) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const att = Math.max(0.1, Math.min(1, distanceAttenuation));

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, now);
    filter.frequency.exponentialRampToValueAtTime(65, now + 0.95);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.85 * att, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(now, 0, 1.05);

    const osc = this.ctx.createOscillator();
    const oscG = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.exponentialRampToValueAtTime(24, now + 0.45);
    oscG.gain.setValueAtTime(0.75 * att, now);
    oscG.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    osc.connect(oscG);
    oscG.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.52);
  }

  public playThunder() {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(190, now);
    filter.frequency.exponentialRampToValueAtTime(55, now + 1.8);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.01, now);
    g.gain.linearRampToValueAtTime(0.55, now + 0.15);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.9);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(now, 0, 1.95);
  }

  public dispose() {
    if (this.weatherSource) {
      try {
        this.weatherSource.stop();
      } catch {
        // ignore
      }
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
