# BlankCanvas releases

## 1.15.65

- Reuse cached artwork during pinch, pan, and wheel zoom. When the view exposes uncached areas, draw a lightweight preview and restore full display quality once movement settles.
- Reuse committed pen paths across zoom levels, skip offscreen grid marks, and cache selection shading while the canvas moves.

## 1.15.64

- Render brush and eraser strokes inside selections incrementally, with no pixel readback on each move. Cache the selection overlay while the canvas view stays still.
- Recompute only the changed area during strokes on layer stacks with computed blend modes.
- Copy only the affected pixels when finishing a cached stroke and keep recent undo patches as canvas bitmaps.
- Refresh layer thumbnails in small batches between drawing frames. Autosave waits until the current gesture ends.

## 1.15.63

- Made long Watercolor, Pastel, and custom brush strokes render incrementally. Force Fade applies the chosen taper when you lift your pen or finger.
- Updated only the changed area for translucent strokes and eraser previews. Brush strokes on alpha-locked layers use canvas compositing to avoid per-frame pixel readback.

## 1.15.62

- Added the Black Gate website and Facebook page to Profile and About & legal.
- Reused the dashboard wallpaper across screens and stopped queued sketchbook thumbnails from rendering after leaving the gallery.

## 1.15.61

- Added solid colors and wallpapers for dashboard pages and the canvas workspace, with optional sharing of the dashboard default.
- Added a solid color tint for drawing docks and displayed the exact wallpaper import limits in Settings.

## 1.15.60

- Extended the sliding, accent-tinted glass highlight to dashboard navigation and styled the dashboard controls to match.
- Added default and per-page dashboard wallpapers with adjustable visibility and image position. Studio backups include wallpaper settings.
- Updated the welcome banner and support window to explain that optional tips help fund updates and BlankCanvas stays free.

## 1.15.59

- Fixed the Ko-fi logo on Android and added a dedicated support banner to the welcome screens.
- Added a dismissible support window for the next update and its Google Play launch. Reminders can appear on Sketchbooks once before noon and once after noon.

## 1.15.58

- Matched the in-app Ko-fi logo to the GitHub badge’s blue circle, white cup, and red heart.

## 1.15.57

- Renamed the donation link to **Support BlankCanvas on Ko-fi**.

## 1.15.56

- Added **Support Black Gate on Ko-fi** with the Ko-fi logo in Settings, Profile, and on the last welcome screen. The link opens in your browser.
- Added dismissible Ko-fi reminders on Sketchbooks up to twice a day. Turn them off in Settings.

## 1.15.55

- Moved custom brush creation above the brush list and marked QR import as **Still in testing**.

## 1.15.54

- Added offline brush QR import to the Brush Gallery. Choose a preset from a screenshot, preview its stroke, and save it as a custom brush.
- Supported ibisPaint exports carry over the name, size, and opacity. Choose a local brush engine for the tip and pressure response.

## 1.15.53

- Expanded the thank-you to Rain (雨) on the welcome screen and in About & Legal to credit her ideas for many BlankCanvas features.

## 1.15.52

- Kept the brush picker, Undo and Redo, and zoom controls aligned as the brush name or zoom readout changes.
- Reserved a bottom row for the landscape docks and kept brush settings scrollable above them on short screens.
- Moved studio messages into the drawing area so they stay clear of the dock buttons.

## 1.15.51

- Added an independent real-time stabilizer for Lasso Fill. Adjust its strength from the brush tray while Lasso Fill is active.

## 1.15.50

- Added Lasso Fill to preview and fill a freehand shape with the selected color as soon as you lift.
- Smoothed the eyedropper magnifier and kept its readout inside the workspace and clear of the docks.
- Rebalanced the landscape color-wheel header and kept the floating palette and its move handle above the toolbar.
- Sharpened shape previews and outlines, improved touch selection, and ignored taps that would leave tiny stray shapes.
- Fixed clipping on the selected brush outline in the portrait drawing dock.
- Kept selected tools and swatches visible in scrolling rows, with focus outlines inside the controls.

