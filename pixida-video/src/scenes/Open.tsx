// Shot 1: letterspace-materialize. All letters of PIXIDA start and finish drawing on the same frame,
// over Pixida's own cloud backdrop. Timings from demos/opening/letterspace-materialize (START 16, DUR 52).
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { CloudBg } from './CloudBg';
import { C } from '../theme';
import { useFormat } from '../format';

// 78x64 skeleton glyphs; P and A from the demo's glyph set, I/X/D drawn to match
const GLYPHS: Record<string, string> = {
  P: 'M 12 59 L 12 5 L 44 5 C 64 5, 64 32, 44 32 L 12 32',
  I: 'M 39 5 L 39 59',
  X: 'M 12 5 L 66 59 M 66 5 L 12 59',
  D: 'M 12 5 L 12 59 L 34 59 C 74 59, 74 5, 34 5 L 12 5',
  A: 'M 7 59 L 39 5 L 71 59 M 17 41 L 61 41',
};
const WORD = 'PIXIDA';
const START = 16;
const DUR = 52;

export const Open: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [START, START + DUR], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const doneGlow = interpolate(frame, [START + DUR, START + DUR + 8], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const glowAmt = p >= 1 ? doneGlow : p > 0.7 ? (p - 0.7) / 0.3 : 0;

  const tall = useFormat() !== 'landscape';
  return (
    <AbsoluteFill style={{ background: C.sky, alignItems: 'center', justifyContent: 'center' }}>
      <CloudBg drift={interpolate(frame, [0, 100], [0, 60])} />
      <div style={{ position: 'relative', display: 'flex', gap: 69, alignItems: 'center', transform: tall ? 'scale(0.86)' : undefined }}>
        {WORD.split('').map((ch, i) => (
          <svg key={i} width={117} height={96} viewBox="0 0 78 64" style={{ overflow: 'visible', display: 'block' }}>
            {p > 0 && (
              <path
                d={GLYPHS[ch]}
                fill="none"
                stroke={C.ink}
                strokeWidth={5.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - e}
                style={{ filter: `drop-shadow(0 0 ${6 + glowAmt * 10}px rgba(14,165,233,${0.25 + glowAmt * 0.35}))` }}
              />
            )}
          </svg>
        ))}
      </div>
    </AbsoluteFill>
  );
};
