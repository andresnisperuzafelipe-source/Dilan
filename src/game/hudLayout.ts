import { CustomHudLayout, TouchControlId } from '../types/game';

const HUD_LAYOUT_KEY = 'operacion_horizonte_hud_layout_v1';

export const DEFAULT_HUD_LAYOUT: CustomHudLayout = {
  joystick: {
    id: 'joystick',
    label: 'Palanca (Joystick)',
    xPct: 17,
    yPct: 72,
    scale: 1.05,
    opacity: 0.9,
    visible: true,
  },
  fireLeft: {
    id: 'fireLeft',
    label: 'Disparar Izq.',
    xPct: 10,
    yPct: 34,
    scale: 0.95,
    opacity: 0.88,
    visible: true,
  },
  sprint: {
    id: 'sprint',
    label: 'Correr',
    xPct: 17,
    yPct: 45,
    scale: 1.0,
    opacity: 0.9,
    visible: true,
  },
  backpack: {
    id: 'backpack',
    label: 'Mochila',
    xPct: 5.5,
    yPct: 58,
    scale: 0.92,
    opacity: 0.9,
    visible: true,
  },
  medkit: {
    id: 'medkit',
    label: 'Botiquín',
    xPct: 5.5,
    yPct: 74,
    scale: 0.92,
    opacity: 0.9,
    visible: true,
  },
  map: {
    id: 'map',
    label: 'Mapa',
    xPct: 24,
    yPct: 12,
    scale: 0.92,
    opacity: 0.9,
    visible: true,
  },
  pause: {
    id: 'pause',
    label: 'Gráficos / FPS',
    xPct: 74,
    yPct: 10,
    scale: 0.92,
    opacity: 0.92,
    visible: true,
  },
  equip: {
    id: 'equip',
    label: 'Equipar Arma',
    xPct: 50,
    yPct: 68,
    scale: 1.0,
    opacity: 0.95,
    visible: true,
  },
  fireRight: {
    id: 'fireRight',
    label: 'Disparar Der.',
    xPct: 83,
    yPct: 68,
    scale: 1.18,
    opacity: 0.92,
    visible: true,
  },
  ads: {
    id: 'ads',
    label: 'Mira (Apuntar)',
    xPct: 91,
    yPct: 42,
    scale: 1.0,
    opacity: 0.9,
    visible: true,
  },
  reload: {
    id: 'reload',
    label: 'Recargar',
    xPct: 68,
    yPct: 72,
    scale: 0.92,
    opacity: 0.88,
    visible: true,
  },
  switchWeapon: {
    id: 'switchWeapon',
    label: 'Cambiar Arma',
    xPct: 80,
    yPct: 29,
    scale: 0.96,
    opacity: 0.9,
    visible: true,
  },
  jump: {
    id: 'jump',
    label: 'Saltar',
    xPct: 93,
    yPct: 59,
    scale: 0.98,
    opacity: 0.9,
    visible: true,
  },
  crouch: {
    id: 'crouch',
    label: 'Agacharse',
    xPct: 90,
    yPct: 83,
    scale: 0.98,
    opacity: 0.9,
    visible: true,
  },
  prone: {
    id: 'prone',
    label: 'Acostarse',
    xPct: 76,
    yPct: 86,
    scale: 0.96,
    opacity: 0.9,
    visible: true,
  },
  cameraView: {
    id: 'cameraView',
    label: 'Vista 1P/3P',
    xPct: 35,
    yPct: 12,
    scale: 0.92,
    opacity: 0.9,
    visible: true,
  },
  scopeSwitch: {
    id: 'scopeSwitch',
    label: 'Mira x2/x4/x8',
    xPct: 77,
    yPct: 44,
    scale: 0.94,
    opacity: 0.9,
    visible: true,
  },
  droneToggle: {
    id: 'droneToggle',
    label: 'Dron Combate',
    xPct: 67,
    yPct: 45,
    scale: 0.92,
    opacity: 0.9,
    visible: true,
  },
  vehicleAction: {
    id: 'vehicleAction',
    label: 'Subir / Bajar Vehículo',
    xPct: 50,
    yPct: 79,
    scale: 1.0,
    opacity: 0.95,
    visible: true,
  },
  missileFire: {
    id: 'missileFire',
    label: 'Misil / Cañón',
    xPct: 71,
    yPct: 58,
    scale: 1.04,
    opacity: 0.92,
    visible: true,
  },
};

export function cloneDefaultHudLayout(): CustomHudLayout {
  const out = {} as CustomHudLayout;
  (Object.keys(DEFAULT_HUD_LAYOUT) as TouchControlId[]).forEach((k) => {
    out[k] = { ...DEFAULT_HUD_LAYOUT[k] };
  });
  return out;
}

export function loadCustomHudLayout(): CustomHudLayout {
  const base = cloneDefaultHudLayout();
  try {
    const raw = localStorage.getItem(HUD_LAYOUT_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<CustomHudLayout>;
    (Object.keys(base) as TouchControlId[]).forEach((k) => {
      if (parsed[k]) {
        base[k] = {
          ...base[k],
          ...parsed[k],
          xPct: Math.max(4, Math.min(96, Number(parsed[k]!.xPct) || base[k].xPct)),
          yPct: Math.max(6, Math.min(94, Number(parsed[k]!.yPct) || base[k].yPct)),
          scale: Math.max(0.6, Math.min(1.6, Number(parsed[k]!.scale) || base[k].scale)),
          opacity: Math.max(0.25, Math.min(1, Number(parsed[k]!.opacity) || base[k].opacity)),
        };
      }
    });
    return base;
  } catch {
    return base;
  }
}

export function saveCustomHudLayout(layout: CustomHudLayout) {
  try {
    localStorage.setItem(HUD_LAYOUT_KEY, JSON.stringify(layout));
  } catch {
    // ignore storage errors
  }
}

export function detectIsTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    window.matchMedia?.('(pointer: coarse)').matches
  );
}
