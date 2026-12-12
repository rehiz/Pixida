import React from 'react';
import { AbsoluteFill, Img, staticFile, useVideoConfig } from 'remotion';
import { C } from '../theme';

// Clouds only: the strip of Pixida's home backdrop below the panels (page x 210–582, y 860–1069), blown up and softened
export const CloudBg: React.FC<{ drift?: number }> = ({ drift = 0 }) => {
  const { width, height } = useVideoConfig();
  const s = Math.max(width / 372, height / 209); // cover the frame in any aspect
  return (
    <AbsoluteFill style={{ background: C.sky, overflow: 'hidden' }}>
      <Img
        src={staticFile('textures/home.png')}
        style={{ position: 'absolute', left: -210 * s - drift, top: -860 * s, width: 1920 * s, height: 1080 * s, filter: 'blur(10px)', maxWidth: 'none' }}
      />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 60% 45% at 50% 50%, rgba(240,249,255,0.7), rgba(240,249,255,0.1) 80%)' }} />
    </AbsoluteFill>
  );
};
