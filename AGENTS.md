# همس الآيات — قواعد المشروع

Static Vite + TanStack Router SPA (hash routes) on GitHub Pages. Backend is Firebase project hams-al-ayat;
`firestore.rules` is the single source of truth for what players and the admin may do.

- Apply the shared `arabic-heading` utility to game headings so Arabic diacritics have adequate line height and titles can wrap without clipping.
- Use GameCover for the shared competition identity and prize announcement; keep desktop case/answers in separate unframed columns that stack on mobile for readable gameplay.
- Keep tentative answer selection separate from the confirmed attempt, guard confirmation with the browser-safe game-attempt module, and share only the game link (never participant names or answers).
- Keep announced prize terms in the browser-safe game-prize module with adjacent value tests (one winner, 500 SAR); only the admin's draw button (drawWinner in src/lib/results.ts) picks a winner among correct, undrawn entries and stamps drawn_at.
- The correct option must never be in the code: it lives in Firestore config/answer, readable by the admin only; the game page shows no correct answer, explanations or legal hints after submitting.
- Each Saudi mobile number is one Firestore document participants/9665XXXXXXXX (src/lib/participants.ts); create fails if it exists, only the registering device (anonymous uid) answers, once. Names are not unique.
- The only admin is the verified account khalidqalsubaie@gmail.com, fixed in src/lib/results-owner.ts (not a secret, not first sign-in). The admin signs in with Google on #/auth; firestore.rules checks the same email.
- The competition end is GAME_ENDS_AT in src/lib/game-schedule.ts; firestore.rules refuses writes after the same time ("closed"), and the page shows a closed screen. Keep the case text free of hints that restate the legal test (originality/distinctiveness of the title).
