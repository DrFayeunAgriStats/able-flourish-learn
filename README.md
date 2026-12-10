# Able-Flourish Learn

Three browser-based activities for home or classroom practice.

- **Maths Club** covers crossing 10, tens and ones, two-digit practice and regrouping. All operands and answers stay within 60. The counters let a learner add or take away one or ten at a time.
- **Reading Club** offers original lessons that progress from short-vowel words to reading short sentences. Learners blend sounds, match spoken words, fill in missing letters and answer simple questions about sentences. The bundled audio uses synthetic speech.
- **Clock Club** reuses the interactive clock and its Explore, Read it and Set it modes.

The app has no build dependencies or learner accounts. For a local preview, run `python3 -m http.server 8000` from the project directory and open `http://localhost:8000`. The service worker caches the activities and audio after the first connected visit. Increment the cache version in `sw.js` when changing cached files.

For Vercel, import the GitHub repository as a static project using the project root, with no build command. Add the intended custom domain `learn.ableflourish.com` in the Vercel project and use the DNS record provided there.
