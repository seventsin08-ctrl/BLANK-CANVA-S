<div align="center">
  <img src="docs/screenshots/blankcanvas-banner.jpg" width="920" alt="BlankCanvas. Where creativity meets precision. An offline sketchbook for Android." />
  <p>
    <a href="https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/latest"><img src="https://img.shields.io/github/v/release/seventsin08-ctrl/BLANK-CANVA-S?style=flat-square&amp;color=A34E38&amp;label=release" alt="Latest GitHub release" /></a>
    <img src="https://img.shields.io/badge/Android-8.0%2B-5D6A51?style=flat-square" alt="Android 8.0 and later" />
    <img src="https://img.shields.io/badge/Workspace-Offline-36362C?style=flat-square" alt="Offline workspace" />
  </p>
  <p><strong><a href="https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/latest/download/BlankCanvas.apk">Download APK</a></strong> · <a href="#screenshots">Screenshots</a> · <a href="#highlights">Highlights</a> · <a href="#gestures">Gestures</a> · <a href="#build-from-source">Build</a></p>
</div>

BlankCanvas is a digital sketchbook for Android. Move between freehand drawing, precision guides, and 3D forms in the same project. Artwork and projects are stored on the device.

## Screenshots

[![Latest BlankCanvas version in action](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/latest/download/Preview.jpg)](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/latest)

<table>
  <tr><th width="33%">Welcome</th><th width="33%">Dashboard</th><th width="33%">3D View</th></tr>
  <tr>
    <td align="center"><img src="docs/screenshots/welcome.jpg" width="225" alt="Welcome screen introducing the digital sketchbook" /></td>
    <td align="center"><img src="docs/screenshots/dashboard.jpg" width="225" alt="Home dashboard and recent sketch projects" /></td>
    <td align="center"><img src="docs/screenshots/perspective-view.jpg" width="225" alt="Cube and cylinder over a tilted drawing surface" /></td>
  </tr>
</table>

<details>
  <summary>See Sketch Studio at desktop width</summary>
  <img src="docs/screenshots/sketch-studio.jpg" width="920" alt="Sketch Studio showing the pavilion study, brush controls, layers, and precision guides" />
</details>

## Highlights

- **Sketch Studio** for pressure-sensitive drawing, a circular brush selector, layers, reference images, and PNG export.
- **Precision tools** for perspective and isometric guides, snapping, measurements, and annotations.
- **3D Shapes** to place and edit primitives, and **3D View** to orbit the drawing surface and sketch directly on it.
- **Home and Learn** with an on-device profile, project shortcuts, usage stats, and three guided lessons.

## Download

| File | Use |
| --- | --- |
| [BlankCanvas.apk](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/latest/download/BlankCanvas.apk) | Signed APK for Android 8.0 or newer |
| [Release history](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases) | Version notes and previous APKs |

Open the APK on your Android device. If Android asks for permission, allow your file manager or browser to install apps from that source.

## Gestures

| Gesture | Action |
| --- | --- |
| Two-finger tap | Undo the last edit, including a brush color change |
| Spread or pinch with two fingers | Zoom the canvas |
| Twist with two fingers in 2D | Rotate the canvas |
| Tap the view indicator | Reset zoom and rotation |
| Drag with the hand tool in 3D View | Orbit the drawing surface |
| Draw with 3D Brush | Create a volume stroke on the chosen drawing plane |
| Draw with Paint surface | Apply color to an existing volume stroke |

## Sound effects

BlankCanvas bundles [Pipiu](https://pipiu.madebyallen.fun/playground/) by Allen Labrague and contributors. The procedural effects work offline, and you can preview, mute, or adjust them in **Settings**. The bundled library is [MIT-licensed](app/assets/vendor/pipiu-LICENSE.txt).

## Build from source

Install a JDK, Android SDK Platform 35, and Build Tools 35.0.0. Set `ANDROID_SDK_ROOT` to the SDK directory and run:

```sh
./build-apk.sh
```

The signed sideload APK is written to `build/apk/BlankCanvas.apk`. The script creates and reuses a local Android debug keystore by default. To use a different key, set `BLANKCANVAS_KEYSTORE`, `BLANKCANVAS_KEY_ALIAS`, `BLANKCANVAS_STORE_PASSWORD`, and `BLANKCANVAS_KEY_PASSWORD`. Use the same signing key for updates to an existing installation.

For desktop development, serve the bundled assets locally:

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory app/assets
```

Release history and validation notes are in the [changelog](CHANGELOG.md).
