# Refresh uv on its ZIP advisory and OpenSpec minor

## Why

uv 0.13.10 fixes [GHSA-vjvj-3m3f-fgmm](https://github.com/astral-sh/uv/security-advisories/GHSA-vjvj-3m3f-fgmm): a ZIP whose data-descriptor compressed size disagrees with its central directory installs different file contents than Python's zipfile, allowing payload obfuscation in attacker-controlled distributions. The sandbox ships uv 0.13.9. OpenSpec 2.2.0 adds a skill router without changing validation or archive commands.

## What Changes

Bump the sandbox uv/uvx to 0.13.10 and OpenSpec to 2.2.0, with their assertions and the documentation workflow pin. Other toolchains reviewed this run are current or outside published vulnerable ranges; pnpm 12 stays deferred in the backlog.
