# Chat Aura

Chat Aura is a Chrome extension that refines the visual experience of ChatGPT on the web with curated themes, typography controls, and restrained interface polish.

The extension is intentionally scoped to `https://chatgpt.com/*` and focuses on presentation only.

## Features

- Curated visual presets designed specifically for ChatGPT
- Local bundled fonts with no runtime dependency on external font CDNs
- Chrome Sync storage for cross-device preference persistence
- Dedicated popup for quick adjustments and a full options page for deeper control
- Professional Chrome-facing metadata, icons, and localization scaffolding
- Strict site scope limited to `chatgpt.com`

## Project structure

```text
.
|- _locales/
|- assets/
|  |- fonts/
|  |- icons/
|- pages/
|- scripts/
|  |- extension/
|- styles/
|- manifest.json
|- README.md
```

## Main files

- `manifest.json` - Chrome extension manifest and runtime scope
- `pages/popup.html` - toolbar popup UI
- `pages/options.html` - full settings page exposed through Chrome
- `scripts/extension/shared-config.js` - presets, storage helpers, and shared configuration logic
- `scripts/extension/content.js` - theme application layer for ChatGPT
- `styles/ui.css` - shared design system styles
- `scripts/setup_assets.py` - packaged icon and asset generation utility

## Local development

1. Open `chrome://extensions`
2. Enable Developer mode
3. Click `Load unpacked`
4. Select this repository folder
5. Reload the extension after changes

## Regenerating assets

The repository includes a Python asset generation script:

```bash
python scripts/setup_assets.py
```

It regenerates:

- bundled font files when missing
- packaged PNG icons
- the primary SVG brand badge

## About the extension ID

Chrome extension IDs are technical identifiers derived from a signing key. They are not intended to be human-readable. The product name shown in Chrome comes from the manifest localization entries, not from the extension ID.

If you need a stable production ID across machines, add a manifest `key` generated from your packaging or Chrome Web Store workflow.

## License

This project is licensed under the MIT License. See `LICENSE`.
