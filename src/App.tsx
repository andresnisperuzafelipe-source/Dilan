import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EnginePhase, TacticalGameEngine } from './game/GameEngine';
import { CustomHudLayout, GameSettings, HUDState } from './types/game';
import {
  detectIsTouchDevice,
  loadCustomHudLayout,
  saveCustomHudLayout,
} from './game/hudLayout';
import { TitleScreen } from './components/TitleScreen';
import { GameHUD } from './components/GameHUD';
import { PauseSettingsModal } from './components/PauseSettingsModal';
import { MobileControlsOverlay } from './components/MobileControlsOverlay';
import { HudLayoutEditor } from './components/HudLayoutEditor';
import { BackpackModal, TacticalMapModal } from './components/TacticalOverlays';
import { ArmoryModal } from './components/ArmoryModal';

const SETTINGS_STORAGE_KEY = 'operacion_horizonte_settings_v2';

const DEFAULT_SETTINGS: GameSettings = {
  graphics: 'standard',
  autoAntiLag: true,
  fpsLimit: 60,
  sensitivity: 120,
  touchSensitivity: 160,
  adsMultiplier: 0.75,
  weatherMode: 'auto',
  controlMode: 'auto',
  enemyCount: 28,
  muted: false,
  volume: 0.75,
  fov: 78,
  showFps: true,
};

function loadSavedSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      autoAntiLag: typeof parsed.autoAntiLag === 'boolean' ? parsed.autoAntiLag : true,
      sensitivity: Math.max(1, Math.min(400, Number(parsed.sensitivity) || 120)),
      touchSensitivity: Math.max(1, Math.min(400, Number(parsed.touchSensitivity) || 160)),
      enemyCount: Math.max(6, Math.min(80, Math.round(Number(parsed.enemyCount) || 28))),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<TacticalGameEngine | null>(null);

  const [settings, setSettings] = useState<GameSettings>(() => loadSavedSettings());
  const [hudLayout, setHudLayout] = useState<CustomHudLayout>(() => loadCustomHudLayout());
  const [phase, setPhase] = useState<EnginePhase>('title');
  const [titleSettingsOpen, setTitleSettingsOpen] = useState(false);
  const [hudEditorOpen, setHudEditorOpen] = useState(false);
  const [backpackOpen, setBackpackOpen] = useState(false);
  const [armoryOpen, setArmoryOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [hud, setHud] = useState<HUDState | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => Boolean(document.fullscreenElement));

  const isTouchDevice = useMemo(() => detectIsTouchDevice(), []);
  const isMobileControls =
    settings.controlMode === 'mobile' ||
    (settings.controlMode === 'auto' && isTouchDevice);

  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    try {
      const engine = new TacticalGameEngine(mountEl, settings, {
        onHudUpdate: (nextHud) => setHud(nextHud),
        onPhaseChange: (nextPhase) => {
          setPhase(nextPhase);
          if (nextPhase !== 'playing') {
            setBackpackOpen(false);
            setArmoryOpen(false);
            setMapOpen(false);
          }
        },
      });
      engine.setTouchControlsActive(isMobileControls);
      engineRef.current = engine;
    } catch (err) {
      setWebglError(
        err instanceof Error
          ? err.message
          : 'No se pudo inicializar el motor gráfico 3D WebGL.'
      );
    }

    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    };
    // Mount WebGL canvas once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    engineRef.current?.setTouchControlsActive(isMobileControls);
  }, [isMobileControls]);

  // Desktop keyboard shortcuts for Backpack (B) & Map (M)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'playing') return;
      if (e.code === 'KeyB') {
        setMapOpen(false);
        setBackpackOpen((prev) => {
          const next = !prev;
          if (next && document.pointerLockElement) document.exitPointerLock();
          return next;
        });
      } else if (e.code === 'KeyM') {
        setBackpackOpen(false);
        setMapOpen((prev) => {
          const next = !prev;
          if (next && document.pointerLockElement) document.exitPointerLock();
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase]);

  const handleUpdateSettings = useCallback((next: GameSettings) => {
    setSettings(next);
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    engineRef.current?.applySettings(next);
  }, []);

  const handleSaveHudLayout = useCallback((nextLayout: CustomHudLayout) => {
    setHudLayout(nextLayout);
    saveCustomHudLayout(nextLayout);
    setHudEditorOpen(false);
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
    };
  }, []);

  const enterFullscreen = useCallback(() => {
    try {
      const el = document.documentElement as HTMLElement & {
        webkitRequestFullscreen?: () => Promise<void> | void;
      };
      if (!document.fullscreenElement) {
        if (el.requestFullscreen) {
          void el.requestFullscreen().catch(() => {});
        } else if (el.webkitRequestFullscreen) {
          el.webkitRequestFullscreen();
        }
      }
      const orient = screen.orientation as ScreenOrientation & {
        lock?: (mode: string) => Promise<void>;
      };
      if (isMobileControls && orient?.lock) {
        void orient.lock('landscape').catch(() => {});
      }
    } catch {
      // ignore unsupported fullscreen/orientation restrictions
    }
  }, [isMobileControls]);

  const handleToggleFullscreen = useCallback(() => {
    try {
      const doc = document as Document & {
        webkitExitFullscreen?: () => Promise<void> | void;
      };
      if (document.fullscreenElement) {
        if (document.exitFullscreen) {
          void document.exitFullscreen().catch(() => {});
        } else if (doc.webkitExitFullscreen) {
          doc.webkitExitFullscreen();
        }
      } else {
        enterFullscreen();
      }
    } catch {
      // ignore fullscreen errors
    }
  }, [enterFullscreen]);

  const handleStart = useCallback(() => {
    setTitleSettingsOpen(false);
    setBackpackOpen(false);
    setMapOpen(false);
    enterFullscreen();
    engineRef.current?.startGame();
  }, [enterFullscreen]);

  const handleResume = useCallback(() => {
    enterFullscreen();
    engineRef.current?.resumeGame();
  }, [enterFullscreen]);

  const handleRestart = useCallback(() => {
    setBackpackOpen(false);
    setMapOpen(false);
    enterFullscreen();
    engineRef.current?.startGame();
  }, [enterFullscreen]);

  const handleMainMenu = useCallback(() => {
    setBackpackOpen(false);
    setMapOpen(false);
    engineRef.current?.returnToTitle();
  }, []);

  const handleRequestLock = useCallback(() => {
    engineRef.current?.requestPointerLock();
  }, []);

  const handleToggleMute = useCallback(() => {
    handleUpdateSettings({ ...settings, muted: !settings.muted });
  }, [settings, handleUpdateSettings]);

  const handleOpenPause = useCallback(() => {
    setBackpackOpen(false);
    setMapOpen(false);
    engineRef.current?.pauseGame();
  }, []);

  return (
    <div className="relative w-screen h-dvh bg-stone-950 overflow-hidden">
      {/* Isolated WebGL Canvas Container */}
      <div ref={canvasMountRef} className="absolute inset-0 w-full h-full" />

      {/* Graceful WebGL Fallback */}
      {webglError && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-stone-950">
          <div className="max-w-md p-6 bg-stone-900 border border-stone-700 rounded text-center">
            <h2 className="font-display text-xl font-bold text-amber-400 mb-2">
              WebGL no disponible
            </h2>
            <p className="text-sm text-stone-300">{webglError}</p>
          </div>
        </div>
      )}

      {/* Title Screen */}
      {phase === 'title' && !titleSettingsOpen && !hudEditorOpen && !armoryOpen && (
        <TitleScreen
          settings={settings}
          isMobileActive={isMobileControls}
          isFullscreen={isFullscreen}
          onStart={handleStart}
          onOpenSettings={() => setTitleSettingsOpen(true)}
          onOpenArmory={() => setArmoryOpen(true)}
          onToggleMute={handleToggleMute}
          onToggleFullscreen={handleToggleFullscreen}
        />
      )}

      {/* Title Pre-Deploy Settings Modal */}
      {phase === 'title' && titleSettingsOpen && !hudEditorOpen && (
        <PauseSettingsModal
          mode="settings-only"
          settings={settings}
          isFullscreen={isFullscreen}
          onUpdateSettings={handleUpdateSettings}
          onOpenHudEditor={() => setHudEditorOpen(true)}
          onToggleFullscreen={handleToggleFullscreen}
          onClose={() => setTitleSettingsOpen(false)}
        />
      )}

      {/* Active Gameplay HUD */}
      {phase === 'playing' && hud && (
        <GameHUD
          hud={hud}
          showFps={settings.showFps}
          isMobileControls={isMobileControls}
          onRequestLock={handleRequestLock}
        />
      )}

      {/* Mobile Touch Controls Overlay */}
      {phase === 'playing' &&
        hud &&
        isMobileControls &&
        engineRef.current &&
        !backpackOpen &&
        !armoryOpen &&
        !mapOpen &&
        !hudEditorOpen && (
          <MobileControlsOverlay
            engine={engineRef.current}
            hud={hud}
            layout={hudLayout}
            onOpenBackpack={() => {
              setMapOpen(false);
              setBackpackOpen(true);
            }}
            onOpenMap={() => {
              setBackpackOpen(false);
              setMapOpen(true);
            }}
            onOpenPause={handleOpenPause}
          />
        )}

      {/* Mochila (Backpack) Overlay */}
      {phase === 'playing' && hud && backpackOpen && !armoryOpen && engineRef.current && (
        <BackpackModal
          hud={hud}
          onUseMedkit={() => engineRef.current?.useMedkit()}
          onUseArmorPlate={() => engineRef.current?.useArmorPlate()}
          onSwitchWeapon={() => engineRef.current?.triggerSwitchWeapon()}
          onCycleScope={() => engineRef.current?.cycleScope()}
          onOpenArmory={() => {
            setBackpackOpen(false);
            setArmoryOpen(true);
          }}
          onClose={() => {
            setBackpackOpen(false);
            if (!isMobileControls) engineRef.current?.requestPointerLock();
          }}
        />
      )}

      {/* Interactive 3D Armory Modal */}
      {armoryOpen && (
        <ArmoryModal
          initialWeaponId={hud?.slots[hud.activeSlot]?.id ?? 'm4a1'}
          initialScope={hud?.activeScope}
          canEquipLive={phase === 'playing'}
          onEquipWeapon={(weaponId, scope, slot) => {
            engineRef.current?.equipFromArmory(weaponId, scope, slot);
          }}
          onClose={() => {
            setArmoryOpen(false);
            if (phase === 'playing' && !isMobileControls) {
              engineRef.current?.requestPointerLock();
            }
          }}
        />
      )}

      {/* Tactical Full Map Overlay */}
      {phase === 'playing' && hud && mapOpen && (
        <TacticalMapModal
          hud={hud}
          onClose={() => {
            setMapOpen(false);
            if (!isMobileControls) engineRef.current?.requestPointerLock();
          }}
        />
      )}

      {/* Pause or Game Over Modal */}
      {(phase === 'paused' || phase === 'gameover') && !hudEditorOpen && (
        <PauseSettingsModal
          mode={phase === 'gameover' ? 'gameover' : 'paused'}
          settings={settings}
          isFullscreen={isFullscreen}
          kills={hud?.kills ?? 0}
          headshots={hud?.headshots ?? 0}
          wave={hud?.wave ?? 1}
          onUpdateSettings={handleUpdateSettings}
          onOpenHudEditor={() => setHudEditorOpen(true)}
          onToggleFullscreen={handleToggleFullscreen}
          onResume={handleResume}
          onRestart={handleRestart}
          onMainMenu={handleMainMenu}
        />
      )}

      {/* Custom HUD Layout Editor */}
      {hudEditorOpen && (
        <HudLayoutEditor
          layout={hudLayout}
          onSave={handleSaveHudLayout}
          onCancel={() => setHudEditorOpen(false)}
        />
      )}
    </div>
  );
}
