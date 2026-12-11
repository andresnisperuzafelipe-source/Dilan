import React, { useEffect } from 'react';
import { Crosshair, Maximize2, Minimize2, Play, Settings2, Volume2, VolumeX } from 'lucide-react';
import { GameSettings } from '../types/game';

interface TitleScreenProps {
  settings: GameSettings;
  isMobileActive: boolean;
  isFullscreen: boolean;
  onStart: () => void;
  onOpenSettings: () => void;
  onOpenArmory: () => void;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  settings,
  isMobileActive,
  isFullscreen,
  onStart,
  onOpenSettings,
  onOpenArmory,
  onToggleMute,
  onToggleFullscreen,
}) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onStart]);

  const qualityLabel =
    settings.graphics === 'high'
      ? 'Alto'
      : settings.graphics === 'standard'
      ? 'Estándar'
      : settings.graphics === 'low'
      ? 'Bajo'
      : 'Suave (Anti-Lag)';

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between gap-4 p-4 sm:p-6 md:p-10 bg-gradient-to-b from-stone-950/90 via-stone-950/45 to-stone-950/80 pointer-events-none overflow-y-auto">
      {/* Top Action Bar: Start, Armory, Settings, Fullscreen & Audio */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pointer-events-auto">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            onClick={onStart}
            className="flex items-center gap-2.5 px-5 py-2.5 sm:px-6 sm:py-3 bg-amber-500 hover:bg-amber-400 active:bg-amber-300 text-stone-950 font-display font-bold text-sm sm:text-base tracking-wide rounded shadow-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
            <span>DESPLEGAR EN ZONA</span>
          </button>

          <button
            onClick={onOpenArmory}
            className="flex items-center gap-2 px-4 py-2.5 sm:py-3 bg-stone-900/95 hover:bg-stone-800 text-amber-400 border border-amber-500/50 font-medium text-xs sm:text-sm rounded transition-colors cursor-pointer whitespace-nowrap"
          >
            <Crosshair className="w-4 h-4" />
            <span>Armería 3D</span>
          </button>

          <button
            onClick={onOpenSettings}
            className="flex items-center gap-2 px-4 py-2.5 sm:py-3 bg-stone-900/95 hover:bg-stone-800 text-stone-100 border border-stone-700 font-medium text-xs sm:text-sm rounded transition-colors cursor-pointer whitespace-nowrap"
          >
            <Settings2 className="w-4 h-4 text-amber-400" />
            <span>Controles, Gráficos y FPS</span>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onToggleFullscreen}
            className="flex items-center gap-2 px-3 py-2.5 text-xs font-medium text-stone-100 bg-stone-900/95 border border-stone-700 rounded hover:border-amber-500/70 transition-colors cursor-pointer whitespace-nowrap"
            aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4 text-amber-400" />
            ) : (
              <Maximize2 className="w-4 h-4 text-amber-400" />
            )}
            <span className="hidden sm:inline">
              {isFullscreen ? 'Salir Pantalla Completa' : 'Pantalla Completa'}
            </span>
          </button>

          <button
            onClick={onToggleMute}
            className="flex items-center gap-2 px-3 py-2.5 text-xs font-medium text-stone-200 bg-stone-900/95 border border-stone-700 rounded hover:border-amber-500/70 transition-colors cursor-pointer"
            aria-label={settings.muted ? 'Activar audio' : 'Silenciar audio'}
          >
            {settings.muted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
            <span className="hidden sm:inline">{settings.muted ? 'Silenciado' : 'Audio Activo'}</span>
          </button>
        </div>
      </div>

      {/* Main Left-Aligned Title Lockup */}
      <div className="max-w-2xl my-auto pointer-events-auto">
        <div className="flex items-center gap-2 md:gap-3 text-[11px] md:text-xs font-mono-num tracking-wider text-stone-300 mb-3">
          <span>SECTOR VALLE SIERRA</span>
          <span aria-hidden="true">·</span>
          <span>960M MUNDO ABIERTO</span>
          <span className="hidden sm:inline" aria-hidden="true">·</span>
          <span className="hidden sm:inline">24 ARMAS EQUIPABLES</span>
        </div>

        <div className="flex items-center gap-4 mb-3">
          <svg
            width="48"
            height="48"
            viewBox="0 0 52 52"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect x="2" y="2" width="48" height="48" rx="4" stroke="#F59E0B" strokeWidth="2" fill="#141517" fillOpacity="0.9" />
            <path d="M26 10L39 26L26 42L13 26L26 10Z" stroke="#F59E0B" strokeWidth="2" />
            <circle cx="26" cy="26" r="4" fill="#F59E0B" />
            <path d="M26 6V14M26 38V46M6 26H14M38 26H46" stroke="#E7E5E4" strokeWidth="1.5" />
          </svg>
          <div>
            <div className="text-xs font-mono-num tracking-[0.2em] text-amber-400 uppercase">
              Despliegue Táctico Primera Persona
            </div>
            <h1 className="font-display text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-stone-50 leading-none mt-1">
              OPERACIÓN HORIZONTE
            </h1>
          </div>
        </div>

        <p className="text-stone-300 text-xs sm:text-sm md:text-base leading-relaxed max-w-xl mb-4">
          Explora pueblos con casas realistas, cruza el río por puentes de acero y despega desde el Aeropuerto Militar Bravo. Pilota aviones caza y helicópteros con misiles y balas, conduce tanques, carros blindados y despliega tu dron de combate.
        </p>

        {/* Active Config Summary */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono-num text-stone-300">
          <span>Gráficos: <strong className="text-stone-100">{qualityLabel}</strong></span>
          <span aria-hidden="true">/</span>
          <span>Límite: <strong className="text-stone-100">{settings.fpsLimit} FPS</strong></span>
          <span aria-hidden="true">/</span>
          <span>
            Sensibilidad: <strong className="text-amber-400">{isMobileActive ? settings.touchSensitivity : settings.sensitivity}</strong>
          </span>
          <span aria-hidden="true">/</span>
          <span>Enemigos: <strong className="text-red-400">{settings.enemyCount}</strong></span>
          <span aria-hidden="true">/</span>
          <span>Controles: <strong className="text-stone-100">{isMobileActive ? 'Móvil Táctil' : 'PC Ratón'}</strong></span>
        </div>
      </div>

      {/* Single flat control-hint line */}
      <div className="text-[11px] md:text-xs font-mono-num text-stone-400 tracking-wide truncate">
        {isMobileActive
          ? 'Palanca Mover · Subir/Bajar Vehículo · Dron · Misiles · Balas · Mira 2X-4X-8X · 1P-3P · Agachar · Acostarse · Saltar · Mochila · Mapa'
          : 'WASD Mover · E Vehículos/Puertas/Armas · Q Dron · G/Click Der. Misiles · T Mira (2X/4X/8X) · V 1ª/3ª Persona · R Recargar · B Mochila · M Mapa'}
      </div>
    </div>
  );
};
