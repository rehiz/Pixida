# Pixida promo: design spec (autonomous mode)

## Brief
- Product: Pixida, an all-in-one travel planner. One search gives flights, weather, sights and events, plus a calendar and reviews.
- Video: 33.2s (995f), 1920×1080 @ 30fps, English. Sound effects plus a tech-house bed (assets/audio/bgm/bgm-tech-house, at 0.3) that I chose because none was specified. Two renders come from the same timeline: with music and without (`bgm:false`). Cuts are not beat-locked, because the music wasn't chosen by the user.
- Message: "Your compass for every trip." The trip is Athens → Amsterdam (v2; v1 was Abu Dhabi with the jersey). Reviews get their own shot: write (stars, text, post), filter by country/city.
- Data: made-up demo accounts "Elena" (calendar notes, reviews), plus "Marco" and "Sofia" (one Amsterdam review each, created with the user's OK). Other users' reviews are removed from the DOM before capture. Flights, weather, events and sights are live public API results for 17–21 Dec 2026.

## Visual tokens (taken from client/src/css/Home.css)
- Font: Poppins 500/600/700 (the app's font).
- Ink #082f49 · primary #0369a1 · primary-dark #075985 · light #0ea5e9 · tint #e0f2fe · sky #BFD7EA · amber #f5b840 (suitcase latches).
- Surfaces: white glass panels with a 14–20px radius and soft blue shadows `rgba(8,47,73,.12)`.
- Background: the app's own cloud backdrop, from the screenshots.

## Motion tokens (friendly consumer preset, nudged toward playful)
- Main move about 26f, ease bezier(0.25,0.46,0.45,0.94), small overshoot (1.04).
- Transitions: light flash cuts only at the two big scene changes.

## Shot map (v2, Amsterdam)
| # | Frames | Shot | Card | Feature |
|---|--------|------|------|---------|
| 1 | 0–100 | "PIXIDA" wordmark draws itself over clouds; holds 32f | letterspace-materialize | Brand |
| 1b | 100–175 | Sign-up intro: "Ready to go?" → click Create account → the four fields fill in while the open suitcase packs an item for each → click Create account (real screens, never submitted) | type-and-filter ripple, adapted | Sign-up |
| 2 | 175–345 | Home: type ATHENS, then AMSTERDAM; the form fills in and the suitcase gets the AMS sticker; move to Search; click | type-and-filter (typing, caret, ripple) | Search |
| 3 | 345–455 | Flights: 6 cards drop in and embed | row-embed | Flights |
| 4 | 455–565 | Destination: three slanted comic panels (events, weather, sights), then the Warmoesbrug + Old Church panel expands and holds still | panel-grid-moves · C | Weather/events/sights |
| 5 | 565–655 | Calendar: tilt settles flat on the Amsterdam notes (17–21 Dec) | PageCam 2.5D | Calendar |
| 6 | 655–825 | Reviews: A) dialog opens on Amsterdam, the review is typed, 5 stars light up, Post; B) the full list (Amsterdam, Rome, Mykonos) narrows to Amsterdam as the filter is set (delete beat removed at the user's request) | type-and-filter (typing, ripple), adapted | Reviews |
| 7 | 825–995 | Compass shrinks into the logo; "Pixida" + "YOUR COMPASS FOR EVERY TRIP."; holds 39f | logo-shrink-wordmark-lockup | Sign-off |

Captions (white pill, Poppins 600 48px, 2–5 words): one per feature shot, none over the open or the outro.
Deliberate departures: steep-tilt-glide (v1) was dropped; calendar alone is too narrow for it. Captions are 48px rather than 56px so they don't cover the UI. SFX frames are not shifted for AAC encoder delay (≈1f).
Live data note: the country label "Netherlands (Kingdom of the)" comes from the app's country list (country-list package). Both are shown as the app shows them.

## 9:16 versions (same timeline, captions and sound)
- `PixidaPromoVertical` (out/pixida-promo-amsterdam-vertical.mp4): the desktop screens reframed for a tall frame. Each scene has its own portrait camera (`vkeys`, via src/Cam.tsx); the page floats over the clouds when zoomed out; Destination's comic panels become three slanted horizontal bands.
- `PixidaPromoPhone` (out/pixida-promo-amsterdam-phone.mp4): the app's own phone layout, captured with `PHONE=1 node scripts/capture.mjs` (390 CSS px wide at 1080/390, textures in public/textures/phone, boxes in src/layout-phone.json). The phone layout has no suitcase, so that beat is skipped; the floating chat/AI/translate buttons are hidden in the captures.
- Captions sit 360px above the bottom so Reels/TikTok/Shorts controls don't cover them; camera moves keep the action above them.
