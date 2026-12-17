# Flip the Bird

A responsive gravity-flipping arcade game built with the Canvas 2D API and vanilla JavaScript modules. Vite provides the web development server and bundler; Capacitor packages the same game for iOS and Android. A UI framework is intentionally not used because the game is a small, performance-focused canvas experience.

Every launch opens with an animated **S.G.** developer credit and the custom Flip the Bird logo. It fades into the game automatically and can be skipped with a tap, key, or the on-screen button.

## Run locally

1. Install Node.js 22 or newer (the mobile build toolchain requires a supported LTS release; Node 21 is not supported).
2. Run `npm install`.
3. Run `npm run dev` and open the local URL printed by Vite.
4. Run `npm test` for game-logic checks or `npm run build` to generate a production-ready `dist/` folder.
5. Run `npm run assets:generate` to regenerate the app icon, launch artwork, and store icon sizes from the logo source.

## Browser, iOS, and Android

- **Web:** run `npm run dev`, or deploy the output from `npm run build` to any static web host.
- **iOS:** on macOS, install Xcode and CocoaPods, then run `npm run cap:add:ios` once. Open the project with `npm run cap:open:ios` and build/sign it in Xcode.
- **Android:** install Android Studio, its Android SDK, and JDK 17, then run `npm run cap:add:android` once. Open it with `npm run cap:open:android` and build/sign it in Android Studio.
- After changing web code, run `npm run cap:sync` to rebuild and copy the app into the native projects.
- **Android release bundle:** create a private upload keystore, set `ANDROID_KEYSTORE_PATH`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, and `ANDROID_KEY_PASSWORD` in your shell/CI secrets, then run `npm run android:bundle:release`. Never commit the keystore or passwords. The output is `android/app/build/outputs/bundle/release/app-release.aab`.
- **iOS release:** open the iOS project in Xcode, select your Apple Developer team, set the bundle identifier/version, then use **Product → Archive → Distribute App**.

The Android project targets API 36. Store signing, screenshots, store listings, developer accounts, and replacing the publisher contact placeholder in `public/privacy.html` are still required before publishing. The privacy policy is served at `/privacy.html`; host it on a public HTTPS URL and enter that URL in the store listing.

## Challenges and customization

Ten progressively unlocked levels alternate between gate-score and coin-collection goals. Completing a level grants its coin reward and unlocks the next one. Coins can buy bird-color skins; choose an image from the device photo picker to use as an avatar, or remove it to return to the selected skin. Images are center-cropped and compressed on-device; they are not uploaded to a server.

## Controls

- Tap or click the game, or press **Space** / **↑** / **↓**, to flip gravity.
- Press **Esc** or use the pause button to pause and resume.
- Choose Easygoing, Classic, or High stakes before starting a run.

Best score, coin balance, sound preference, flight mode, challenge progress, owned skins, and the optional avatar are saved locally on the device/browser when storage is available.

## Project structure

- `index.html` — accessible app shell and interface structure.
- `src/main.js` — app bootstrap, input, canvas sizing, and UI coordination.
- `src/game.js` — game state, physics, gates, scoring, and collectibles.
- `src/renderer.js` — canvas drawing and animated scenery.
- `src/audio.js` — synthesized sound effects.
- `src/storage.js` — safe browser persistence.
- `src/config.js` — game dimensions, modes, themes, and tuning values.
- `src/styles.css` — responsive visual system and layout.
- `capacitor.config.json` — Capacitor app identity and web bundle location.
- `android/` — generated Android Studio project.
- `assets/` — generated icon, launch art, and iOS AppIcon catalog for releases.
- `public/logo.svg` and `public/icon.svg` — editable wordmark and app mark.
- `scripts/generate-store-assets.js` — reproducible icon generation for Android, iOS, and PWA.
- `public/privacy.html` — privacy policy template; add the publisher's contact email before publishing.
- `tests/game.test.js` — challenge progression and reward tests.