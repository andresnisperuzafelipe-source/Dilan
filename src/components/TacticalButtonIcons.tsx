import React from 'react';
import { ScopeType } from '../types/game';

interface IconProps {
  className?: string;
}

/** Running soldier silhouette holding a rifle (Correr) */
export const RunningSoldierIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* Head & helmet/cap */}
    <circle cx="30" cy="14" r="5" fill="currentColor" />
    <path d="M25 12.5 C27 9.5 34 9.5 36.5 12.5 L38 14 L25 14 Z" fill="currentColor" />
    {/* Torso leaning forward */}
    <path
      d="M27 20 L35 21 L33 36 L24 35 Z"
      fill="currentColor"
    />
    {/* Rifle held across chest */}
    <path
      d="M20 26 L49 23 L50 25.5 L42 26.5 L40 29 L35 29 L33 27 L20 28.5 Z"
      fill="currentColor"
    />
    {/* Leading arm */}
    <path
      d="M32 22 L40 26 L38 29 L30 25 Z"
      fill="currentColor"
    />
    {/* Trailing arm */}
    <path
      d="M27 21 L20 28 L23 30 L29 24 Z"
      fill="currentColor"
    />
    {/* Front leg striding */}
    <path
      d="M31 35 L42 42 L48 52 L43 54 L37 44 L28 38 Z"
      fill="currentColor"
    />
    {/* Back leg pushing off */}
    <path
      d="M25 34 L18 44 L11 49 L14 53 L22 47 L29 37 Z"
      fill="currentColor"
    />
  </svg>
);

/** Diagonal bullet with kinetic muzzle/impact splash wings (Disparar) */
export const BulletSplashIcon: React.FC<IconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* Kinetic splash wings behind bullet */}
    <path
      d="M29 45 L24 53 L31 48 L36 56 L38 46 L48 49 L41 40 L53 38 L42 33 L49 25 L39 29"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinejoin="round"
      fill="currentColor"
      fillOpacity="0.28"
    />
    {/* Angled Cartridge Body */}
    <g transform="rotate(-45 31 31)">
      {/* Bullet tip */}
      <path
        d="M25 18 C25 10 31 5 31 5 C31 5 37 10 37 18 Z"
        fill="currentColor"
      />
      {/* Casing body */}
      <rect x="24.5" y="19.5" width="13" height="23" rx="1.5" fill="currentColor" />
      {/* Extractor groove */}
      <rect x="26" y="43.5" width="10" height="2.2" fill="currentColor" />
      {/* Rim base */}
      <rect x="24" y="46.5" width="14" height="3.2" rx="1" fill="currentColor" />
      {/* Specular highlight stripe */}
      <rect x="27.5" y="22" width="2.2" height="18" rx="1" fill="#0c0a09" fillOpacity="0.45" />
    </g>
  </svg>
);

/** Leaping soldier silhouette holding rifle (Saltar) */
export const JumpingSoldierIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* Head & cap */}
    <circle cx="33" cy="13" r="4.8" fill="currentColor" />
    <path d="M27 12 L39 11 L37 14 L28 14 Z" fill="currentColor" />
    {/* Torso */}
    <path d="M28 19 L37 20 L35 34 L26 33 Z" fill="currentColor" />
    {/* Rifle */}
    <path
      d="M15 24 L47 26 L47 28.5 L34 28 L32 30.5 L26 29.5 L26 27.5 L15 26.5 Z"
      fill="currentColor"
    />
    {/* Raised front knee */}
    <path
      d="M34 33 L45 36 L43 47 L38 47 L39 39 L30 37 Z"
      fill="currentColor"
    />
    {/* Tucked rear leg */}
    <path
      d="M27 33 L21 42 L26 51 L21 53 L15 43 L22 33 Z"
      fill="currentColor"
    />
  </svg>
);

/** Kneeling / crouching soldier aiming rifle (Agacharse) */
export const CrouchingSoldierIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* Head */}
    <circle cx="31" cy="16" r="4.8" fill="currentColor" />
    <path d="M26 14.5 C28 11.5 34 11.5 36.5 14.5 Z" fill="currentColor" />
    {/* Hunched Torso */}
    <path d="M26 22 L35 23 L33 38 L23 36 Z" fill="currentColor" />
    {/* Aimed Rifle */}
    <path
      d="M14 24 L52 24 L52 26.5 L39 26.5 L37 29.5 L32 29.5 L30 27 L14 27 Z"
      fill="currentColor"
    />
    {/* Arms supporting rifle */}
    <path d="M32 23 L41 25 L40 28 L30 26 Z" fill="currentColor" />
    {/* Forward bent knee */}
    <path d="M31 36 L43 38 L44 51 L38 51 L38 42 L28 40 Z" fill="currentColor" />
    {/* Rear kneeling leg */}
    <path d="M24 36 L19 46 L27 51 L25 54 L14 48 L19 36 Z" fill="currentColor" />
  </svg>
);

