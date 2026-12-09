# Pin the app runtime to the patched Node.js release

## Why

Node.js 24.24.0 is a December 9 security release fixing High- and Medium-severity http2, TLS and crypto defects in the 24.x line. The distroless `nodejs24-debian12` index still carries 24.14.0, and the available Debian 13 variant carries 24.23.0, so neither currently delivers the patches. The app serves HTTP and TLS to the host and the preview proxy, so its runtime patch level is part of the exposed surface.

## What Changes

The build downloads the official Node.js 24.24.0 Linux x64 runtime archive over HTTPS, verifies its pinned SHA-256 and replaces only the distroless `bin/node` and `LICENSE`. The distroless base, UID, entrypoint, external OpenCode topology and patched app behavior stay unchanged. The image check asserts the pinned runtime version.
