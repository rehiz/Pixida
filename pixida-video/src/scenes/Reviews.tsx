// Shot 6: how reviews work, in two beats on real screens.
//  A (0–104)   Write a review: the dialog opens on the filtered place, the text is typed, five stars light up, Post.
//  B (104–170) Filter: the full list (Amsterdam, Rome, Mykonos) narrows to Amsterdam when the country/city filter is set.
import React from 'react';
import { Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { CamKey2D } from '../lib/PageCam2D';
import { Cam } from '../Cam';
import { C, POPPINS } from '../theme';
import layout from '../layout.json';
import phoneLayout from '../layout-phone.json';
import { usePhone, tex, PHONE_W, PHONE_Z } from '../format';

export const REVIEWS_DURATION = 170;
export const BEAT_B = 104;
export const TYPE0 = 18; // review text starts typing, 2 chars/frame
export const REVIEW_TEXT = 'Cycled everywhere, ate stroopwafels daily. Do the canal cruise at night during the Light Festival!';
export const TYPE_END = TYPE0 + Math.ceil(REVIEW_TEXT.length / 2);
export const STAR0 = TYPE_END + 4; // one star every 4f
export const POST = STAR0 + 26;
export const FILTER_SWAP = 26; // in beat B

type Box = { x: number; y: number; w: number; h: number };
const boxesOf = (l: typeof layout | typeof phoneLayout, w: number, h: number) => {
  const D = l.dialog;
  return {
    w, h, stars: D.stars as Box[], TEXT: D.text as Box, SUBMIT: { x: D.submit.x + D.submit.w / 2, y: D.submit.y + D.submit.h / 2 },
    PICKER: l.reviews.picker as Box, PICKER_ALL: l.reviewsAll.picker as Box,
  };
};
const DESK = boxesOf(layout, 1920, 1080);
const PHONE = boxesOf(phoneLayout, PHONE_W, phoneLayout.dialog.pageH);
const useL = () => (usePhone() ? PHONE : DESK);
const SUBMIT = DESK.SUBMIT;

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// Highlight ring hugging a box: draws in, holds, stays inside its own rounded shape
const Ring: React.FC<{ box: Box; at: number; until?: number; pad?: number; radius?: number }> = ({ box, at, until = 1e9, pad = 6, radius = 12 }) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until + 4) return null;
  const t = interpolate(frame, [at, at + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) * interpolate(frame, [until, until + 4], [1, 0], clamp);
  return (
    <div style={{
      position: 'absolute', left: box.x - pad, top: box.y - pad, width: box.w + pad * 2, height: box.h + pad * 2,
      borderRadius: radius + pad, border: `3px solid ${C.light}`, boxShadow: `0 0 0 ${6 * (1 - t) + 4}px rgba(14,165,233,${0.25 * t})`,
      opacity: t, transform: `scale(${1.08 - 0.08 * t})`,
    }} />
  );
};

export const Ripple: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {[0, 1].map((r) => {
        const s = at + r * 3;
        if (frame < s || frame > s + 10) return null;
        const t = interpolate(frame, [s, s + 10], [0, 1], { easing: Easing.out(Easing.cubic) });
        const rad = interpolate(t, [0, 1], [14, r === 0 ? 54 : 78]);
        return <div key={r} style={{ position: 'absolute', left: x - rad, top: y - rad, width: rad * 2, height: rad * 2, borderRadius: '50%', border: `2px solid ${C.light}`, opacity: 1 - t }} />;
      })}
    </>
  );
};

