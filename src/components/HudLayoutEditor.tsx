import React, { useRef, useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  LogOut,
  Map as MapIcon,
  Pause,
  RotateCcw,
  Save,
  SlidersHorizontal,
} from 'lucide-react';
import { CustomHudLayout, TouchControlId } from '../types/game';
import { cloneDefaultHudLayout } from '../game/hudLayout';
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

interface HudLayoutEditorProps {
  layout: CustomHudLayout;
  onSave: (next: CustomHudLayout) => void;
  onCancel: () => void;
}

const SMOKE_NODE_STYLE: React.CSSProperties = {
  background:
    'radial-gradient(circle at 50% 42%, rgba(78, 84, 94, 0.50) 0%, rgba(28, 32, 38, 0.66) 100%)',
  boxShadow:
    'inset 0 1px 1px rgba(255,255,255,0.22), inset 0 -2px 5px rgba(0,0,0,0.45), 0 4px 12px rgba(0,0,0,0.4)',
};

export const HudLayoutEditor: React.FC<HudLayoutEditorProps> = ({
  layout,
  onSave,
  onCancel,
}) => {
  const [draft, setDraft] = useState<CustomHudLayout>(() => {
    const copy = {} as CustomHudLayout;
    (Object.keys(layout) as TouchControlId[]).forEach((k) => {
      copy[k] = { ...layout[k] };
    });
    return copy;
  });
  const [selectedId, setSelectedId] = useState<TouchControlId>('fireRight');
  const [drawerOpen, setDrawerOpen] = useState(true);
  const draggingId = useRef<TouchControlId | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const selected = draft[selectedId];

  const onControlPointerDown = (
    id: TouchControlId,
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    e.stopPropagation();
    setSelectedId(id);
    draggingId.current = id;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onControlPointerMove = (
    id: TouchControlId,
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    if (draggingId.current !== id || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const xPct = Math.max(
      4,
      Math.min(96, ((e.clientX - rect.left) / rect.width) * 100)
    );
    const yPct = Math.max(
      6,
      Math.min(94, ((e.clientY - rect.top) / rect.height) * 100)
    );
    setDraft((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        xPct: Math.round(xPct * 10) / 10,
        yPct: Math.round(yPct * 10) / 10,
      },
    }));
  };

  const onControlPointerUp = () => {
    draggingId.current = null;
  };

  const updateSelected = (patch: Partial<CustomHudLayout[TouchControlId]>) => {
    setDraft((prev) => ({
      ...prev,
      [selectedId]: { ...prev[selectedId], ...patch },
    }));
  };

  const renderNodeVisual = (id: TouchControlId) => {
    switch (id) {
      case 'joystick':
        return (
          <div className="relative w-32 h-32 rounded-full flex items-center justify-center">
            <svg
              viewBox="0 0 120 120"
              className="absolute inset-0 w-full h-full pointer-events-none text-white/70"
            >
              <circle
                cx="60"
                cy="60"
                r="55"
                fill="none"
                stroke="rgba(255,255,255,0.35)"
                strokeWidth="1.2"
              />
              <polyline
                points="54,15 60,9 66,15"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points="54,105 60,111 66,105"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points="15,54 9,60 15,66"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points="105,54 111,60 105,66"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div
              className="w-12 h-12 rounded-full"
              style={{
                background:
                  'radial-gradient(circle at 38% 35%, rgba(255,255,255,0.48) 0%, rgba(160,168,180,0.34) 55%, rgba(50,55,65,0.55) 100%)',
                border: '1.5px solid rgba(255,255,255,0.65)',
              }}
            />
          </div>
        );
      case 'fireRight':
        return (
          <div className="relative flex items-center justify-center">
            <svg
              viewBox="0 0 96 96"
              className="absolute -inset-4 w-24 h-24 pointer-events-none opacity-65"
            >
              <circle
                cx="48"
                cy="48"
                r="43"
                fill="none"
                stroke="rgba(255,255,255,0.55)"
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
            <BulletSplashIcon className="w-10 h-10 text-white" />
          </div>
        );
      case 'fireLeft':
        return <BulletSplashIcon className="w-9 h-9 text-white" />;
      case 'ads':
        return <TacticalScopeAimIcon className="w-8 h-8 text-white" />;
      case 'jump':
        return <JumpingSoldierIcon className="w-9 h-9 text-white" />;
      case 'crouch':
        return <CrouchingSoldierIcon className="w-9 h-9 text-white" />;
      case 'prone':
        return <ProneSoldierIcon className="w-10 h-10 text-white" />;
      case 'sprint':
        return <RunningSoldierIcon className="w-9 h-9 text-white" />;
      case 'reload':
        return <ReloadMagIcon className="w-7 h-7 text-white" />;
      case 'switchWeapon':
        return <WeaponSwapIcon className="w-9 h-9 text-white" />;
      case 'medkit':
        return <MedkitSvgIcon className="w-7 h-7 text-white" />;
      case 'backpack':
        return <BackpackSvgIcon className="w-7 h-7 text-white" />;
      case 'map':
        return (
          <div className="flex items-center gap-1 text-white">
            <MapIcon className="w-4 h-4 text-amber-300" />
            <span className="text-[10px] font-mono-num font-bold">MAPA</span>
          </div>
        );
      case 'pause':
        return (
          <div className="flex items-center gap-1 text-white">
            <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-[10px] font-mono-num font-bold">FPS</span>
            <Pause className="w-3 h-3 text-stone-300" />
          </div>
        );
      case 'cameraView':
        return (
          <div className="flex items-center gap-1 text-white">
            <Camera className="w-3.5 h-3.5" />
            <span className="text-[10px] font-mono-num font-bold">1P/3P</span>
          </div>
        );
      case 'scopeSwitch':
        return <ScopeZoomSvgIcon scope="2x" className="w-8 h-8 text-amber-300" />;
      case 'droneToggle':
        return <DroneSvgIcon className="w-8 h-8 text-cyan-300" />;
      case 'missileFire':
        return <MissileSvgIcon className="w-9 h-9 text-orange-300" />;
      case 'vehicleAction':
        return (
          <div className="flex items-center gap-1.5 text-cyan-300">
            <VehicleEntrySvgIcon className="w-5 h-5" />
            <span className="text-[10px] font-display font-bold">VEHÍCULO</span>
          </div>
        );
      case 'equip':
        return (
          <span className="text-[10px] font-display font-bold text-amber-300">
            EQUIPAR
          </span>
        );
    }
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 bg-stone-950/35 select-none overflow-hidden"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
        touchAction: 'none',
      }}
    >
      {/* Top-Right Compact Battle-Royale Style Customizer Bar (Exit / Reset / Save + Collapsible Golden Drawer) */}
      <div className="absolute top-3 right-3 z-20 flex flex-col items-end w-[290px] sm:w-[320px]">
        <div className="w-full bg-stone-950/92 border border-stone-700/90 p-2 rounded-sm shadow-2xl">
          {/* 3 Action Buttons matching reference: Exit, Reset, Gold Save */}
          <div className="grid grid-cols-3 gap-1.5">
            <button
              onClick={onCancel}
              title="Salir sin guardar"
              aria-label="Salir sin guardar"
              className="h-9 bg-stone-200 hover:bg-white text-stone-900 rounded-sm flex items-center justify-center gap-1.5 text-xs font-bold transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Salir</span>
            </button>

            <button
              onClick={() => setDraft(cloneDefaultHudLayout())}
              title="Restablecer botones"
              aria-label="Restablecer botones"
              className="h-9 bg-stone-200 hover:bg-white text-stone-900 rounded-sm flex items-center justify-center gap-1.5 text-xs font-bold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">Reset</span>
            </button>

            <button
              onClick={() => onSave(draft)}
              title="Guardar controles"
              aria-label="Guardar controles"
              className="h-9 bg-amber-400 hover:bg-amber-300 text-stone-950 rounded-sm flex items-center justify-center gap-1.5 text-xs font-bold transition-colors cursor-pointer shadow"
            >
              <Save className="w-4 h-4" />
              <span className="hidden sm:inline">Guardar</span>
            </button>
          </div>

          {/* Golden-bordered Inspector Drawer for Selected Button */}
          {drawerOpen && (
            <div className="mt-2 p-2.5 border border-amber-400/85 bg-stone-900/90 rounded-sm space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-display font-bold text-amber-300 truncate">
                  {selected.label}
                </span>
                <button
                  onClick={() => updateSelected({ visible: !selected.visible })}
                  className={`flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono-num rounded border cursor-pointer ${
                    selected.visible
                      ? 'bg-stone-800 border-stone-600 text-stone-100'
                      : 'bg-red-950/75 border-red-700 text-red-300'
                  }`}
                >
                  {selected.visible ? (
                    <Eye className="w-3 h-3" />
                  ) : (
                    <EyeOff className="w-3 h-3" />
                  )}
                  <span>{selected.visible ? 'Visible' : 'Oculto'}</span>
                </button>
              </div>

              <div className="space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-stone-300 w-16">Tamaño</span>
                  <input
                    type="range"
                    min={0.6}
                    max={1.6}
                    step={0.05}
                    value={selected.scale}
                    onChange={(e) =>
                      updateSelected({ scale: Number(e.target.value) })
                    }
                    className="flex-1 tactical-slider"
                  />
                  <span className="font-mono-num text-amber-400 w-9 text-right">
                    {Math.round(selected.scale * 100)}%
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-stone-300 w-16">Opacidad</span>
                  <input
                    type="range"
                    min={0.25}
                    max={1}
                    step={0.05}
                    value={selected.opacity}
                    onChange={(e) =>
                      updateSelected({ opacity: Number(e.target.value) })
                    }
                    className="flex-1 tactical-slider"
                  />
                  <span className="font-mono-num text-amber-400 w-9 text-right">
                    {Math.round(selected.opacity * 100)}%
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Collapse / Expand Tab Chevron */}
          <button
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label={drawerOpen ? 'Ocultar panel de ajuste' : 'Mostrar panel de ajuste'}
            className="mt-1.5 w-full h-5 bg-stone-900/90 hover:bg-stone-800 text-stone-200 flex items-center justify-center rounded-sm border border-stone-700/70 cursor-pointer"
          >
            {drawerOpen ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Subtle Bottom Helper Tip */}
      <div className="absolute top-3 left-3 px-3 py-1.5 rounded bg-stone-950/75 border border-stone-700/70 text-[11px] text-stone-200 pointer-events-none">
        Arrastra cualquier botón para moverlo · Toca para ajustar tamaño/opacidad
      </div>

      {/* Draggable Control Nodes using Exact In-Game Tactical Silhouettes */}
      {(Object.keys(draft) as TouchControlId[]).map((id) => {
        const cfg = draft[id];
        const isSel = id === selectedId;
        const isJoy = id === 'joystick';
        const isPillBtn =
          id === 'map' ||
          id === 'pause' ||
          id === 'cameraView' ||
          id === 'equip' ||
          id === 'vehicleAction';
        const isLargeFire = id === 'fireRight';

        return (
          <div
            key={id}
            onPointerDown={(e) => onControlPointerDown(id, e)}
            onPointerMove={(e) => onControlPointerMove(id, e)}
            onPointerUp={onControlPointerUp}
            onPointerCancel={onControlPointerUp}
            style={{
              left: `${cfg.xPct}%`,
              top: `${cfg.yPct}%`,
              transform: `translate(-50%, -50%) scale(${cfg.scale})`,
              opacity: cfg.visible ? cfg.opacity : 0.24,
              touchAction: 'none',
              ...(isJoy
                ? {
                    background:
                      'radial-gradient(circle, rgba(255,255,255,0.06) 0%, rgba(25,28,34,0.34) 72%, rgba(255,255,255,0.12) 100%)',
                    boxShadow: isSel
                      ? '0 0 0 2px #f59e0b'
                      : 'inset 0 0 0 1.5px rgba(255,255,255,0.35)',
                  }
                : SMOKE_NODE_STYLE),
            }}
            className={`absolute flex items-center justify-center cursor-grab active:cursor-grabbing ${
              isJoy
                ? 'w-32 h-32 rounded-full'
                : isPillBtn
                ? 'px-3 py-2 rounded-full'
                : isLargeFire
                ? 'w-16 h-16 rounded-full'
                : 'w-14 h-14 rounded-full'
            } ${
              isSel
                ? 'ring-2 ring-amber-400 border border-amber-300 z-10'
                : 'border border-white/25'
            }`}
          >
            {renderNodeVisual(id)}
          </div>
        );
      })}
    </div>
  );
};
