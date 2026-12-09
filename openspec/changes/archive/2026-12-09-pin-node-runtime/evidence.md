# Evidence

[Node.js 24.24.0](https://github.com/nodejs/node/releases/tag/v24.24.0) is a December 9 security release covering High-severity http2 read lifetime, TLS renegotiation and crypto PEM defects plus Medium-severity TLS, proxy-URL and socket issues. The 24.x module ABI stays 137, so the shipped `node-pty` and other native addons remain compatible.

The build pins the official `node-v24.24.0-linux-x64.tar.gz` archive by SHA-256 `dde10a3a9dc4b3a942ecd0aef322dd9ed3ad869eebe7988cfba8101efd6ea937`, verified against the release's `SHASUMS256.txt`, and extracts only `bin/node` and `LICENSE`. The distroless `nodejs24-debian12` index still reports 24.14.0 and the Debian 13 index reports 24.23.0, so neither supplies today's patches.

Before the recipe change, the official binary was run inside the unmodified distroless image: it reported `v24.24.0`, fetched `https://nodejs.org/` over TLS with HTTP 200, and opened an in-memory SQLite database with 3.54.1. The base itself still reported `v24.14.0`, confirming the replacement is the source of the patched runtime.

The rebuilt 2.9.1 candidate reports `v24.24.0` and passed the full offline image check, including native PTY handling and the Git/home-root guards. It also passed the isolated startup probe against a mock OpenCode endpoint: healthy readiness, HTTP 200 UI, `available: false` on update-check and HTTP 503 on update-install. The image grew from about 180 MB to about 227 MB because the official build carries full ICU data. The final image contains only `node` under `/nodejs/bin` and the Node licence; `curl` and `apt-get` exist solely in the disposable build stage.

Build `48324518093` rebuilt and republished canonical `2.9.1-r474116950` and promoted `latest` to digest `sha256:0dab883b3f89e91d98579d28ed21cbefe9286581a6e0555ecc61b1f45e458fbe`, whose labels name release `474116950` and source revision `1d51081`. The deployment pulled that digest, recreated the container and reported healthy with OpenCode ready. The running container reports `v24.24.0`, OpenSSL 3.5.10 and ABI 137; the UI answers HTTP 200, the compatibility verdict is `compatible` and update-check returns `available: false`.
