// PageCam2D that picks its keys by format; in 9:16 the page floats over the cloud backdrop instead of a flat colour
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { PageCam2D, CamKey2D } from './lib/PageCam2D';
import { CloudBg } from './scenes/CloudBg';
import { useFormat } from './format';
import { C } from './theme';

export const Cam: React.FC<{ src: string; keys: CamKey2D[]; vkeys: CamKey2D[]; pageW?: number; pageH?: number; children?: React.ReactNode }> = ({ src, keys, vkeys, pageW = 1920, pageH = 1080, children }) => {
  if (useFormat() === 'landscape') return <PageCam2D src={src} pageH={pageH} keys={keys} bg={C.sky}>{children}</PageCam2D>;
  return (
    <AbsoluteFill>
      <CloudBg />
      <PageCam2D src={src} pageW={pageW} pageH={pageH} keys={vkeys} bg="transparent">{children}</PageCam2D>
    </AbsoluteFill>
  );
};
