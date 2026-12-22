# BlankCanvas

BlankCanvas is an offline sketchbook for Android 8.0 and later. The Android app bundles the Canvas drawing engine and sample artwork. It stores projects on the device and uses Android's file picker for reference images and PNG exports.

Use Home to start a sketch or reopen a saved project. Tap the studio logo to return to the dashboard. The account, session counts, and lesson progress are stored on the device. The sample Studio Plus paywall never charges or limits access.

- Tap with two fingers to undo the last edit, including a brush color change. Hold two fingers and spread or twist to zoom or rotate the 2D canvas. Tap the view indicator to reset it.
- Use **3D Shapes** to place and edit primitives. Switch to **3D View** to orbit the drawing surface and sketch on it. Select the hand tool to orbit.
- Open **Learn** for the three lessons on brush controls, precision indicators, layers, and forms.

## Build

Install a JDK, Android SDK Platform 35, and Build Tools 35.0.0. Set `ANDROID_SDK_ROOT` to your Android SDK directory, then run:

```sh
./build-apk.sh
```

The signed sideload APK is written to `build/apk/BlankCanvas.apk`. With no signing environment variables, the script creates and reuses a local Android debug keystore. For your own key, set `BLANKCANVAS_KEYSTORE`, `BLANKCANVAS_KEY_ALIAS`, `BLANKCANVAS_STORE_PASSWORD`, and `BLANKCANVAS_KEY_PASSWORD`. Keep the same key to install later versions over an existing installation.

For desktop development, serve the bundled assets from the repository root with:

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory app/assets
```
