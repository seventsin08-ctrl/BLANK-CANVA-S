"""Verify the APK and print its version for the GitHub release workflow."""
import os
from pathlib import Path
import re
import subprocess
import sys
import xml.etree.ElementTree as ET

tools, apk = map(Path, sys.argv[1:])
manifest = ET.parse("app/AndroidManifest.xml").getroot()
android = "{http://schemas.android.com/apk/res/android}"
version = manifest.get(android + "versionName")
version_code = manifest.get(android + "versionCode")
if not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+", version or ""):
    sys.exit("Use a three-part numeric Android version name.")

badging = subprocess.check_output([tools / "aapt2", "dump", "badging", apk], text=True)
match = re.search(r"^package: name='([^']+)' versionCode='([^']+)' versionName='([^']+)'", badging, re.M)
if not match or match.groups() != (manifest.get("package"), version_code, version):
    sys.exit("The signed APK package and version must match app/AndroidManifest.xml.")

signature = subprocess.check_output(
    [tools / "apksigner", "verify", "--print-certs", apk], text=True
)
fingerprints = re.findall(r"certificate SHA-256 digest: ([0-9a-fA-F]+)", signature)
version_signer = Path(f"release/signer-{version}.sha256")
signer_record = version_signer if version_signer.is_file() else Path("release/signer.sha256")
expected = signer_record.read_text().strip().lower()
if [fingerprint.lower() for fingerprint in fingerprints] != [expected]:
    sys.exit("The APK must use the BlankCanvas signing certificate required for this version.")

changelog = Path("CHANGELOG.md").read_text()
notes = re.search(r"^## " + re.escape(version) + r"\s*\n(.*?)(?=^## |\Z)", changelog, re.M | re.S)
if not notes or not notes.group(1).strip():
    sys.exit("Add release notes for this version to CHANGELOG.md.")
Path(os.environ.get("RUNNER_TEMP", "/tmp"), "blankcanvas-release-notes.md").write_text(
    notes.group(1).strip() + "\n"
)
print(version)
