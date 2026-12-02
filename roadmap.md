# Roadmap

- [x] Private results page (owner's choice): sign-in required, owner-only.
- [x] Enable Google + Sign in with Lovable providers.
- [x] DB: roles table, admin-only read on participants, first-sign-in ownership claim.
- [x] Routes: /auth sign-in page, protected /results page.
- [x] Server function: list results for the owner only.
- [x] Verify in the browser: sign-in page, results table, signed-out visitor blocked.
- [x] Release the test account's ownership so the owner slot is free.

- [x] Show a 500 SAR prize per winner, limited to two winners, on the start page.
- [x] Restyle the game inspired by the published Hams Al Ayat book cover.
- [x] Verify the new start page and existing game interaction on mobile and desktop.

- [x] Upgrade answer selection with a separate final confirmation and clear progress.
- [x] Polish loading, result celebration, expandable explanations and game sharing.
- [x] Verify the complete single-attempt flow and mobile layout.

- [x] Replace the narrow form layout with a competition-style cover, prominent prize band and spacious registration.
- [x] Present the case and answers side by side on desktop with a focused mobile layout.
- [x] Verify the redesigned registration, confirmation and result flow.

- [x] Compact the mobile cover and registration; improve small-screen prize and player rows.
- [x] Verify mobile widths and the full confirmation flow without changing game rules.

- [x] Review mobile question, answer and prize ordering; fix visible layout issues.
- [x] Let the player pick the game's font and text size, saved on their device.
- [x] Keep that choice to two fonts and two sizes.
- [x] Restrict role lookups to the caller; verify the database definition and update the selected scan finding.
- [ ] Replace first-sign-in ownership and prevent reclaim — awaiting confirmation and the intended owner's account.
- [ ] Remove public name-membership responses — awaiting confirmation because duplicate-name feedback and cross-device attempts will change.

- [x] One admin only: khalidqalsubaie@gmail.com, fixed in code.
- [x] One winner (500 SAR); the admin picks from correct answers on /results.
- [x] Hide the correct answer, right/wrong result and explanations from players; keep the answer key server-side.
- [x] Collect name + Saudi mobile before playing; one attempt per mobile number forever (unique phone_key).
- [x] Redesign registration, answer cards and the "answer received" screen; results page lists phones with call links.
- [x] Detach from Lovable: plain Vite + Nitro Node build, own Supabase project, magic-link admin sign-in.
- [ ] Create the Supabase project, run database/schema.sql, fill .env, then npm install && npm run build.

- [x] Close the competition on 19 Dec 2026, 11 PM Riyadh (server-enforced, closed screen, date shown on registration).
- [x] Remove the case-text hint that restated the title-protection conditions.
- [x] Make phone/phone_key NOT NULL; per-IP rate limits on checkPhone and submitAnswer.
- [x] Link preview image (og:image 1200×630) with VITE_SITE_URL for an absolute URL.
- [x] CSV export of all participants on /results.

- [x] Move from Supabase/Node server to Firebase (Firestore + Auth) and a static site on GitHub Pages; answer key moved to Firestore config/answer.
