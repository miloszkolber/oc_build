## About

One OpenChamber image supplies the web UI, development tools and headless browser CLI (Obscura and playwright-core). Behavior changes follow the [spec-driven workflow](openspec/README.md#working-a-change).

## Layout

| Path | Purpose |
| --- | --- |
| [`docker/openchamber/`](docker/openchamber/README.md) | App image, release automation, checks and local build instructions |
| [Workspace commands](docker/sandbox/README.md) | Tool inventory, shared caches, browser CLI and live execution boundaries |
| [`skill/`](skill/README.md) | Agent-facing workspace skill: browser evidence and the development sandbox |

## Build and release

See the package READMEs for image contents, release behavior, verification and build commands.

## Documentation

[`openspec/`](openspec/README.md) is the single documentation and planning tree: implemented [contracts](openspec/specs/), scoped [changes](openspec/changes/) and the [deferred backlog](openspec/backlog.md). Start at [`openspec/README.md`](openspec/README.md).
