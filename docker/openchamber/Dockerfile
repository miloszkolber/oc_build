# syntax=mirror.gcr.io/docker/dockerfile:1

# Release to bake in. Override for a specific version; "latest" resolves the
# newest upstream GitHub release at build time.
ARG OPENCHAMBER_VERSION=2.12.1

# --- stage 1: download and prepare the upstream web bundle ---------------------
FROM mirror.gcr.io/library/node:22-bookworm-slim AS bundle

ARG OPENCHAMBER_VERSION
ARG OPENCHAMBER_ASSET_SHA256=""

RUN apt-get update \
    && apt-get install --no-install-recommends -y ca-certificates curl patch \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /opt/openchamber
COPY self-update.patch /tmp/self-update.patch
COPY home-repository.patch /tmp/home-repository.patch
COPY bridge-owner.patch /tmp/bridge-owner.patch
COPY runtime-entry.patch /tmp/runtime-entry.patch

RUN set -eu; \
    version="${OPENCHAMBER_VERSION}"; \
    if [ "$version" = "latest" ]; then \
        version="$(node -e "fetch(process.argv[1],{headers:{'User-Agent':'openchamber-image-build'}}).then(r=>{if(!r.ok)process.exit(1);return r.json()}).then(j=>console.log(String(j.tag_name||'').replace(/^v/,''))).catch(()=>process.exit(1))" 'https://api.github.com/repos/openchamber/openchamber/releases/latest')"; \
    fi; \
    node -e 'const [v,h]=process.argv.slice(1); if(!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/.test(v)||!/^([a-f0-9]{64})?$/.test(h)) process.exit(1)' "$version" "$OPENCHAMBER_ASSET_SHA256"; \
    echo "[openchamber] building web bundle $version"; \
    curl --fail --location --retry 3 \
        --output /tmp/openchamber.tgz \
        "https://github.com/openchamber/openchamber/releases/download/v${version}/openchamber-web-${version}.tgz" \
    && if [ -n "$OPENCHAMBER_ASSET_SHA256" ]; then \
        printf '%s  /tmp/openchamber.tgz\n' "$OPENCHAMBER_ASSET_SHA256" | sha256sum --check; \
    fi \
    && tar -xzf /tmp/openchamber.tgz --strip-components=1 \
    && rm /tmp/openchamber.tgz \
    && node -e 'const fs=require("node:fs"); const actual=require("./package.json").version; if(actual!==process.argv[1]) throw Error(`Bundle version ${actual} does not match ${process.argv[1]}`); for(const p of ["build/bin/cli.js","dist/index.html"]) if(!fs.statSync(p).isFile()) throw Error(`Expected bundle file: ${p}`)' "$version"

RUN patch --batch --forward --fuzz=0 -p1 < /tmp/self-update.patch \
    && patch --batch --forward --fuzz=0 -p1 < /tmp/home-repository.patch \
    && patch --batch --forward --fuzz=0 -p1 < /tmp/bridge-owner.patch \
    && patch --batch --forward --fuzz=0 -p1 < /tmp/runtime-entry.patch

