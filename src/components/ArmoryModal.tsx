import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Check, Crosshair, Eye, RotateCw, Shield, X } from 'lucide-react';
import { ScopeType, WeaponCategory, WeaponId } from '../types/game';
import { createProceduralTextures } from '../game/textures';
import { buildWeaponModel, BuiltWeaponModel, WEAPON_DEFS } from '../game/weapons';

interface ArmoryModalProps {
  initialWeaponId?: WeaponId;
  initialScope?: ScopeType;
  canEquipLive: boolean;
  onEquipWeapon?: (weaponId: WeaponId, scope: ScopeType, slot: 0 | 1) => void;
  onClose: () => void;
}

const CATEGORIES: Array<'Todas' | WeaponCategory> = [
  'Todas',
  'Fusil de Asalto',
  'Subfusil',
  'Tirador',
  'Francotirador',
  'Escopeta',
  'Pistola',
  'Energía',
  'Ametralladora',
];

const SCOPE_OPTIONS: Array<{ id: ScopeType; label: string }> = [
  { id: 'iron', label: 'Sin Mira' },
  { id: '2x', label: 'Mira 2X' },
  { id: '4x', label: 'Mira 4X' },
  { id: '8x', label: 'Mira 8X' },
];

export const ArmoryModal: React.FC<ArmoryModalProps> = ({
  initialWeaponId = 'm4a1',
  initialScope,
  canEquipLive,
  onEquipWeapon,
  onClose,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | WeaponCategory>('Todas');
  const [selectedId, setSelectedId] = useState<WeaponId>(initialWeaponId);
  const [selectedScope, setSelectedScope] = useState<ScopeType>(
    initialScope ?? WEAPON_DEFS[initialWeaponId].defaultScope ?? '4x'
  );
  const [equippedMsg, setEquippedMsg] = useState<string | null>(null);

  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const rotRef = useRef({ yaw: Math.PI * 0.36, pitch: 0.12, autoSpin: true });
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });
  const modelRef = useRef<BuiltWeaponModel | null>(null);
  const pivotRef = useRef<THREE.Group | null>(null);

  const allWeapons = useMemo(() => Object.values(WEAPON_DEFS), []);
  const filteredWeapons = useMemo(
    () =>
      selectedCategory === 'Todas'
        ? allWeapons
        : allWeapons.filter((w) => w.category === selectedCategory),
    [allWeapons, selectedCategory]
  );

  const activeDef = WEAPON_DEFS[selectedId];

  const handleSelectWeapon = (id: WeaponId) => {
    setSelectedId(id);
    setSelectedScope(WEAPON_DEFS[id].defaultScope ?? 'iron');
    setEquippedMsg(null);
  };

  // Dedicated 3D Studio Weapon Turntable
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(host.clientWidth || 520, host.clientHeight || 320);

    host.innerHTML = '';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      36,
      (host.clientWidth || 520) / (host.clientHeight || 320),
      0.05,
      30
    );
    camera.position.set(0, 0.14, 1.48);

    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x1c1917, 1.0);
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.2);
    keyLight.position.set(2.2, 3.0, 2.4);
    const rimLight = new THREE.DirectionalLight(0x22d3ee, 1.4);
    rimLight.position.set(-2.5, 1.4, -2.0);
    scene.add(hemi, keyLight, rimLight);

    const textures = createProceduralTextures(renderer);
    const pivot = new THREE.Group();
    scene.add(pivot);
    pivotRef.current = pivot;

    // Studio turntable ring
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.46, 0.49, 48),
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
      })
    );
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.set(0, -0.24, 0);
    scene.add(ring);

    const buildCurrent = (id: WeaponId, scope: ScopeType) => {
      while (pivot.children.length > 0) {
        const child = pivot.children[0];
        pivot.remove(child);
        child.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const m = obj as THREE.Mesh;
            m.geometry.dispose();
            if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
            else m.material.dispose();
          }
        });
      }
      const built = buildWeaponModel(id, textures.wood, textures.gunMetal, scope);
      built.group.scale.setScalar(1.38);
      // Center along Z roughly around receiver
      built.group.position.set(0, 0.02, 0.12);
      pivot.add(built.group);
      modelRef.current = built;
    };

    buildCurrent(selectedId, selectedScope);
    (pivot as unknown as { __rebuild?: (id: WeaponId, s: ScopeType) => void }).__rebuild = buildCurrent;

    let rafId = 0;
    const onResize = () => {
      if (!host) return;
      const w = host.clientWidth || 520;
      const h = host.clientHeight || 320;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let lastT = performance.now();
    const loop = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;

      if (!dragRef.current.active && rotRef.current.autoSpin) {
        rotRef.current.yaw += dt * 0.45;
      }
      pivot.rotation.y = rotRef.current.yaw;
      pivot.rotation.x = rotRef.current.pitch;
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      ring.geometry.dispose();
      (ring.material as THREE.Material).dispose();
      Object.values(textures).forEach((t) => t.dispose());
      renderer.dispose();
      pivotRef.current = null;
      modelRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Rebuild weapon mesh cleanly whenever selectedId changes
  useEffect(() => {
    const p = pivotRef.current as
      | (THREE.Group & { __rebuild?: (id: WeaponId, s: ScopeType) => void })
      | null;
    if (p?.__rebuild) {
      p.__rebuild(selectedId, selectedScope);
    }
  }, [selectedId, selectedScope]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
    rotRef.current.autoSpin = false;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
    rotRef.current.yaw += dx * 0.012;
    rotRef.current.pitch = Math.max(-0.55, Math.min(0.55, rotRef.current.pitch + dy * 0.008));
  };

  const onPointerUp = () => {
    dragRef.current.active = false;
  };

  const statPct = (val: number, max: number) => `${Math.min(100, Math.round((val / max) * 100))}%`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-stone-950/92">
      <div className="w-full max-w-6xl h-[92vh] bg-stone-900 border border-stone-700 rounded-md shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-stone-800 bg-stone-950/80 shrink-0">
          <div className="flex items-center gap-3">
            <Crosshair className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-stone-50 tracking-wide leading-none">
                ARMERÍA 3D · CATÁLOGO COMPLETO ({allWeapons.length} ARMAS)
              </h2>
              <p className="text-[11px] font-mono-num text-stone-400 mt-1">
                Inspecciona en 3D, instala Mira 2X / 4X / 8X y equipa al instante
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-stone-100 rounded hover:bg-stone-800 cursor-pointer"
            aria-label="Cerrar Armería"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 px-4 py-2 border-b border-stone-800 bg-stone-950/50 overflow-x-auto shrink-0">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded text-xs font-mono-num whitespace-nowrap cursor-pointer transition-colors ${
                selectedCategory === cat
                  ? 'bg-amber-500 text-stone-950 font-bold'
                  : 'bg-stone-800/80 text-stone-300 hover:bg-stone-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Main Body */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12">
          {/* Left Weapon List */}
          <div className="md:col-span-3 border-b md:border-b-0 md:border-r border-stone-800 overflow-y-auto max-h-36 md:max-h-none bg-stone-950/40 p-2 space-y-1">
            {filteredWeapons.map((w) => {
              const active = w.id === selectedId;
              return (
                <button
                  key={w.id}
                  onClick={() => handleSelectWeapon(w.id)}
                  className={`w-full text-left px-3 py-2 rounded border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    active
                      ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                      : 'bg-stone-900/70 border-stone-800 text-stone-200 hover:border-stone-600'
                  }`}
                >
                  <div>
                    <div className="font-display font-bold text-sm leading-tight">{w.name}</div>
                    <div className="text-[10px] font-mono-num text-stone-400">{w.category}</div>
                  </div>
                  <span className="text-[11px] font-mono-num text-amber-400 font-bold">
                    {w.damage}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Center 3D Turntable Showcase */}
          <div className="md:col-span-6 relative bg-gradient-to-b from-stone-900 via-stone-950 to-stone-900 flex flex-col min-h-[220px]">
            <div className="absolute top-3 left-4 z-10 pointer-events-none">
              <div className="text-xs font-mono-num text-amber-400 uppercase">
                {activeDef.category}
              </div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-stone-50">
                {activeDef.name}
              </div>
            </div>

            <button
              onClick={() => {
                rotRef.current.autoSpin = !rotRef.current.autoSpin;
              }}
              className="absolute top-3 right-3 z-10 flex items-center gap-1.5 px-2.5 py-1 bg-stone-900/85 border border-stone-700 text-xs font-mono-num text-stone-300 rounded hover:border-amber-500 cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5 text-amber-400" />
              <span>Rotar 360°</span>
            </button>

            <div
              ref={canvasHostRef}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              className="flex-1 w-full h-full cursor-grab active:cursor-grabbing"
              style={{ touchAction: 'none' }}
            />

            <div className="px-4 py-2 text-[11px] font-mono-num text-stone-400 text-center border-t border-stone-800/70">
              Arrastra con ratón o dedo para inspeccionar el arma en 3D
            </div>
          </div>

          {/* Right Stats, Optical Scope Selector & Equip */}
          <div className="md:col-span-3 border-t md:border-t-0 md:border-l border-stone-800 p-4 flex flex-col justify-between gap-4 overflow-y-auto bg-stone-950/40">
            <div className="space-y-4">
              <div>
                <div className="text-xs font-mono-num uppercase text-stone-400 mb-2">
                  Estadísticas Balísticas
                </div>
                <div className="space-y-2 text-xs font-mono-num">
                  {[
                    { label: 'Daño', val: activeDef.damage * activeDef.pellets, max: 180 },
                    { label: 'Cadencia', val: activeDef.fireRate, max: 950 },
                    { label: 'Alcance', val: activeDef.range, max: 480 },
                    {
                      label: 'Precisión',
                      val: Math.max(10, Math.round((0.08 - activeDef.adsSpread) * 1250)),
                      max: 100,
                    },
                    { label: 'Cargador', val: activeDef.magSize, max: 100 },
                  ].map((s) => (
                    <div key={s.label}>
                      <div className="flex justify-between text-stone-300 mb-0.5">
                        <span>{s.label}</span>
                        <span className="text-amber-400 font-bold">{s.val}</span>
                      </div>
                      <div className="w-full h-1.5 bg-stone-800 rounded overflow-hidden">
                        <div
                          className="h-full bg-amber-500"
                          style={{ width: statPct(s.val, s.max) }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Optical Scope Selector */}
              <div>
                <div className="flex items-center gap-1.5 text-xs font-mono-num uppercase text-stone-300 mb-2">
                  <Eye className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Mira Óptica Equipada</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {SCOPE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => setSelectedScope(opt.id)}
                      className={`py-2 px-2 rounded text-xs font-mono-num font-bold border cursor-pointer transition-colors ${
                        selectedScope === opt.id
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                          : 'bg-stone-900 border-stone-700 text-stone-300 hover:border-stone-500'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Equip Actions */}
            <div className="space-y-2 pt-3 border-t border-stone-800">
              {canEquipLive && onEquipWeapon ? (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        onEquipWeapon(selectedId, selectedScope, 0);
                        setEquippedMsg(`Equipada en Ranura 1 (${selectedScope.toUpperCase()})`);
                      }}
                      className="py-2.5 px-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-display font-bold text-xs rounded cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Shield className="w-3.5 h-3.5" />
                      <span>RANURA 1</span>
                    </button>
                    <button
                      onClick={() => {
                        onEquipWeapon(selectedId, selectedScope, 1);
                        setEquippedMsg(`Equipada en Ranura 2 (${selectedScope.toUpperCase()})`);
                      }}
                      className="py-2.5 px-3 bg-stone-800 hover:bg-stone-700 text-amber-400 border border-amber-500/60 font-display font-bold text-xs rounded cursor-pointer"
                    >
                      RANURA 2
                    </button>
                  </div>
                  {equippedMsg && (
                    <div className="flex items-center justify-center gap-1.5 text-xs font-mono-num text-emerald-400 pt-1">
                      <Check className="w-3.5 h-3.5" />
                      <span>{equippedMsg}</span>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-xs text-stone-400 text-center font-mono-num bg-stone-900/80 border border-stone-800 p-2.5 rounded">
                  Despliega en la zona para equipar cualquier arma desde la Armería o recogerlas por el mapa
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
