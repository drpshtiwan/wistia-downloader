# Wistia Downloader (Chrome Extension)

A minimal MV3 Chrome extension that detects Wistia embed metadata requests and logs the original asset URL, plus adds a floating button to save the original video as video.mp4 via the browser downloads API.

## Download

![Download button](./dowbload.png)

## Features

- Logs the original asset when a Wistia video loads:
  - `[WistiaDownloader/injected] logged original asset {name: '...', url: '...'}`
- Floating button: “Save Wistia Original”
  - Downloads the original file as `video.mp4` using Chrome’s downloads API

## Install (Clone and Load Unpacked)

1. Clone the repository:
   ```bash
   git clone https://github.com/drpshtiwan/wistia-downloader.git
   cd wistia-downloader
   ```
   - Alternatively, download the ZIP from GitHub and extract it.
2. Open Chrome → `chrome://extensions`
3. Enable “Developer mode” (top-right)
4. Click “Load unpacked” and select the `wistia-downloader` folder you just cloned
5. Ensure the extension is enabled

## Usage

1. Visit a page with a Wistia video
2. When the embed JSON loads, the console shows the log line above
3. A floating button appears at the bottom-right: “Save Wistia Original”
4. Click it to save `video.mp4`


## Files

- `manifest.json` — MV3 manifest, permissions, and service worker
- `content.js` — injects the page-context script and relays download requests to background
- `injected.js` — runs in page context; hooks fetch/XHR, logs the original URL, adds the save button
- `background.js` — handles downloads via `chrome.downloads.download`

## Permissions

- `downloads` — to save the file as `video.mp4`
- `scripting` — to inject the main-world script
- `host_permissions: https://fast.wistia.com/*` — to observe Wistia embed requests

 

## Troubleshooting

- Reload the extension after changes: `chrome://extensions` → Reload
- If you don’t see the button, refresh the page with the Wistia video and check the DevTools console
- Some pages embed Wistia in iframes; the extension injects into all frames at `document_start`

## Add this project to GitHub

Below are two options. Use whichever you prefer.

### Option A: Using GitHub CLI (gh)

Prereq: `brew install gh` and `gh auth login`.

```bash
cd /Users/pshiwanmahmood/code/wistia-downloader
git init -b main
git add .
git commit -m "feat: initial Wistia downloader extension"
gh repo create drpshtiwan/wistia-downloader --source . --public --push
```

### Option B: Manual remote

1) Create an empty repo on GitHub (e.g., `https://github.com/drpshtiwan/wistia-downloader`)

2) Run:

```bash
cd /Users/pshiwanmahmood/code/wistia-downloader
git init -b main
git add .
git commit -m "feat: initial Wistia downloader extension"
git remote add origin https://github.com/drpshtiwan/wistia-downloader.git
git push -u origin main
```

## Privacy

- No data is transmitted anywhere by this extension
- It only observes Wistia embed responses in the current page and offers a direct download
