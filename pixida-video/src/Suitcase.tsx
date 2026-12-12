// Copy of client/src/components/Suitcase.js in its "closed" home-page state, with the
// jersey drape driven by a frame progress instead of a CSS animation.
import React from 'react';
import { Easing, interpolate } from 'remotion';

// The app's drape curve: cubic-bezier(0.3, 1.35, 0.5, 1), from opacity 0, translateY(-120) rotate(-14) scaleY(0.7)
const drape = Easing.bezier(0.3, 1.35, 0.5, 1);

const Jersey: React.FC<{ p: number }> = ({ p }) => {
  const e = drape(p);
  const shape = 'M236 212 L262 207 Q302 268 342 207 L368 212 Q362 254 390 272 Q386 330 394 382 Q372 392 350 384 T304 386 T258 384 T210 382 Q218 330 214 272 Q242 254 236 212Z';
  const ty = -120 * (1 - e), rot = -14 * (1 - e), sy = 0.7 + 0.3 * e;
  return (
    <g transform="translate(24 0) rotate(5 302 250)">
      <g transform={`translate(302 230) translate(0 ${ty}) rotate(${rot}) scale(1 ${sy}) translate(-302 -230)`} opacity={interpolate(p, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' })}>
        <path d={shape} transform="translate(5 8)" fill="#082f49" opacity="0.25" />
        <path d="M262 207 Q302 222 342 207 Q302 268 262 207Z" fill="#8f1521" />
        <path d={shape} fill="#d3212f" />
        <path d="M214 272 L230 262 Q236 325 228 386 L210 382 Q218 330 214 272ZM390 272 L374 262 Q368 325 376 388 L394 382 Q386 330 390 272Z" fill="#ffffff" />
        <path d="M262 207 Q302 268 342 207M236 212 Q242 254 214 272M368 212 Q362 254 390 272" fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
        <path d="M238 250 Q302 262 366 250" fill="none" stroke="#082f49" strokeWidth="5" opacity="0.14" />
        <path d="M258 290 Q252 340 258 382M348 296 Q354 340 350 382" fill="none" stroke="#082f49" strokeWidth="5" strokeLinecap="round" opacity="0.14" />
        <text x="302" y="354" textAnchor="middle" fontSize="80" fontWeight="700" fill="#ffffff" fontFamily="Poppins, sans-serif">94</text>
      </g>
    </g>
  );
};

/** jersey: 0..1 drape progress (null hides it). sticker: airport code, or the compass when null. */
export const Suitcase: React.FC<{ jersey: number | null; sticker: string | null; style?: React.CSSProperties }> = ({ jersey, sticker, style }) => (
  <svg viewBox="0 0 480 430" style={{ overflow: 'visible', ...style }}>
    <ellipse cx="240" cy="412" rx="212" ry="13" fill="#082f49" opacity="0.14" />
    {/* Lid, closed: scaleY(0.14) about (240, 252); lining hidden */}
    <g transform="translate(0 252) scale(1 0.14) translate(0 -252)">
      <rect x="48" y="36" width="384" height="216" rx="30" fill="#075985" />
    </g>
    <rect x="44" y="244" width="392" height="40" rx="10" fill="#0b4168" />
    <rect x="80" y="396" width="36" height="18" rx="8" fill="#082f49" />
    <rect x="364" y="396" width="36" height="18" rx="8" fill="#082f49" />
    <path d="M40 260 a8 8 0 0 1 8 -8 H432 a8 8 0 0 1 8 8 V374 a30 30 0 0 1 -30 30 H70 a30 30 0 0 1 -30 -30Z" fill="#0369a1" />
    <path d="M40 260 a8 8 0 0 1 8 -8 H432 a8 8 0 0 1 8 8 V266 H40Z" fill="#075985" />
    <path d="M60 284V384M420 284V384" stroke="#075985" strokeWidth="5" strokeLinecap="round" />
    <rect x="138" y="254" width="32" height="30" rx="6" fill="#f5b840" />
    <rect x="310" y="254" width="32" height="30" rx="6" fill="#f5b840" />
    <rect x="194" y="290" width="92" height="30" rx="15" fill="none" stroke="#082f49" strokeWidth="10" />
    <g transform="rotate(-10 114 346)">
      {sticker ? (
        <>
          <rect x="70" y="318" width="116" height="56" rx="10" fill="#ffffff" />
          <text x="128" y="361" textAnchor="middle" fontSize="42" fontWeight="600" fill="#0369a1" fontFamily="Poppins, sans-serif">{sticker}</text>
        </>
      ) : (
        <>
          <circle cx="114" cy="346" r="30" fill="#ffffff" />
          <circle cx="114" cy="346" r="20" fill="none" stroke="#0369a1" strokeWidth="4" />
          <path d="M124 336 L118 350 L104 356 L110 342Z" fill="#0369a1" />
        </>
      )}
    </g>
    {jersey !== null && <Jersey p={jersey} />}
  </svg>
);