## 1.15.49

- Hold on the canvas for two seconds to open the eyedropper magnifier. Lift to use the sampled color.

## 1.15.48

- Hold a finger or stylus still on the canvas for three seconds to open the eyedropper magnifier. Slide to inspect nearby pixels, then lift to use the selected color.
- The magnifier shows a swatch and hex value for the pixel under the crosshair. The Eyedropper tool opens the same magnifier immediately.

## 1.15.47

- A compact brush palette with illustrated pen tips, swatches, and a separate panel for brush settings.
- Quieter light-mode surfaces and floating landscape docks leave more visual space for artwork.
- Refreshed Sketchbooks with bound covers, artwork previews, and a more compact action row.

## 1.15.46

- Added Auto, Performance, and Full quality under Settings → Canvas rendering. Performance mode reduces on-screen pixel work and keeps exports at their original resolution.
- Recent stroke undo restores the affected pixels from a bounded cache. Busy canvases can skip replaying their drawing history.
- The studio creates sample artwork when it is first displayed, reducing work during startup.

## 1.15.45

- Busy canvases reuse unchanged layer effects beneath the active stroke, including blending, clipping, and screen tones.
- Layer thumbnails draw new strokes onto their cached preview when possible, so the Layers panel stays responsive on detailed drawings.

## 1.15.44

- Two-finger undo and three-finger redo happen on the first lift. Pinch, pan, and drawing keep their own touch behavior.
- OLED dark mode gives the workspace and navigation true-black backgrounds, with softer panel surfaces and readable controls.
- Compact toolbars, scrollable dialogs with a fixed close button, layer controls, and the color picker fit narrow and short screens more reliably.

## 1.15.43

- Fixed the lasso placement preview while retaining the long-stroke performance improvements.

## 1.15.42

- Long Watercolor, Wide Wash, and textured strokes reuse their stable samples as you drag.
- Markers, translucent pens, the Technical Pen, and the eraser cache their stroke coverage so they can update the moving tip without repainting the full stroke.
- Cached paper backgrounds and smaller updates for symmetry copies reduce per-frame canvas work.

## 1.15.41

- Added Velvet Liner, Wash Liner, Grain Liner, Manga Nib, Speed Nib, and Bristle Brush.
- Pens and markers have individual nib shapes, pressure curves, speed responses, and textures. Brush Gallery previews use the same profiles as drawing.
- New strokes save their pen style in editable backups. Existing strokes retain their original appearance.

## 1.15.40

- India Ink, Brush Pen, and other round pens draw curved joins between samples while preserving pressure and tapered tips.
- Opaque ink reuses the part of a live stroke already drawn, reducing the amount of work needed as long strokes grow.

## 1.15.39

- The drawing studio opens with 3 px India Ink for clean linework. New canvases start with black ink.
- Solid pens keep a stronger ink line through the middle of a fast stroke, with fine starts and pointed finishes. Graphite is available in the Brush Tray for textured sketching.

## 1.15.38

- Fast flicks start fine and finish in a point while you draw. The tip keeps its shape on lift, including after a short pause or a slight finger movement.
- Slow strokes keep their width. A deliberate slowdown widens the line as it moves. Force Fade still controls the ends when enabled.

## 1.15.37

- Brush and pen strokes respond to hand speed as you draw. Slow strokes keep their width, fast flicks taper to a fine point, and the stroke widens smoothly as you slow down again.
- Speed taper is on by default for finger and stylus drawing. Change it for all brushes or for the current brush in **Brush Tray → Stabilizer**.
- The live tip carries its width through Real Time stabilization and pen lift. Editable backups retain the width changes from the original stroke.

## 1.15.36

