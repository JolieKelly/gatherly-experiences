# Vendored: Gatherly globe scroll animation

A **copy** of `globe-scroll.esm.js`: the **"people" build** from the globe animation project's working copy (`HEY TEST/dist/`, built 2026-11-20 17:08). It has bigger, solid, livelier people with light columns and chat/heart/sparkle pop-ups. Kareem chose this one on the compare page (`HEY TEST/compare.html`) with **white glow, coral hero background, white chat bubbles**.

V2 does **not** load anything from the animation project or its local server (port 5173). To pick up a newer build, copy the new
`globe-scroll.esm.js` over this one and update the checksum below.

- SHA-256: `7b6e41c0c5ed2a4f10196131889945180c227b2c66bf49e65f3db79f026762a8`
- Includes Three.js 0.170.0 (MIT, licence notice kept at the end of the file)
- API: `mount(element, options)` returns `{ setProgress(p | null), destroy(), progress, canvas }`. V2 uses `palette: "light"` and `iconColors: { chat: "#ffffff" }`.
- Previous vendored builds: v3 transparent kit (16:03) in `versions/v4-…` and `versions/v5-…`, and the 15:47 kit in `versions/v2-…`.
- Used by: `components/home/IntroStory.tsx` (homepage full-screen intro) and `components/globe/GlobeSection.tsx`
