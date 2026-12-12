import { loadFont } from '@remotion/google-fonts/Poppins';

export const { fontFamily: POPPINS } = loadFont('normal', { weights: ['400', '500', '600', '700'], subsets: ['latin'] });

// Pixida's own tokens (client/src/css/Home.css)
export const C = {
  ink: '#082f49',
  primary: '#0369a1',
  primaryDark: '#075985',
  light: '#0ea5e9',
  tint: '#e0f2fe',
  sky: '#BFD7EA',
  amber: '#f5b840',
  red: '#d3212f',
  muted: '#475569',
};
