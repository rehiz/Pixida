// Shot 1b: sign-up intro on the real auth page. "Ready to go?" → click "Create account" → the four fields fill in
// one by one while the open suitcase packs an item for each (the app's own behaviour) → click "Create account".
// Real screenshots of each state (scripts/capture.mjs, never submitted), crossfaded.
import React from 'react';
import { Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { CamKey2D } from '../lib/PageCam2D';
import { Cam } from '../Cam';
import { Ripple } from './Reviews';
import { usePhone, tex, PHONE_W, PHONE_Z } from '../format';
import layout from '../layout.json';
import phoneLayout from '../layout-phone.json';

export const AUTH_DURATION = 75;
export const TOGGLE = 8; // click "Create account" on the sign-in card
export const FILL0 = 20; // first field filled; one every 9f
export const SUBMIT = 60; // click "Create account"
const STATES = ['signup-1', 'signup-2', 'signup-3', 'signup-4'];

type Box = { x: number; y: number; w: number; h: number };
const mid = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });

const CAM: CamKey2D[] = [
  { frame: 0, cx: 944, cy: 525, zoom: 1.42 },
  { frame: 75, cx: 950, cy: 525, zoom: 1.5 }, // keeps the card's luggage tag in frame
];
// desktop in 9:16: suitcase and card side by side need the width, so the page floats over the clouds
const VCAM: CamKey2D[] = [
  { frame: 0, cx: 944, cy: 563, zoom: 1.08 },
  { frame: 75, cx: 944, cy: 570, zoom: 1.1 },
];
// phone: suitcase + card while it packs, then down to the Create account button for the click
const PCAM: CamKey2D[] = [
  { frame: 0, cx: 195, cy: 360, zoom: PHONE_Z },
  { frame: 44, cx: 195, cy: 360, zoom: PHONE_Z },
  { frame: 58, cx: 195, cy: 470, zoom: PHONE_Z },
  { frame: 75, cx: 195, cy: 472, zoom: PHONE_Z },
];

export const Auth: React.FC = () => {
  const frame = useCurrentFrame();
  const phone = usePhone();
  const L = phone ? phoneLayout : layout;
  const [w, h] = phone ? [PHONE_W, L.signup.pageH] : [1920, 1080];
  const fade = (at: number) => interpolate(frame, [at, at + 4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const loginGone = fade(TOGGLE + 4);
  const toggle = mid(L.login.toggle as Box);
  const submit = mid(L.signup.submit as Box);
  return (
    <Cam src={tex(phone, 'signup-0')} keys={CAM} vkeys={phone ? PCAM : VCAM} pageW={w} pageH={h}>
      {STATES.map((s, i) => {
        const o = fade(FILL0 + i * 9);
        return o > 0 ? <Img key={s} src={staticFile(tex(phone, s))} style={{ position: 'absolute', width: w, height: h, opacity: o }} /> : null;
      })}
      {loginGone < 1 && (
        // the sign-in page is shorter on phones: back it with the page colour so nothing shows through below it
        <div style={{ position: 'absolute', width: w, height: h, background: 'rgb(222,234,242)', opacity: 1 - loginGone }}>
          <Img src={staticFile(tex(phone, 'login'))} style={{ width: w, display: 'block' }} />
        </div>
      )}
      <Ripple x={toggle.x} y={toggle.y} at={TOGGLE} />
      <Ripple x={submit.x} y={submit.y} at={SUBMIT} />
    </Cam>
  );
};
