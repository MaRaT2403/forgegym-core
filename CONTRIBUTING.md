# Contributing to ForgeGym Core

Thanks for your interest in contributing to `@forgegym/core`!

## Development

1. Ensure Node.js 22+ is installed.
2. Run tests:
   ```bash
   npm test
   ```
3. Keep all engine modules pure (zero DOM or Node-only dependencies inside `src/engine/`) so they run identically in Telegram WebViews, browsers, and backend workers.
4. Keep mobile WebView performance first: avoid heavy dependencies, keep first-bundle impact minimal, and test narrow viewports down to `320px`.
