import React from 'react';
import { Composition } from 'remotion';
import { Main, TOTAL } from './Main';

export const Root: React.FC = () => (
  <>
    <Composition id="PixidaPromo" component={Main} durationInFrames={TOTAL} fps={30} width={1920} height={1080} defaultProps={{ bgm: true, format: 'landscape' as const }} />
    {/* 9:16 for phones: desktop screens reframed, and the app's own phone layout */}
    <Composition id="PixidaPromoVertical" component={Main} durationInFrames={TOTAL} fps={30} width={1080} height={1920} defaultProps={{ bgm: true, format: 'vertical' as const }} />
    <Composition id="PixidaPromoPhone" component={Main} durationInFrames={TOTAL} fps={30} width={1080} height={1920} defaultProps={{ bgm: true, format: 'phone' as const }} />
  </>
);