const BeatA: React.FC = () => {
  const frame = useCurrentFrame();
  const phone = usePhone();
  const { stars, TEXT, SUBMIT: SUB, w, h } = useL();
  const cam: CamKey2D[] = [
    { frame: 0, cx: 960, cy: 540, zoom: 1.15 },
    { frame: 18, cx: 960, cy: 540, zoom: 2.05 },
    { frame: STAR0 + 20, cx: 1000, cy: 560, zoom: 2.1 },
    { frame: BEAT_B, cx: SUBMIT.x - 60, cy: SUBMIT.y - 60, zoom: 2.3 },
  ];
  // 9:16: the 520px dialog just fits at 2x
  const vcam: CamKey2D[] = [
    { frame: 0, cx: 960, cy: 540, zoom: 1 },
    { frame: 18, cx: 960, cy: 540, zoom: 1.95 },
    { frame: STAR0 + 20, cx: 960, cy: 560, zoom: 2 },
    { frame: BEAT_B, cx: SUBMIT.x - 40, cy: SUBMIT.y - 60, zoom: 2.3 },
  ];
  // phone: the dialog fills the width; push toward Post at the end
  const pcam: CamKey2D[] = [
    { frame: 0, cx: 195, cy: 422, zoom: PHONE_Z },
    { frame: 18, cx: 195, cy: 520, zoom: PHONE_Z }, // Post review stays above the caption
    { frame: STAR0 + 20, cx: 198, cy: 530, zoom: 2.85 },
    { frame: BEAT_B, cx: 240, cy: 590, zoom: 3.3 },
  ];
  const filled = staticFile(tex(phone, 'review-dialog-5'));
  return (
    <Cam src={tex(phone, 'review-dialog-empty')} keys={cam} vkeys={phone ? pcam : vcam} pageW={w} pageH={h}>
      {frame >= TYPE0 - 4 && (
        <div style={{ position: 'absolute', left: TEXT.x, top: TEXT.y, width: TEXT.w, height: TEXT.h, borderRadius: 8, background: '#fff', border: `1px solid ${C.primary}`, outline: `1px solid ${C.primary}`, boxSizing: 'border-box', padding: '10px 12px', fontFamily: POPPINS, fontSize: 15, lineHeight: '24px', color: C.ink }}>
          {REVIEW_TEXT.slice(0, Math.max(0, Math.min(REVIEW_TEXT.length, (frame - TYPE0 + 1) * 2)))}
          {frame < STAR0 && (frame <= TYPE_END || Math.floor((frame - TYPE_END) / 8) % 2 === 0) && <span style={{ display: 'inline-block', width: 2, height: 18, marginLeft: 1, verticalAlign: 'text-bottom', background: C.primary }} />}
        </div>
      )}
      {stars.map((s, i) => {
        const at = STAR0 + i * 4;
        if (frame < at) return null;
        const pop = interpolate(frame, [at, at + 6], [1.35, 1], { ...clamp, easing: Easing.bezier(0.3, 1.35, 0.5, 1) });
        return (
          <div key={i} style={{
            position: 'absolute', left: s.x, top: s.y, width: s.w, height: s.h,
            backgroundImage: `url(${filled})`, backgroundSize: `${w}px ${h}px`, backgroundPosition: `-${s.x}px -${s.y}px`,
            transform: `scale(${pop})`,
          }} />
        );
      })}
      <Ripple x={SUB.x} y={SUB.y} at={POST} />
    </Cam>
  );
};

const BeatB: React.FC = () => {
  const frame = useCurrentFrame();
  const phone = usePhone();
  const { PICKER, PICKER_ALL, w, h } = useL();
  const pcam: CamKey2D[] = [
    { frame: 0, cx: 195, cy: 420, zoom: PHONE_Z },
    { frame: 66, cx: 195, cy: 430, zoom: PHONE_Z * 1.03 },
  ];
  const cam: CamKey2D[] = [
    { frame: 0, cx: 1000, cy: 470, zoom: 1.25 },
    { frame: 66, cx: 1010, cy: 430, zoom: 1.32 },
  ];
  // 9:16: start on the filter (right side of the list), then slide left to read the Amsterdam reviews
  const vcam: CamKey2D[] = [
    { frame: 0, cx: 1040, cy: 380, zoom: 1.78 },
    { frame: FILTER_SWAP - 2, cx: 1040, cy: 380, zoom: 1.78 },
    // wide enough for both filter dropdowns and the review titles together
    { frame: FILTER_SWAP + 30, cx: 877, cy: 540, zoom: 1.6 },
    { frame: 66, cx: 877, cy: 540, zoom: 1.61 },
  ];
  const narrowed = interpolate(frame, [FILTER_SWAP, FILTER_SWAP + 8], [0, 1], clamp);
  return (
    <Cam src={tex(phone, 'reviews-all')} keys={cam} vkeys={phone ? pcam : vcam} pageW={w} pageH={h}>
      {narrowed > 0 && <Img src={staticFile(tex(phone, 'reviews'))} style={{ position: 'absolute', width: w, height: h, opacity: narrowed }} />}
      <Ring box={PICKER_ALL} at={6} until={FILTER_SWAP} radius={8} />
      <Ring box={PICKER} at={FILTER_SWAP + 2} radius={8} />
    </Cam>
  );
};

export const Reviews: React.FC = () => (
  <>
    <Sequence durationInFrames={BEAT_B}><BeatA /></Sequence>
    <Sequence from={BEAT_B}><BeatB /></Sequence>
  </>
);
