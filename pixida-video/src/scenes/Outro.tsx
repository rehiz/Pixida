// Shot 6: logo-shrink-wordmark-lockup. A glowing split ring collapses 5.4x→1 with a 6% brake overshoot,
// heals into Pixida's compass (FaRegCompass, as in the navbar), shifts left, "Pixida" letters slide in,
// tagline fades in as one line. Timeline t over 132f from demos/outro/logo-shrink-wordmark-lockup; then holds.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { CloudBg } from './CloudBg';
import { DesignStage, E, lerp, seg } from '../lib/Motion';
import { C, POPPINS } from '../theme';
import { useFormat } from '../format';

export const OUTRO_DURATION = 200;
const ICON = 30;
const SHIFT = -50; // re-balanced for the 6-letter wordmark so the lockup stays centred
const WORDMARK = 'Pixida';
const NEEDLE = 'M347.94 129.86L203.6 195.83a31.938 31.938 0 0 0-15.77 15.77l-65.97 144.34c-7.61 16.65 9.54 33.81 26.2 26.2l144.34-65.97a31.938 31.938 0 0 0 15.77-15.77l65.97-144.34c7.61-16.66-9.54-33.81-26.2-26.2zm-77.36 148.72c-12.47 12.47-32.69 12.47-45.16 0-12.47-12.470-12.47-32.69 0-45.16 12.47-12.47 32.69-12.47 45.16 0 12.47 12.47 12.47 32.69 0 45.16z';
const RING = 'M248 8C111.03 8 0 119.03 0 256s111.03 248 248 248 248-111.03 248-248S384.97 8 248 8zm0 448c-110.28 0-200-89.72-200-200S137.72 56 248 56s200 89.72 200 200-89.72 200-200 200z';

const arcPath = (r: number, a0: number, a1: number) => {
  const p = (a: number) => [15 + r * Math.cos((a * Math.PI) / 180), 15 + r * Math.sin((a * Math.PI) / 180)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M${x0.toFixed(2)},${y0.toFixed(2)} A${r},${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} 1 ${x1.toFixed(2)},${y1.toFixed(2)}`;
};
const Arcs: React.FC<{ col: string; w: number; blur: number; opacity: number }> = ({ col, w, blur, opacity }) => (
  <g opacity={opacity}>
    {[[-32, 122], [148, 302]].map(([a, b], i) => (
      <path key={i} d={arcPath(13.5, a, b)} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" style={blur ? { filter: `blur(${blur}px)` } : undefined} />
    ))}
  </g>
);

export const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const t = Math.min(1, frame / 131);
  const k = seg(t, 0.02, 0.28, E.inOutCubic);
  const brake = Math.sin(seg(t, 0.26, 0.37) * Math.PI) * 0.06;
  const s = lerp(k, 5.4, 1) * (1 + brake);
  const shift = seg(t, 0.34, 0.47, E.inOutCubic) * SHIFT;
  const heal = seg(t, 0.1, 0.28, E.inOutQuad);

  return (
    <AbsoluteFill style={{ background: C.sky }}>
      <CloudBg drift={frame * 0.4} />
      <DesignStage bg="transparent" raster="zoom" w={useFormat() === 'landscape' ? 480 : 300}>
        <div style={{ position: 'absolute', left: '50%', top: '50%', width: ICON, height: ICON, margin: `${-ICON / 2}px 0 0 ${-ICON / 2}px`, transform: `translateX(${shift}px) scale(${s})` }}>
          <svg viewBox="0 0 30 30" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
            <Arcs col="rgba(14,165,233,.55)" w={5} blur={2.2} opacity={1 - heal} />
            <Arcs col={heal > 0.5 ? C.primary : C.light} w={2.6} blur={0} opacity={1 - heal} />
            {/* healed: the real compass icon */}
            <g opacity={heal} transform="translate(0.5 0) scale(0.0585)">
              <path d={RING} fill={C.primary} />
              <path d={NEEDLE} fill={C.primary} opacity={seg(t, 0.2, 0.32, E.outCubic)} />
            </g>
          </svg>
        </div>
        <div style={{ position: 'absolute', left: 'calc(50% - 22px)', top: '50%', height: ICON, marginTop: -ICON / 2, display: 'flex', alignItems: 'center' }}>
          {[...WORDMARK].map((ch, i) => {
            const lk = seg(t, 0.46 + i * 0.04, 0.46 + i * 0.04 + 0.1, E.outCubic);
            return (
              <span key={i} style={{ color: C.primary, fontFamily: POPPINS, fontWeight: 700, fontSize: 27, lineHeight: 1, letterSpacing: -0.6, opacity: lk, transform: `translateX(${lerp(lk, 8, 0)}px)`, display: 'inline-block' }}>
                {ch}
              </span>
            );
          })}
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 'calc(50% + 26px)', textAlign: 'center', color: C.ink, fontFamily: POPPINS, fontWeight: 600, fontSize: 12, letterSpacing: 1.6, textIndent: 1.6, transform: 'translateX(-2.4px)', // centre under the icon+wordmark lockup, which sits left of frame centre
 opacity: seg(t, 0.72, 0.84, E.outQuad) }}>
          YOUR COMPASS FOR EVERY TRIP.
        </div>
      </DesignStage>
    </AbsoluteFill>
  );
};
