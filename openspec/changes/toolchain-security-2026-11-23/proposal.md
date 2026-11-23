# Refresh sandbox toolchains on security releases

## Why

Upstream shipped security releases: Bun 1.4.5 (HTTP/3, TLS, DNS, Zstandard and their dependency updates), uv 0.13.9 (wheels advertised under a different package name are rejected), and pnpm 11.29.0 (OTP config leak, local filesystem subdependency rejection, registry credential handling and config hardening). OpenSpec 2.1.1 is a minor follow-up whose workflow commands are unchanged.

## What Changes

Bump the sandbox's Bun, uv, pnpm and OpenSpec versions and their assertions, plus the documentation workflow's pinned OpenSpec. The app image's Bun base stays unchanged: that Bun only runs the build-time entrypoint regression and is not part of the app runtime closure, so a republish would be churn without security effect.
