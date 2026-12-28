<div align="center">
  <img src="docs/readme/cover.svg" alt="BlankCanvas by BlackGate — Where creativity meets precision" width="100%" />
  <p>
    <a href="https://github.com/seventsin08-ctrl/BLANK-CANVA-S/stargazers"><img src="https://img.shields.io/github/stars/seventsin08-ctrl/BLANK-CANVA-S?style=for-the-badge&amp;label=Stars&amp;color=096DD0&amp;labelColor=1C1C1E" alt="Repository stars" /></a>
    <a href="https://github.com/seventsin08-ctrl/BLANK-CANVA-S/forks"><img src="https://img.shields.io/github/forks/seventsin08-ctrl/BLANK-CANVA-S?style=for-the-badge&amp;label=Forks&amp;color=096DD0&amp;labelColor=1C1C1E" alt="Repository forks" /></a>
    <a href="https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/latest"><img src="https://img.shields.io/github/v/release/seventsin08-ctrl/BLANK-CANVA-S?style=for-the-badge&amp;label=Stable&amp;color=096DD0&amp;labelColor=1C1C1E" alt="Stable release" /></a>
  </p>
  <p><strong>Make the first mark.</strong> An offline sketchbook for artists, architecture students, and anyone with an idea.</p>
  <p><a href="#download">Download</a> &nbsp; / &nbsp; <a href="#whats-new">What's new</a> &nbsp; / &nbsp; <a href="#screenshots">Gallery</a> &nbsp; / &nbsp; <a href="#highlights">Tools</a> &nbsp; / &nbsp; <a href="#build-from-source">Build</a></p>
</div>

<img src="docs/readme/about.svg" alt="01 — The studio" width="100%" />

## About BlankCanvas

<table>
  <tr>
    <td width="43%" align="center"><img src="docs/screenshots/current/studio.jpg" width="270" alt="BlankCanvas drawing studio" /></td>
    <td width="57%" valign="middle">
      <h3>Every idea starts with a blank canvas.</h3>
      <p>BlankCanvas is an Android sketchbook by <a href="https://blackgate-p6k1.onrender.com/">BlackGate</a>. A personal workspace for drawing, planning, and experimenting with form.</p>
      <p>Make art with brushes, layers, rulers, and reference images. Your work saves on your device and stays available offline.</p>
      <p><strong>29 brush options</strong> · 2D and precision guides · custom focus dock · editable backups</p>
      <p><a href="#screenshots">See the studio in action →</a> · <a href="https://blackgate-p6k1.onrender.com/">Visit BlackGate →</a></p>
    </td>
  </tr>
</table>

