import React from 'react';
import {
  ControlMode,
  FpsLimit,
  GameSettings,
  GraphicsQuality,
  WeatherMode,
} from '../types/game';
import {
  Gamepad2,
  Maximize2,
  Minimize2,
  Move,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

interface PauseSettingsModalProps {
  mode: 'settings-only' | 'paused' | 'gameover';
  settings: GameSettings;
  isFullscreen?: boolean;
  kills?: number;
  headshots?: number;
  wave?: number;
  onUpdateSettings: (next: GameSettings) => void;
  onOpenHudEditor: () => void;
  onToggleFullscreen?: () => void;
  onResume?: () => void;
  onRestart?: () => void;
  onMainMenu?: () => void;
  onClose?: () => void;
}

const GRAPHICS_OPTS: Array<{ id: GraphicsQuality; label: string; desc: string }> = [
  { id: 'smooth', label: 'Suave', desc: 'Anti-Lag · Máxima fluidez' },
  { id: 'low', label: 'Bajo', desc: 'Sin sombras · Alto FPS' },
  { id: 'standard', label: 'Estándar', desc: 'Sombras medias · Equilibrado' },
  { id: 'high', label: 'Alto', desc: 'Sombras HD · Máximo detalle' },
];

const FPS_OPTS: FpsLimit[] = [30, 60, 120];

const CONTROL_MODE_OPTS: Array<{ id: ControlMode; label: string }> = [
  { id: 'auto', label: 'Automático' },
  { id: 'mobile', label: 'Móvil / Táctil' },
  { id: 'desktop', label: 'PC / Ratón' },
];

const WEATHER_OPTS: Array<{ id: WeatherMode; label: string }> = [
  { id: 'auto', label: 'Dinámico (Auto)' },
  { id: 'clear', label: 'Despejado' },
  { id: 'fog', label: 'Niebla' },
  { id: 'rain', label: 'Lluvia' },
  { id: 'storm', label: 'Tormenta' },
  { id: 'dusk', label: 'Ocaso Árido' },
];

export const PauseSettingsModal: React.FC<PauseSettingsModalProps> = ({
  mode,
  settings,
  isFullscreen = false,
  kills = 0,
  headshots = 0,
  wave = 1,
  onUpdateSettings,
  onOpenHudEditor,
  onToggleFullscreen,
  onResume,
  onRestart,
  onMainMenu,
  onClose,
}) => {
  const update = <K extends keyof GameSettings>(key: K, val: GameSettings[K]) => {
    onUpdateSettings({ ...settings, [key]: val });
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-stone-950/85">
      <div className="w-full max-w-2xl bg-stone-900 border border-stone-700 rounded-md shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-800 bg-stone-950/60">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="w-5 h-5 text-amber-400" />
            <h2 className="font-display text-xl font-bold text-stone-100 tracking-wide">
              {mode === 'gameover'
                ? 'OPERADOR CAÍDO EN COMBATE'
                : mode === 'paused'
                ? 'AJUSTES DE PANTALLA, FPS Y CONTROLES'
                : 'CONFIGURACIÓN DE DESPLIEGUE'}
            </h2>
          </div>
          {(mode === 'settings-only' || mode === 'paused') && (
            <button
              onClick={mode === 'paused' ? onResume : onClose}
              className="p-1.5 text-stone-400 hover:text-stone-100 rounded hover:bg-stone-800 transition-colors cursor-pointer"
              aria-label="Cerrar"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {mode === 'gameover' && (
            <div className="grid grid-cols-3 gap-4 p-4 bg-stone-950/70 border border-red-900/50 rounded">
              <div>
                <div className="text-xs font-mono-num text-stone-400">OLEADA ALCANZADA</div>
                <div className="font-display text-2xl font-bold text-stone-100">{wave}</div>
              </div>
              <div>
                <div className="text-xs font-mono-num text-stone-400">BAJAS CONFIRMADAS</div>
                <div className="font-display text-2xl font-bold text-amber-400">{kills}</div>
              </div>
              <div>
                <div className="text-xs font-mono-num text-stone-400">TIROS A LA CABEZA</div>
                <div className="font-display text-2xl font-bold text-red-400">{headshots}</div>
              </div>
            </div>
          )}

          {/* Controles Móviles & Personalizar HUD */}
          <div className="p-4 bg-stone-950/65 border border-amber-500/30 rounded space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-amber-400" />
                <div>
                  <div className="text-sm font-semibold text-stone-100">
                    Controles para Celular y Personalización
                  </div>
                  <div className="text-xs text-stone-400">
                    Activa los botones táctiles con palanca o mueve los controles a tu gusto
                  </div>
                </div>
              </div>
              <button
                onClick={onOpenHudEditor}
                className="flex items-center gap-2 px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-display font-bold text-xs rounded transition-colors cursor-pointer whitespace-nowrap"
              >
                <Move className="w-3.5 h-3.5" />
                <span>PERSONALIZAR CONTROLES</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              {CONTROL_MODE_OPTS.map((opt) => {
                const active = settings.controlMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => update('controlMode', opt.id)}
                    className={`flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded border transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                        : 'bg-stone-900 border-stone-800 text-stone-300 hover:border-stone-600'
                    }`}
                  >
                    <Gamepad2 className="w-3.5 h-3.5" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 1. Calidad Gráfica */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-semibold text-stone-200">
                Gráficos y Pantalla
              </label>
              <span className="text-xs font-mono-num text-stone-400">
                Suave · Bajo · Estándar · Alto
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {GRAPHICS_OPTS.map((opt) => {
                const active = settings.graphics === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => update('graphics', opt.id)}
                    className={`p-3 text-left rounded border transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-500/15 border-amber-500 text-stone-100'
                        : 'bg-stone-950/60 border-stone-800 text-stone-300 hover:border-stone-600'
                    }`}
                  >
                    <div className="font-display font-bold text-sm">{opt.label}</div>
                    <div className="text-[11px] text-stone-400 mt-0.5">{opt.desc}</div>
                  </button>
                );
              })}
            </div>
            <label className="flex items-center gap-2.5 mt-3 p-2.5 bg-stone-950/60 border border-stone-800 rounded text-xs text-stone-200 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.autoAntiLag}
                onChange={(e) => update('autoAntiLag', e.target.checked)}
                className="accent-amber-500 w-4 h-4 shrink-0"
              />
              <span>
                <strong className="text-emerald-400">Sistema Anti-Lag Automático:</strong> optimiza la resolución en tiempo real si bajan los FPS
              </span>
            </label>
          </div>

          {/* 2. Límite de FPS: 30 / 60 / 120 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-stone-200 mb-2">
                Límite de Fotogramas (FPS)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {FPS_OPTS.map((fps) => {
                  const active = settings.fpsLimit === fps;
                  return (
                    <button
                      key={fps}
                      onClick={() => update('fpsLimit', fps)}
                      className={`py-2.5 font-mono-num font-bold text-sm rounded border transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-500 text-stone-950 border-amber-400'
                          : 'bg-stone-950/60 border-stone-800 text-stone-300 hover:border-stone-600'
                      }`}
                    >
                      {fps} FPS
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-stone-200 mb-2">
                Campo de Visión (FOV): <span className="font-mono-num text-amber-400">{settings.fov}°</span>
              </label>
              <input
                type="range"
                min={65}
                max={105}
                step={1}
                value={settings.fov}
                onChange={(e) => update('fov', Number(e.target.value))}
                className="w-full tactical-slider mt-2"
              />
              <div className="flex justify-between text-[11px] font-mono-num text-stone-500 mt-1">
                <span>65° Táctico</span>
                <span>80° Estándar</span>
                <span>105° Amplio</span>
              </div>
            </div>
          </div>

          {/* 3. Sensibilidad Pantalla (Táctil) & Ratón (1 - 400) */}
          <div className="p-4 bg-stone-950/60 border border-stone-800 rounded space-y-4">
            {/* Touch / Screen Sensitivity */}
            <div>
              <div className="flex items-center justify-between gap-4 mb-2">
                <div>
                  <label className="block text-sm font-semibold text-stone-100">
                    Sensibilidad de Pantalla / Móvil (1 – 400)
                  </label>
                  <span className="text-xs text-stone-400">
                    Velocidad al deslizar el dedo en la pantalla
                  </span>
                </div>
                <input
                  type="number"
                  min={1}
                  max={400}
                  value={settings.touchSensitivity}
                  onChange={(e) => {
                    const v = Math.max(1, Math.min(400, Number(e.target.value) || 1));
                    update('touchSensitivity', v);
                  }}
                  className="w-20 px-2.5 py-1.5 bg-stone-900 border border-stone-700 rounded text-right font-mono-num font-bold text-amber-400 text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
              <input
                type="range"
                min={1}
                max={400}
                step={1}
                value={settings.touchSensitivity}
                onChange={(e) => update('touchSensitivity', Number(e.target.value))}
                className="w-full tactical-slider"
              />
            </div>

            {/* Mouse Sensitivity */}
            <div className="pt-3 border-t border-stone-800/80">
              <div className="flex items-center justify-between gap-4 mb-2">
                <div>
                  <label className="block text-sm font-semibold text-stone-100">
                    Sensibilidad del Ratón (1 – 400)
                  </label>
                </div>
                <input
                  type="number"
                  min={1}
                  max={400}
                  value={settings.sensitivity}
                  onChange={(e) => {
                    const v = Math.max(1, Math.min(400, Number(e.target.value) || 1));
                    update('sensitivity', v);
                  }}
                  className="w-20 px-2.5 py-1.5 bg-stone-900 border border-stone-700 rounded text-right font-mono-num font-bold text-amber-400 text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
              <input
                type="range"
                min={1}
                max={400}
                step={1}
                value={settings.sensitivity}
                onChange={(e) => update('sensitivity', Number(e.target.value))}
                className="w-full tactical-slider"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1.5">
                {[50, 100, 200, 300, 400].map((preset) => (
                  <button
                    key={preset}
                    onClick={() => {
                      onUpdateSettings({
                        ...settings,
                        sensitivity: preset,
                        touchSensitivity: preset,
                      });
                    }}
                    className={`px-2.5 py-1 text-xs font-mono-num rounded border transition-colors cursor-pointer ${
                      settings.touchSensitivity === preset || settings.sensitivity === preset
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                        : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-stone-200'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 text-xs text-stone-300">
                <span>Mira (ADS):</span>
                <span className="font-mono-num text-amber-400 w-10 text-right">
                  {Math.round(settings.adsMultiplier * 100)}%
                </span>
                <input
                  type="range"
                  min={0.3}
                  max={1.2}
                  step={0.05}
                  value={settings.adsMultiplier}
                  onChange={(e) => update('adsMultiplier', Number(e.target.value))}
                  className="w-24 tactical-slider"
                />
              </div>
            </div>
          </div>

          {/* 4. Cantidad de Enemigos por Partida */}
          <div className="p-4 bg-stone-950/60 border border-stone-800 rounded space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <label className="block text-sm font-semibold text-stone-100">
                  Enemigos por Partida (6 – 80)
                </label>
                <span className="text-xs text-stone-400">
                  Elige cuántos hostiles patrullan y atacan en el mapa abierto
                </span>
              </div>
              <span className="px-3 py-1 bg-stone-900 border border-red-500/50 rounded font-mono-num font-bold text-red-400 text-sm">
                {settings.enemyCount} HOSTILES
              </span>
            </div>
            <input
              type="range"
              min={6}
              max={80}
              step={1}
              value={settings.enemyCount}
              onChange={(e) => update('enemyCount', Number(e.target.value))}
              className="w-full tactical-slider"
            />
            <div className="flex flex-wrap items-center gap-2">
              {[10, 20, 35, 50, 75].map((preset) => {
                const active = settings.enemyCount === preset;
                return (
                  <button
                    key={preset}
                    onClick={() => update('enemyCount', preset)}
                    className={`px-3 py-1 text-xs font-mono-num rounded border transition-colors cursor-pointer ${
                      active
                        ? 'bg-red-500/20 border-red-500 text-red-300 font-bold'
                        : 'bg-stone-900 border-stone-800 text-stone-300 hover:border-stone-600'
                    }`}
                  >
                    {preset} Enemigos
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Clima Dinámico */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-semibold text-stone-200">Clima Dinámico del Mapa</label>
              <span className="text-xs font-mono-num text-stone-400">
                Ciclo automático o selección manual
              </span>
            </div>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
              {WEATHER_OPTS.map((w) => {
                const active = settings.weatherMode === w.id;
                return (
                  <button
                    key={w.id}
                    onClick={() => update('weatherMode', w.id)}
                    className={`px-2.5 py-2 text-xs font-medium rounded border transition-colors cursor-pointer whitespace-nowrap truncate ${
                      active
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                        : 'bg-stone-950/60 border-stone-800 text-stone-300 hover:border-stone-600'
                    }`}
                  >
                    {w.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Audio & Mostrar FPS */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-stone-800">
            <div className="flex items-center gap-3">
              <button
                onClick={() => update('muted', !settings.muted)}
                className="flex items-center gap-2 px-3 py-2 bg-stone-950 border border-stone-800 rounded text-xs text-stone-200 hover:border-stone-600 cursor-pointer"
              >
                {settings.muted ? (
                  <VolumeX className="w-4 h-4 text-red-400" />
                ) : (
                  <Volume2 className="w-4 h-4 text-amber-400" />
                )}
                <span>{settings.muted ? 'Silenciado' : 'Sonido'}</span>
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.volume}
                onChange={(e) => update('volume', Number(e.target.value))}
                className="w-28 tactical-slider"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {onToggleFullscreen && (
                <button
                  onClick={onToggleFullscreen}
                  className="flex items-center gap-2 px-3 py-2 bg-stone-950 border border-stone-800 rounded text-xs text-stone-200 hover:border-amber-500/70 cursor-pointer"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4 text-amber-400" />
                  ) : (
                    <Maximize2 className="w-4 h-4 text-amber-400" />
                  )}
                  <span>{isFullscreen ? 'Salir Pantalla Completa' : 'Pantalla Completa'}</span>
                </button>
              )}

              <label className="flex items-center gap-2 text-xs text-stone-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.showFps}
                  onChange={(e) => update('showFps', e.target.checked)}
                  className="accent-amber-500 w-4 h-4"
                />
                <span>Mostrar contador de FPS en HUD</span>
              </label>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-stone-800 bg-stone-950/70 flex flex-wrap items-center justify-end gap-3">
          {mode === 'settings-only' && (
            <button
              onClick={onClose}
              className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-display font-bold text-sm rounded transition-colors cursor-pointer"
            >
              GUARDAR Y VOLVER
            </button>
          )}

          {mode === 'paused' && (
            <>
              <button
                onClick={onMainMenu}
                className="px-4 py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-200 text-sm rounded transition-colors cursor-pointer"
              >
                Menú Principal
              </button>
              <button
                onClick={onRestart}
                className="flex items-center gap-2 px-4 py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-200 text-sm rounded transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Redesplegar</span>
              </button>
              <button
                onClick={onResume}
                className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-display font-bold text-sm rounded transition-colors cursor-pointer"
              >
                CONTINUAR PARTIDA
              </button>
            </>
          )}

          {mode === 'gameover' && (
            <>
              <button
                onClick={onMainMenu}
                className="px-4 py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-200 text-sm rounded transition-colors cursor-pointer"
              >
                Menú Principal
              </button>
              <button
                onClick={onRestart}
                className="flex items-center gap-2 px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-display font-bold text-sm rounded transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>VOLVER A DESPLEGAR</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