- Studio layers now show updated thumbnails, one-percent opacity controls, and individual commands for clipping, Alpha Lock, edit lock, solo, filters, merging, and transparent PNG export.
- Add layers above the selected layer, import pictures, or create a raster, adjustment, or image layer. Select Opacity constrains painting to the selected pixels. White to Transparent can preserve color or convert the result to grayscale.
- Transform a whole layer with translation, scaling, rotation, perspective corners, or a nine-point mesh. Repeat keeps the original and adds the transformed copy. Whole-layer flips edit the drawing. Canvas flips change the view.
- Canvas Background offers a solid paper color, light and dark checkerboard previews, and seven textures. The paper color picker includes a hue ring, saturation and brightness diamond, swatches, channel sliders, and a hex field.
- Added Darken and Lighten blend groups, Contrast presets, and four screen tones. Editable canvas backups save layer settings, opacity selections, and paper options.

## 1.15.35

- Landscape moves the eye, Exit to Home, Canvas options, appearance, and Export into the bottom docks. The canvas extends into the former header area.
- On narrow screens, Canvas options keeps appearance, export, and any compacted view controls within reach. Canvas options also shows the drawing’s name and save status in landscape.

## 1.15.34

- The main landscape toolbar splits into two bottom-corner docks. The canvas stays visible and drawable between them.
- The drawing dock keeps the brush wheel and drawing tools together. The opposite dock holds Studio, undo, redo, and zoom. Both docks mirror in left-handed mode.
- On Android 11 and newer, the normal landscape workspace can draw into the side cutout area. The main docks use Android’s reported safe insets.

## 1.15.33

- In landscape, the brush wheel and Brush Tray open at one bottom corner and Studio opens at the other. Left-handed mode mirrors the placement.
- The landscape brush wheel uses a circular outline and touch area. The canvas extends beneath it and stays drawable around its edge.
- Short landscape screens use one bottom toolbar row. Additional drawing tools remain available through More drawing tools.

## 1.15.32

- The landscape brush wheel has a round outline and docks beside the canvas. Portrait and compact landscape screens use a single scrollable row.
- The docked color picker gives swatches their own row, keeps the color wheel fully visible, and lets the channel controls scroll separately. The selection marker stays inside the triangle at its corners and edges.
- Rotating or resizing the screen moves the open picker to the right dock and preserves the chosen color. Selection controls return when the quick brushes or color picker close.

## 1.15.31

- Real Time textured brushes refresh the pixels around the moving stroke tip, including mirrored and radial copies.
- Drawing reuses stationary guide backgrounds and skips paper shadows when the page edges are offscreen. Autosave gives active gestures a short window to finish before writing artwork to storage.
- BlankCanvas requests the fastest refresh rate supported at the current resolution, including 120 Hz on compatible displays. Android 15 and newer also receive that request directly from the drawing view.

## 1.15.30

- The Studio panel, Brush Tray, and selection tools have their own space beside or below the canvas. On compact screens, the color picker docks, with a separate confirmation button and scrollable controls.
- Workspace panels use simpler backgrounds to reduce the work needed while drawing.
- Graphite, spray, pastel, and other textured brushes reuse their live render at pen lift. Symmetry copies share pen outlines, and copies outside the zoomed viewport can skip drawing until they come into view.
- Lasso Copy moves large pixel reads and image encoding to a background worker. Copies keep their connected pixels, layer opacity, and blend mode.
- Copying artwork reuses the existing layer images and thumbnails. Saved custom brush strokes keep the base brush they were drawn with.

## 1.15.29

- The triangle color picker is upright and centered inside the hue ring. The top point shows the selected hue, and the bottom corners blend toward white and black.
- Touch selection and the color marker follow the new triangle. This build uses the same signing key as stable 1.15.28.

## 1.15.28

- Drag the six-dot grip on any layer to move it directly between layers, to the top, or to the bottom. A drop line marks the new position, and the layer panel scrolls during a long drag.
- The new order applies to both the artwork and the layer list. Undo and Redo work on each move. Focus a grip and use the arrow keys, Home, or End to reorder with a keyboard.
- This build uses the stable 1.15.27 signing key and installs in place over that release.

