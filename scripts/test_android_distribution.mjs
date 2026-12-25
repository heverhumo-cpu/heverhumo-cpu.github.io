import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");
const [gradle, activity, baseManifest, playManifest, buildWorkflow, releaseWorkflow] = await Promise.all([
  read("android/app/build.gradle.kts"),
  read("android/app/src/main/java/com/heverhumo/cesciamigo/MainActivity.kt"),
  read("android/app/src/main/AndroidManifest.xml"),
  read("android/app/src/play/AndroidManifest.xml"),
  read(".github/workflows/android-build.yml"),
  read(".github/workflows/android-release.yml")
]);

assert.match(gradle, /create\("play"\)[\s\S]*?buildConfigField\("boolean", "ENABLE_GITHUB_UPDATER", "false"\)/);
assert.match(gradle, /create\("direct"\)[\s\S]*?applicationIdSuffix = "\.direct"[\s\S]*?buildConfigField\("boolean", "ENABLE_GITHUB_UPDATER", "true"\)/);
assert.match(gradle, /release\s*\{[\s\S]*?\/\/ Public release uses the permanent package ID/);
assert.ok(gradle.includes('applicationId = "com.heverhumo.cesciamigo"'));
const releaseBlock = gradle.match(/release\s*\{([\s\S]*?)\n        \}/)?.[1] || "";
assert.doesNotMatch(releaseBlock, /applicationIdSuffix/);
assert.match(activity, /if \(BuildConfig\.ENABLE_GITHUB_UPDATER\)\s*\{[\s\S]*?registerUpdateDownloadReceiver\(\)[\s\S]*?checkForAppUpdate\(\)/);
assert.ok(activity.includes("setAcceptThirdPartyCookies(webView, false)"), "WebView no debe aceptar cookies de terceros innecesarias.");
assert.ok(baseManifest.includes('android.permission.REQUEST_INSTALL_PACKAGES'));
assert.match(playManifest, /android\.permission\.REQUEST_INSTALL_PACKAGES[^>]*tools:node="remove"/);
assert.ok(buildWorkflow.includes(":app:testDirectDebugUnitTest :app:assembleDirectDebug :app:assemblePlayRelease"));
assert.ok(releaseWorkflow.includes(":app:bundlePlayRelease :app:assemblePlayRelease :app:assembleDirectRelease"));
assert.ok(releaseWorkflow.includes("app-play-release.aab"));
assert.ok(releaseWorkflow.includes("app-direct-release.apk"));
assert.ok(releaseWorkflow.includes("Verify signed Play package identity and signatures"));
assert.ok(releaseWorkflow.includes("apksigner") && releaseWorkflow.includes("jarsigner -verify"));
assert.ok(releaseWorkflow.includes('test "$PACKAGE_NAME" = "com.heverhumo.cesciamigo"'));
assert.ok(releaseWorkflow.includes('test "$DIRECT_PACKAGE" = "com.heverhumo.cesciamigo.direct"'));
assert.ok(releaseWorkflow.includes('test "$TARGET_SDK" = "36"'));
assert.ok(releaseWorkflow.includes("android.permission.REQUEST_INSTALL_PACKAGES"));
assert.match(buildWorkflow + releaseWorkflow, /DIALOG_ONLY=1 node android\/scripts\/download-dialog-audio\.mjs/, "Android solo debe empaquetar los audios de diálogo comprimidos.");
assert.doesNotMatch(buildWorkflow + releaseWorkflow, /node android\/scripts\/download-dialog-audio\.mjs(?![^\\n]*DIALOG_ONLY=1)/, "No se permite descargar el catálogo completo de audio para Android.");

console.log("OK: Play variant uses the permanent app ID and removes external APK installation; direct variant retains its separate package and updater.");
