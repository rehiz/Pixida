// Shot 4: panel-grid-moves · C comic-panel-split. The Destination tab, full for 20f, then three
// slanted panels of the same page (1x events / 1.9x weather / 2.6x Warmoesbrug + Old Church), 2f apart;
// the third panel's edge expands to fill the frame. Numbers from demos/rhythm/panel-grid-moves/ComicPanelSplit.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, interpolate, Easing } from 'remotion';
import { C } from '../theme';
import { useFormat, tex, PHONE_W, PHONE_Z } from '../format';
import phoneLayout from '../layout-phone.json';
import { CloudBg } from './CloudBg';

export const DESTINATION_DURATION = 120;
const SPLIT = 20, POP = 3, STAGGER = 2, HOLD_END = 45, EXPAND_END = 57;
const outCubic = Easing.out(Easing.cubic);

const Page: React.FC = () => <Img src={staticFile('textures/destination.png')} style={{ width: 1920, height: 1080, display: 'block' }} />;

// Focus points on the page (CSS px)
const WEATHER = { x: 520, y: 318 };
const SIGHT = { x: 1480, y: 860 }; // Warmoesbrug + Old Church tiles

export const Destination: React.FC = () => (useFormat() === 'landscape' ? <Wide /> : <Tall />);

const Wide: React.FC = () => {
  const frame = useCurrentFrame();

  if (frame >= EXPAND_END) {
    // Unmasked close-up, same values as the last expand frame, then true stillness (card: ≥40f)
    const s = 2.6;
    return (
      <AbsoluteFill style={{ background: C.sky, overflow: 'hidden' }}>
        <div style={{ width: 1920, height: 1080, transform: `translate(${960 - SIGHT.x}px, ${540 - SIGHT.y}px) scale(${s})`, transformOrigin: `${SIGHT.x}px ${SIGHT.y}px` }}>
          <Page />
        </div>
      </AbsoluteFill>
    );
  }
  if (frame < SPLIT) {
    return <AbsoluteFill style={{ background: C.sky }}><Page /></AbsoluteFill>;
  }

  const push = interpolate(frame, [SPLIT + 2 * STAGGER + POP, HOLD_END], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ex = interpolate(frame, [HOLD_END, EXPAND_END], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: outCubic });
  const e3Top = 1410 + ex * (-60 - 1410);
  const e3Bot = 1180 + ex * (-290 - 1180);

  const panels = [
    { clip: 'polygon(0px 0px, 745px 0px, 515px 1080px, 0px 1080px)', cX: 315, ox: 960, oy: 540, s: 1 + push * 0.03, tx: 0, ty: 0, z: 1 },
    { clip: 'polygon(755px 0px, 1400px 0px, 1170px 1080px, 525px 1080px)', cX: 962, ox: WEATHER.x, oy: WEATHER.y, s: 1.9 + push * 0.055, tx: 962 - WEATHER.x, ty: 540 - WEATHER.y, z: 1 },
    { clip: `polygon(${e3Top}px 0px, 1920px 0px, 1920px 1080px, ${e3Bot}px 1080px)`, cX: 1607, ox: SIGHT.x, oy: SIGHT.y, s: 2.6 + push * 0.08 * (1 - ex), tx: (1607 - SIGHT.x) + ex * ((960 - SIGHT.x) - (1607 - SIGHT.x)), ty: 540 - SIGHT.y, z: 3 },
  ];

  const seam1O = Math.min(
    interpolate(frame, [SPLIT + STAGGER, SPLIT + STAGGER + 2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
    interpolate(frame, [HOLD_END, HOLD_END + 3], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
  );
  const seam2O = Math.min(
    interpolate(frame, [SPLIT + 2 * STAGGER, SPLIT + 2 * STAGGER + 2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
    interpolate(frame, [EXPAND_END - 4, EXPAND_END], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
  );

  return (
    <AbsoluteFill style={{ background: '#ffffff' }}>
      {panels.map((p, i) => {
        const start = SPLIT + i * STAGGER;
        if (frame < start) return null;
        const pop = interpolate(frame, [start, start + POP], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: outCubic });
        const pulse = 0.3 * (1 - pop);
        return (
          <div key={i} style={{ position: 'absolute', inset: 0, zIndex: p.z, clipPath: p.clip, transform: `scale(${1.06 - 0.06 * pop})`, transformOrigin: `${p.cX}px 540px`, background: C.sky }}>
            <div style={{ width: 1920, height: 1080, transform: `translate(${p.tx}px, ${p.ty}px) scale(${p.s})`, transformOrigin: `${p.ox}px ${p.oy}px` }}>
              <Page />
            </div>
            {pulse > 0.005 && <div style={{ position: 'absolute', inset: 0, background: `rgba(8,47,73,${pulse})` }} />}
          </div>
        );
      })}
      {/* White seam with ink edges (the comic-panel signature), in Pixida's ink */}
      {(seam1O > 0.005 || seam2O > 0.005) && (
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, zIndex: 5 }}>
          {seam1O > 0.005 && (
            <g opacity={seam1O}>
              <line x1={750} y1={-10} x2={520} y2={1090} stroke={C.ink} strokeWidth={16} />
              <line x1={750} y1={-10} x2={520} y2={1090} stroke="#ffffff" strokeWidth={10} />
            </g>
          )}
          {seam2O > 0.005 && (
            <g opacity={seam2O}>
              <line x1={e3Top - 5} y1={-10} x2={e3Bot - 5} y2={1090} stroke={C.ink} strokeWidth={16} />
              <line x1={e3Top - 5} y1={-10} x2={e3Bot - 5} y2={1090} stroke="#ffffff" strokeWidth={10} />
            </g>
          )}
        </svg>
      )}
    </AbsoluteFill>
  );
};

// 9:16 (1080×1920): the same comic split turned on its side — three slanted horizontal bands
// (events / weather / Warmoesbrug + Old Church), then the bottom band's edge sweeps up to fill the frame.
type Pt = { x: number; y: number };
type TallSet = { src: string; w: number; h: number; events: Pt; weather: Pt; sight: Pt; scales: [number, number, number]; intro: { top: number; scale: number } };
// Desktop page: whole page small in the middle first. Phone page (390 wide): its top (summary + tabs + weather) at full width first.
const PD = phoneLayout.destination;
const SETS: Record<'vertical' | 'phone', TallSet> = {
  vertical: { src: 'textures/destination.png', w: 1920, h: 1080, events: { x: 517, y: 560 }, weather: WEATHER, sight: SIGHT, scales: [1.9, 1.9, 2.6], intro: { top: (1920 - 607.5) / 2, scale: 0.5625 } },
  phone: {
    src: tex(true, 'destination'), w: PHONE_W, h: PD.pageH,
    events: { x: 195, y: PD.events.y + 200 }, weather: { x: 195, y: PD.weather.y + PD.weather.h / 2 }, sight: { x: 195, y: PD.sights.y + 260 },
    // scales ≥ PHONE_Z (2.77) fill the width; much more would crop the 390px page
    scales: [2.9, 3.0, 2.85], intro: { top: -PD.summary.y * PHONE_Z + 200, scale: PHONE_Z },
  },
};

const Tall: React.FC = () => {
  const frame = useCurrentFrame();
  const set = SETS[useFormat() === 'phone' ? 'phone' : 'vertical'];
  const { events: EVENTS, weather: WEATHER, sight: SIGHT, scales } = set;
  const pageImg = <Img src={staticFile(set.src)} style={{ width: set.w, height: set.h, display: 'block' }} />;
  const bandPage = (focus: Pt, s: number, cy: number) => (
    <div style={{ position: 'absolute', width: set.w, height: set.h, transform: `translate(${540 - focus.x}px, ${cy - focus.y}px) scale(${s})`, transformOrigin: `${focus.x}px ${focus.y}px` }}>
      {pageImg}
    </div>
  );
  if (frame >= EXPAND_END) return <AbsoluteFill style={{ background: C.sky, overflow: 'hidden' }}>{bandPage(SIGHT, scales[2], 960)}</AbsoluteFill>;
  if (frame < SPLIT) {
    return (
      <AbsoluteFill>
        <CloudBg />
        <div style={{ position: 'absolute', top: set.intro.top, width: set.w, height: set.h, transform: `scale(${set.intro.scale})`, transformOrigin: '0 0' }}>{pageImg}</div>
      </AbsoluteFill>
    );
  }
  const push = interpolate(frame, [SPLIT + 2 * STAGGER + POP, HOLD_END], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ex = interpolate(frame, [HOLD_END, EXPAND_END], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: outCubic });
  const e3L = 1325 + ex * (-300 - 1325);
  const e3R = 1245 + ex * (-380 - 1245);
  const panels = [
    { clip: 'polygon(0px 0px, 1080px 0px, 1080px 595px, 0px 675px)', cy: 320, node: bandPage(EVENTS, scales[0] + push * 0.03, 320), z: 1 },
    { clip: 'polygon(0px 685px, 1080px 605px, 1080px 1235px, 0px 1315px)', cy: 960, node: bandPage(WEATHER, scales[1] + push * 0.055, 960), z: 1 },
    { clip: `polygon(0px ${e3L}px, 1080px ${e3R}px, 1080px 1920px, 0px 1920px)`, cy: 1600, node: bandPage(SIGHT, scales[2] + push * 0.08 * (1 - ex), 1600 + ex * (960 - 1600)), z: 3 },
  ];
  const seam1O = Math.min(
    interpolate(frame, [SPLIT + STAGGER, SPLIT + STAGGER + 2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
    interpolate(frame, [HOLD_END, HOLD_END + 3], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
  );
  const seam2O = Math.min(
    interpolate(frame, [SPLIT + 2 * STAGGER, SPLIT + 2 * STAGGER + 2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
    interpolate(frame, [EXPAND_END - 4, EXPAND_END], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
  );
  const seam = (y0: number, y1: number, o: number) => (
    <g opacity={o}>
      <line x1={-10} y1={y0} x2={1090} y2={y1} stroke={C.ink} strokeWidth={16} />
      <line x1={-10} y1={y0} x2={1090} y2={y1} stroke="#ffffff" strokeWidth={10} />
    </g>
  );
  return (
    <AbsoluteFill style={{ background: '#ffffff' }}>
      {panels.map((p, i) => {
        const start = SPLIT + i * STAGGER;
        if (frame < start) return null;
        const pop = interpolate(frame, [start, start + POP], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: outCubic });
        const pulse = 0.3 * (1 - pop);
        return (
          <div key={i} style={{ position: 'absolute', inset: 0, overflow: 'hidden', zIndex: p.z, clipPath: p.clip, transform: `scale(${1.06 - 0.06 * pop})`, transformOrigin: `540px ${p.cy}px`, background: C.sky }}>
            {p.node}
            {pulse > 0.005 && <div style={{ position: 'absolute', inset: 0, background: `rgba(8,47,73,${pulse})` }} />}
          </div>
        );
      })}
      {(seam1O > 0.005 || seam2O > 0.005) && (
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, zIndex: 5 }}>
          {seam1O > 0.005 && seam(680, 600, seam1O)}
          {seam2O > 0.005 && seam(e3L - 5, e3R - 5, seam2O)}
        </svg>
      )}
    </AbsoluteFill>
  );
};