# npm resolves omitted dev dependencies too. The unpublished account-core
# package is already compiled into the release bundle.
RUN node -e 'const fs=require("node:fs"); const p="./package.json"; const j=JSON.parse(fs.readFileSync(p)); if(j.devDependencies?.["@openchamber/account-core"] && !fs.existsSync("./build/server/vendor/account-core/index.js")) throw Error("Missing bundled account-core"); if(j.devDependencies) delete j.devDependencies["@openchamber/account-core"]; fs.writeFileSync(p,JSON.stringify(j,null,2)+"\n")' \
    && npm install -g npm@12.2.3 --no-audit --no-fund \
    && npm install --omit=dev --ignore-scripts --no-audit --no-fund \
    && rm -rf /tmp/* /root/.npm


# --- stage 1b: official Node.js runtime patch level ---------------------------
FROM mirror.gcr.io/library/debian:bookworm-slim AS node-runtime

ARG NODE_VERSION=24.24.0
ARG NODE_ASSET_SHA256=dde10a3a9dc4b3a942ecd0aef322dd9ed3ad869eebe7988cfba8101efd6ea937

RUN set -eu; \
    node_version="${NODE_VERSION}"; \
    node_asset_sha256="${NODE_ASSET_SHA256}"; \
    printf '%s\n' "$node_version" | grep -Eq '^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$'; \
    printf '%s\n' "$node_asset_sha256" | grep -Eq '^[a-f0-9]{64}$'; \
    apt-get update; \
    apt-get install --no-install-recommends -y ca-certificates curl; \
    rm -rf /var/lib/apt/lists/*; \
    node_tgz=/tmp/node.tar.gz; \
    curl --fail --location --retry 3 \
        --output "$node_tgz" \
        "https://nodejs.org/dist/v${node_version}/node-v${node_version}-linux-x64.tar.gz"; \
    printf '%s  %s\n' "$node_asset_sha256" "$node_tgz" | sha256sum --check --status; \
    mkdir -p /opt/node; \
    tar -xzf "$node_tgz" --strip-components=1 -C /opt/node \
        "node-v${node_version}-linux-x64/bin/node" \
        "node-v${node_version}-linux-x64/LICENSE"; \
    test "$(/opt/node/bin/node --version)" = "v${node_version}"; \
    rm -f "$node_tgz"


# Development tools share the final filesystem, not the bundle preflight.
FROM mirror.gcr.io/oven/bun:1.4.5 AS bun
FROM mirror.gcr.io/library/golang:1.27-bookworm AS go
FROM ghcr.io/astral-sh/uv:0.13.17 AS uv
FROM mirror.gcr.io/library/rust:1-bookworm@sha256:ee8a3230f0354f37138a93947f3e75893448215e160623e125340aa2da114b1d AS rust

FROM mirror.gcr.io/library/node:22-bookworm-slim AS workspace-tools

# Shared, persistent caches. One download serves every repository and every
# run. GOTOOLCHAIN=local forbids Go from silently fetching a second toolchain.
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
    UV_PYTHON_INSTALL_DIR=/cache/uv/python

RUN groupmod -n core node && usermod -l core -d /home/core -m -s /bin/bash node \
    && apt-get update \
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
ARG OBSCURA_VERSION=0.3.0
ARG OBSCURA_SHA256=ec768f4ebe0148c32985e62114397a86974691e9f0364d14b24057aab4df1bdd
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

COPY tools/browser-cli.mjs /opt/browser/cli.mjs
RUN chmod 0755 /opt/browser/cli.mjs && ln -s /opt/browser/cli.mjs /usr/local/bin/browser

COPY tools/check-image.sh /usr/local/share/sandbox/check-image.sh
COPY --chmod=0755 tools/workspace /usr/local/bin/workspace
RUN --network=none workspace bash /usr/local/share/sandbox/check-image.sh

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

COPY entrypoint.sh entrypoint.test.mjs /tmp/entrypoint-regression/
RUN --network=none bun /tmp/entrypoint-regression/entrypoint.test.mjs && rm -rf /tmp/entrypoint-regression

FROM workspace-tools AS app

ARG OPENCHAMBER_VERSION

LABEL org.opencontainers.image.title="openchamber" \
      org.opencontainers.image.description="OpenChamber web interface (external OpenCode service)" \
      org.opencontainers.image.source="https://github.com/openchamber/openchamber" \
      org.opencontainers.image.version="${OPENCHAMBER_VERSION}"

ENV HOME=/home/core \
    NODE_ENV=production \
    PATH=/nodejs/bin:${PATH}

WORKDIR /opt/openchamber

COPY --from=bundle /opt/openchamber/package.json ./package.json
COPY --from=bundle /opt/openchamber/node_modules/ ./node_modules/
# 2.7.3 ships a prebuilt bundle: build/ (server and CLI) and dist/ (web assets).
COPY --from=bundle /opt/openchamber/build/ ./build/
COPY --from=bundle /opt/openchamber/dist/ ./dist/
COPY --from=node-runtime /opt/node/bin/node /nodejs/bin/node
COPY --from=node-runtime /opt/node/LICENSE /nodejs/LICENSE
COPY --chmod=0755 entrypoint.sh /entrypoint.sh
COPY openchamber-licence.txt /usr/share/licenses/openchamber/LICENSE

# uid/gid 1000 matches the host bind-mount owner.
USER 1000:1000
WORKDIR /home/core

ENTRYPOINT ["/bin/sh", "/entrypoint.sh"]
