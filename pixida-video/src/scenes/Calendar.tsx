// Shot 5: the Calendar page. A 2.5D settle from a slight tilt onto the Amsterdam notes (17–21 Dec),
// then a slow drift toward "Coming up". In 9:16 it walks 17–18 → 19–20 → the "Coming up" list.
import React from 'react';
import { CamKey2D } from '../lib/PageCam2D';
import { Cam } from '../Cam';
import { usePhone, tex, PHONE_W, PHONE_Z } from '../format';
import phoneLayout from '../layout-phone.json';

export const CALENDAR_DURATION = 90;

const CAM: CamKey2D[] = [
  { frame: 0, cx: 900, cy: 560, zoom: 1.05, rotY: 16, rotX: 6, persp: 1500 },
  { frame: 44, cx: 1060, cy: 600, zoom: 1.5, rotY: 0, rotX: 0, persp: 1500 },
  { frame: 90, cx: 1180, cy: 540, zoom: 1.58, rotY: 0, rotX: 0, persp: 1500 },
];
const VCAM: CamKey2D[] = [
  { frame: 0, cx: 960, cy: 540, zoom: 0.62, rotY: 14, rotX: 6, persp: 1500 },
  { frame: 28, cx: 802, cy: 600, zoom: 1.9, rotY: 0, rotX: 0, persp: 1500 },
  { frame: 52, cx: 1176, cy: 600, zoom: 1.9, rotY: 0, rotX: 0, persp: 1500 },
  { frame: 76, cx: 1630, cy: 400, zoom: 2.4, rotY: 0, rotX: 0, persp: 1500 },
  { frame: 90, cx: 1630, cy: 405, zoom: 2.45, rotY: 0, rotX: 0, persp: 1500 },
];

// phone: settle onto the month (17–21 highlighted), then glide down to the "Coming up" notes
const PH = phoneLayout.calendar.pageH;
const PCAM: CamKey2D[] = [
  { frame: 0, cx: 195, cy: 360, zoom: 2.2, rotY: 14, rotX: 6, persp: 1500 },
  { frame: 26, cx: 195, cy: 347, zoom: PHONE_Z, rotY: 0, rotX: 0, persp: 1500 },
  { frame: 44, cx: 195, cy: 347, zoom: PHONE_Z, rotY: 0, rotX: 0, persp: 1500 },
  // past the page's end so the notes sit above the caption, with clouds below the card
  { frame: 70, cx: 195, cy: 760, zoom: PHONE_Z, rotY: 0, rotX: 0, persp: 1500 },
  { frame: 90, cx: 195, cy: 764, zoom: PHONE_Z, rotY: 0, rotX: 0, persp: 1500 },
];

export const Calendar: React.FC = () => {
  const phone = usePhone();
  return <Cam src={tex(phone, 'calendar')} keys={CAM} vkeys={phone ? PCAM : VCAM} pageW={phone ? PHONE_W : 1920} pageH={phone ? PH : 1080} />;
};