/** Prone soldier lying flat aiming rifle (Acostarse) */
export const ProneSoldierIcon: React.FC<IconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* Head */}
    <circle cx="43" cy="26" r="4.4" fill="currentColor" />
    {/* Aimed Rifle */}
    <path
      d="M36 28 L57 28 L57 30 L49 30 L47 33 L44 33 L43 30.5 L36 30.5 Z"
      fill="currentColor"
    />
    {/* Arms propped */}
    <path d="M39 30 L47 34 L45 38 L37 33 Z" fill="currentColor" />
    {/* Flat torso & legs */}
    <path
      d="M8 38 L22 33 L40 31 L41 37 L25 40 L10 43 Z"
      fill="currentColor"
    />
    {/* Boot */}
    <path d="M7 38 L12 37 L13 43 L7 43 Z" fill="currentColor" />
  </svg>
);

/** Corner-bracketed tactical reticle (Mira ADS) */
export const TacticalScopeAimIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* 4 corner brackets */}
    <path d="M12 22 V12 H22" stroke="currentColor" strokeWidth="3" strokeLinecap="square" />
    <path d="M42 12 H52 V22" stroke="currentColor" strokeWidth="3" strokeLinecap="square" />
    <path d="M52 42 V52 H42" stroke="currentColor" strokeWidth="3" strokeLinecap="square" />
    <path d="M22 52 H12 V42" stroke="currentColor" strokeWidth="3" strokeLinecap="square" />
    {/* Outer precision ring */}
    <circle cx="32" cy="32" r="14" stroke="currentColor" strokeWidth="2.4" />
    {/* Crosshair axes */}
    <line x1="12" y1="32" x2="25" y2="32" stroke="currentColor" strokeWidth="2.4" />
    <line x1="39" y1="32" x2="52" y2="32" stroke="currentColor" strokeWidth="2.4" />
    <line x1="32" y1="12" x2="32" y2="25" stroke="currentColor" strokeWidth="2.4" />
    <line x1="32" y1="39" x2="32" y2="52" stroke="currentColor" strokeWidth="2.4" />
    {/* Center dot */}
    <circle cx="32" cy="32" r="2.8" fill="currentColor" />
  </svg>
);

/** Pistol / weapon with curved swap/reload arrows (Cambiar Arma / Recargar) */
export const WeaponSwapIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* Pistol silhouette */}
    <path
      d="M17 24 H47 V31 H36 L34 34 H28 L25 46 H18 L22 31 H17 Z"
      fill="currentColor"
    />
    {/* Trigger guard */}
    <path d="M29 31 H35 L33 36 H28" stroke="currentColor" strokeWidth="2" />
    {/* Curved arrows */}
    <path
      d="M15 20 C21 10 38 9 47 17"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
    <polygon points="49,19 48,11 41,17" fill="currentColor" />
    <path
      d="M49 43 C43 53 26 54 17 46"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
    <polygon points="15,44 16,52 23,46" fill="currentColor" />
  </svg>
);

/** Magazine reload icon (Recargar) */
export const ReloadMagIcon: React.FC<IconProps> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* Curved rifle magazine */}
    <path
      d="M26 20 L38 20 L36 35 L39 44 L29 47 L25 36 Z"
      fill="currentColor"
    />
    {/* Circular reload arrow */}
    <path
      d="M16 32 A16 16 0 1 1 32 48"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <polygon points="12,26 21,29 15,36" fill="currentColor" />
  </svg>
);

/** Tactical Backpack silhouette (Mochila) */
export const BackpackSvgIcon: React.FC<IconProps> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* Top handle */}
    <path d="M25 14 C25 9 39 9 39 14" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
    {/* Main pack body */}
    <rect x="17" y="15" width="30" height="36" rx="7" fill="currentColor" />
    {/* Top flap line */}
    <path d="M17 26 Q32 30 47 26" stroke="#0c0a09" strokeWidth="2.2" strokeOpacity="0.55" />
    {/* Front pouch */}
    <rect x="22" y="32" width="20" height="14" rx="3" fill="#0c0a09" fillOpacity="0.32" stroke="currentColor" strokeWidth="1.6" />
    {/* Buckle straps */}
    <rect x="23" y="23" width="3.5" height="6" rx="1" fill="#0c0a09" fillOpacity="0.6" />
    <rect x="37.5" y="23" width="3.5" height="6" rx="1" fill="#0c0a09" fillOpacity="0.6" />
  </svg>
);

