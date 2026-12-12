import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { FlashCut } from './lib/FlashCut';
import { Open } from './scenes/Open';
import { Auth, TOGGLE, FILL0, SUBMIT as SIGNUP_CLICK } from './scenes/Auth';
import { Search, TYPE_FROM, TYPE_TO, SWAP, CLICK } from './scenes/Search';
import { Flights } from './scenes/Flights';
import { Destination } from './scenes/Destination';
import { Calendar } from './scenes/Calendar';
import { Reviews, BEAT_B, TYPE0, TYPE_END, STAR0, POST, FILTER_SWAP } from './scenes/Reviews';
import { Outro } from './scenes/Outro';
import { C, POPPINS } from './theme';
import { Format, FormatCtx, useFormat } from './format';

// The one timeline: captions, cuts and sound are all relative to these
export const SHOTS = {
  open: { from: 0, duration: 100, C: Open },
  auth: { from: 100, duration: 75, C: Auth },
  search: { from: 175, duration: 170, C: Search },
  flights: { from: 345, duration: 110, C: Flights },
  destination: { from: 455, duration: 110, C: Destination },
  calendar: { from: 565, duration: 90, C: Calendar },
  reviews: { from: 655, duration: 170, C: Reviews },
  outro: { from: 825, duration: 170, C: Outro },
};
export const TOTAL = 995;
const S = SHOTS;
const RV = S.reviews.from;

export const CAPTIONS = [
  { from: S.search.from + 26, duration: 70, text: 'Athens → Amsterdam' },
  { from: S.flights.from + 10, duration: 96, text: 'Real flights, side by side' },
  { from: S.destination.from + 8, duration: 98, text: 'Weather, events and sights' },
  { from: S.calendar.from + 8, duration: 78, text: 'Plan every day of the trip' },
  { from: RV + 6, duration: BEAT_B - 10, text: 'Write it. Rate it. Post it.' },
  { from: RV + BEAT_B + 8, duration: S.reviews.duration - BEAT_B - 12, text: 'Filter reviews by country and city' },
];

// Flash cuts straddle the hard cut: from = cut − 5
export const FLASH_CUTS = [S.search.from - 5, S.flights.from - 5, RV - 5];

type Sfx = { from: number; src: string; volume: number; duration?: number; note: string };
export const SFX: Sfx[] = [
  { from: S.open.from + 14, src: 'shimmer-sparkle-sweep', volume: 0.35, note: 'letters start drawing' },
  { from: S.open.from + 68, src: 'sparkle-touch', volume: 0.4, note: 'wordmark complete' },
  { from: S.auth.from + TOGGLE, src: 'click-camera', volume: 0.45, note: 'click Create account on the sign-in card' },
  { from: S.auth.from + FILL0 - 2, src: 'keyboard', volume: 0.45, duration: 32, note: 'sign-up fields fill in' },
  { from: S.auth.from + FILL0 + 27, src: 'sparkle-touch', volume: 0.3, note: 'suitcase fully packed' },
  { from: S.auth.from + SIGNUP_CLICK, src: 'click-camera', volume: 0.55, note: 'click Create account' },
  { from: S.search.from - 4, src: 'transition-soft', volume: 0.35, note: 'flash cut to the home page' },
  { from: S.search.from + 2, src: 'air-woosh-quick', volume: 0.35, note: 'camera pushes to the form' },
  { from: S.search.from + TYPE_FROM, src: 'keyboard', volume: 0.5, duration: 18, note: 'typing ATHENS' },
  { from: S.search.from + TYPE_TO, src: 'keyboard', volume: 0.5, duration: 27, note: 'typing AMSTERDAM' },
  { from: S.search.from + SWAP, src: 'sparkle', volume: 0.3, note: 'form fills in, AMS sticker on the suitcase' },
  { from: S.search.from + 100, src: 'air-woosh-quick', volume: 0.3, note: 'camera moves to dates and Search' },
  { from: S.search.from + CLICK, src: 'click-camera', volume: 0.6, note: 'click Search' },
  { from: S.flights.from - 4, src: 'transition-soft', volume: 0.4, note: 'flash cut to flights' },
  { from: S.destination.from + 20, src: 'camera-lens-shutter', volume: 0.4, duration: 6, note: 'comic panel 1 snaps in' },
  { from: S.destination.from + 22, src: 'camera-lens-shutter', volume: 0.32, duration: 6, note: 'comic panel 2' },
  { from: S.destination.from + 24, src: 'camera-lens-shutter', volume: 0.26, duration: 6, note: 'comic panel 3' },
  { from: S.destination.from + 45, src: 'whoosh-fast', volume: 0.35, note: 'sights panel expands' },
  { from: S.calendar.from, src: 'air-woosh-quick', volume: 0.35, note: 'calendar tilts flat' },
  { from: RV - 4, src: 'transition-soft', volume: 0.4, note: 'flash cut to the review dialog' },
  { from: RV + TYPE0, src: 'keyboard', volume: 0.5, duration: TYPE_END - TYPE0, note: 'typing the review' },
  { from: RV + STAR0, src: 'shimmer-sparkle-sweep', volume: 0.3, duration: 24, note: 'five stars light up' },
  { from: RV + POST, src: 'click-camera', volume: 0.55, note: 'click Post review' },
  { from: RV + BEAT_B + 6, src: 'sparkle-touch', volume: 0.3, note: 'filter highlighted' },
  { from: RV + BEAT_B + FILTER_SWAP, src: 'whoosh-fast', volume: 0.35, note: 'list narrows to Amsterdam' },
  { from: S.outro.from - 20, src: 'riser-cine', volume: 0.35, duration: 56, note: 'build into the logo' },
  { from: S.outro.from + 34, src: 'impact-cine-big', volume: 0.55, duration: TOTAL - (S.outro.from + 34), note: 'compass lands (loudest); tail runs to the end under the fade' },
  { from: S.outro.from + 64, src: 'sparkle', volume: 0.35, note: 'wordmark letters slide in' },
];

