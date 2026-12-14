# Able-Flourish Learn

Four browser-based activities for home or classroom practice.

- **Maths Club** covers crossing 10, tens and ones, two-digit practice and regrouping. All operands and answers stay within 60. The counters let a learner add or take away one or ten at a time.
- **Reading Club** offers original lessons that progress from short-vowel words to reading short sentences. Learners blend sounds, match spoken words, fill in missing letters and answer simple questions about sentences. The bundled audio uses synthetic speech.
- **Clock Club** reuses the interactive clock and its Explore, Read it and Set it modes.

The app has no learner accounts. For a local preview, build as described below, then run `python3 -m http.server 8000 --directory dist` and open `http://localhost:8000`. The service worker caches the activities and audio after the first connected visit. Increment the cache version in `sw.js` when changing cached files.

For Vercel, import the GitHub repository as a static project using the project root, with the build settings in `vercel.json`. Add the intended custom domain `learn.ableflourish.com` in the Vercel project and use the DNS record provided there.

## Star Primer integration

Open **Star Primer** from the home screen. The original 30-day curriculum,
illustration components, exercises, stars and browser speech settings are in
`primer/source/src`. Progress stays on the current browser, separate from the
existing clubs. The original `en-GB` speech synthesis settings are retained;
available voices and offline speech support depend on the device.

Build the combined static site with `npm install && npm run build`; serve
`dist/` for local testing. Vercel builds and serves that same directory.
No server, database, authentication service or additional hosting is required.
The original three clubs are copied unchanged except for the homepage link
and service-worker precache list/version. Run `npx playwright install chromium`
and `npm test` with the local HTTP server running for browser regression tests.
