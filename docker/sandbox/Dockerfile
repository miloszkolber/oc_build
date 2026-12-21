# syntax=mirror.gcr.io/docker/dockerfile:1

# Agent dev sandbox: the language/framework toolchains that /repo builds and
# tests need, plus one place for shared caches. Toolchains are copied from
# version-tagged upstream images so the runtime needs no downloader for them;
# Debian apt supplies the OS build basics. This image is deliberately NOT
# distroless: a dev image needs a shell and package managers. Headless browsing
# ships here as a CLI (Obscura + playwright-core), not as a separate image or
# MCP service. Container-image building is out of scope: the sandbox ships no
# Docker CLI, endpoint or build cache.

FROM mirror.gcr.io/oven/bun:1.4.5 AS bun
FROM mirror.gcr.io/library/golang:1.27-bookworm AS go
FROM ghcr.io/astral-sh/uv:0.13.17 AS uv
FROM mirror.gcr.io/library/rust:1-bookworm@sha256:ee8a3230f0354f37138a93947f3e75893448215e160623e125340aa2da114b1d AS rust

FROM mirror.gcr.io/library/node:22-bookworm-slim AS sandbox

# Shared, persistent caches. One download serves every repository and every
# run. GOTOOLCHAIN=local forbids Go from silently fetching a second toolchain.
# Ephemeral run state (HOME, TMPDIR, XDG_*) is expected to be a per-run mount.
ENV PATH=/opt/rust/bin:/usr/local/go/bin:/usr/local/bin:/usr/local/sbin:/usr/sbin:/usr/bin:/sbin:/bin \
    RUSTUP_HOME=/opt/rustup \
    CARGO_HOME=/cache/cargo \
    BUN_INSTALL_CACHE_DIR=/cache/bun \
    npm_config_cache=/cache/npm \
    PNPM_HOME=/cache/pnpm \
    PNPM_STORE_DIR=/cache/pnpm-store \
    GOTOOLCHAIN=local \
    GOPATH=/cache/go \
    GOMODCACHE=/cache/go/mod \
    GOCACHE=/cache/go/build \
    PIP_CACHE_DIR=/cache/pip \
    UV_CACHE_DIR=/cache/uv \
    UV_PYTHON_INSTALL_DIR=/cache/uv/python \
    HOME=/tmp/home \
    TMPDIR=/tmp \
    XDG_CACHE_HOME=/tmp/xdg-cache \
    XDG_CONFIG_HOME=/tmp/xdg-config \
    XDG_DATA_HOME=/tmp/xdg-data \
    XDG_STATE_HOME=/tmp/xdg-state