## 1.15.27

**Android update compatibility.** This release uses the same signing key as stable 1.15.10 and earlier stable builds. If you installed the 1.15.26 preview, export a studio backup outside the app and verify it before uninstalling the preview and installing this release. Uninstalling can erase saved canvases.

- Based on the artwork tools and interface from the supplied BlankCanvas 1.15.26 Android build.
- The triangle color picker keeps hue selection on the outer ring and places saturation and brightness in a separate, correctly aligned triangle.
- Both the Eraser tool and stylus eraser remove ink without leaving a stuck stroke or picking up the active brush’s texture.
- Hold a layer for two seconds, then drag it up or down. The layer panel scrolls at its edges during a drag.
- Keep rendered layers in memory during zoomed drawing and reuse them during small pans and rotations. Layer thumbnails also reuse rendered artwork.

## 1.15.10

- Real Time stabilization preserves deliberate corners at high strength and shows the stroke tip while the pen is down.
- Force Fade previews both tapered ends during a stabilized Real Time stroke, so the tip keeps its shape when you lift the pen.

## 1.15.9

- Refined the Real Time stabilizer to steady slow strokes and follow faster pen movement more closely across different stylus sampling rates.
- Smoothed small pressure changes and the end of live strokes while preserving the point where the pen lifts.
- Lasso Copy reuses the active layer’s exact raster when available. Larger copies extract connected pixels and encode them in a background worker.
- Android requests the fastest display mode at the current resolution. Dark Mode uses true-black surfaces for an OLED-style interface.

## 1.15.8

- Resize artwork held by Lasso or Magic Wand. Drag a corner to keep the opposite corner anchored, or use the percentage slider to resize around the center.
- The Brush Tray now holds brush controls together, including Opacity and 1 px size buttons. The Studio panel holds Layers and Precision.
- Added a Stroke Stabilizer with Real Time and After smoothing, adjustable strength, a Legacy option, per-brush settings, and Force Fade for tapered stroke ends.

## 1.15.7

- The opening starts directly on one lined sheet with “BlankCanvas” written on it. The sheet curls upward to reveal Sketchbooks.

## 1.15.6

- The Van Gogh cover is now a rigid wooden board that rotates upward on its top hinge, with a visible edge and flat artwork.
- One lined sheet curls upward after the board has opened, revealing Sketchbooks.

## 1.15.5

