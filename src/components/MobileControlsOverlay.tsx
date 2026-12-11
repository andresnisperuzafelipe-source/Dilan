import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Camera,
  Map as MapIcon,
  Pause,
  SlidersHorizontal,
} from 'lucide-react';
import { CustomHudLayout, HUDState, TouchControlConfig } from '../types/game';
import { WEAPON_DEFS } from '../game/weapons';
import { TacticalGameEngine } from '../game/GameEngine';
import {
  BackpackSvgIcon,
  BulletSplashIcon,
  CrouchingSoldierIcon,
  DroneSvgIcon,
  JumpingSoldierIcon,
  MedkitSvgIcon,
  MissileSvgIcon,
  ProneSoldierIcon,
  ReloadMagIcon,
  RunningSoldierIcon,
  ScopeZoomSvgIcon,
  TacticalScopeAimIcon,
  VehicleEntrySvgIcon,
  WeaponSwapIcon,
} from './TacticalButtonIcons';

interface MobileControlsOverlayProps {
  engine: TacticalGameEngine;
  hud: HUDState;
  layout: CustomHudLayout;
  onOpenBackpack: () => void;
  onOpenMap: () => void;
  onOpenPause: () => void;
}

const SMOKE_CIRCLE_STYLE: React.CSSProperties = {
  background:
    'radial-gradient(circle at 50% 42%, rgba(78, 84, 94, 0.46) 0%, rgba(30, 34, 40, 0.62) 100%)',
  boxShadow:
    'inset 0 1px 1px rgba(255,255,255,0.22), inset 0 -2px 5px rgba(0,0,0,0.45), 0 4px 12px rgba(0,0,0,0.42)',
};

const ACTIVE_GOLD_CIRCLE_STYLE: React.CSSProperties = {
  background:
    'radial-gradient(circle at 50% 40%, rgba(245, 158, 11, 0.85) 0%, rgba(180, 105, 10, 0.88) 100%)',
  boxShadow:
    'inset 0 1px 2px rgba(255,255,255,0.45), 0 0 16px rgba(245, 158, 11, 0.45)',
};