const Caption: React.FC<{ text: string; duration: number }> = ({ text, duration }) => {
  const frame = useCurrentFrame();
  const inT = interpolate(frame, [0, 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const outT = interpolate(frame, [duration - 8, duration], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const tall = useFormat() !== 'landscape';
  return (
    // 9:16: lifted clear of the Reels/TikTok/Shorts controls along the bottom
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: tall ? 360 : 64, pointerEvents: 'none' }}>
      <div style={{
        maxWidth: tall ? 940 : undefined, textAlign: 'center',
        fontFamily: POPPINS, fontWeight: 600, fontSize: tall ? 50 : 48, color: C.ink, padding: '16px 40px', borderRadius: 999,
        background: 'rgba(255,255,255,0.92)', boxShadow: '0 12px 32px rgba(8,47,73,0.18)',
        opacity: inT * outT, transform: `translateY(${(1 - inT) * 10}px)`,
      }}>
        {text}
      </div>
    </AbsoluteFill>
  );
};

export const Main: React.FC<{ bgm: boolean; format?: Format }> = ({ bgm, format = 'landscape' }) => (
  <FormatCtx.Provider value={format}>
  <AbsoluteFill style={{ background: C.sky }}>
    {Object.entries(SHOTS).map(([k, s]) => (
      <Sequence key={k} from={s.from} durationInFrames={s.duration}><s.C /></Sequence>
    ))}
    {CAPTIONS.map((c, i) => (
      <Sequence key={i} from={c.from} durationInFrames={c.duration}><Caption text={c.text} duration={c.duration} /></Sequence>
    ))}
    {FLASH_CUTS.map((f) => (
      <Sequence key={f} from={f} durationInFrames={10}><FlashCut /></Sequence>
    ))}
    {SFX.map((s, i) => (
      <Sequence key={i} from={s.from} durationInFrames={s.duration ?? 90}><Audio src={staticFile(`sfx/${s.src}.mp3`)} volume={s.volume} /></Sequence>
    ))}
    {bgm && (
      <Audio
        src={staticFile('sfx/bgm-tech-house.mp3')}
        volume={(f) => 0.3 * interpolate(f, [0, 15, TOTAL - 45, TOTAL], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
      />
    )}
  </AbsoluteFill>
  </FormatCtx.Provider>
);
