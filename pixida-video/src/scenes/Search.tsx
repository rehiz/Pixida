// Shot 2: type-and-filter (typing half + click ripple) on the real Home page: Athens → Amsterdam.
// Typing 3f/char with the caret solid while typing (demos/interaction/type-and-filter).
import React from 'react';
import { Img, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { CamKey2D } from '../lib/PageCam2D';
import { Cam } from '../Cam';
import { Suitcase } from '../Suitcase';
import { C, POPPINS } from '../theme';
import layout from '../layout.json';
import phoneLayout from '../layout-phone.json';
import { usePhone, tex, PHONE_W, PHONE_Z } from '../format';

export const SEARCH_DURATION = 170;

const L = layout.home;
const [FROM, TO] = L.from as { x: number; y: number; w: number; h: number }[];
const CASE = L.suitcase;
const BTN = { x: L.search.x + L.search.w / 2, y: L.search.y + L.search.h / 2 };

export const TYPE_FROM = 28;
export const TYPE_TO = 54;
export const SWAP = 92; // destination picked: form fills in (AMS, dates) and the suitcase gets its AMS sticker
export const CLICK = 150;

const CAM: CamKey2D[] = [
  { frame: 0, cx: 960, cy: 540, zoom: 1 },
  { frame: 24, cx: 760, cy: 480, zoom: 1.55 },
  { frame: 100, cx: 760, cy: 480, zoom: 1.55 },
  { frame: 128, cx: 1180, cy: 440, zoom: 1.6 },
  { frame: 152, cx: 1180, cy: 440, zoom: 1.6 },
  { frame: 168, cx: BTN.x, cy: BTN.y, zoom: 2.6 },
];

// 9:16: the whole page floats in, then the camera walks From → To → suitcase (AMS sticker) → Search
const FROM_C = { x: FROM.x + FROM.w / 2, y: FROM.y + FROM.h / 2 };
const TO_C = { x: TO.x + TO.w / 2, y: TO.y + TO.h / 2 };
const VCAM: CamKey2D[] = [
  { frame: 0, cx: 960, cy: 540, zoom: 0.5625 },
  { frame: 24, cx: FROM_C.x, cy: 490, zoom: 2 },
  { frame: 48, cx: FROM_C.x, cy: 490, zoom: 2 },
  { frame: 58, cx: TO_C.x, cy: 490, zoom: 2 },
  { frame: 100, cx: TO_C.x, cy: 490, zoom: 2 },
  { frame: 118, cx: 1395, cy: 440, zoom: 2 },
  { frame: 142, cx: 1420, cy: 450, zoom: 2.1 },
  { frame: 168, cx: BTN.x, cy: BTN.y, zoom: 2.8 },
];

// phone: the form fills the frame; type both fields, then push into the full-width Search button
const PL = phoneLayout.home;
const [PFROM, PTO] = PL.from as { x: number; y: number; w: number; h: number }[];
const PBTN = { x: PL.search.x + PL.search.w / 2, y: PL.search.y + PL.search.h / 2 };
const PCAM: CamKey2D[] = [
  { frame: 0, cx: 195, cy: 422, zoom: PHONE_Z },
  { frame: 24, cx: 195, cy: 400, zoom: 2.8 }, // Search button stays above the caption
  { frame: 128, cx: 195, cy: 400, zoom: 2.8 },
  { frame: 148, cx: 195, cy: 420, zoom: 2.9 },
  { frame: 168, cx: PBTN.x, cy: PBTN.y, zoom: 3.6 },
];

const Typed: React.FC<{ box: typeof FROM; text: string; start: number; focusEnd: number }> = ({ box, text, start, focusEnd }) => {
  const frame = useCurrentFrame();
  const n = frame < start ? 0 : Math.min(text.length, Math.floor((frame - start) / 3) + 1);
  const typingEnd = start + text.length * 3;
  const focused = frame >= start - 4 && frame < focusEnd;
  const caretOn = focused && (frame <= typingEnd || Math.floor((frame - typingEnd) / 8) % 2 === 0);
  const gone = interpolate(frame, [SWAP, SWAP + 6], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  if (frame < start - 4 || gone <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, opacity: gone }}>
      {/* white patch over the baked placeholder, icon kept */}
      <div style={{ position: 'absolute', left: 34, top: 8, right: 8, bottom: 8, background: '#fff' }} />
      {focused && <div style={{ position: 'absolute', inset: 0, borderRadius: 14, border: `1px solid ${C.primary}`, boxShadow: '0 0 0 4px rgba(14,165,233,0.18)' }} />}
      <div style={{ position: 'absolute', left: 40, top: 0, height: box.h, display: 'flex', alignItems: 'center', fontFamily: POPPINS, fontSize: 15, fontWeight: 500, color: C.ink }}>
        <span>{text.slice(0, n)}</span>
        {caretOn && <span style={{ display: 'inline-block', width: 2, height: 19, marginLeft: 1, background: C.primary }} />}
      </div>
    </div>
  );
};

export const Search: React.FC = () => {
  const frame = useCurrentFrame();
  const filled = interpolate(frame, [SWAP, SWAP + 6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const phone = usePhone();
  const [f, t, btn] = phone ? [PFROM, PTO, PBTN] : [FROM, TO, BTN];
  const [pw, ph] = phone ? [PHONE_W, PL.pageH] : [1920, 1080];
  // Click: two light-blue rings (type-and-filter: 3f apart, 10f each, radius 14→54/78)
  return (
    <Cam src={tex(phone, 'home')} keys={CAM} vkeys={phone ? PCAM : VCAM} pageW={pw} pageH={ph}>
      {filled > 0 && <Img src={staticFile(tex(phone, 'home-filled'))} style={{ position: 'absolute', width: pw, height: ph, opacity: filled }} />}
      <Typed box={f} text="ATHENS" start={TYPE_FROM} focusEnd={TYPE_TO - 4} />
      <Typed box={t} text="AMSTERDAM" start={TYPE_TO} focusEnd={SWAP} />
      {/* The app's suitcase redrawn as vector on top of the baked one, so the sticker can swap from the compass to AMS */}
      {!phone && <Suitcase
        jersey={null}
        sticker={frame >= SWAP ? 'AMS' : null}
        style={{ position: 'absolute', left: CASE.x, top: CASE.y, width: CASE.w, height: CASE.h }}
      />}
      {[0, 1].map((r) => {
        const s = CLICK + r * 3;
        if (frame < s || frame > s + 10) return null;
        const t = interpolate(frame, [s, s + 10], [0, 1], { easing: Easing.out(Easing.cubic) });
        const rad = interpolate(t, [0, 1], [14, r === 0 ? 54 : 78]);
        return (
          <div key={r} style={{ position: 'absolute', left: btn.x - rad, top: btn.y - rad, width: rad * 2, height: rad * 2, borderRadius: '50%', border: `2px solid ${C.light}`, opacity: 1 - t }} />
        );
      })}
    </Cam>
  );
};