export const MobileControlsOverlay: React.FC<MobileControlsOverlayProps> = ({
  engine,
  hud,
  layout,
  onOpenBackpack,
  onOpenMap,
  onOpenPause,
}) => {
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const joyPointerId = useRef<number | null>(null);
  const joyCenter = useRef({ x: 0, y: 0 });
  const lookPointerId = useRef<number | null>(null);
  const lookLast = useRef({ x: 0, y: 0 });
  const firePointerId = useRef<number | null>(null);
  const fireLast = useRef({ x: 0, y: 0 });

  const activeSlot = hud.slots[hud.activeSlot] || hud.slots[0];
  const weaponShort = WEAPON_DEFS[activeSlot.id].name.split(' ')[0];
  const isAirOrDrone =
    hud.activeControlMode === 'helicopter' ||
    hud.activeControlMode === 'jet' ||
    hud.activeControlMode === 'drone';
  const inVehicle = hud.activeControlMode !== 'foot' && hud.activeControlMode !== 'drone';

  // Camera look touch pad (covers background behind buttons)
  const onLookPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerId.current !== null) return;
    lookPointerId.current = e.pointerId;
    lookLast.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onLookPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerId.current !== e.pointerId) return;
    const dx = e.clientX - lookLast.current.x;
    const dy = e.clientY - lookLast.current.y;
    lookLast.current = { x: e.clientX, y: e.clientY };
    engine.addTouchLookDelta(dx, dy);
  };

  const onLookPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerId.current === e.pointerId) {
      lookPointerId.current = null;
    }
  };

  // Virtual Analog Joystick
  const maxJoyRadius = 46 * layout.joystick.scale;
  const updateJoystickFromPointer = (clientX: number, clientY: number) => {
    const dx = clientX - joyCenter.current.x;
    const dy = clientY - joyCenter.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxJoyRadius);
    const angle = Math.atan2(dy, dx);
    const nx = dist > 0 ? Math.cos(angle) * clamped : 0;
    const ny = dist > 0 ? Math.sin(angle) * clamped : 0;
    setKnobOffset({ x: nx, y: ny });

    const normX = nx / maxJoyRadius;
    const normY = -ny / maxJoyRadius; // screen up = forward (+Y)
    engine.setTouchMove(normX, normY);
  };

  const onJoyDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (joyPointerId.current !== null) return;
    const rect = e.currentTarget.getBoundingClientRect();
    joyCenter.current = {
      x: rect.left + rect.width * 0.5,
      y: rect.top + rect.height * 0.5,
    };
    joyPointerId.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateJoystickFromPointer(e.clientX, e.clientY);
  };

  const onJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerId.current !== e.pointerId) return;
    e.stopPropagation();
    updateJoystickFromPointer(e.clientX, e.clientY);
  };

  const onJoyUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerId.current !== e.pointerId) return;
    e.stopPropagation();
    joyPointerId.current = null;
    setKnobOffset({ x: 0, y: 0 });
    engine.setTouchMove(0, 0);
  };

  // Fire button supports simultaneous drag-to-aim while shooting!
  const onFireDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    firePointerId.current = e.pointerId;
    fireLast.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
    engine.setTouchFiring(true);
  };

  const onFireMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (firePointerId.current !== e.pointerId) return;
    const dx = e.clientX - fireLast.current.x;
    const dy = e.clientY - fireLast.current.y;
    fireLast.current = { x: e.clientX, y: e.clientY };
    engine.addTouchLookDelta(dx, dy);
  };

  const onFireUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (firePointerId.current === e.pointerId) {
      firePointerId.current = null;
      engine.setTouchFiring(false);
    }
  };

  const posStyle = (
    cfg: TouchControlConfig,
    extra?: React.CSSProperties
  ): React.CSSProperties => ({
    left: `${cfg.xPct}%`,
    top: `${cfg.yPct}%`,
    transform: `translate(-50%, -50%) scale(${cfg.scale})`,
    opacity: cfg.opacity,
    touchAction: 'none',
    ...extra,
  });

  return (
    <div className="fixed inset-0 z-20 pointer-events-none select-none overflow-hidden">
      {/* Fullscreen Touch Camera Look Pad */}
      <div
        onPointerDown={onLookPointerDown}
        onPointerMove={onLookPointerMove}
        onPointerUp={onLookPointerUp}
        onPointerCancel={onLookPointerUp}
        className="absolute inset-0 pointer-events-auto"
        style={{ touchAction: 'none' }}
      />

      {/* Virtual Joystick (Palanca estilo táctico con 4 flechas) */}
      {layout.joystick.visible && (
        <div
          onPointerDown={onJoyDown}
          onPointerMove={onJoyMove}
          onPointerUp={onJoyUp}
          onPointerCancel={onJoyUp}
          style={posStyle(layout.joystick, {
            background:
              'radial-gradient(circle, rgba(255,255,255,0.06) 0%, rgba(25,28,34,0.34) 72%, rgba(255,255,255,0.12) 100%)',
            boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.35)',
          })}
          className="absolute w-32 h-32 rounded-full pointer-events-auto flex items-center justify-center"
        >
          {/* Inner 4-chevron guide ring */}
          <svg
            viewBox="0 0 120 120"
            className="absolute inset-0 w-full h-full pointer-events-none text-white/65"
          >
            <circle
              cx="60"
              cy="60"
              r="55"
              fill="none"
              stroke="rgba(255,255,255,0.32)"
              strokeWidth="1.2"
            />
            <polyline points="54,15 60,9 66,15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="54,105 60,111 66,105" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="15,54 9,60 15,66" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="105,54 111,60 105,66" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {/* Floating Thumbstick Sphere */}
          <div
            className="absolute w-12 h-12 rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 38% 35%, rgba(255,255,255,0.48) 0%, rgba(160,168,180,0.34) 55%, rgba(50,55,65,0.55) 100%)',
              border: '1.5px solid rgba(255,255,255,0.65)',
              boxShadow: '0 2px 10px rgba(0,0,0,0.45)',
              transform: `translate(${knobOffset.x / layout.joystick.scale}px, ${knobOffset.y / layout.joystick.scale}px)`,
            }}
          />
        </div>
      )}

      {/* Primary Fire Button Right (with concentric dotted tactical ring) */}
      {layout.fireRight.visible && (
        <button
          onPointerDown={onFireDown}
          onPointerMove={onFireMove}
          onPointerUp={onFireUp}
          onPointerCancel={onFireUp}
          style={posStyle(layout.fireRight, SMOKE_CIRCLE_STYLE)}
          aria-label="Disparar"
          className="absolute w-16 h-16 rounded-full border border-white/25 text-white active:scale-95 transition-transform pointer-events-auto flex items-center justify-center cursor-pointer"
        >
          {/* Outer concentric dotted tactical ring */}
          <svg
            viewBox="0 0 96 96"
            className="absolute -inset-4 w-24 h-24 pointer-events-none opacity-60"
          >
            <circle
              cx="48"
              cy="48"
              r="43"
              fill="none"
              stroke="rgba(255,255,255,0.5)"
              strokeWidth="1.2"
              strokeDasharray="2 4"
            />
            <circle
              cx="48"
              cy="48"
              r="37"
              fill="none"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1"
            />
          </svg>
          <BulletSplashIcon className="w-10 h-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.75)]" />
        </button>
      )}

      {/* Second Fire Button Left */}
      {layout.fireLeft.visible && (
        <button
          onPointerDown={onFireDown}
          onPointerMove={onFireMove}
          onPointerUp={onFireUp}
          onPointerCancel={onFireUp}
          style={posStyle(layout.fireLeft, SMOKE_CIRCLE_STYLE)}
          aria-label="Disparo Secundario"
          className="absolute w-14 h-14 rounded-full border border-white/25 text-white active:scale-95 transition-transform pointer-events-auto flex items-center justify-center cursor-pointer"
        >
          <BulletSplashIcon className="w-9 h-9 drop-shadow-[0_2px_4px_rgba(0,0,0,0.75)]" />
        </button>
      )}

      {/* Aim Down Sights (Mira) */}
      {layout.ads.visible && (
        <button
          onPointerDown={(e) => {
            e.stopPropagation();
            engine.toggleAds();
          }}
          style={posStyle(
            layout.ads,
            hud.isADS ? ACTIVE_GOLD_CIRCLE_STYLE : SMOKE_CIRCLE_STYLE
          )}
          aria-label="Mira"
          className={`absolute w-14 h-14 rounded-full border pointer-events-auto flex items-center justify-center cursor-pointer active:scale-95 transition-transform ${
            hud.isADS ? 'text-stone-950 border-amber-300' : 'text-white border-white/25'
          }`}
        >
          <TacticalScopeAimIcon className="w-8 h-8 drop-shadow-[0_1px_3px_rgba(0,0,0,0.7)]" />
        </button>
      )}

      {/* Jump / Ascend in Air & Drone */}
      {layout.jump.visible && (
        <button
          onPointerDown={(e) => {
            e.stopPropagation();
            if (isAirOrDrone) {
              e.currentTarget.setPointerCapture(e.pointerId);
              engine.setTouchAscend(true);
            } else {
              engine.triggerJump();
            }
          }}
          onPointerUp={() => {
            if (isAirOrDrone) engine.setTouchAscend(false);
          }}
          onPointerCancel={() => {
            if (isAirOrDrone) engine.setTouchAscend(false);
          }}
          style={posStyle(layout.jump, SMOKE_CIRCLE_STYLE)}
          aria-label={isAirOrDrone ? 'Subir Altitud' : 'Saltar'}
          className="absolute w-14 h-14 rounded-full border border-white/25 text-white active:scale-95 transition-transform pointer-events-auto flex flex-col items-center justify-center cursor-pointer"
        >
          {isAirOrDrone ? (
            <>
              <ArrowUp className="w-6 h-6 text-cyan-300" />
              <span className="text-[8px] font-mono-num font-bold text-cyan-200">ELEVAR</span>
            </>
          ) : (
            <JumpingSoldierIcon className="w-9 h-9 drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)]" />
          )}
        </button>
      )}

      {/* Crouch / Descend in Air & Drone */}
      {layout.crouch.visible && (
        <button
          onPointerDown={(e) => {
            e.stopPropagation();
            if (isAirOrDrone) {
              e.currentTarget.setPointerCapture(e.pointerId);
              engine.setTouchDescend(true);
            } else {
              engine.toggleCrouch();
            }
          }}
          onPointerUp={() => {
            if (isAirOrDrone) engine.setTouchDescend(false);
          }}
          onPointerCancel={() => {
            if (isAirOrDrone) engine.setTouchDescend(false);
          }}
          style={posStyle(
            layout.crouch,
            !isAirOrDrone && hud.isCrouching ? ACTIVE_GOLD_CIRCLE_STYLE : SMOKE_CIRCLE_STYLE
          )}
          aria-label={isAirOrDrone ? 'Descender' : 'Agacharse'}
          className={`absolute w-14 h-14 rounded-full border pointer-events-auto flex flex-col items-center justify-center cursor-pointer active:scale-95 transition-transform ${
            !isAirOrDrone && hud.isCrouching
              ? 'text-stone-950 border-amber-300'
              : 'text-white border-white/25'
          }`}
        >
          {isAirOrDrone ? (
            <>
              <ArrowDown className="w-6 h-6 text-amber-300" />
              <span className="text-[8px] font-mono-num font-bold text-amber-200">BAJAR</span>
            </>
          ) : (
            <CrouchingSoldierIcon className="w-9 h-9 drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)]" />
          )}
        </button>
      )}

      {/* Prone (Acostarse) */}
      {layout.prone.visible && (
        <button
          onPointerDown={(e) => {
            e.stopPropagation();
            engine.toggleProne();
          }}
          style={posStyle(
            layout.prone,
            hud.isProne ? ACTIVE_GOLD_CIRCLE_STYLE : SMOKE_CIRCLE_STYLE
          )}
          aria-label="Acostarse"
          className={`absolute w-14 h-14 rounded-full border pointer-events-auto flex items-center justify-center cursor-pointer active:scale-95 transition-transform ${
            hud.isProne ? 'text-stone-950 border-amber-300' : 'text-white border-white/25'
          }`}
        >
          <ProneSoldierIcon className="w-10 h-10 drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)]" />
        </button>
      )}

      {/* Sprint Lock (Correr) */}
      {layout.sprint.visible && (
        <button
          onPointerDown={(e) => {
            e.stopPropagation();
            engine.toggleSprintLock();
          }}
          style={posStyle(
            layout.sprint,
            hud.sprintLocked || hud.isSprinting
              ? ACTIVE_GOLD_CIRCLE_STYLE
              : SMOKE_CIRCLE_STYLE
          )}
          aria-label="Correr"
          className={`absolute w-14 h-14 rounded-full border pointer-events-auto flex items-center justify-center cursor-pointer active:scale-95 transition-transform ${
            hud.sprintLocked || hud.isSprinting
              ? 'text-stone-950 border-amber-300'
              : 'text-white border-white/25'
          }`}
        >
          <RunningSoldierIcon className="w-9 h-9 drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)]" />
        </button>
      )}

      {/* Reload (Recargar) */}
      {layout.reload.visible && (
        <button
          onPointerDown={(e) => {
            e.stopPropagation();
            engine.triggerReload();
          }}
          style={posStyle(layout.reload, SMOKE_CIRCLE_STYLE)}
          aria-label="Recargar"
          className={`absolute w-12 h-12 rounded-full border pointer-events-auto flex items-center justify-center cursor-pointer active:scale-95 transition-transform ${
            hud.isReloading
              ? 'text-amber-300 border-amber-400'
              : 'text-white border-white/25'
          }`}
        >
          <ReloadMagIcon className="w-7 h-7 drop-shadow-[0_1px_3px_rgba(0,0,0,0.75)]" />
        </button>
      )}

      {/* Switch Weapon (Cambiar Arma) */}
      {layout.switchWeapon.visible && (
        <button
          onPointerDown={(e) => {
            e.stopPropagation();
            engine.triggerSwitchWeapon();
          }}
          style={posStyle(layout.switchWeapon, SMOKE_CIRCLE_STYLE)}
          aria-label="Cambiar Arma"
          className="absolute w-14 h-14 rounded-full border border-white/25 text-white pointer-events-auto flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
        >
          <WeaponSwapIcon className="w-9 h-9 drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)]" />
          <span className="absolute -bottom-1.5 px-1.5 py-0.2 rounded bg-stone-950/90 border border-white/20 text-[8px] font-mono-num font-bold text-amber-300 uppercase">
            {weaponShort}
          </span>
        </button>
      )}

      {/* Medkit (Botiquín) */}
      {layout.medkit.visible && (
        <button
          onPointerDown={(e) => {
            e.stopPropagation();
            engine.useMedkit();
          }}
          style={posStyle(layout.medkit, SMOKE_CIRCLE_STYLE)}
          aria-label="Botiquín"
          className={`absolute w-12 h-12 rounded-full border pointer-events-auto flex items-center justify-center cursor-pointer active:scale-95 transition-transform ${
            hud.medkitsCount > 0 && hud.health < hud.maxHealth
              ? 'border-emerald-400 text-emerald-300'
              : 'border-white/25 text-white'
          }`}
        >
          <MedkitSvgIcon className="w-7 h-7 drop-shadow-[0_1px_3px_rgba(0,0,0,0.75)]" />
          <span className="absolute -bottom-1 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-stone-950/90 border border-white/30 text-[10px] font-mono-num font-bold text-white flex items-center justify-center">
            {hud.medkitsCount}
          </span>
        </button>
      )}

      {/* Backpack (Mochila) */}
      {layout.backpack.visible && (
        <button
          onPointerDown={(e) => {
            e.stopPropagation();
            onOpenBackpack();
          }}
          style={posStyle(layout.backpack, SMOKE_CIRCLE_STYLE)}
          aria-label="Mochila"
          className="absolute w-12 h-12 rounded-full border border-white/25 text-white pointer-events-auto flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
        >
          <BackpackSvgIcon className="w-7 h-7 drop-shadow-[0_1px_3px_rgba(0,0,0,0.75)]" />
        </button>
      )}

      {/* Map (Mapa) */}
      {layout.map.visible && (
        <button
          onPointerDown={(e) => {
            e.stopPropagation();
            onOpenMap();
          }}
          style={posStyle(layout.map, SMOKE_CIRCLE_STYLE)}
          aria-label="Mapa"
          className="absolute px-2.5 py-2 rounded-full border border-white/25 text-white pointer-events-auto flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
        >
          <MapIcon className="w-4 h-4 text-amber-300" />
          <span className="text-[10px] font-mono-num font-bold">MAPA</span>
        </button>
      )}

      {/* Graphics / FPS / Pause Button */}
      {layout.pause.visible && (
        <button
          onPointerDown={(e) => {
            e.stopPropagation();
            onOpenPause();
          }}
          style={posStyle(layout.pause, SMOKE_CIRCLE_STYLE)}
          aria-label="Ajustes de Gráficos, FPS y Pausa"
          className="absolute px-2.5 py-2 rounded-full border border-amber-400/50 text-white pointer-events-auto flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
          <span className="text-[10px] font-mono-num font-bold">GRÁF / FPS</span>
          <Pause className="w-3 h-3 text-stone-300" />
        </button>
      )}

      {/* Camera View 1P / 3P Toggle */}
      {layout.cameraView.visible && (
        <button
          onPointerDown={(e) => {
            e.stopPropagation();
            engine.toggleCameraPerspective();
          }}
          style={posStyle(layout.cameraView, SMOKE_CIRCLE_STYLE)}
          aria-label="Cambiar Vista 1P o 3P"
          className={`absolute px-2.5 py-2 rounded-full border pointer-events-auto flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform ${
            hud.cameraPerspective === 'third'
              ? 'text-cyan-300 border-cyan-300/70'
              : 'text-white border-white/25'
          }`}
        >
          <Camera className="w-3.5 h-3.5" />
          <span className="text-[10px] font-mono-num font-bold">
            {hud.cameraPerspective === 'third' ? '3P' : '1P'}
          </span>
        </button>
      )}

      {/* Optical Scope Quick-Switch (2X / 4X / 8X) */}
      {layout.scopeSwitch.visible && (
        <button
          onPointerDown={(e) => {
            e.stopPropagation();
            engine.cycleScope();
          }}
          style={posStyle(layout.scopeSwitch, SMOKE_CIRCLE_STYLE)}
          aria-label="Cambiar Mira 2X 4X 8X"
          className={`absolute w-12 h-12 rounded-full border pointer-events-auto flex items-center justify-center cursor-pointer active:scale-95 transition-transform ${
            hud.activeScope !== 'iron'
              ? 'text-amber-300 border-amber-400/75'
              : 'text-white/90 border-white/25'
          }`}
        >
          <ScopeZoomSvgIcon
            scope={hud.activeScope}
            className="w-8 h-8 drop-shadow-[0_1px_3px_rgba(0,0,0,0.75)]"
          />
        </button>
      )}

      {/* Combat Drone Toggle (Dron) */}
      {layout.droneToggle.visible && (
        <button
          onPointerDown={(e) => {
            e.stopPropagation();
            engine.toggleDrone();
          }}
          style={posStyle(
            layout.droneToggle,
            hud.activeControlMode === 'drone' ? ACTIVE_GOLD_CIRCLE_STYLE : SMOKE_CIRCLE_STYLE
          )}
          aria-label="Desplegar o recoger Dron de Combate"
          className={`absolute w-12 h-12 rounded-full border pointer-events-auto flex items-center justify-center cursor-pointer active:scale-95 transition-transform ${
            hud.activeControlMode === 'drone'
              ? 'text-stone-950 border-amber-300'
              : 'text-cyan-200 border-cyan-400/45'
          }`}
        >
          <DroneSvgIcon className="w-8 h-8 drop-shadow-[0_1px_3px_rgba(0,0,0,0.75)]" />
          <span className="absolute -bottom-1.5 px-1.5 rounded bg-stone-950/90 border border-white/20 text-[8px] font-mono-num font-bold text-cyan-300">
            {hud.activeControlMode === 'drone' ? 'SALIR' : 'DRON'}
          </span>
        </button>
      )}

      {/* Missile / Tank Cannon Fire Button (when inside Jet / Heli / Tank / Drone) */}
      {layout.missileFire.visible && hud.vehicle?.canFireMissiles && (
        <button
          onPointerDown={(e) => {
            e.stopPropagation();
            engine.triggerMissileFire();
          }}
          style={posStyle(layout.missileFire, SMOKE_CIRCLE_STYLE)}
          aria-label="Disparar Misil"
          className="absolute w-14 h-14 rounded-full border border-orange-400/75 text-orange-300 pointer-events-auto flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
        >
          <MissileSvgIcon className="w-9 h-9 drop-shadow-[0_2px_4px_rgba(0,0,0,0.75)]" />
          <span className="absolute -bottom-1 -right-0.5 min-w-[20px] h-[18px] px-1 rounded-full bg-stone-950/90 border border-orange-400/60 text-[10px] font-mono-num font-bold text-orange-300 flex items-center justify-center">
            {hud.vehicle.missilesCount}
          </span>
        </button>
      )}

      {/* Enter / Exit Vehicle Button */}
      {layout.vehicleAction.visible && (hud.nearbyVehicle || inVehicle) && (
        <button
          onPointerDown={(e) => {
            e.stopPropagation();
            engine.toggleVehicle();
          }}
          style={posStyle(layout.vehicleAction)}
          aria-label={inVehicle ? 'Bajar del vehículo' : 'Subir al vehículo'}
          className={`absolute px-4 py-2.5 rounded-full border-2 font-display font-bold text-xs shadow-lg pointer-events-auto cursor-pointer whitespace-nowrap flex items-center gap-2 ${
            inVehicle
              ? 'bg-red-600/95 active:bg-red-500 text-white border-stone-950'
              : 'bg-cyan-400 active:bg-cyan-300 text-stone-950 border-stone-950'
          }`}
        >
          <VehicleEntrySvgIcon className="w-5 h-5" />
          <span>
            {inVehicle
              ? 'BAJAR DEL VEHÍCULO'
              : `SUBIR: ${hud.nearbyVehicle?.name.toUpperCase()}`}
          </span>
        </button>
      )}

      {/* Equip Pickup / Door-Window Interaction Button */}
      {layout.equip.visible && hud.nearbyPickup && (
        <button
          onPointerDown={(e) => {
            e.stopPropagation();
            engine.triggerEquip();
          }}
          style={posStyle(layout.equip)}
          aria-label={
            hud.nearbyPickup.kind === 'door' || hud.nearbyPickup.kind === 'window'
              ? hud.nearbyPickup.label
              : `Equipar ${hud.nearbyPickup.label}`
          }
          className={`absolute px-4 py-2.5 rounded-full border-2 border-stone-950 font-display font-bold text-xs shadow-lg pointer-events-auto cursor-pointer whitespace-nowrap ${
            hud.nearbyPickup.kind === 'door' || hud.nearbyPickup.kind === 'window'
              ? 'bg-emerald-400 active:bg-emerald-300 text-stone-950'
              : 'bg-amber-500 active:bg-amber-400 text-stone-950'
          }`}
        >
          {hud.nearbyPickup.kind === 'door' || hud.nearbyPickup.kind === 'window'
            ? hud.nearbyPickup.label.toUpperCase()
            : `EQUIPAR: ${hud.nearbyPickup.label.toUpperCase()}`}
        </button>
      )}
    </div>
  );
};
