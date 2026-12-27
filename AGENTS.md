# BlankCanvas release instructions

For app updates, advance the Android version name and version code in `app/AndroidManifest.xml`, add the new version to `CHANGELOG.md`, and build and verify a signed APK using the existing signing key. Copy the verified APK to `release/BlankCanvas.apk` and add a screenshot showing the update at `docs/screenshots/releases/<version>.jpg`. The release workflow publishes it as the latest preview. Keep the key and its credentials outside Git.

Publish completed app updates to `main` with the source and matching APK in the same commit. The GitHub release workflow verifies the package and publishes it at the matching version tag. Check that the release exists and has the APK attached before reporting that publication succeeded. Documentation-only updates do not require an app version bump.

Refresh the screenshots in the README's current gallery when a stable update changes the UI they show. Capture them from the signed build and keep the older versioned images available.

## Interface motion

Use the shared motion timings for new menus, panels, and screens. Give opening controls a short entrance and spin radial icons once when their menu opens. Keep controls usable throughout the transition and respect the system reduced-motion preference.
