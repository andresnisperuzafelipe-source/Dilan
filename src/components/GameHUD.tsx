import React from 'react';
import { HUDState } from '../types/game';
import { WEAPON_DEFS } from '../game/weapons';
import { ScopeOverlay } from './ScopeOverlay';
import {
  AlertTriangle,
  CloudFog,
  CloudLightning,
  CloudRain,
  Crosshair,
  Flashlight,
  HeartPulse,
  Radio,
  Shield,
  Sun,
  Sunset,
} from 'lucide-react';

interface GameHUDProps {
  hud: HUDState;
  showFps: boolean;
  isMobileControls: boolean;
  onRequestLock: () => void;
}

const WEATHER_LABELS: Record<HUDState['activeWeather'], string> = {
  clear: 'Despejado',
  fog: 'Niebla Táctica',
  rain: 'Lluvia Intensa',
  storm: 'Tormenta Eléctrica',
  dusk: 'Ocaso Árido',
};

export const GameHUD: React.FC<GameHUDProps> = ({
  hud,
  showFps,
  isMobileControls,
  onRequestLock,
}) => {
  const activeSlot = hud.slots[hud.activeSlot] || hud.slots[0];
  const weaponDef = WEAPON_DEFS[activeSlot.id];

  // Compass bearing 0..360
  const deg = (((-hud.compassYaw * 180) / Math.PI) % 360 + 360) % 360;
  const bearingInt = Math.round(deg) % 360;
  const cardinalLabels = [
    { d: 0, l: 'N' },
    { d: 45, l: 'NE' },
    { d: 90, l: 'E' },
    { d: 135, l: 'SE' },
    { d: 180, l: 'S' },
    { d: 225, l: 'SO' },
    { d: 270, l: 'O' },
    { d: 315, l: 'NO' },
  ];

  const WeatherIcon =
    hud.activeWeather === 'clear'
      ? Sun
      : hud.activeWeather === 'fog'
      ? CloudFog
      : hud.activeWeather === 'rain'
      ? CloudRain
      : hud.activeWeather === 'storm'
      ? CloudLightning
      : Sunset;

  const postureLabel =
    hud.posture === 'prone'
      ? 'Cuerpo a tierra'
      : hud.posture === 'crouch'
      ? 'Agachado'
      : hud.isSprinting
      ? 'Esprintando'
      : 'De pie';

  // Minimap coordinate transform (centered on player, rotated by yaw)
  const radarRange = 140;
  const radarRadius = 64;
  const cosY = Math.cos(hud.compassYaw);
  const sinY = Math.sin(hud.compassYaw);

  const toRadarXY = (wx: number, wz: number) => {
    const dx = wx - hud.playerX;
    const dz = wz - hud.playerZ;
    const rx = dx * cosY - dz * sinY;
    const rz = dx * sinY + dz * cosY;
    const sx = (rx / radarRange) * radarRadius;
    const sy = (rz / radarRange) * radarRadius;
    const dist = Math.hypot(sx, sy);
    if (dist > radarRadius - 5) {
      const clamp = (radarRadius - 5) / dist;
      return { x: sx * clamp, y: sy * clamp };
    }
    return { x: sx, y: sy };
  };

  return (
    <div className="fixed inset-0 z-10 pointer-events-none select-none overflow-hidden">
      {/* Damage Vignette */}
      {hud.damageFlash > 0.02 && (
        <div
          className="absolute inset-0 transition-opacity duration-75"
          style={{
            opacity: hud.damageFlash * 0.75,
            background:
              'radial-gradient(circle at center, transparent 45%, rgba(185, 28, 28, 0.72) 100%)',
          }}
        />
      )}

      {/* Realistic Optical Scope Housing (2x / 4x / 8x Sniper) */}
      {hud.hasScopeOverlay && <ScopeOverlay scope={hud.activeScope} />}

      {/* TOP-LEFT: Tactical Radar Minimap + Location/Weather */}
      <div className="absolute top-3 left-3 md:top-5 md:left-5 flex items-start gap-2.5">
        <div className="relative w-[96px] h-[96px] md:w-[136px] md:h-[136px] rounded-full bg-stone-950/85 border border-stone-700/80 shadow-lg flex items-center justify-center shrink-0">
          <svg className="w-full h-full" viewBox="-68 -68 136 136">
            <circle cx="0" cy="0" r="62" stroke="rgba(255,255,255,0.08)" strokeWidth="1" fill="none" />
            <circle cx="0" cy="0" r="34" stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="3 3" fill="none" />
            <line x1="-62" y1="0" x2="62" y2="0" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
            <line x1="0" y1="-62" x2="0" y2="62" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
            <path d="M 0 0 L -24 -56 A 60 60 0 0 1 24 -56 Z" fill="rgba(245, 158, 11, 0.11)" />

            {hud.minimapMarkers.map((m, idx) => {
              const pt = toRadarXY(m.x, m.z);
              if (m.kind === 'poi') {
                return (
                  <rect
                    key={idx}
                    x={pt.x - 2.5}
                    y={pt.y - 2.5}
                    width="5"
                    height="5"
                    fill="rgba(255,255,255,0.45)"
                  />
                );
              }
              if (m.kind === 'weapon') {
                return <circle key={idx} cx={pt.x} cy={pt.y} r="3" fill="#f59e0b" />;
              }
              if (m.kind === 'ammo' || m.kind === 'medkit') {
                return (
                  <circle
                    key={idx}
                    cx={pt.x}
                    cy={pt.y}
                    r="2.4"
                    fill={m.kind === 'ammo' ? '#38bdf8' : '#4ade80'}
                  />
                );
              }
              if (m.kind === 'vehicle') {
                return (
                  <rect
                    key={idx}
                    x={pt.x - 3}
                    y={pt.y - 3}
                    width="6"
                    height="6"
                    transform={`rotate(45 ${pt.x} ${pt.y})`}
                    fill="#22d3ee"
                    stroke="#083344"
                    strokeWidth="0.8"
                  />
                );
              }
              return <circle key={idx} cx={pt.x} cy={pt.y} r="3.2" fill="#ef4444" />;
            })}

            <polygon points="0,-6 4.5,5 0,2.5 -4.5,5" fill="#fafaf9" />
          </svg>
        </div>

        <div className="hidden sm:block bg-stone-950/80 border border-stone-800 px-3 py-2 rounded">
          <div className="font-display text-xs md:text-sm font-semibold text-stone-100 tracking-wide">
            {hud.currentPoi}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-mono-num text-stone-300 mt-1">
            <WeatherIcon className="w-3.5 h-3.5 text-amber-400" />
            <span>{WEATHER_LABELS[hud.activeWeather]}</span>
            <span aria-hidden="true">·</span>
            <span>{hud.timeOfDayLabel.split('·')[0].trim()}</span>
          </div>
        </div>
      </div>

      {/* TOP-CENTER: Tactical Compass */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 flex flex-col items-center">
        <div className="w-52 md:w-72 h-6 md:h-7 bg-stone-950/80 border border-stone-800 rounded px-3 flex items-center justify-between overflow-hidden relative">
          <div className="flex items-center gap-5 text-xs font-mono-num text-stone-400 mx-auto">
            {cardinalLabels.map((c) => {
              let diff = c.d - bearingInt;
              if (diff > 180) diff -= 360;
              if (diff < -180) diff += 360;
              const visible = Math.abs(diff) <= 75;
              if (!visible) return null;
              return (
                <span
                  key={c.l}
                  className={
                    Math.abs(diff) < 12 ? 'text-amber-400 font-bold' : 'text-stone-300'
                  }
                  style={{
                    transform: `translateX(${diff * 1.4}px)`,
                    position: 'absolute',
                    left: '50%',
                    marginLeft: '-8px',
                  }}
                >
                  {c.l}
                </span>
              );
            })}
          </div>
        </div>
        <div className="text-[10px] font-mono-num font-bold text-amber-400 mt-1 bg-stone-950/85 px-2 py-0.5 rounded border border-stone-800">
          {String(bearingInt).padStart(3, '0')}°
        </div>
      </div>

      {/* TOP-RIGHT: Combat Counters, FPS & Kill Feed */}
      <div className="absolute top-3 right-3 md:top-5 md:right-5 flex flex-col items-end gap-1.5">
        <div className="flex items-center gap-2.5 md:gap-4 bg-stone-950/80 border border-stone-800 px-3 py-1.5 md:px-3.5 md:py-2 rounded text-[11px] md:text-xs font-mono-num">
          <div>
            <span className="text-stone-400">OL </span>
            <span className="text-stone-100 font-bold">{hud.wave}</span>
          </div>
          <span className="text-stone-700">|</span>
          <div>
            <span className="text-stone-400">HOST </span>
            <span className="text-red-400 font-bold">{hud.enemiesAlive}</span>
          </div>
          <span className="text-stone-700">|</span>
          <div>
            <span className="text-stone-400">BAJ </span>
            <span className="text-amber-400 font-bold">{hud.kills}</span>
          </div>
          {showFps && (
            <>
              <span className="text-stone-700">|</span>
              <div className="text-emerald-400 font-bold">{hud.currentFps} FPS</div>
            </>
          )}
        </div>

        {/* Mobile Compact Status Strip (top-right under stats so bottom stays clear for thumbs!) */}
        {isMobileControls && (
          <div className="bg-stone-950/85 border border-stone-800 px-3 py-2 rounded text-right space-y-1.5 min-w-[175px]">
            {hud.vehicle ? (
              <>
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono-num">
                  <span className="text-cyan-400 font-bold truncate max-w-[100px]">
                    {hud.vehicle.name}
                  </span>
                  <span className="text-stone-100 font-bold">
                    {hud.vehicle.speedKmh} KM/H
                  </span>
                </div>
                <div className="w-full h-1.5 bg-stone-800 rounded overflow-hidden">
                  <div
                    className={`h-full ${hud.vehicle.hullHp < hud.vehicle.maxHullHp * 0.35 ? 'bg-red-500' : 'bg-cyan-400'}`}
                    style={{ width: `${(hud.vehicle.hullHp / hud.vehicle.maxHullHp) * 100}%` }}
                  />
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono-num">
                  <span className="text-stone-300">ALT {hud.vehicle.altitude}m</span>
                  {hud.vehicle.canFireMissiles && (
                    <span className="text-red-400 font-bold">
                      MIS {hud.vehicle.missilesCount}/{hud.vehicle.maxMissiles}
                    </span>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between gap-3 text-[11px] font-mono-num">
                  <span className="text-sky-400 font-bold">BLI {hud.armor}</span>
                  <span className={`font-bold ${hud.health < 35 ? 'text-red-400' : 'text-emerald-400'}`}>
                    SAL {hud.health}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-stone-800 rounded overflow-hidden">
                  <div
                    className={`h-full ${hud.health < 35 ? 'bg-red-500' : 'bg-emerald-400'}`}
                    style={{ width: `${(hud.health / hud.maxHealth) * 100}%` }}
                  />
                </div>
                <div className="flex items-center justify-between gap-2 text-xs font-mono-num pt-0.5">
                  <span className="text-amber-400 font-bold truncate max-w-[90px]">
                    {weaponDef.name.split(' ')[0]}
                  </span>
                  <span className="text-stone-100 font-bold">
                    {activeSlot.ammoInMag}/{activeSlot.reserveAmmo}
                  </span>
                </div>
              </>
            )}
          </div>
        )}

        {/* Tactical Combat & Radio Log */}
        <div className="hidden sm:flex flex-col items-end gap-1 mt-1 max-w-[330px]">
          {hud.killFeed.map((item) => (
            <div
              key={item.id}
              className="bg-stone-950/85 border border-stone-800/90 px-2.5 py-1 rounded-sm text-[11px] font-mono-num text-stone-200 flex items-center gap-2 shadow-sm"
            >
              {item.kind === 'kill' ? (
                <>
                  <span className="text-stone-300 font-semibold">OPERADOR</span>
                  <span className="text-amber-400">[{item.weaponName}]</span>
                  {item.isHeadshot && (
                    <span className="text-red-400 font-bold">CABEZA</span>
                  )}
                  <span className="text-stone-400 truncate">{item.text}</span>
                </>
              ) : (
                <>
                  <span className="text-cyan-400 font-semibold">RADIO</span>
                  <span className="text-stone-500" aria-hidden="true">·</span>
                  <span className="text-stone-300 truncate">{item.text}</span>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* TOP-CENTER: Realistic Military Radio & Tactical Alerts (below compass) */}
      {hud.tacticalAlerts.length > 0 && (
        <div className="absolute top-16 md:top-[74px] left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 w-[90vw] max-w-md pointer-events-none">
          {hud.tacticalAlerts.slice(0, 1).map((alert) => {
            const barColor =
              alert.tone === 'combat'
                ? 'bg-red-500'
                : alert.tone === 'warning'
                ? 'bg-amber-500'
                : alert.tone === 'vehicle'
                ? 'bg-cyan-400'
                : 'bg-emerald-400';
            const titleColor =
              alert.tone === 'combat'
                ? 'text-red-300'
                : alert.tone === 'warning'
                ? 'text-amber-300'
                : alert.tone === 'vehicle'
                ? 'text-cyan-300'
                : 'text-emerald-300';
            const Icon =
              alert.tone === 'warning'
                ? AlertTriangle
                : alert.tone === 'combat'
                ? Crosshair
                : Radio;
            return (
              <div
                key={alert.id}
                className="relative w-full bg-stone-950/92 border border-stone-700/90 rounded-sm overflow-hidden shadow-xl"
              >
                <div className={`h-[2px] w-full ${barColor}`} />
                <div className="px-3.5 py-2 flex items-start gap-2.5">
                  <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${titleColor}`} />
                  <div className="min-w-0 flex-1">
                    <div className={`font-display text-xs md:text-sm font-bold tracking-wider uppercase leading-tight ${titleColor}`}>
                      {alert.title}
                    </div>
                    <div className="text-[11px] font-mono-num text-stone-300 leading-snug mt-0.5">
                      {alert.detail}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Combat Drone Telemetry Overlay Corners */}
      {hud.activeControlMode === 'drone' && (
        <div className="absolute inset-8 md:inset-14 pointer-events-none">
          <div className="absolute top-0 left-0 w-7 h-7 border-t-2 border-l-2 border-cyan-400/75" />
          <div className="absolute top-0 right-0 w-7 h-7 border-t-2 border-r-2 border-cyan-400/75" />
          <div className="absolute bottom-0 left-0 w-7 h-7 border-b-2 border-l-2 border-cyan-400/75" />
          <div className="absolute bottom-0 right-0 w-7 h-7 border-b-2 border-r-2 border-cyan-400/75" />
          <div className="absolute top-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 bg-cyan-950/80 border border-cyan-500/50 rounded text-[10px] font-mono-num tracking-widest text-cyan-300">
            ENLACE DRON TÁCTICO · ARMAMENTO ACTIVO
          </div>
        </div>
      )}

      {/* CENTER: Dynamic Crosshair & Hitmarker */}
      {!hud.hasScopeOverlay && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative">
            <div className="w-1 h-1 bg-white/90 rounded-full" />
            {!hud.isADS && (
              <>
                <div
                  className="absolute left-1/2 -translate-x-1/2 w-[2px] h-2.5 bg-white/85"
                  style={{ bottom: `${hud.crosshairSpread}px` }}
                />
                <div
                  className="absolute left-1/2 -translate-x-1/2 w-[2px] h-2.5 bg-white/85"
                  style={{ top: `${hud.crosshairSpread}px` }}
                />
                <div
                  className="absolute top-1/2 -translate-y-1/2 h-[2px] w-2.5 bg-white/85"
                  style={{ right: `${hud.crosshairSpread}px` }}
                />
                <div
                  className="absolute top-1/2 -translate-y-1/2 h-[2px] w-2.5 bg-white/85"
                  style={{ left: `${hud.crosshairSpread}px` }}
                />
              </>
            )}

            {hud.hitmarkerActive && (
              <svg
                width="34"
                height="34"
                viewBox="0 0 34 34"
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              >
                <line
                  x1="5"
                  y1="5"
                  x2="12"
                  y2="12"
                  stroke={hud.hitmarkerKill || hud.hitmarkerHeadshot ? '#ef4444' : '#ffffff'}
                  strokeWidth="2.5"
                />
                <line
                  x1="29"
                  y1="5"
                  x2="22"
                  y2="12"
                  stroke={hud.hitmarkerKill || hud.hitmarkerHeadshot ? '#ef4444' : '#ffffff'}
                  strokeWidth="2.5"
                />
                <line
                  x1="5"
                  y1="29"
                  x2="12"
                  y2="22"
                  stroke={hud.hitmarkerKill || hud.hitmarkerHeadshot ? '#ef4444' : '#ffffff'}
                  strokeWidth="2.5"
                />
                <line
                  x1="29"
                  y1="29"
                  x2="22"
                  y2="22"
                  stroke={hud.hitmarkerKill || hud.hitmarkerHeadshot ? '#ef4444' : '#ffffff'}
                  strokeWidth="2.5"
                />
              </svg>
            )}
          </div>
        </div>
      )}

      {/* Reload Progress */}
      {hud.isReloading && (
        <div className="absolute bottom-36 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5">
          <div className="text-[11px] font-mono-num uppercase tracking-widest text-amber-300 bg-stone-950/90 px-3 py-0.5 rounded-sm border border-stone-700">
            RECARGANDO ARMA · {Math.round(hud.reloadProgress * 100)}%
          </div>
          <div className="w-40 h-1.5 bg-stone-900 rounded-sm overflow-hidden border border-stone-700">
            <div
              className="h-full bg-amber-400"
              style={{ width: `${Math.round(hud.reloadProgress * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Low Ammo / Critical Injury Tactical Callout */}
      {!hud.vehicle && !hud.isReloading && (
        <>
          {activeSlot.ammoInMag <= Math.max(1, Math.floor(weaponDef.magSize * 0.22)) && (
            <div className="absolute bottom-44 md:bottom-40 left-1/2 -translate-x-1/2 px-3 py-1 bg-stone-950/90 border border-amber-500/70 rounded-sm text-[11px] font-mono-num tracking-wider text-amber-300 shadow">
              {activeSlot.ammoInMag === 0
                ? activeSlot.reserveAmmo > 0
                  ? 'CARGADOR VACÍO · PULSA [R] RECARGAR'
                  : 'SIN MUNICIÓN DE RESERVA'
                : `MUNICIÓN BAJA (${activeSlot.ammoInMag}/${weaponDef.magSize}) · [R] RECARGAR`}
            </div>
          )}
          {hud.health > 0 && hud.health <= 30 && (
            <div className="absolute bottom-52 md:bottom-48 left-1/2 -translate-x-1/2 px-3 py-1 bg-red-950/90 border border-red-500/80 rounded-sm text-[11px] font-mono-num tracking-wider text-red-200 shadow">
              ESTADO CRÍTICO ({hud.health} HP) · {hud.medkitsCount > 0 ? 'USA BOTIQUÍN [H]' : 'BUSCA COBERTURA'}
            </div>
          )}
        </>
      )}

      {/* Center-Low Tactical Kill Confirmation Banner */}
      {hud.killBanner && (
        <div className="absolute bottom-28 md:bottom-32 left-1/2 -translate-x-1/2 bg-stone-950/90 border-y border-stone-600/80 px-5 py-1.5 flex items-center gap-3 shadow-lg">
          <span
            className={`font-display text-xs md:text-sm font-bold tracking-widest uppercase ${
              hud.killBanner.isHeadshot ? 'text-red-400' : 'text-amber-400'
            }`}
          >
            {hud.killBanner.text}
          </span>
          <span className="text-stone-600" aria-hidden="true">|</span>
          <span className="text-[11px] font-mono-num text-stone-200">
            {hud.killBanner.weaponName}
          </span>
          <span className="hidden sm:inline text-stone-500" aria-hidden="true">·</span>
          <span className="hidden sm:inline text-[11px] font-mono-num text-stone-400">
            {hud.killBanner.poiName}
          </span>
        </div>
      )}

      {/* Desktop Vehicle & Pickup Prompts */}
      {!isMobileControls && hud.nearbyVehicle && !hud.vehicle && (
        <div
          className={`absolute ${
            hud.nearbyPickup ? 'bottom-40' : 'bottom-20'
          } left-1/2 -translate-x-1/2 bg-stone-950/94 border border-cyan-500/75 px-4 py-2.5 rounded-sm flex items-center gap-3 shadow-xl`}
        >
          <span className="px-2.5 py-0.5 bg-cyan-400 text-stone-950 font-mono-num font-bold text-xs rounded-sm">
            E
          </span>
          <div>
            <div className="text-xs md:text-sm font-display font-bold tracking-wide uppercase text-stone-100">
              Abordar {hud.nearbyVehicle.name}
            </div>
            <div className="text-[11px] font-mono-num text-cyan-300">
              {hud.nearbyVehicle.kind === 'jet' || hud.nearbyVehicle.kind === 'helicopter'
                ? 'Sistemas de vuelo armado · Cañón y Misiles'
                : hud.nearbyVehicle.kind === 'tank'
                ? 'Blindado pesado · Cañón 120mm HE + MG Coaxial'
                : 'Vehículo táctico 4x4 · Torreta MG'}
            </div>
          </div>
        </div>
      )}

      {!isMobileControls && hud.nearbyPickup && (
        <div
          className={`absolute bottom-20 left-1/2 -translate-x-1/2 bg-stone-950/94 border px-4 py-2.5 rounded-sm flex items-center gap-3 shadow-xl ${
            hud.nearbyPickup.kind === 'door' || hud.nearbyPickup.kind === 'window'
              ? 'border-emerald-500/75'
              : 'border-amber-500/75'
          }`}
        >
          <span
            className={`px-2.5 py-0.5 text-stone-950 font-mono-num font-bold text-xs rounded-sm ${
              hud.nearbyPickup.kind === 'door' || hud.nearbyPickup.kind === 'window'
                ? 'bg-emerald-400'
                : 'bg-amber-500'
            }`}
          >
            E
          </span>
          <div>
            <div className="text-xs md:text-sm font-display font-bold tracking-wide uppercase text-stone-100">
              {hud.nearbyPickup.label}
            </div>
            <div className="text-[11px] font-mono-num text-stone-300">
              {hud.nearbyPickup.sublabel}
            </div>
          </div>
        </div>
      )}

      {/* Desktop Pointer Lock Re-engage Prompt */}
      {!isMobileControls && !hud.pointerLocked && (
        <div
          onClick={onRequestLock}
          className="absolute inset-0 flex items-center justify-center bg-stone-950/45 pointer-events-auto cursor-pointer"
        >
          <div className="bg-stone-950/95 border border-amber-500/80 px-6 py-4 rounded text-center shadow-xl">
            <div className="font-display text-lg font-bold text-stone-100">
              HAZ CLICK PARA CAPTURAR EL RATÓN
            </div>
            <div className="text-xs text-stone-400 mt-1">
              Pulsa ESC para Pausa · Activa Controles Móviles en Ajustes si usas pantalla táctil
            </div>
          </div>
        </div>
      )}

      {/* DESKTOP BOTTOM-LEFT: Health, Armor & Posture */}
      {!isMobileControls && (
        <div className="absolute bottom-5 left-5 w-72 bg-stone-950/85 border border-stone-800 p-3.5 rounded">
          <div className="flex items-center justify-between text-xs font-mono-num mb-1.5">
            <span className="text-stone-400 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-sky-400" />
              BLINDAJE
            </span>
            <span className="text-sky-400 font-bold">{hud.armor}</span>
          </div>
          <div className="w-full h-1.5 bg-stone-800 rounded overflow-hidden mb-3">
            <div
              className="h-full bg-sky-400 transition-all duration-100"
              style={{ width: `${(hud.armor / hud.maxArmor) * 100}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-xs font-mono-num mb-1.5">
            <span className="text-stone-400">SALUD OPERADOR</span>
            <span className={`font-bold ${hud.health < 35 ? 'text-red-400' : 'text-stone-100'}`}>
              {hud.health}
            </span>
          </div>
          <div className="w-full h-2.5 bg-stone-800 rounded overflow-hidden mb-2.5">
            <div
              className={`h-full transition-all duration-100 ${
                hud.health < 35 ? 'bg-red-500' : 'bg-emerald-400'
              }`}
              style={{ width: `${(hud.health / hud.maxHealth) * 100}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono-num text-stone-400">
            <span>{postureLabel} (C / Z)</span>
            <span className="flex items-center gap-2">
              <span className="flex items-center gap-1 text-emerald-400">
                <HeartPulse className="w-3 h-3" /> [H] {hud.medkitsCount}
              </span>
              <span className="flex items-center gap-1">
                <Flashlight className={`w-3 h-3 ${hud.flashlightOn ? 'text-amber-400' : 'text-stone-600'}`} />
              </span>
            </span>
          </div>
        </div>
      )}

      {/* DESKTOP BOTTOM-RIGHT: Vehicle Telemetry OR Weapon & Ammo Readout */}
      {!isMobileControls && hud.vehicle && (
        <div className="absolute bottom-5 right-5 min-w-[305px] bg-stone-950/90 border border-cyan-500/60 p-3.5 rounded text-right shadow-lg">
          <div className="flex items-center justify-between gap-4 mb-1">
            <span className="text-[11px] font-mono-num text-cyan-400 uppercase font-bold">
              {hud.activeControlMode === 'drone' ? 'DRON DE COMBATE' : 'VEHÍCULO ACTIVO'}
            </span>
            <span className="text-xs font-mono-num text-stone-300">
              VEL <strong className="text-stone-50">{hud.vehicle.speedKmh} KM/H</strong> · ALT{' '}
              <strong className="text-cyan-300">{hud.vehicle.altitude}m</strong>
            </span>
          </div>

          <div className="font-display text-lg font-bold text-stone-100 tracking-wide">
            {hud.vehicle.name}
          </div>

          <div className="mt-2">
            <div className="flex items-center justify-between text-[11px] font-mono-num text-stone-400 mb-1">
              <span>INTEGRIDAD BLINDAJE</span>
              <span className="text-cyan-300 font-bold">
                {hud.vehicle.hullHp} / {hud.vehicle.maxHullHp}
              </span>
            </div>
            <div className="w-full h-2 bg-stone-800 rounded overflow-hidden">
              <div
                className={`h-full transition-all duration-100 ${
                  hud.vehicle.hullHp < hud.vehicle.maxHullHp * 0.35 ? 'bg-red-500' : 'bg-cyan-400'
                }`}
                style={{ width: `${(hud.vehicle.hullHp / hud.vehicle.maxHullHp) * 100}%` }}
              />
            </div>
          </div>

          {hud.vehicle.canFireMissiles && (
            <div className="flex items-center justify-between gap-3 mt-2.5 pt-2 border-t border-stone-800 text-xs font-mono-num">
              <span className="text-stone-400">
                {hud.vehicle.kind === 'tank' ? 'PROYECTILES 120MM' : 'MISILES GUIADOS'}
              </span>
              <span className="text-red-400 font-bold">
                {hud.vehicle.missilesCount} / {hud.vehicle.maxMissiles}
              </span>
            </div>
          )}

          <div className="mt-2 pt-2 border-t border-stone-800/90 text-[10px] font-mono-num text-stone-400">
            {hud.activeControlMode === 'drone'
              ? 'Click Izq. Balas · G / Click Der. Misil · Espacio/C Altitud · Q Recoger Dron'
              : hud.vehicle.kind === 'jet' || hud.vehicle.kind === 'helicopter'
              ? 'Click Izq. Cañón · G / Click Der. Misil · Espacio/C Subir/Bajar · E Salir'
              : hud.vehicle.kind === 'tank'
              ? 'Click Izq. MG · G / Click Der. Cañón 120mm · WASD Conducir · E Salir'
              : 'Click Izq. MG Torretta · Shift Turbo · WASD Conducir · E Salir'}
          </div>
        </div>
      )}

      {!isMobileControls && !hud.vehicle && (
        <div className="absolute bottom-5 right-5 min-w-[250px] bg-stone-950/85 border border-stone-800 p-3.5 rounded text-right">
          <div className="flex items-center justify-between gap-4 mb-1">
            <span className="text-xs font-mono-num text-amber-400 uppercase">
              {weaponDef.category}
            </span>
            <span className="text-xs font-mono-num text-stone-400">
              [T] Mira: <strong className="text-cyan-400">{hud.activeScope === 'iron' ? 'Sin Mira' : hud.activeScope.toUpperCase()}</strong> · [V] {hud.cameraPerspective === 'third' ? '3ªP' : '1ªP'} · [Q] Dron · [B] Mochila
            </span>
          </div>

          <div className="font-display text-lg font-bold text-stone-100 tracking-wide">
            {weaponDef.name}
          </div>

          <div className="flex items-baseline justify-end gap-2 mt-1 font-mono-num">
            <span
              className={`text-4xl font-bold leading-none ${
                activeSlot.ammoInMag === 0 ? 'text-red-400' : 'text-stone-50'
              }`}
            >
              {activeSlot.ammoInMag}
            </span>
            <span className="text-base text-stone-400">/ {activeSlot.reserveAmmo}</span>
          </div>

          <div className="flex items-center justify-end gap-2 mt-3 pt-2 border-t border-stone-800/90 text-[11px] font-mono-num">
            {hud.slots.map((s, idx) => {
              if (!s) return null;
              const active = hud.activeSlot === idx;
              return (
                <div
                  key={idx}
                  className={`px-2 py-0.5 rounded border ${
                    active
                      ? 'border-amber-500/80 text-amber-400 bg-amber-500/10'
                      : 'border-stone-800 text-stone-500'
                  }`}
                >
                  [{idx + 1}] {WEAPON_DEFS[s.id].name.split(' ')[0]}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
