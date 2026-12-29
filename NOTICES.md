# Third-party attribution

Applies to upstream components only; it grants no license over this repository's own build scripts or workflow.

## OpenChamber image

The image downloads an upstream OpenChamber web release (MIT, `Copyright (c) 2025 Bohdan Triapitsyn`) and applies the self-update guard. The upstream license ships at `/usr/share/licenses/openchamber/LICENSE` and in [`docker/openchamber/openchamber-licence.txt`](docker/openchamber/openchamber-licence.txt). Production dependencies keep their notices under `node_modules`. Debian package copyright files remain under `/usr/share/doc`. The server Node license is in `/nodejs/LICENSE`. Bun and uv notices are under `/usr/local/share/licenses`.

## Sandbox browser

The image downloads [Obscura](https://github.com/h4ckf0r0day/obscura) (Apache-2.0) release binaries and installs its license under `/usr/local/share/licenses/obscura/`. It installs `playwright-core` (Apache-2.0) from npm without bundled browsers and copies its license to `/usr/local/share/licenses/playwright-core-LICENSE`. The `browser` wrapper in `docker/openchamber/tools/browser-cli.mjs` is part of this repository.
