// Shot 3: row-embed. Flight cards drop from the air, flatten (rotateX) and embed with a seam flash.
// Cue 12 + i·9, flight 12f, seam 5f spread / 8f fade (demos/ui-entrance/row-embed).
import React from 'react';
import { interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { CamKey2D } from '../lib/PageCam2D';
import { Cam } from '../Cam';
import { C } from '../theme';
import layout from '../layout.json';
import phoneLayout from '../layout-phone.json';
import { usePhone, tex, PHONE_W, PHONE_Z } from '../format';

export const FLIGHTS_DURATION = 120;
const rows = layout.flights.cards as { x: number; y: number; w: number; h: number }[];
const FLY_EASE = Easing.bezier(0.3, 0, 0.25, 1);
export const rowLand = (i: number) => 12 + i * 9 + 12;

const CAM: CamKey2D[] = [
  { frame: 0, cx: 930, cy: 330, zoom: 1.3 },
  { frame: 80, cx: 930, cy: 520, zoom: 1.22 },
  { frame: 120, cx: 930, cy: 535, zoom: 1.2 },
];

// 9:16: hold on airline/departure while the cards land, then sweep along them to arrival/price
const VCAM: CamKey2D[] = [
  { frame: 0, cx: 400, cy: 600, zoom: 2.1 }, // airlines + departure times while the cards land
  { frame: 68, cx: 420, cy: 600, zoom: 2.1 },
  { frame: 98, cx: 1410, cy: 600, zoom: 2.1 }, // then sweep to arrival, price, View deal
  { frame: 120, cx: 1420, cy: 600, zoom: 2.12 },
];

// phone: summary → the stacked cards (the list scrolls inside its panel, so only fully visible cards animate)
const PH = phoneLayout.flights.pageH;
const PROWS = (phoneLayout.flights.cards as typeof rows).filter((r) => r.y + r.h <= PH - 20);
const PCAM: CamKey2D[] = [
  { frame: 0, cx: 195, cy: 700, zoom: PHONE_Z },
  { frame: 30, cx: 195, cy: 960, zoom: PHONE_Z },
  { frame: 120, cx: 195, cy: 975, zoom: PHONE_Z * 1.02 },
];

export const Flights: React.FC = () => {
  const frame = useCurrentFrame();
  const phone = usePhone();
  const src = staticFile(tex(phone, 'flights'));
  const [pw, ph] = phone ? [PHONE_W, PH] : [1920, 1080];
  return (
    <Cam src={tex(phone, 'flights')} keys={CAM} vkeys={phone ? PCAM : VCAM} pageW={pw} pageH={ph}>
      {(phone ? PROWS : rows).map((r, i) => {
        const cue = 12 + i * 9;
        const land = cue + 12;
        const patch = interpolate(frame, [land, land + 2], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        let flyer: React.ReactNode = null;
        if (frame >= cue && frame < cue + 16) {
          const p = interpolate(frame, [cue, cue + 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: FLY_EASE });
          const appear = interpolate(frame, [cue, cue + 3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
          const scale = frame < land ? 1.06 - 0.065 * p : interpolate(frame, [land, land + 4], [0.995, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) });
          const air = 1 - p;
          flyer = (
            <div style={{
              position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: 12, backgroundColor: '#fff',
              backgroundImage: `url(${src})`, backgroundSize: `${pw}px ${ph}px`, backgroundPosition: `-${r.x}px -${r.y}px`,
              opacity: appear,
              transform: `perspective(900px) translateY(${-120 * air}px) rotateX(${16 * air}deg) scale(${scale})`,
              boxShadow: `0 ${30 * air}px ${60 * air}px rgba(8,47,73,${0.22 * air}), 0 ${8 * air}px ${16 * air}px rgba(8,47,73,${0.12 * air})`,
              zIndex: 3,
            }} />
          );
        }
        let seam: React.ReactNode = null;
        if (frame >= land && frame < land + 8) {
          const spread = interpolate(frame, [land, land + 5], [0, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
          const o = interpolate(frame, [land, land + 2, land + 8], [1, 1, 0], { extrapolateRight: 'clamp' });
          // inset by the card radius so the light stays inside the rounded edge
          const w = (r.w - 24) * spread;
          seam = <div style={{ position: 'absolute', left: r.x + (r.w - w) / 2, top: r.y + r.h - 2, width: w, height: 2, background: C.light, boxShadow: '0 0 6px rgba(14,165,233,0.45)', opacity: o, zIndex: 4 }} />;
        }
        return (
          <React.Fragment key={i}>
            {patch > 0 && <div style={{ position: 'absolute', left: r.x - 4, top: r.y - 4, width: r.w + 8, height: r.h + 8, background: 'rgb(238,242,246)', opacity: patch, zIndex: 1 }} />}
            {flyer}
            {seam}
          </React.Fragment>
        );
      })}
    </Cam>
  );
};
