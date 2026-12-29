# Development tools in OpenChamber

The [application image](../openchamber/README.md) includes these tools. There is no separate sandbox image or service. The name `sandbox` is a convenience command, not an isolation boundary.

## Toolchains

Copied from pinned upstream images so the runtime needs no package downloader for them:

| Runtime | Source | Why |
| --- | --- | --- |
| Bun 1.4.5 | `oven/bun:1.4.5` | JavaScript builds and repository checks |
| Go 1.27 | `golang:1.27-bookworm` | `toolkit/*` services, uncanny_lab |
| Rust and Cargo 1.100.1 | `rust:1-bookworm` digest-pinned | Rust development and native builds |
| Node 22 + npm | `node:22-bookworm-slim` base | OpenChamber bundle, rembric, QA tooling |
| pnpm 11.29.1 | `npm install -g` at build | JavaScript package management |
| uv 0.13.17 + uvx | `ghcr.io/astral-sh/uv:0.13.17` | Python env/deps, uncanny_lab |
| OpenSpec 2.2.0 | `@fission-ai/openspec@2.2.0` | spec-driven change validation |
| Obscura 0.3.0 | `h4ckf0r0day/obscura` standard release, SHA-256 pinned | headless browser engine and CDP server |
| playwright-core 1.66.1 | npm install, no browser download | scripted interaction over Obscura CDP |

Most upstream images use versioned tags rather than immutable digests. Mutable tags and Debian package resolution mean the build is not bit-reproducible. The build inventory records the versions actually assembled.

When updating Bun, uv or Obscura, review the tagged upstream license files and update their URLs and SHA-256 checksums alongside the binary pins. The offline check requires these notices and the playwright-core license under `/usr/local/share/licenses`.

Debian apt adds the OS build basics: build-essential, pkg-config, git, openssh-client, curl, ca-certificates, jq, ripgrep, file, unzip, zip, xz-utils, tar, patch, less, procps, python3 (with venv/dev).

Chromium is intentionally absent; headless browsing uses Obscura. Container-image tooling (Docker, compose, buildx) is intentionally absent too: the sandbox provides toolchains, and container builds run on the host runtime. The image check asserts that absence and exercises the browser CLI offline.

## Run commands

From a mounted checkout, use the running service:

```sh
docker compose -f <deployment-compose> exec -T -w "$PWD" openchamber workspace bun test
docker compose -f <deployment-compose> exec -T -w "$PWD" openchamber workspace go test ./...
```

`workspace` starts each command with the development PATH (Node 22), an allowlisted environment and unique temporary home, TMPDIR and XDG paths. Normal exit removes scratch. An abrupt kill can leave files until container replacement. Package caches persist under `/cache`; dependencies and outputs stay in the checkout. The UI uses the pinned Node 24 runtime. Direct exec also has the tools but inherits service settings and credentials.

Builds share processes, mounts, network and resources with the UI. Only run trusted commands. Bind dev servers to `127.0.0.1`, not all interfaces. Keep them in the foreground and stop them when done. Do not mount Docker or run container tooling here.

The `workspace-tools` stage is a check target, not a published product. The final image check runs the tool smoke tests and verifies the wrapper before publication.

## Headless browser CLI

The image ships `obscura` (engine, `fetch`/`serve`/`scrape`), `obscura-worker` and a `browser` wrapper over `playwright-core`:

```sh
sandbox browser text https://example.com
sandbox browser html https://example.com
sandbox browser shot https://example.com page.png --viewport 1440x1000 --full-page
sandbox browser pdf https://example.com page.pdf
sandbox browser eval https://example.com 'document.title'
sandbox browser script https://example.com steps.mjs
```

`--allow-private-network` is required for loopback or private addresses. Screenshots need `--full-page` for the whole document. `script` files default-export an async `(page, browser)` function for clicks, typing and waits. The engine process exits when the command ends; nothing listens after it returns.
