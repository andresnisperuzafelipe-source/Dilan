import React, { useMemo } from 'react';
import { Backpack, Crosshair, Eye, HeartPulse, Map as MapIcon, Repeat, Shield, X } from 'lucide-react';
import { HUDState } from '../types/game';
import { WEAPON_DEFS } from '../game/weapons';
import {
  BRIDGE_DEFS,
  MAP_POIS,
  PLAYABLE_HALF,
  RIVER_HALF_WIDTH,
  ROAD_SEGMENTS,
  getRiverCenterX,
  getRiverDistance,
  getRoadFactor,
  getTerrainHeight,
} from '../game/terrain';

interface BackpackModalProps {
  hud: HUDState;
  onUseMedkit: () => void;
  onUseArmorPlate: () => void;
  onSwitchWeapon: () => void;
  onCycleScope: () => void;
  onOpenArmory: () => void;
  onClose: () => void;
}

export const BackpackModal: React.FC<BackpackModalProps> = ({
  hud,
  onUseMedkit,
  onUseArmorPlate,
  onSwitchWeapon,
  onCycleScope,
  onOpenArmory,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-stone-950/80">
      <div className="w-full max-w-lg bg-stone-900 border border-stone-700 rounded-md shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-stone-800 bg-stone-950/60">
          <div className="flex items-center gap-2.5">
            <Backpack className="w-5 h-5 text-amber-400" />
            <h3 className="font-display text-lg font-bold text-stone-100">
              MOCHILA TÁCTICA
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-100 rounded hover:bg-stone-800 cursor-pointer"
            aria-label="Cerrar mochila"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Equipped Weapons */}
          <div>
            <div className="flex items-center justify-between mb-2 gap-2">
              <span className="text-xs font-mono-num uppercase text-stone-400">
                Armamento Equipado
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={onCycleScope}
                  className="flex items-center gap-1.5 px-2.5 py-1 bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/50 text-xs text-cyan-300 rounded cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Mira: {hud.activeScope === 'iron' ? 'Sin Mira' : hud.activeScope.toUpperCase()}</span>
                </button>
                <button
                  onClick={onOpenArmory}
                  className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-xs text-stone-950 font-bold rounded cursor-pointer"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>Armería 3D</span>
                </button>
                <button
                  onClick={onSwitchWeapon}
                  className="flex items-center gap-1.5 px-2.5 py-1 bg-stone-800 hover:bg-stone-700 text-xs text-amber-400 rounded cursor-pointer"
                >
                  <Repeat className="w-3.5 h-3.5" />
                  <span>Alternar</span>
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {hud.slots.map((slot, idx) => {
                if (!slot) return null;
                const def = WEAPON_DEFS[slot.id];
                const isActive = hud.activeSlot === idx;
                return (
                  <div
                    key={idx}
                    className={`p-3 rounded border ${
                      isActive
                        ? 'bg-amber-500/10 border-amber-500/80'
                        : 'bg-stone-950/60 border-stone-800'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono-num text-stone-400">
                      <span>RANURA {idx + 1} · {slot.scopeType === 'iron' ? 'HIERRO' : slot.scopeType.toUpperCase()}</span>
                      <span className={isActive ? 'text-amber-400 font-bold' : ''}>
                        {isActive ? 'ACTIVA' : 'SECUNDARIA'}
                      </span>
                    </div>
                    <div className="font-display font-bold text-stone-100 mt-1">
                      {def.name}
                    </div>
                    <div className="text-xs text-stone-400">{def.category}</div>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-stone-800 text-xs font-mono-num">
                      <span className="text-stone-300">
                        Munición: <strong className="text-stone-100">{slot.ammoInMag}</strong>/{slot.reserveAmmo}
                      </span>
                      <span className="text-amber-400">Daño {def.damage}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Medical & Armor Supplies */}
          <div>
            <div className="text-xs font-mono-num uppercase text-stone-400 mb-2">
              Suministros en Mochila
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 bg-stone-950/60 border border-stone-800 rounded flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-emerald-400">
                    <HeartPulse className="w-4 h-4" />
                    <span>Botiquines ({hud.medkitsCount})</span>
                  </div>
                  <div className="text-xs text-stone-400 mt-0.5">Restaura +55 Salud</div>
                </div>
                <button
                  onClick={onUseMedkit}
                  disabled={hud.medkitsCount <= 0 || hud.health >= hud.maxHealth}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-display font-bold text-xs rounded cursor-pointer"
                >
                  USAR
                </button>
              </div>

              <div className="p-3.5 bg-stone-950/60 border border-stone-800 rounded flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-sky-400">
                    <Shield className="w-4 h-4" />
                    <span>Placas ({hud.armorPlatesCount})</span>
                  </div>
                  <div className="text-xs text-stone-400 mt-0.5">Restaura +50 Blindaje</div>
                </div>
                <button
                  onClick={onUseArmorPlate}
                  disabled={hud.armorPlatesCount <= 0 || hud.armor >= hud.maxArmor}
                  className="px-3 py-1.5 bg-sky-500 hover:bg-sky-400 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-display font-bold text-xs rounded cursor-pointer"
                >
                  EQUIPAR
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface TacticalMapModalProps {
  hud: HUDState;
  onClose: () => void;
}

const VILLAGE_HOUSE_FOOTPRINTS: Array<[number, number, number]> = [
  [-205, 138, 0.15], [-182, 134, -0.08], [-158, 140, -0.35],
  [-206, 168, 1.5], [-162, 172, -1.65], [-184, 184, 0], [-145, 158, -1.45],
  [72, -198, 0.1], [96, -202, -0.15], [118, -194, -0.5],
  [76, -168, 3.0], [102, -166, 2.9], [122, -172, -1.6],
  [-34, -4, 0.4], [-28, -36, 2.8],
];

function buildTopographicSatelliteUrl(): string {
  const res = 176;
  const c = document.createElement('canvas');
  c.width = res;
  c.height = res;
  const ctx = c.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(res, res);
  const data = img.data;
  const heights = new Float32Array(res * res);

  for (let py = 0; py < res; py++) {
    const wz = ((py + 0.5) / res - 0.5) * PLAYABLE_HALF * 2;
    for (let px = 0; px < res; px++) {
      const wx = ((px + 0.5) / res - 0.5) * PLAYABLE_HALF * 2;
      heights[py * res + px] = getTerrainHeight(wx, wz);
    }
  }

  for (let py = 0; py < res; py++) {
    const wz = ((py + 0.5) / res - 0.5) * PLAYABLE_HALF * 2;
    for (let px = 0; px < res; px++) {
      const wx = ((px + 0.5) / res - 0.5) * PLAYABLE_HALF * 2;
      const idx = py * res + px;
      const h = heights[idx];
      const hRight = heights[py * res + Math.min(res - 1, px + 1)];
      const hDown = heights[Math.min(res - 1, py + 1) * res + px];

      // Directional hillshade from NW sun
      const hill = (h - hRight) * 0.7 + (h - hDown) * 0.7;
      const shade = Math.max(0.62, Math.min(1.28, 0.94 + hill * 0.16));

      // Topographic contour lines every 3.5m
      const contourDist = Math.abs(((h % 3.5) + 3.5) % 3.5 - 1.75);
      const isContour = contourDist > 1.56;

      const riverDist = getRiverDistance(wx, wz);
      const road = getRoadFactor(wx, wz);

      let r = 56;
      let g = 74;
      let b = 42;

      if (riverDist < RIVER_HALF_WIDTH + 4.5) {
        // River water & sandy gravel shore
        if (riverDist < RIVER_HALF_WIDTH - 0.5) {
          r = 22;
          g = 78;
          b = 112;
        } else {
          r = 122;
          g = 112;
          b = 84;
        }
      } else if (h > 14) {
        // High rocky Sierra ridges
        const t = Math.min(1, (h - 14) / 22);
        r = 74 + t * 38;
        g = 78 + t * 34;
        b = 68 + t * 32;
      } else if (h < 2.2) {
        // Lush valley floor
        r = 46;
        g = 67;
        b = 38;
      } else {
        // Rolling hills forest canopy tone
        const n = (Math.sin(wx * 0.05) * Math.cos(wz * 0.05) + 1) * 0.5;
        r = 52 + n * 16;
        g = 74 + n * 12;
        b = 42 + n * 10;
      }

      // Asphalt base aprons & roads
      if (road > 0.12 && riverDist > RIVER_HALF_WIDTH + 1) {
        r = r * (1 - road * 0.7) + 64 * (road * 0.7);
        g = g * (1 - road * 0.7) + 62 * (road * 0.7);
        b = b * (1 - road * 0.7) + 60 * (road * 0.7);
      }
      if (
        Math.hypot(wx - 205, wz - 175) < 62 ||
        Math.hypot(wx - 0, wz - 35) < 34 ||
        Math.hypot(wx - 195, wz + 80) < 34
      ) {
        r = 66;
        g = 68;
        b = 70;
      }

      r *= shade;
      g *= shade;
      b *= shade;

      if (isContour && riverDist > RIVER_HALF_WIDTH + 2) {
        r *= 0.84;
        g *= 0.84;
        b *= 0.84;
      }

      const p = idx * 4;
      data[p] = Math.max(0, Math.min(255, r));
      data[p + 1] = Math.max(0, Math.min(255, g));
      data[p + 2] = Math.max(0, Math.min(255, b));
      data[p + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

export const TacticalMapModal: React.FC<TacticalMapModalProps> = ({ hud, onClose }) => {
  const size = 420;
  const topoUrl = useMemo(() => buildTopographicSatelliteUrl(), []);

  const toMap = (wx: number, wz: number) => {
    const nx = (wx + PLAYABLE_HALF) / (PLAYABLE_HALF * 2);
    const nz = (wz + PLAYABLE_HALF) / (PLAYABLE_HALF * 2);
    return {
      x: Math.max(8, Math.min(size - 8, nx * size)),
      y: Math.max(8, Math.min(size - 8, nz * size)),
    };
  };

  const pPos = toMap(hud.playerX, hud.playerZ);
  const headingDeg = (-hud.compassYaw * 180) / Math.PI;

  // Build SVG path for the winding river
  const riverPoints: string[] = [];
  for (let z = -PLAYABLE_HALF; z <= PLAYABLE_HALF; z += 14) {
    const pt = toMap(getRiverCenterX(z), z);
    riverPoints.push(`${riverPoints.length === 0 ? 'M' : 'L'}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`);
  }
  const riverPathD = riverPoints.join(' ');
  const airportTopLeft = toMap(205 - 64, 175 - 10);
  const airportBottomRight = toMap(205 + 64, 175 + 10);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-stone-950/85">
      <div className="w-full max-w-xl bg-stone-900 border border-stone-700 rounded-md shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-stone-800 bg-stone-950/60">
          <div className="flex items-center gap-2.5">
            <MapIcon className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="font-display text-lg font-bold text-stone-100 leading-none">
                MAPA SATELITAL TOPOGRÁFICO · 750M
              </h3>
              <span className="text-[11px] font-mono-num text-stone-400">
                Ubicación: {hud.currentPoi} · Enemigos activos: {hud.enemiesAlive}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-100 rounded hover:bg-stone-800 cursor-pointer"
            aria-label="Cerrar mapa"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 flex flex-col items-center">
          <svg
            viewBox={`0 0 ${size} ${size}`}
            className="w-full max-w-[420px] aspect-square bg-stone-950 border border-stone-700 rounded shadow-inner"
          >
            {/* Topographic Relief & Satellite Raster Backdrop */}
            {topoUrl && (
              <image
                href={topoUrl}
                x="0"
                y="0"
                width={size}
                height={size}
                preserveAspectRatio="none"
              />
            )}

            {/* Tactical Sector Grid (A-D / 1-4) */}
            {[105, 210, 315].map((g) => (
              <React.Fragment key={g}>
                <line x1={g} y1="0" x2={g} y2={size} stroke="rgba(255,255,255,0.14)" strokeWidth="0.9" />
                <line x1="0" y1={g} x2={size} y2={g} stroke="rgba(255,255,255,0.14)" strokeWidth="0.9" />
              </React.Fragment>
            ))}
            {['A', 'B', 'C', 'D'].map((col, idx) => (
              <text
                key={col}
                x={idx * 105 + 8}
                y={14}
                fill="rgba(255,255,255,0.48)"
                fontSize="9"
                fontFamily="JetBrains Mono, monospace"
              >
                {col}1
              </text>
            ))}

            {/* Winding River Highlight */}
            <path
              d={riverPathD}
              fill="none"
              stroke="#0284c7"
              strokeOpacity="0.55"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={riverPathD}
              fill="none"
              stroke="#38bdf8"
              strokeOpacity="0.82"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Paved Roads */}
            {ROAD_SEGMENTS.map(([ax, az, bx, bz], i) => {
              const a = toMap(ax, az);
              const b = toMap(bx, bz);
              return (
                <g key={i}>
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke="#292524"
                    strokeWidth="4.4"
                    strokeLinecap="round"
                  />
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke="#a8a29e"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                  />
                </g>
              );
            })}

            {/* Aeropuerto Militar Bravo Runway */}
            <rect
              x={airportTopLeft.x}
              y={airportTopLeft.y}
              width={Math.max(12, airportBottomRight.x - airportTopLeft.x)}
              height={Math.max(6, airportBottomRight.y - airportTopLeft.y)}
              fill="#1c1917"
              stroke="#e7e5e4"
              strokeWidth="1"
              rx="1.5"
            />
            <line
              x1={airportTopLeft.x + 4}
              y1={(airportTopLeft.y + airportBottomRight.y) * 0.5}
              x2={airportBottomRight.x - 4}
              y2={(airportTopLeft.y + airportBottomRight.y) * 0.5}
              stroke="#fafaf9"
              strokeWidth="1"
              strokeDasharray="4 3"
            />

            {/* Village House Architectural Footprints */}
            {VILLAGE_HOUSE_FOOTPRINTS.map(([hx, hz, rot], i) => {
              const pt = toMap(hx, hz);
              const deg = (-rot * 180) / Math.PI;
              return (
                <rect
                  key={i}
                  x={pt.x - 3}
                  y={pt.y - 2.4}
                  width="6"
                  height="4.8"
                  transform={`rotate(${deg} ${pt.x} ${pt.y})`}
                  fill="#a14d3b"
                  stroke="#f5f5f4"
                  strokeWidth="0.6"
                />
              );
            })}

            {/* Steel Bridges */}
            {BRIDGE_DEFS.map((br) => {
              const bA = toMap(br.centerX - br.length * 0.5, br.z);
              const bB = toMap(br.centerX + br.length * 0.5, br.z);
              return (
                <line
                  key={br.id}
                  x1={bA.x}
                  y1={bA.y}
                  x2={bB.x}
                  y2={bB.y}
                  stroke="#f59e0b"
                  strokeWidth="5.2"
                  strokeLinecap="square"
                />
              );
            })}

            {/* POIs */}
            {MAP_POIS.map((poi) => {
              const pt = toMap(poi.x, poi.z);
              return (
                <g key={poi.id} transform={`translate(${pt.x}, ${pt.y})`}>
                  <circle r="15" fill="rgba(12, 13, 14, 0.25)" stroke="rgba(251, 191, 36, 0.55)" strokeWidth="0.8" />
                  <rect x="-3" y="-3" width="6" height="6" fill="#fef3c7" stroke="#1c1917" strokeWidth="0.8" />
                  <text
                    y="-9"
                    textAnchor="middle"
                    fill="#ffffff"
                    stroke="#0c0d0e"
                    strokeWidth="2.4"
                    paintOrder="stroke"
                    fontSize="9"
                    fontFamily="Chakra Petch, sans-serif"
                    fontWeight="bold"
                  >
                    {poi.name}
                  </text>
                </g>
              );
            })}

            {/* Vehicles, Pickups & Enemies */}
            {hud.minimapMarkers.map((m, i) => {
              if (m.kind === 'poi') return null;
              const pt = toMap(m.x, m.z);
              if (m.kind === 'vehicle') {
                return (
                  <rect
                    key={i}
                    x={pt.x - 3.5}
                    y={pt.y - 3.5}
                    width="7"
                    height="7"
                    transform={`rotate(45 ${pt.x} ${pt.y})`}
                    fill="#22d3ee"
                    stroke="#083344"
                    strokeWidth="1"
                  />
                );
              }
              const color =
                m.kind === 'weapon'
                  ? '#f59e0b'
                  : m.kind === 'ammo'
                  ? '#38bdf8'
                  : m.kind === 'medkit'
                  ? '#4ade80'
                  : '#ef4444';
              return (
                <circle
                  key={i}
                  cx={pt.x}
                  cy={pt.y}
                  r={m.kind === 'enemy' ? 3.8 : 2.6}
                  fill={color}
                  stroke="#0c0d0e"
                  strokeWidth="0.7"
                />
              );
            })}

            {/* Player Arrow */}
            <g transform={`translate(${pPos.x}, ${pPos.y}) rotate(${headingDeg})`}>
              <polygon points="0,-9 6,7 0,3.5 -6,7" fill="#ffffff" stroke="#0c0d0e" strokeWidth="1.5" />
            </g>

            {/* Scale Bar */}
            <g transform={`translate(12, ${size - 16})`}>
              <rect x="-4" y="-8" width="76" height="14" rx="2" fill="rgba(12,13,14,0.75)" />
              <line x1="0" y1="0" x2="56" y2="0" stroke="#fafaf9" strokeWidth="1.5" />
              <line x1="0" y1="-3" x2="0" y2="2" stroke="#fafaf9" strokeWidth="1.2" />
              <line x1="56" y1="-3" x2="56" y2="2" stroke="#fafaf9" strokeWidth="1.2" />
              <text x="28" y="-3" textAnchor="middle" fill="#e7e5e4" fontSize="7.5" fontFamily="JetBrains Mono, monospace">
                100 m
              </text>
            </g>
          </svg>

          <div className="flex flex-wrap items-center justify-center gap-3.5 text-xs font-mono-num text-stone-300 mt-3">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rotate-45 bg-cyan-400 inline-block" /> Vehículos
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-[#a14d3b] border border-stone-200 inline-block" /> Casas
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> Armas
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" /> Hostiles
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" /> Río / Munición
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" /> Botiquines
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
