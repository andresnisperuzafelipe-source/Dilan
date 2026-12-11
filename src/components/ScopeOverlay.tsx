import React from 'react';
import { ScopeType } from '../types/game';

interface ScopeOverlayProps {
  scope: ScopeType;
}

export const ScopeOverlay: React.FC<ScopeOverlayProps> = ({ scope }) => {
  if (scope === 'iron') return null;

  if (scope === '2x') {
    return (
      <div className="fixed inset-0 z-10 pointer-events-none flex items-center justify-center overflow-hidden">
        {/* Soft peripheral vignette keeping surrounding 3D world visible just like 2x optics */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at center, transparent 22%, rgba(8, 10, 14, 0.34) 44%, rgba(5, 7, 10, 0.65) 100%)',
          }}
        />

        <svg
          viewBox="0 0 600 600"
          className="relative z-10 w-[min(86vw,82vh)] h-[min(86vw,82vh)]"
        >
          <defs>
            <radialGradient id="scope2xBezel" cx="50%" cy="50%" r="50%">
              <stop offset="68%" stopColor="#1c2026" />
              <stop offset="82%" stopColor="#12151a" />
              <stop offset="93%" stopColor="#2b313a" />
              <stop offset="100%" stopColor="#090b0e" />
            </radialGradient>
            <radialGradient id="scope2xGlass" cx="45%" cy="42%" r="55%">
              <stop offset="0%" stopColor="rgba(34,211,238,0.03)" />
              <stop offset="80%" stopColor="rgba(12,18,28,0.06)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.42)" />
            </radialGradient>
            <mask id="scope2xAperture">
              <rect x="0" y="0" width="600" height="600" fill="white" />
              <circle cx="300" cy="300" r="158" fill="black" />
            </mask>
          </defs>

          {/* Top Elevation Turret Knob */}
          <g transform="translate(300, 62)">
            <rect x="-46" y="-12" width="92" height="38" rx="6" fill="#181b20" stroke="#374151" strokeWidth="2" />
            <rect x="-52" y="-22" width="104" height="18" rx="4" fill="#272c35" stroke="#4b5563" strokeWidth="1.5" />
            {[-38, -28, -18, -8, 2, 12, 22, 32, 42].map((kx) => (
              <line key={kx} x1={kx} y1="-21" x2={kx} y2="-5" stroke="#111317" strokeWidth="2" />
            ))}
          </g>

          {/* Right Windage Turret Knob */}
          <g transform="translate(534, 300)">
            <rect x="-24" y="-44" width="38" height="88" rx="6" fill="#181b20" stroke="#374151" strokeWidth="2" />
            <rect x="4" y="-50" width="18" height="100" rx="4" fill="#272c35" stroke="#4b5563" strokeWidth="1.5" />
            {[-36, -26, -16, -6, 4, 14, 24, 34].map((ky) => (
              <line key={ky} x1="5" y1={ky} x2="21" y2={ky} stroke="#111317" strokeWidth="2" />
            ))}
          </g>

          {/* Bottom Rail Mount Bracket */}
          <path
            d="M 218 504 L 245 480 L 355 480 L 382 504 L 372 536 L 228 536 Z"
            fill="#14171c"
            stroke="#334155"
            strokeWidth="2.5"
          />

          {/* Metallic Scope Housing Body (masked center aperture) */}
          <g mask="url(#scope2xAperture)">
            <circle cx="300" cy="300" r="222" fill="url(#scope2xBezel)" stroke="#0d1014" strokeWidth="6" />
            <circle cx="300" cy="300" r="196" fill="none" stroke="#3b424d" strokeWidth="2" opacity="0.65" />
            <circle cx="300" cy="300" r="176" fill="none" stroke="#0b0d11" strokeWidth="5" />
          </g>

          {/* Inner Ocular Lip & Glass Reflection */}
          <circle cx="300" cy="300" r="158" fill="url(#scope2xGlass)" stroke="#1e242d" strokeWidth="6" />
          <circle cx="300" cy="300" r="153" fill="none" stroke="#475569" strokeWidth="1.2" opacity="0.55" />

          {/* Glowing Cyan 2X Tactical Ring + Center Dot Reticle */}
          <circle cx="300" cy="300" r="16" fill="none" stroke="#22d3ee" strokeWidth="2.5" opacity="0.45" />
          <circle cx="300" cy="300" r="13.5" fill="none" stroke="#67e8f9" strokeWidth="2" />
          <circle cx="300" cy="300" r="3.4" fill="#22d3ee" />
          <circle cx="300" cy="300" r="1.4" fill="#ecfeff" />

          {/* Subtle 2X Zoom Badge inside lower lens */}
          <text
            x="300"
            y="436"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="13"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="bold"
            letterSpacing="2"
          >
            2X OPTIC
          </text>
        </svg>
      </div>
    );
  }

  if (scope === '4x') {
    return (
      <div className="fixed inset-0 z-10 pointer-events-none flex items-center justify-center overflow-hidden">
        {/* Soft peripheral darkening outside the 4x armored scope */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at center, transparent 24%, rgba(8, 10, 14, 0.45) 46%, rgba(4, 6, 9, 0.78) 100%)',
          }}
        />

        <svg
          viewBox="0 0 620 620"
          className="relative z-10 w-[min(90vw,86vh)] h-[min(90vw,86vh)]"
        >
          <defs>
            <radialGradient id="scope4xHousing" cx="50%" cy="50%" r="50%">
              <stop offset="68%" stopColor="#161a21" />
              <stop offset="84%" stopColor="#1f252e" />
              <stop offset="94%" stopColor="#2c333f" />
              <stop offset="100%" stopColor="#0a0c10" />
            </radialGradient>
            <radialGradient id="scope4xGlass" cx="46%" cy="44%" r="54%">
              <stop offset="0%" stopColor="rgba(34,211,238,0.03)" />
              <stop offset="82%" stopColor="rgba(8,14,22,0.08)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.48)" />
            </radialGradient>
            <mask id="scope4xAperture">
              <rect x="0" y="0" width="620" height="620" fill="white" />
              <circle cx="310" cy="310" r="168" fill="black" />
            </mask>
          </defs>

          {/* Top Armored ACOG Fiber/Turret Hood */}
          <path
            d="M 248 76 L 262 56 L 358 56 L 372 76 L 372 104 L 248 104 Z"
            fill="#171b22"
            stroke="#3b4351"
            strokeWidth="2"
          />
          <rect x="285" y="64" width="50" height="10" rx="2" fill="#0e7490" opacity="0.7" />

          {/* Right Side Adjustment Boss + Mounting Bolts */}
          <path
            d="M 526 245 L 552 258 L 552 362 L 526 375 Z"
            fill="#181c23"
            stroke="#3b4351"
            strokeWidth="2"
          />
          <circle cx="539" cy="272" r="5" fill="#2d3440" stroke="#64748b" strokeWidth="1.2" />
          <circle cx="539" cy="348" r="5" fill="#2d3440" stroke="#64748b" strokeWidth="1.2" />

          {/* Bottom Picatinny Mount Saddle */}
          <path
            d="M 228 518 L 252 486 L 368 486 L 392 518 L 382 554 L 238 554 Z"
            fill="#14181e"
            stroke="#334155"
            strokeWidth="2.5"
          />

          {/* Armored 4x Outer Bezel */}
          <g mask="url(#scope4xAperture)">
            <circle cx="310" cy="310" r="234" fill="url(#scope4xHousing)" stroke="#0c0f14" strokeWidth="6" />
            {/* Signature copper/amber inner trim ring matching 4x screenshot */}
            <circle cx="310" cy="310" r="186" fill="none" stroke="#c2593f" strokeWidth="3.5" opacity="0.85" />
            <circle cx="310" cy="310" r="179" fill="none" stroke="#0a0c10" strokeWidth="5" />
            {/* Side screw lugs */}
            <circle cx="106" cy="310" r="9" fill="#1e242c" stroke="#475569" strokeWidth="1.5" />
            <circle cx="514" cy="310" r="9" fill="#1e242c" stroke="#475569" strokeWidth="1.5" />
          </g>

          {/* Clear 4x Lens */}
          <circle cx="310" cy="310" r="168" fill="url(#scope4xGlass)" stroke="#1b212a" strokeWidth="6" />

          {/* 4x BDC Military Crosshair + Mil-Dot Hairlines */}
          <line x1="158" y1="310" x2="274" y2="310" stroke="#18181b" strokeWidth="1.8" opacity="0.82" />
          <line x1="346" y1="310" x2="462" y2="310" stroke="#18181b" strokeWidth="1.8" opacity="0.82" />
          <line x1="310" y1="336" x2="310" y2="462" stroke="#18181b" strokeWidth="1.8" opacity="0.82" />
          <line x1="310" y1="168" x2="310" y2="278" stroke="#18181b" strokeWidth="1.2" opacity="0.45" />

          {/* Horizontal windage tick marks */}
          {[-108, -92, -76, -60, -44, 44, 60, 76, 92, 108].map((dx) => (
            <line
              key={dx}
              x1={310 + dx}
              y1="304"
              x2={310 + dx}
              y2="316"
              stroke="#0f172a"
              strokeWidth="1.6"
              opacity="0.8"
            />
          ))}

          {/* BDC Elevation Drop Ticks */}
          {[344, 364, 388, 416].map((yPos, idx) => {
            const halfW = 10 - idx * 1.5;
            return (
              <line
                key={yPos}
                x1={310 - halfW}
                y1={yPos}
                x2={310 + halfW}
                y2={yPos}
                stroke="#0f172a"
                strokeWidth="1.8"
                opacity="0.85"
              />
            );
          })}

          {/* Glowing Cyan ACOG Chevron Center Reticle (matching Screenshot 1) */}
          <path
            d="M 310 301 L 320 315 L 315 315 L 310 308 L 305 315 L 300 315 Z"
            fill="#22d3ee"
            stroke="#cffafe"
            strokeWidth="0.6"
          />
          <path
            d="M 310 319 L 316 327 L 313 327 L 310 323 L 307 327 L 304 327 Z"
            fill="#22d3ee"
            opacity="0.85"
          />

          <text
            x="310"
            y="452"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="13"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="bold"
            letterSpacing="2"
          >
            4X ACOG
          </text>
        </svg>
      </div>
    );
  }

  // 8X Precision Sniper Scope ("Mira Francotirador")
  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex items-center justify-center overflow-hidden">
      {/* Deep tactical sniper peripheral vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at center, transparent 27%, rgba(4, 6, 9, 0.94) 30%, rgba(2, 3, 5, 0.99) 100%)',
        }}
      />

      <svg
        viewBox="0 0 640 640"
        className="relative z-10 w-[min(94vw,90vh)] h-[min(94vw,90vh)]"
      >
        <defs>
          <radialGradient id="scope8xBezel" cx="50%" cy="50%" r="50%">
            <stop offset="76%" stopColor="#14171c" />
            <stop offset="88%" stopColor="#232933" />
            <stop offset="100%" stopColor="#07090c" />
          </radialGradient>
          <mask id="scope8xAperture">
            <rect x="0" y="0" width="640" height="640" fill="white" />
            <circle cx="320" cy="320" r="218" fill="black" />
          </mask>
        </defs>

        {/* Sniper Elevation & Windage Turret Silhouettes */}
        <rect x="282" y="34" width="76" height="30" rx="5" fill="#181b21" stroke="#374151" strokeWidth="2" />
        <rect x="576" y="282" width="30" height="76" rx="5" fill="#181b21" stroke="#374151" strokeWidth="2" />
        <rect x="34" y="288" width="28" height="64" rx="5" fill="#181b21" stroke="#374151" strokeWidth="2" />

        {/* Outer Heavy Ocular Tube */}
        <g mask="url(#scope8xAperture)">
          <circle cx="320" cy="320" r="270" fill="url(#scope8xBezel)" stroke="#090b0f" strokeWidth="6" />
          <circle cx="320" cy="320" r="236" fill="none" stroke="#38bdf8" strokeWidth="1.5" opacity="0.35" />
        </g>

        <circle cx="320" cy="320" r="218" fill="none" stroke="#181d25" strokeWidth="6" />

        {/* Precision Sniper Hairlines + Heavy Outer Posts */}
        <line x1="102" y1="320" x2="188" y2="320" stroke="#09090b" strokeWidth="5.5" />
        <line x1="452" y1="320" x2="538" y2="320" stroke="#09090b" strokeWidth="5.5" />
        <line x1="320" y1="102" x2="320" y2="188" stroke="#09090b" strokeWidth="5.5" />
        <line x1="320" y1="452" x2="320" y2="538" stroke="#09090b" strokeWidth="5.5" />

        <line x1="188" y1="320" x2="452" y2="320" stroke="#09090b" strokeWidth="1.4" opacity="0.88" />
        <line x1="320" y1="188" x2="320" y2="452" stroke="#09090b" strokeWidth="1.4" opacity="0.88" />

        {/* Mil-Dot Rangefinder Ticks */}
        {[-120, -96, -72, -48, -24, 24, 48, 72, 96, 120].map((off) => (
          <React.Fragment key={off}>
            <line x1={320 + off} y1="314" x2={320 + off} y2="326" stroke="#09090b" strokeWidth="1.5" />
            <line x1="314" y1={320 + off} x2="326" y2={320 + off} stroke="#09090b" strokeWidth="1.5" />
          </React.Fragment>
        ))}

        {/* Stadiametric Rangefinder Scale (lower left) */}
        <path
          d="M 190 420 L 245 420 M 190 420 L 190 412 M 212 420 L 212 406 M 234 420 L 234 398"
          stroke="#09090b"
          strokeWidth="1.4"
          opacity="0.75"
        />

        {/* Illuminated Center Aiming Dot */}
        <circle cx="320" cy="320" r="3.6" fill="#ef4444" />
        <circle cx="320" cy="320" r="1.4" fill="#fef2f2" />

        <text
          x="320"
          y="502"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="12"
          fontFamily="JetBrains Mono, monospace"
          fontWeight="bold"
          letterSpacing="2"
        >
          8X FRANCOTIRADOR · MIL-DOT
        </text>
      </svg>
    </div>
  );
};
