# Guqiya Lens Console Prototype

This workspace now contains a brand-new Chrome Extension prototype inspired by the SynVow architecture, but rebuilt around a handheld console UI.

## What it does

- Injects a floating handheld console into webpages.
- Starts in `Image Mode`.
- Flips between `Image Mode` and `Prompt Mode` by clicking the screen or the center button.
- Uses `B` to capture the current visible tab and mock a prompt-generation flow.
- Uses `A` to mock an image-generation flow.
- Uses `X` to open a side drawer for aspect ratio and resolution.
- Uses `Y` to open a side drawer for history.
- Maps keyboard `X`, `Y`, `A`, `B`, and `Esc` to the same console actions when the panel is open.
- Includes `preview.html` for local UI testing without installing the extension.
- Persists settings and history in `chrome.storage.local`.

## Files

- `manifest.json`: MV3 extension manifest
- `background.js`: message router, tab capture, settings/history persistence
- `content.js`: Shadow DOM UI, reducer/store, mock flows, audio playback
- `content.css`: root CSS variable hook
- `preview.html`: local browser harness with a lightweight Chrome API stub

## Load in Chrome

1. Open `chrome://extensions`
2. Enable Developer Mode
3. Choose `Load unpacked`
4. Select this folder: `F:\codex\Guqiya Lens`

## Local Preview

Open `preview.html` directly in a browser. The console opens automatically and uses `localStorage` plus a fake screenshot source so the prompt and mock-image flows can be tested outside Chrome extension mode.

## Notes

- This is a front-end prototype. No real AI APIs are called yet.
- The mock image result is generated locally with canvas.