- A new BlackGate and BlankCanvas cover lifts upward to reveal a ruled sheet. That sheet then lifts to open Sketchbooks.
- The cover features Vincent van Gogh’s public-domain painting [The Starry Night (1889)](https://www.moma.org/collection/works/79802), bundled offline from the [digital artwork file](https://github.com/jcjohnson/neural-style/blob/master/examples/inputs/starry_night.jpg).

## 1.15.4

- A single ruled sheet lifts from the lower edge and rolls upward, progressively revealing the Sketchbooks dashboard.
- The roughly 1.6-second opening follows the reference motion with a broad curved fold and a soft shadow.

## 1.15.3

- The full-screen intro uses four slower page turns before opening Sketchbooks.
- Each ruled sheet curls from the bottom-right corner with a clearer shadow, bent lines on the underside, and the next sheet visible underneath.

## 1.15.2

- The 20-page sequence finishes before Sketchbooks zooms into view. First-time users see the animation after finishing the welcome screens.
- The intro accounts for dropped frames and keeps its timed fallback. Returning to an open canvas keeps that canvas in view.

## 1.15.1

- Fixed an Android startup error that showed a white screen by loading all drawing scripts in the same order as the web app.
- The lined-page intro curls from the bottom-right corner, plays soft effects at the saved sound volume, and has a timed fallback. Android offers a retry if the drawing workspace cannot start.

## 1.15.0

- Flip Lasso, Magic Wand, and rectangular selections left/right or up/down, with a live preview and undo.
- Mirror brushes, erasers, and shape strokes as you draw. Choose left/right, top/bottom, four-way, radial, or kaleidoscope symmetry and reposition the center.
- Draw geometric shapes, speech bubbles, and isometric wireframe forms. Smart Shape refines freehand lines, rectangles, and ellipses.
- Added straight, circle, ellipse, and radial rulers, adjustable grid spacing, isometric and perspective guides, manuscript margins, a reference window, and pixelated zoom.
- Added a color wheel with HEX, RGB, HSB, opacity, and saved palettes.
- The full-screen white intro turns 20 lined pages, speeding up one by one, and zooms through the final page into the app.

## 1.14.0

- Added Rotate to Lasso and Magic Wand selections. Turn connected artwork around its center, preview the result, and tap Place.
- Added a rotation handle, angle slider, and 90-degree turns to selection transforms. Turning a selection keeps the canvas at its current zoom and angle.
- Rotation is undoable and preserved in editable backups and exports.

## 1.13.1

- Slowed the sketchpad opening to two seconds, with a continuous cover turn, a pause on the open page, and a separate fade.
- Synchronized the cover and sketchpad movement to preserve framing in portrait and landscape.

## 1.13.0

- Added a sketchpad cover that flips open when BlankCanvas starts and when you return to the app.
- Extended coordinated motion to gallery controls, lessons, progress charts, profile, settings, and studio controls.
- Kept the launch animation responsive to input and the system reduced-motion preference.

## 1.12.1

- Added a smooth, staggered spin when the circular focus dock and brush wheel open.
- Applied consistent entrances and exits to menus, brush controls, selection actions, and panels, with coordinated transitions for sketchbooks, settings, and onboarding.
- Preserved direct canvas gestures and respected the system reduced-motion preference.

## 1.12.0

- Added Magic Wand, layer filters, Smudge, Blur, three Special Pens, editable vector nodes, frame dividers, and text formatting in a redesigned tool picker.
- Added gallery multi-select, artwork details, sharing, permanent deletion, and layered PSD export.
- Added drawing playback and silent MP4 time-lapse export. Existing canvases replay their saved operations in layer order when draw order is unavailable.
- Added Android save and import folder preferences using the system file picker.

## 1.11.1

- Fixed missed taps on lasso actions immediately after a touch gesture.
- Includes the lasso actions and bucket improvements introduced in 1.11.0.

## 1.11.0

- Added Copy, Delete, Move, and Fill to the lasso. Copy, Delete, and Move follow connected artwork on the active layer. Fill colors the outline you drew.
- Added a placement preview for moves. Tap Place to apply the move as a single undoable edit.
- Improved bucket responsiveness by reusing fixed-paper renders and handling large pixel searches off the drawing thread on compatible devices.
- Updated editable backups to preserve lasso fills and erased areas.

## 1.10.0

- Added Settings controls to pin and reorder favorite brushes and tools at the front of the brush tray.
- Made the circular focus dock customizable with up to seven shortcuts and an eye button to return to the full studio.
- Let artists drag the focus dot or the center of the open dock and save that position across sessions.
- Included both shortcut layouts and the dock position in studio backups.

## 1.9.0

- Added optional studio backup and restore for editable canvases, palettes, brushes, profiles, preferences, and progress.
- Added recovery when Android WebView’s renderer stops and reduced canvas cache memory on larger drawings.
- Expanded the gallery to 29 built-in tools with distinct icons, rendered stroke samples, and sizes adjustable directly from the brush tray.
- Added roughness and a pixel tip editor for creating and editing custom brushes.
- Added a toolbar shortcut for tap-to-fill and Lasso Duplicate for copying connected artwork on the active layer.

## 1.8.2

- Added Rain’s illustrated profile picture above the sparkling thank-you on the first welcome screen.
- Added a direct invitation to follow @rain_quill on TikTok.

## 1.8.1

- Added a special thank-you to Rain (雨) on the first welcome screen, with a link to her TikTok and all five suggestions she shared.

## 1.8.0

Special thanks to Rain (雨) for testing BlankCanvas and sharing **five suggestions** from her drawing workflow. [@rain_quill on TikTok](https://www.tiktok.com/@rain_quill)

1. **Color workflow** adds saved custom palettes and an eyedropper that samples the visible artwork.
2. **Brushes** adds Fineliner, Flat Brush, and Spray.
3. **Fill** adds a bucket that uses visible artwork as boundaries and writes the fill to the active layer.
4. **Selection and transform** lets you move, resize, or skew a rectangular selection on the active layer. Applied edits can be undone.
5. **Performance** reduces repeated work on textured strokes, reuses canvas renders while panning fixed paper, and caches library thumbnails.

## 1.7.1

- Removed the default blue tap highlight in Android WebView. Buttons keep their pressed animation, and keyboard focus stays visible in both themes.

## 1.7.0

- Redesigned the buttons with Flaticon UIcons, clearer selection states, and rounded touch targets.
- Switched the interface to monochrome, with white surfaces in light mode and black and charcoal surfaces in dark mode.
- Kept drawing colors, custom paper, and imported artwork available in either theme.
- Added icon credits to About & legal and refreshed the GitHub screenshots.

## 1.6.0

- Moved the regular studio controls outside the drawing area.
- Added an eye button that hides the controls in focus mode. The small dot opens a circular dock for brushes, color, layers, guides, undo, redo, and export.
- Brush and tool selections close the focus dock so you can return to drawing straight away.
- Updated the drawing lesson and GitHub screenshots to show how to use focus mode.

## 1.5.0

- Redesigned Home as a sketchbook library with selectable covers, live artwork thumbnails, and a page view.
- Gave the drawing canvas more room with floating tools, a quick-access brush and color tray, and collapsible studio panels.
- Added offline editable backups that restore artwork, layers, reference images, and canvas settings into a new sketchbook.
- Updated the in-app lessons and added screenshots of the library and drawing tools to GitHub.

## 1.4.1

- Identified BlankCanvas as an official BlackGate app.
- Added copyright, terms of use, and privacy notices in Settings and on GitHub.
- Clarified the rights to use the official APK and export your own work, and preserved the bundled Pipiu MIT notice.

## 1.4.0

- Simplified BlankCanvas to a 2D sketchbook. Existing 2D strokes, references, and layers still open.
- Added a canvas manager for creating, searching, renaming, duplicating, and customizing fixed or infinite canvases. Deleted canvases can be restored from Home.
- Applied the 2D blueprint guidance with landscape side controls, handedness, finger-drawing settings, distraction-free drawing, three-finger redo, and smoother transitions that respect reduced motion.
- Kept view state separate from artwork and added JPEG beside PNG export.

## 1.3.0

- Added offline Pipiu sound effects for navigation, switching brushes and 3D tools, committing brush strokes, undo and redo, finishing lessons, and exporting PNGs.
- Added a sound toggle, independent volume control, and a preview button in Settings. Preferences are saved on the device.

## 1.2.0

- Draw rounded, pressure-sensitive 3D brush strokes on the floor, front wall, or side wall. Change height and stroke lift to draw above or below the paper.
- Brush color directly onto an existing 3D stroke and orbit to see the result. Paper mode keeps flat sketching available in the same view.
- Added Soft Pastel, a muted palette, and animated 2D-to-3D and welcome transitions with reduced-motion support.
- Extended the Learn section with in-studio, step-by-step guides for 3D drawing and exporting.
- GitHub releases now carry a version-specific app preview, and the README links to the latest one.

## 1.1.0

- Added the welcome flow, dashboard, on-device profiles, usage stats, three lessons, settings, and a sample paywall.
- Added two-finger undo, 2D rotation and zoom, and separate 3D Shapes and 3D View modes.
- Cached completed layers for drawing and canvas gestures. Browser validation covered 36 layers and 2,340 strokes.
- The APK installed and launched on Android 15 emulation. The emulator did not render the studio during verification, so physical-device behavior remains unverified.