/** Tactical Medkit case with medical cross (Botiquín) */
export const MedkitSvgIcon: React.FC<IconProps> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path d="M24 18 V14 H40 V18" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
    <rect x="13" y="18" width="38" height="30" rx="5" fill="currentColor" />
    {/* Cutout cross */}
    <rect x="29" y="24" width="6" height="18" rx="1" fill="#0c0a09" fillOpacity="0.75" />
    <rect x="23" y="30" width="18" height="6" rx="1" fill="#0c0a09" fillOpacity="0.75" />
  </svg>
);

/** Scope multiplier badge icon (Mira 2X / 4X / 8X) */
export const ScopeZoomSvgIcon: React.FC<IconProps & { scope?: ScopeType }> = ({
  className = 'w-7 h-7',
  scope = '2x',
}) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <circle cx="32" cy="30" r="18" stroke="currentColor" strokeWidth="2.6" />
    <circle cx="32" cy="30" r="13" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.5" />
    <line x1="10" y1="30" x2="23" y2="30" stroke="currentColor" strokeWidth="2.2" />
    <line x1="41" y1="30" x2="54" y2="30" stroke="currentColor" strokeWidth="2.2" />
    <line x1="32" y1="8" x2="32" y2="21" stroke="currentColor" strokeWidth="2.2" />
    <line x1="32" y1="39" x2="32" y2="52" stroke="currentColor" strokeWidth="2.2" />
    <circle cx="32" cy="30" r="2.2" fill="currentColor" />
    <text
      x="32"
      y="59"
      textAnchor="middle"
      fill="currentColor"
      fontSize="11"
      fontWeight="800"
      fontFamily="monospace"
    >
      {scope === 'iron' ? '1X' : scope.toUpperCase()}
    </text>
  </svg>
);

/** Diagonal explosive rocket / missile icon (Misil / Cañón de tanque) */
export const MissileSvgIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <g transform="rotate(-45 32 32)">
      {/* Rocket warhead cone */}
      <path d="M26 16 C26 9 32 4 32 4 C32 4 38 9 38 16 Z" fill="currentColor" />
      {/* Missile fuselage */}
      <rect x="26" y="17" width="12" height="23" rx="1.5" fill="currentColor" />
      {/* Stabilizer fins */}
      <path d="M26 32 L18 42 L26 40 Z" fill="currentColor" />
      <path d="M38 32 L46 42 L38 40 Z" fill="currentColor" />
      {/* Exhaust thrust flames */}
      <path d="M28 42 L32 56 L36 42 Z" fill="currentColor" fillOpacity="0.65" />
    </g>
  </svg>
);

/** Tactical quadcopter combat drone icon (Dron) */
export const DroneSvgIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* Arms */}
    <line x1="16" y1="22" x2="48" y2="42" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
    <line x1="48" y1="22" x2="16" y2="42" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
    {/* Rotor discs */}
    <ellipse cx="15" cy="21" rx="9" ry="3.2" stroke="currentColor" strokeWidth="2.2" />
    <ellipse cx="49" cy="21" rx="9" ry="3.2" stroke="currentColor" strokeWidth="2.2" />
    <ellipse cx="15" cy="43" rx="9" ry="3.2" stroke="currentColor" strokeWidth="2.2" />
    <ellipse cx="49" cy="43" rx="9" ry="3.2" stroke="currentColor" strokeWidth="2.2" />
    {/* Body & Gimbal camera */}
    <rect x="25" y="25" width="14" height="14" rx="4" fill="currentColor" />
    <circle cx="32" cy="39" r="3.4" fill="#0c0a09" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

/** Vehicle / Aircraft boarding & disembarking icon (Subir / Bajar) */
export const VehicleEntrySvgIcon: React.FC<IconProps> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* Armored vehicle / cockpit outline */}
    <path
      d="M12 36 L17 24 H42 L52 33 V44 H45 C45 47 42.5 49.5 39.5 49.5 C36.5 49.5 34 47 34 44 H24 C24 47 21.5 49.5 18.5 49.5 C15.5 49.5 13 47 13 44 H12 Z"
      fill="currentColor"
    />
    {/* Windshield cutout */}
    <path d="M21 27 H38 L44 33 H18 Z" fill="#0c0a09" fillOpacity="0.65" />
    {/* Up/down boarding arrow */}
    <path d="M32 10 V20 M27 15 L32 10 L37 15" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

