# OpenChamber app image

This directory owns the app image, release automation and app runtime checks. The headless browser CLI is part of the [agent sandbox](../sandbox/README.md). Deployment belongs to the local deployment owner.

## Active images

- `app`: upstream OpenChamber web release, external OpenCode, Bash/Git, a single BusyBox for basic commands, SSH client and `ps` for terminal cleanup, with their library closure. A UID/GID 1000 `core` identity supports SSH and user lookup. No package manager, Chromium or Agent Browser extension.
- The app uses distroless Node 24 (`nodejs24-debian12`), UID 1000 and build-time dependency installation. No runtime dependency downloads are required. The runtime binary is the official Node.js 24.24.0 Linux x64 build, checksum-pinned in the Dockerfile and copied over the older distroless binary.
- Upstream OpenChamber 2.5.1 and later require OpenCode 2.1.0 or newer, and the 2.5.2 diagnostics memory snapshot needs 2.1.4. The entrypoint only probes `/api/info` and connects; OpenCode's version and lifecycle stay with the deployment.
- The custom Agent Browser extension and its unused panel/surface patches have been removed. The app image does not package a guest browser provider. The built-in browser panel runs in the desktop client.

## Publication

App releases use upstream `openchamber-web-<version>.tgz`, with an optional `OPENCHAMBER_ASSET_SHA256` integrity pin. Canonical tags are `<version>-r<releaseId>`, and the newest stable release is promoted to `latest`. Prereleases never become `latest`.

Relevant pushes rebuild the newest app release. The sandbox has its own publication workflow.

Each workflow runs its own isolated image check before publication. This directory's `check-image.mjs` covers CLI, Git/shell/basic file commands, SSH/user identity, PTY output, terminal process cleanup, runtime syntax and absence of Chromium. The sandbox image check covers its browser CLI.

Pure distroless without any OS tools is not compatible with native terminals, Git SSH remotes, shebang scripts or terminal process cleanup. These small, explicitly consumed tools are the deliberate exception. Project language/package toolchains and optional integration credentials are not all bundled into the web server.

Upstream rejects repositories rooted at the user's home directory even when Git itself detects them. The image applies `home-repository.patch`: `OPENCHAMBER_ALLOWED_HOME_REPOSITORY` opts in to exactly one existing home-root checkout, such as the deployment's own home repository. This is a local image setting, not an upstream environment variable. Unset/mismatched paths stay rejected. Filesystem-root detection and home/root VCS initialization guards remain unchanged. Restricted image checks cover the opt-in and both guards. The strict patch fails the build if the upstream implementation changes.

Publishing does not itself deploy a container. Watchtower or an explicit host rollout does that.

## Build locally

Docker Hub base images and the Dockerfile frontend are pulled explicitly from Google's public `mirror.gcr.io` cache to avoid anonymous GitHub-runner HTTP 429 failures. Node 22, Debian bookworm and Bun 1.4.5 are the current bases; the frontend version is pinned in the Dockerfile header. The runtime artifact comes from `nodejs.org` with a pinned SHA-256. When the cache was introduced, all four manifest digests matched Docker Hub exactly. Distroless still comes from its existing `gcr.io` source. No registry credentials are needed. Google keeps cached images in sync, but cache availability is not guaranteed. A cache miss fails explicitly rather than silently bypassing the fix with a rate-limited Docker Hub pull. Recheck availability when changing base versions.

From the repository root:

Use `docker build --target bundle docker/openchamber` to check the release layout, apply the strict patches and install production dependencies with pinned build-time npm before building the runtime. Pass the same version and asset digest arguments as for the final image. CI uses this exact stage, so the final build can reuse the checked layers. The npm pin does not lock upstream transitive dependencies.

`bridge-owner.patch` records the Linux PID namespace in the external plugin bridge. The generated plugin looks up the writer in the reader's procfs and checks namespace, innermost PID and boot/start identity before using the connection. Unreadable or stale namespaced owners stay dormant. Legacy records retain upstream behavior. No host PID namespace, host procfs mount or additional privileges are required. Verify `loadedInDirectory` through the external plugin status route after deployment, not just registration.

```sh
docker build -t openchamber:check \
  --build-arg OPENCHAMBER_VERSION=2.12.1 docker/openchamber

docker run --rm -i --network none --read-only --cap-drop ALL \
  --security-opt no-new-privileges --tmpfs /tmp:exec,size=512m,mode=1777 \
  --env EXPECTED_VERSION=2.12.1 --entrypoint node \
  openchamber:check --input-type=module < docker/openchamber/check-image.mjs
```

Set `EXPECTED_VERSION` to the baked upstream version. No named build context or browser sources are needed. Record source revision and deployed image IDs. Mutable base/dependency resolutions mean builds are not bit-reproducible.

`runtime-entry.patch` selects the shipped `runtime.js` module graph instead of the unpatched `bundle.js` copy introduced in 2.12. The offline check starts the packaged entrypoint with a loopback OpenCode fixture and disposable state. It exercises update refusal, the home checkout opt-in and plugin generation through the running server.

## Browser operation

See the [sandbox README](../sandbox/README.md) for the headless browser CLI. Its checks do not establish native desktop browser acceptance.