> Some of BlankCanvas’s features were inspired by other amazing drawing apps, especially **[ibisPaint](https://ibispaint.com/)**. What an amazing app! I highly recommend trying it and exploring other drawing apps, too. They inspire creativity and remind me how much there is to learn.
>
> — John, creator of BlankCanvas

<p align="center">
  <a href="#download"><img src="https://img.shields.io/badge/GET_BlankCanvas-Android_APK-096DD0?style=for-the-badge&amp;logo=android&amp;logoColor=white&amp;labelColor=1C1C1E" alt="Get BlankCanvas" /></a>
  <a href="https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases"><img src="https://img.shields.io/badge/RELEASES-View_history-414144?style=for-the-badge&amp;logo=github&amp;logoColor=white&amp;labelColor=1C1C1E" alt="Release history" /></a>
</p>

<a href="https://ko-fi.com/blackgatesupport"><img src="docs/readme/ko-fi-banner.svg" width="960" alt="Support BlankCanvas on Ko-fi. Help bring BlankCanvas to Google Play." /></a>

<img src="docs/readme/downloads.svg" alt="02 — Get BlankCanvas" width="100%" />

## Download

| Release channel | Get the app |
| --- | --- |
| **Stable** — recommended for existing users | [Download stable APK](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/latest/download/BlankCanvas.apk) · [Release notes](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/latest) |
| **1.15.65 Preview** — zoom performance update | [Download signed APK](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/raw/refs/heads/preview/1.15.65/release/BlankCanvas-1.15.65-Preview.apk) |
| **1.15.21 Preview** — different signing key | [Read warning and download](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/tag/v1.15.21-preview) |

> [!WARNING]
> **Stable 1.15.49 updates previous stable installs in place.** The 1.15.65 Preview uses a separate app ID and key and can run alongside Stable. It updates the 1.15.64 Preview in place. To move artwork between builds, export and import a studio backup.

Both APKs target Android 8.0 or newer. Open the APK on Android. If prompted, allow your file manager or browser to install apps from that source. [All releases and previous APKs](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases)

BlankCanvas has a dedicated Ko-fi welcome screen and a dismissible support window. With **Show Ko-fi reminders** enabled in Settings, the window can appear once before noon and once after noon on Sketchbooks.

Use **Settings → Appearance → Colors and wallpapers** to choose a solid color or wallpaper for each dashboard page and the canvas workspace. The workspace background sits around fixed-size paper, and you can share the dashboard default with it. Drawing docks have their own solid color tint. Studio backups include these settings.

Wallpaper files may be up to 8,192 px per side, 32,000,000 pixels total, and 12 MiB (12,582,912 bytes). Try 1080 × 1920 px in portrait or 1920 × 1080 px in landscape.

Open **Profile → Black Gate** to find the [Black Gate website](https://blackgate-p6k1.onrender.com/) and [Facebook page](https://www.facebook.com/profile.php?id=61597055002432).

## What's new

**1.15.65 Preview** reduces stalls during pinch, pan, and wheel zoom, including on infinite canvases with many layers. [Studio screenshot](docs/screenshots/releases/1.15.65.jpg) · [Changelog](CHANGELOG.md#11565)

**1.15.64 Preview** reduces drawing stalls in selections and on canvases with computed blend modes. Recent undo patches stay on canvas surfaces, and layer thumbnails and autosave wait for gaps in drawing. [Studio screenshot](docs/screenshots/releases/1.15.64.jpg) · [Changelog](CHANGELOG.md#11564)

**1.15.63 Preview** speeds up long Watercolor, Pastel, and custom brush strokes, including strokes on alpha-locked layers. Force Fade applies the chosen taper on lift. [Brush screenshot](docs/screenshots/releases/1.15.63.jpg) · [Changelog](CHANGELOG.md#11563)

**1.15.49 stable** opens the eyedropper magnifier after a two-second hold. [Release notes](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/tag/v1.15.49)

**1.15.48 stable** adds a hold-to-pick eyedropper with a magnified view, a live color swatch, and a hex readout. [Release notes and preview](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/tag/v1.15.48)

**1.15.47 stable** introduces a compact brush palette with illustrated tips and swatches, a separate brush settings panel, and refreshed Sketchbooks covers. [Release notes and preview](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/tag/v1.15.47)

**1.15.46 stable** adds a Performance mode for lower-end devices and speeds up recent stroke undo on busy canvases. [Release notes and preview](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/tag/v1.15.46)

**1.15.45 stable** improves drawing performance on canvases with many layers and makes layer thumbnails faster to refresh. [Release notes and preview](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/tag/v1.15.45)

**1.15.44 stable** adds true-black OLED dark mode, makes two-finger undo respond on the first lift, and fits more studio controls into compact layouts. [Release notes and preview](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/tag/v1.15.44)

**1.15.43 stable** fixes the lasso placement preview and includes the long-stroke improvements. [Release notes and preview](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/tag/v1.15.43)

**1.15.42 stable** improves responsiveness during long Watercolor, Marker, Technical Pen, and eraser strokes. [Release notes and preview](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/tag/v1.15.42)

**1.15.41 stable** adds six brushes and gives pens individual pressure response, nib shapes, and textures. [Release notes and brush samples](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/tag/v1.15.41)

**1.15.40 stable** rounds joins while drawing and reuses the finished portion of long ink strokes. [Release notes and preview](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/tag/v1.15.40)

**1.15.39 stable** opens the studio with 3 px India Ink and keeps fast pen strokes dark through the middle with fine, tapered tips. [Release notes and preview](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/tag/v1.15.39)

**1.15.38 stable** gives fast flicks a fine start and a pointed finish, including when you pause at the end. [Release notes and preview](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/tag/v1.15.38)

**1.15.37 stable** adds live speed taper. Draw slowly for a steady line, flick to make a fine tip, or slow down again to widen the same stroke. [Release notes and preview](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/tag/v1.15.37)

**1.15.36 stable** adds layer clipping and protection, opacity selections, advanced blending, paper textures, and whole-layer transforms. [Release notes and screenshots](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/tag/v1.15.36)

**1.15.35 stable** moves the eye, Exit to Home, and canvas actions to the bottom docks in landscape. [Release notes and screenshots](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/tag/v1.15.35)

**1.15.29 stable** centers the upright color triangle inside the hue ring. [Release notes and screenshots](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/tag/v1.15.29)

**1.15.28 stable** adds drag grips that move layers directly to any spot in the stack. [Release notes and screenshots](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/tag/v1.15.28)

**1.15.27 stable** adds the fixed triangle color picker, clean erasing, two-second layer reordering, and smoother drawing on crowded canvases. [Release notes and screenshots](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/tag/v1.15.27)

**1.15.21 preview** — updated interface, appearance controls, and reference-image workflows. The release notes describe improvements to drawing performance, profile customization, sketchbook covers and ordering, and navigation.

| Create | Customize | Organize |
| :--- | :--- | :--- |
| Drawing tools, stabilization, a resizable reference window | Light/dark/system theme, accent colors, glass strength | Custom covers, profiles, and drag-to-reorder sketchbooks |

[Full preview notes and checksum](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/tag/v1.15.21-preview)

<img src="docs/readme/gallery.svg" alt="03 — In the studio" width="100%" />

## Screenshots

These images were captured from signed APKs in simulated phone and tablet browsers. The eyedropper shows **1.15.48**. The light studio, OLED studio, landscape docks, Sketchbooks, Brush Tray, and color picker show **1.15.47**. The brush gallery and drawing studies below show earlier releases.

<details>
<summary>Hold-to-pick eyedropper</summary>

<img src="docs/screenshots/releases/1.15.48.jpg" width="400" alt="Canvas eyedropper with a circular magnifier, sampled color swatch, and hex value" />

</details>

<details>
<summary>Brush Gallery</summary>

<img src="docs/screenshots/current/pen-gallery.jpg" width="400" alt="Brush Gallery with stroke previews for the six new pen and brush presets" />

</details>

<details>
<summary>Rounded ink</summary>

<img src="docs/screenshots/current/rounded-ink.jpg" width="360" alt="India Ink strokes with rounded loops and tapered tips" />

</details>

<details>
<summary>Speed taper and Stabilizer</summary>

<p align="center">
  <img src="docs/screenshots/current/speed-taper.jpg" width="40%" alt="A steady slow line, a fast tapered flick, and a line that widens again as the hand slows" />
  <img src="docs/screenshots/current/speed-taper-settings.jpg" width="40%" alt="Stroke Stabilizer with Speed taper on and an option to adjust the current brush" />
</p>

</details>

### Landscape studio

<img src="docs/screenshots/current/landscape.jpg" width="920" alt="Landscape canvas with drawing and exit controls at the lower left and Studio, export, and Focus Mode at the lower right" />

<details>
<summary>Brush wheel, layers, transforms, and paper</summary>

<img src="docs/screenshots/current/landscape-wheel.jpg" width="920" alt="Circular brush wheel above the landscape drawing dock" />

<img src="docs/screenshots/current/layers.jpg" width="920" alt="Studio layers panel showing a clipped Screen layer, an Alpha Lock layer, and separate bottom drawing and canvas docks" />

<img src="docs/screenshots/current/layer-transform.jpg" width="920" alt="Whole-layer mesh transform with nine handles, translation controls, and confirm and cancel buttons" />

<img src="docs/screenshots/current/paper-color.jpg" width="920" alt="Paper color picker with a hue ring, a saturation and brightness diamond, and hex input" />

</details>

### Phone studio

<p align="center">
  <img src="docs/screenshots/current/studio.jpg" width="30%" alt="Olive branch study in the light studio" />
  <img src="docs/screenshots/current/dark.jpg" width="30%" alt="Olive branch study in the dark studio" />
  <img src="docs/screenshots/current/focus-dock.jpg" width="30%" alt="Olive branch study with the circular Focus Mode dock open" />
</p>

<p align="center"><sub>Light mode &nbsp; · &nbsp; Dark mode &nbsp; · &nbsp; Focus dock</sub></p>

### Your workspace

<p align="center">
  <img src="docs/screenshots/current/sketchbooks.jpg" width="30%" alt="Sketchbooks library with olive branch, pavilion, and pigment studies" />
  <img src="docs/screenshots/current/brush-tray.jpg" width="30%" alt="Brush tray with size, opacity, color swatches, and brush presets" />
  <img src="docs/screenshots/current/color-wheel.jpg" width="30%" alt="Docked color picker with swatches and a triangle inside the hue ring" />
</p>

<p align="center"><sub>Sketchbooks &nbsp; · &nbsp; Brush tray &nbsp; · &nbsp; Color wheel</sub></p>

[Latest release preview](https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases/latest/download/Preview.jpg)

<details>
<summary>Earlier screenshots</summary>

[1.15.21 preview gallery](docs/screenshots/previews/1.15.21) · [Versioned release screenshots](docs/screenshots/releases)

<table>
  <tr><th width="33%">Sketchbook covers</th><th width="33%">Page previews</th><th width="33%">Brush tray</th></tr>
  <tr>
    <td align="center"><img src="docs/screenshots/dashboard.jpg" width="250" alt="Sketchbooks displaying four grayscale covers with artwork thumbnails" /></td>
    <td align="center"><img src="docs/screenshots/page-gallery.jpg" width="250" alt="The page view showing the artwork inside each sketchbook" /></td>
    <td align="center"><img src="docs/screenshots/brush-tray.jpg" width="250" alt="An olive branch illustration open with quick colors and Soft Pastel tools" /></td>
  </tr>
</table>

<img src="docs/screenshots/sketch-studio.jpg" width="920" alt="Tablet studio with a pavilion sketch, the edge toolbar, and the layers and precision panel" />

### Light and dark themes

<table>
  <tr><th width="50%">Light mode</th><th width="50%">Dark mode</th></tr>
  <tr>
    <td align="center"><img src="docs/screenshots/studio-toolbar.jpg" width="250" alt="The white studio toolbar with Flaticon icons" /></td>
    <td align="center"><img src="docs/screenshots/dark-studio.jpg" width="250" alt="The same sketch with black and charcoal studio controls" /></td>
  </tr>
</table>

### Drawing in focus mode

<table>
  <tr><th width="33%">Studio toolbar</th><th width="33%">Canvas with the dot</th><th width="33%">Circular dock</th></tr>
  <tr>
    <td align="center"><img src="docs/screenshots/studio-toolbar.jpg" width="250" alt="The eye button in the top corner and drawing tools below the canvas" /></td>
    <td align="center"><img src="docs/screenshots/focus-canvas.jpg" width="250" alt="Distraction-free canvas with a small dot at the bottom" /></td>
    <td align="center"><img src="docs/screenshots/focus-dock.jpg" width="250" alt="Expanded circular dock with brush, color, layers, history, and export controls" /></td>
  </tr>
</table>

<details>
  <summary>See welcome and canvas settings</summary>
  <img src="docs/screenshots/welcome.jpg" width="225" alt="First welcome screen introducing the sketchbook and thanking Rain for her feedback" />
  <img src="docs/screenshots/canvas-options.jpg" width="225" alt="Canvas settings for size, paper color, guides, and sketchbook cover" />
</details>

</details>

<img src="docs/readme/tools.svg" alt="04 — Tools and technique" width="100%" />

## Highlights

- **Sketch Studio** with pressure-sensitive drawing, a brush and color tray, layers, and precision guides. The eye button opens focus mode, where a small dot gives you access to a circular dock.
- **Precision tools** with live symmetry, adjustable rulers, isometric and perspective guides, manuscript margins, and snapping. Use Smart Shape or draw geometric shapes and wireframe construction forms.
- **Sketchbook library** with customizable covers, artwork previews, search, rename, duplicate, and recovery from Recently deleted.
- **Editable backups** keep layers, reference images, and canvas settings in one offline file.
- **Studio backups** preserve editable canvases, brush presets, palettes, the local profile, and lesson and usage progress before uninstalling.
- **Brush gallery** includes 29 built-in tools with stroke previews. Adjust size in the tray or create a custom brush with roughness and an original pixel tip.
- **Color and selection tools** let you save custom palettes, sample a color, adjust HEX, RGB, HSB, and opacity, and fill an area. Move, resize, rotate, skew, or flip selected artwork. Open **More drawing tools** in the bottom toolbar or **Drawing tools** in the focus dock.
- **Light and dark themes** use neutral tones throughout the interface. Brush colors and custom paper are available in both.
- **Home and Learn** with an on-device profile, project shortcuts, usage stats, and guided drawing lessons.

## Gestures

| Gesture | Action |
| --- | --- |
| Two-finger tap | Undo the last edit, including a brush color change |
| Three-finger tap | Redo the last undone edit |
| Spread or pinch with two fingers | Zoom the canvas |
| Twist with two fingers in 2D | Rotate the canvas |
| Tap the view indicator | Reset zoom and rotation |
| Tap the eye, then the bottom dot | Hide the toolbar and open the focus dock |

Tap the eye inside the focus dock to return to the full studio. Tap the canvas outside the dock to close it and resume drawing.

Use **Settings → Brush tray & focus dock** to add and reorder favorites. Tray favorites appear ahead of the rest of your brushes. The focus dock has room for seven shortcuts alongside the eye button. Drag the bottom dot or the center of the open dock to move it, or use the arrow keys when either control has focus. Studio backups retain both layouts and the dock position.

Tap the current brush name to open the **Brush Tray**. Use the size slider or the **−** and **+** buttons to change size by 1 px. Adjust **Opacity** in the same tray. Open **Stabilizer** to set smoothing strength, pick **Real Time** or **After**, and set overrides for the current brush. **Speed taper** responds to movement while drawing. **Force Fade** sets separate taper lengths for the start and end.

In **Brush Gallery → Create custom brush**, name your brush, adjust its roughness, and optionally draw a pixel tip. Preview the stroke before saving it to your gallery.

**Import brush QR (Still in testing)** scans a QR image or screenshot offline. Pick a preset, preview its stroke, and tap **Save brush**. Supported ibisPaint IPBZ codes carry over the brush name, size, and opacity. BlankCanvas supplies the texture and pressure response through the selected brush engine.

BlankCanvas also accepts QR codes that contain a JSON preset such as `{"format":"BlankCanvas Brush","version":1,"brush":{"name":"Soft Ink","base":"ink","size":12,"opacity":0.8}}`. The `base` field uses a built-in brush ID. `rough` and a 256-character binary `tip` are optional.

## Canvases and export

**More drawing tools** contains Magic Wand for connected color selection, layer filters, Smudge, Blur, Special Pen effects, editable Vector paths, Frame Divider, and styled Text.

From a sketchbook’s **Options** menu, share a PNG, export a layered PSD or silent MP4 time-lapse, or play the saved drawing steps. Older artwork uses layer order where drawing order is unavailable. **File locations** lets you choose Android save and import folders with the system picker. To manage several sketchbooks, tap **Select** in the library. Recently deleted canvases can be restored or permanently deleted.

From Home, create a canvas with fixed paper or an infinite surface. Set dimensions, paper color, and guides when you create it or through the canvas options. The options menu also lets you rename, duplicate, or move a canvas to Recently deleted.

Export PNG with paper, transparent PNG, or JPEG to share a finished image. Choose **Export editable backup** to save a `.blankcanvas.json` file, then choose **Open backup** from Sketchbooks to restore it as a new canvas. A smaller sheet can crop artwork outside its borders. Increase the dimensions or switch to an infinite canvas to see those marks again.

Open **Settings → Backup & restore → Download studio backup** before uninstalling if you want to keep your studio. Save the file to Downloads or another folder you can access after reinstalling. Restore it through Settings or the first welcome screen. Restore keeps existing canvases and applies the settings and progress in the backup. The studio backup limit is 48 MB. Larger libraries can export canvases individually from Sketchbooks.

Select the **Fill Bucket**, then tap the artwork to fill the connected region with the selected color. A gap in an outline lets the fill spread to the next boundary. Choose **More drawing tools → Lasso**, draw an outline, and tap **Copy**, **Delete**, **Move**, **Resize**, **Rotate**, or **Fill**. Copy, Delete, Move, Resize, and Rotate follow connected marks on the active layer. Copy puts them on a new layer. To move them, drag and tap **Place**. Drag a corner to resize proportionally, or use **Size** for a percentage. Rotate with a drag around the center, the angle slider, or the 90° buttons, then tap **Place**. The same rotation controls are available with **Magic Wand** and **Select & transform**. Fill colors just the inside of your outline, including empty paper.

Choose **More drawing tools → Lasso Fill** to fill as you draw. Trace a freehand shape to preview its fill, then lift to close and fill it with the current color on the active layer.

With Lasso Fill active, open **Brush Tray → Brush settings → Lasso Fill Stabilizer** to adjust how much the outline is smoothed during the gesture. Strength starts at **0%** and is saved separately from brush stabilization.

<img src="docs/readme/development.svg" alt="05 — Behind the build" width="100%" />

## Project activity

<table>
<tr><th width="50%">Development</th><th width="50%">Release channels</th></tr>
<tr><td valign="top"><p><img src="https://img.shields.io/badge/Android-SDK_35-414144?style=flat-square&amp;logo=android&amp;logoColor=white" alt="Android compile SDK 35" /> <img src="https://img.shields.io/badge/HTML5-414144?style=flat-square&amp;logo=html5&amp;logoColor=white" alt="HTML5" /> <img src="https://img.shields.io/badge/CSS-414144?style=flat-square&amp;logo=css&amp;logoColor=white" alt="CSS" /> <img src="https://img.shields.io/badge/JavaScript-414144?style=flat-square&amp;logo=javascript&amp;logoColor=white" alt="JavaScript" /></p><p><a href="https://github.com/seventsin08-ctrl/BLANK-CANVA-S/commits/main"><img src="https://img.shields.io/github/last-commit/seventsin08-ctrl/BLANK-CANVA-S/main?style=flat-square&amp;label=Last_update&amp;color=096DD0" alt="Last repository update" /></a></p><p><a href="https://github.com/seventsin08-ctrl/BLANK-CANVA-S/commits/main">Commit history →</a><br/><a href="https://github.com/seventsin08-ctrl/BLANK-CANVA-S/issues">Issues &amp; feedback →</a></p></td><td valign="top"><p><strong>Latest stable</strong><br/>Recommended for existing users.</p><p><strong>Preview · 1.15.21</strong><br/>Different signing key; read the warning above.</p><a href="https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases">View all builds →</a></td></tr>
</table>

> [!NOTE]
> BlankCanvas is still evolving. Each release is a chance to make the creative workspace better.

## Credits

Special thanks to Rain (雨) for testing BlankCanvas. Many of its features started with her ideas. Her **five suggestions** helped guide the 1.8.0 update on color palettes, brushes, fill, selection and transform, and performance. Her credit appears on the first welcome screen and in **About & Legal**. [@rain_quill on TikTok](https://www.tiktok.com/@rain_quill)

Brush QR scanning uses jsQR under Apache 2.0. The ibisPaint preset importer uses the published IPBZ layout from the WhatTheBrush project. [jsQR](https://github.com/cozmo/jsQR) · [IPBZ format notes](https://github.com/pawfetticious/WhatTheBrush/blob/ed52b4ca72be5b77b24cccfc16f7a45970df6453/FORMAT.md)

**Drawing tool inspiration.** Some of BlankCanvas’s features take inspiration from other creative apps, especially ibisPaint, including bucket fills, lasso selections, and drawing time-lapses. I highly recommend trying ibisPaint X for yourself. BlankCanvas is an independent project and is not affiliated with ibisPaint. [Official ibisPaint site](https://ibispaint.com/) · [Download ibisPaint X for Android](https://play.google.com/store/apps/details?id=jp.ne.ibis.ibispaintx.app)

## Sound effects

BlankCanvas uses offline sound effects adapted from the [beUI Sound Kit](https://beui.dev/sounds) by Saurabh Chauhan. Preview, mute, or adjust the effects in **Settings**. See the bundled [MIT license](app/assets/vendor/beui-sounds-LICENSE.txt).

## Build from source

Install a JDK, Android SDK Platform 35, and Build Tools 35.0.0. Set `ANDROID_SDK_ROOT` to the SDK directory. To build the APK for signing in the original 1.15.26 build environment, run:

```sh
./build-apk.sh --unsigned
```

The unsigned APK is written to `build/apk/aligned.apk`. For a signed update, configure `BLANKCANVAS_KEYSTORE`, `BLANKCANVAS_KEY_ALIAS`, `BLANKCANVAS_STORE_PASSWORD`, and `BLANKCANVAS_KEY_PASSWORD` securely and run `./build-apk.sh`. The script checks the keystore certificate against the certificate of the supplied 1.15.26 APK before writing `build/apk/BlankCanvas.apk`.

For desktop development, serve the bundled assets locally:

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory app/assets
```

Release history and validation notes are in the [changelog](CHANGELOG.md).

## Legal and privacy

© 2026 John Cristoph Mujal (BlackGate). All rights reserved in BlankCanvas’s original materials. See the [copyright notice](LICENSE) and the [terms of use and privacy notice](LEGAL.md). You can also read them in **Settings → About & legal**.

Uicons by [Flaticon](https://www.flaticon.com/uicons). The bundled subset uses the [Flaticon license](app/assets/vendor/uicons-LICENSE.txt).

The preview APK includes its own bundled license notices for beUI sounds and Uicons.

<div align="center">
  <a href="https://blackgate-p6k1.onrender.com/">BlackGate Official Apps</a> · <a href="https://github.com/seventsin08-ctrl/BLANK-CANVA-S/releases">Release history</a>
</div>