RUN apt-get update \
    && apt-get install --no-install-recommends -y \
        build-essential pkg-config \
        git openssh-client curl ca-certificates \
        jq ripgrep file unzip zip xz-utils tar patch less procps util-linux \
        python3 python3-venv python3-dev \
    && rm -rf /var/lib/apt/lists/*

COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
COPY --from=go /usr/local/go /usr/local/go
COPY --from=uv /uv /usr/local/bin/uv
COPY --from=uv /uvx /usr/local/bin/uvx
COPY --from=rust /usr/local/rustup /opt/rustup
COPY --from=rust /usr/local/cargo/bin /opt/rust/bin

RUN npm install --global --no-audit --no-fund pnpm@11.29.1 @fission-ai/openspec@2.2.0 \
    && rm -f /usr/local/bin/pnpm \
    && printf '#!/bin/sh\nexec node /usr/local/lib/node_modules/pnpm/bin/pnpm.mjs --store-dir "${PNPM_STORE_DIR:-/cache/pnpm-store}" "$@"\n' > /usr/local/bin/pnpm \
    && chmod +x /usr/local/bin/pnpm \
    && npm cache clean --force

# Debian login shells source /etc/profile, which rewrites PATH and drops
# /usr/local/go/bin. Re-add it so `bash -l` and `sh -lc` both find Go.
RUN printf 'export PATH=/opt/rust/bin:/usr/local/go/bin:$PATH\n' > /etc/profile.d/sandbox-path.sh

# Headless browser: Obscura (Rust, CDP) replaces the separate Chromium MCP
# image. playwright-core adds interaction without downloading a browser.
ARG OBSCURA_VERSION=0.2.9
ARG OBSCURA_SHA256=c96b3997f6a9993b113d3f680d4c0799583dace51bc6329803b34d9ec9c71b25
RUN set -eu; \
    curl -fsSL -o /tmp/obscura.tgz "https://github.com/h4ckf0r0day/obscura/releases/download/v${OBSCURA_VERSION}/obscura-x86_64-linux.tar.gz"; \
    printf '%s  /tmp/obscura.tgz\n' "$OBSCURA_SHA256" | sha256sum --check --status; \
    tar -xzf /tmp/obscura.tgz -C /usr/local/bin obscura obscura-worker; \
    chmod 0755 /usr/local/bin/obscura /usr/local/bin/obscura-worker; \
    rm /tmp/obscura.tgz; \
    mkdir -p /usr/local/share/licenses/bun /usr/local/share/licenses/uv /usr/local/share/licenses/obscura

# Standalone binary copies do not bring the upstream notices along.
ADD --chmod=0644 --checksum=sha256:50e6751797c50dedd75ef1b8a0d9e42f5f8472e9fbce91f34718e9f97b0c780a \
    https://raw.githubusercontent.com/h4ckf0r0day/obscura/v${OBSCURA_VERSION}/LICENSE /usr/local/share/licenses/obscura/LICENSE
ADD --chmod=0644 --checksum=sha256:362fe32c954ec829240bd7429c53d705eef08c6bfa45ffc2d02005f857cba4dd \
    https://raw.githubusercontent.com/oven-sh/bun/bun-v1.4.5/LICENSE.md /usr/local/share/licenses/bun/LICENSE.md
ADD --chmod=0644 --checksum=sha256:1cc45f0d9906624c92d834f7890c75f1f6fc6e5216743a8a26cb089dd0ca72b3 \
    https://raw.githubusercontent.com/astral-sh/uv/0.13.17/LICENSE-MIT /usr/local/share/licenses/uv/LICENSE-MIT
ADD --chmod=0644 --checksum=sha256:c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4 \
    https://raw.githubusercontent.com/astral-sh/uv/0.13.17/LICENSE-APACHE /usr/local/share/licenses/uv/LICENSE-APACHE

RUN set -eu; \
    mkdir -p /opt/browser; \
    cd /opt/browser; \
    printf '{"name":"sandbox-browser","private":true,"type":"module"}\n' > package.json; \
    npm install --omit=dev --no-audit --no-fund playwright-core@1.66.1; \
    npm cache clean --force; \
    cp node_modules/playwright-core/LICENSE /usr/local/share/licenses/playwright-core-LICENSE

COPY browser-cli.mjs /opt/browser/cli.mjs
RUN chmod 0755 /opt/browser/cli.mjs && ln -s /opt/browser/cli.mjs /usr/local/bin/browser

COPY check-image.sh /usr/local/share/sandbox/check-image.sh
COPY README.md /usr/share/sandbox/README.md
RUN --network=none bash /usr/local/share/sandbox/check-image.sh

RUN printf '%s\n' \
    "bun $(bun --version)" \
    "go $(go version | awk '{print $3}')" \
    "rustc $(rustc --version)" \
    "cargo $(cargo --version)" \
    "node $(node --version)" \
    "npm $(npm --version)" \
    "pnpm $(pnpm --version)" \
    "python3 $(python3 --version | awk '{print $2}')" \
    "uv $(uv --version | awk '{print $2}')" \
    "openspec $(OPENSPEC_TELEMETRY=0 openspec --version)" \
    "obscura $(obscura --version | awk '{print $2}')" \
    "playwright-core $(cd /opt/browser && node -p "require('playwright-core/package.json').version")" \
    > /usr/local/share/sandbox/sandbox-build.txt

USER 1000:1000
WORKDIR /repo
CMD ["/bin/bash", "-l"]
