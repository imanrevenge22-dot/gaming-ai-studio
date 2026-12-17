# EmiX.VI Android

Native Android WebView wrapper for the EmiX.VI GTA VI database website.

## Features
- Branded dark splash/theme and custom launcher emblem
- WebView with smart back navigation
- Pull-to-refresh and top loading indicator
- Offline retry screen
- HTML file chooser support for image/file uploads
- Deep-link entry points: `emixvi://open` and the GitHub Pages site URL

## Build
Push this repository branch and run the **Build EmiX.VI Android APK** GitHub Action. Download the `EmiXVI-debug-apk` artifact.

## HTTPS app links
The HTTPS intent filter is present. Android will only auto-open verified web links after a Digital Asset Links file is published at the exact host root:
`https://imanrevenge22-dot.github.io/.well-known/assetlinks.json`.
GitHub project pages do not serve repository files at that host-root path. For verified one-tap HTTPS app links, configure the custom domain `emixvi.ir` for the Pages site, then publish `/.well-known/assetlinks.json` there using the SHA-256 fingerprint of the final signing certificate. Until then Android may show the app chooser or keep opening the browser depending on device settings. Custom `emixvi://open` links can open the app when installed.
