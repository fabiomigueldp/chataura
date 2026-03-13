# Contributing

Thank you for contributing to Chat Aura.

## Development guidelines

- Keep all user-facing copy in English
- Preserve the extension's strict scope to `https://chatgpt.com/*`
- Prefer local bundled assets over remote runtime dependencies
- Keep the UI professional, minimal, and consistent with the existing visual system
- Avoid adding unrelated capabilities, permissions, or tracking logic

## Workflow

1. Load the extension locally through `chrome://extensions`
2. Make your changes
3. Reload the unpacked extension
4. Verify the popup, options page, and ChatGPT theme behavior

## Assets

If you update the logo or icon system, regenerate the packaged assets with:

```bash
python scripts/setup_assets.py
```

## Pull requests

Please keep pull requests focused, clearly described, and aligned with the extension's visual-polish scope.
