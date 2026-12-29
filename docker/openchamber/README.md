# OpenChamber app image

This directory owns the app image, release automation and app runtime checks. The headless browser CLI is part of the [agent sandbox](../sandbox/README.md). Deployment belongs to the local deployment owner.

## Runtime

- The Debian image runs as `core` (1000:1000) and includes Bash, Git, SSH, `ps` and [development tools](../sandbox/README.md). It ships neither Docker nor Chromium.
- The server uses the checksum-pinned official Node.js 24.24.0 binary. `workspace` selects development Node 22 and omits the service environment. It shares the live container, not a security boundary.
- Upstream OpenChamber 2.5.1 and later require OpenCode 2.1.0 or newer, and the 2.5.2 diagnostics memory snapshot needs 2.1.4. The entrypoint only probes `/api/info` and connects; OpenCode's version and lifecycle stay with the deployment.
- The custom Agent Browser extension and its unused panel/surface patches have been removed. The app image does not package a guest browser provider. The built-in browser panel runs in the desktop client.

## Publication

App releases use upstream `openchamber-web-<version>.tgz`, with an optional `OPENCHAMBER_ASSET_SHA256` integrity pin. Canonical tags are `<version>-r<releaseId>`, and the newest stable release is promoted to `latest`. Prereleases never become `latest`.

Relevant pushes rebuild the newest app release. `check-image.mjs` covers the CLI, Git, shell, SSH, user identity, PTY output, process cleanup, runtime syntax and the offline tool and browser suite. The pull-request tool check does not publish.

Upstream rejects repositories rooted at the user's home directory even when Git itself detects them. The image applies `home-repository.patch`: `OPENCHAMBER_ALLOWED_HOME_REPOSITORY` opts in to exactly one existing home-root checkout, such as the deployment's own home repository. This is a local image setting, not an upstream environment variable. Unset/mismatched paths stay rejected. Filesystem-root detection and home/root VCS initialization guards remain unchanged. Restricted image checks cover the opt-in and both guards. The strict patch fails the build if the upstream implementation changes.

Publishing does not itself deploy a container. Watchtower or an explicit host rollout does that.

## Build locally

Docker Hub bases and the Dockerfile frontend use `mirror.gcr.io`. A cache miss fails rather than falling back to rate-limited pulls. The application runtime archive comes from `nodejs.org` with a pinned SHA-256.

From the repository root:

Use `docker build --target bundle docker/openchamber` to check the release layout, apply the strict patches and install production dependencies with pinned build-time npm before building the runtime. Pass the same version and asset digest arguments as for the final image. CI uses this exact stage, so the final build can reuse the checked layers. The npm pin does not lock upstream transitive dependencies.

`bridge-owner.patch` records the Linux PID namespace in the external plugin bridge. The generated plugin looks up the writer in the reader's procfs and checks namespace, innermost PID and boot/start identity before using the connection. Unreadable or stale namespaced owners stay dormant. Legacy records retain upstream behavior. No host PID namespace, host procfs mount or additional privileges are required. Verify `loadedInDirectory` through the external plugin status route after deployment, not just registration.

```sh
docker build -t openchamber:check \
  --build-arg OPENCHAMBER_VERSION=2.12.1 docker/openchamber

docker run --rm -i --network none --read-only --cap-drop ALL \
  --security-opt no-new-privileges --tmpfs /tmp:exec,size=512m,mode=1777 \
  --tmpfs /cache:uid=1000,gid=1000 --env EXPECTED_VERSION=2.12.1 --entrypoint node \
  openchamber:check --input-type=module < docker/openchamber/check-image.mjs
```

Set `EXPECTED_VERSION` to the baked upstream version. No named build context or browser sources are needed. Record source revision and deployed image IDs. Mutable base/dependency resolutions mean builds are not bit-reproducible.

`runtime-entry.patch` selects the shipped `runtime.js` module graph instead of the unpatched `bundle.js` copy introduced in 2.12. The offline check starts the packaged entrypoint with a loopback OpenCode fixture and disposable state. It exercises update refusal, the home checkout opt-in and plugin generation through the running server.

## Browser operation

See the [sandbox README](../sandbox/README.md) for the headless browser CLI. Its checks do not establish native desktop browser acceptance.
