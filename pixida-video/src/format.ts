import { createContext, useContext } from 'react';

// landscape: the original 16:9 cut. vertical: 9:16 with the desktop screens reframed. phone: 9:16 with the app's phone layout.
export type Format = 'landscape' | 'vertical' | 'phone';
export const FormatCtx = createContext<Format>('landscape');
export const useFormat = () => useContext(FormatCtx);
export const usePhone = () => useFormat() === 'phone';
// Phone captures: 390 CSS px wide, rendered at 1080/390 so the page fills the 1080px frame edge to edge
export const PHONE_W = 390;
export const PHONE_Z = 1080 / PHONE_W;
export const tex = (phone: boolean, name: string) => `textures/${phone ? 'phone/' : ''}${name}.png`;
