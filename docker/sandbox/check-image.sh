#!/usr/bin/env bash
# Verifies the sandbox image contains the pinned toolchains and cache wiring.
set -euo pipefail

fail() {
    echo "sandbox image check FAILED: $*" >&2
    exit 1
}

for tool in bash git rg jq curl make gcc g++ pkg-config ssh flock \
    python3 bun node npm pnpm go rustc cargo rustup uv uvx file unzip patch openspec \
    obscura obscura-worker browser; do
    command -v "$tool" >/dev/null 2>&1 || fail "missing $tool"
done

for notice in bun/LICENSE.md uv/LICENSE-MIT uv/LICENSE-APACHE obscura/LICENSE playwright-core-LICENSE; do
    path="/usr/local/share/licenses/$notice"
    [ -s "$path" ] && [ -r "$path" ] || fail "missing or unreadable notice: $notice"
done

# The sandbox provides dev toolchains only. Container-build tooling is out of
# scope, so its absence is asserted rather than tolerated.
for absent in docker podman buildx; do
    command -v "$absent" >/dev/null 2>&1 && fail "container tooling must not ship: $absent"
done

major="$(node -p 'process.versions.node.split(".")[0]')"
[ "$major" -ge 22 ] || fail "node < 22 ($(node --version))"

go version | grep -qE 'go1\.2[5-9]' || fail "unexpected go ($(go version))"
gofmt -h >/dev/null 2>&1 || fail "gofmt missing"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
printf 'fn main() { println!("cargo-ok"); }\n' > "$work/main.rs"
rustc "$work/main.rs" -o "$work/check"
[ "$("$work/check")" = cargo-ok ] || fail "rustc execution"
mkdir "$work/project"
printf '[package]\nname="sandbox-check"\nversion="0.1.0"\nedition="2021"\n' > "$work/project/Cargo.toml"
mkdir "$work/project/src"
cp "$work/main.rs" "$work/project/src/main.rs"
(cd "$work/project" && cargo build --offline --quiet) || fail "cargo offline build"
[ "$("$work/project/target/debug/sandbox-check")" = cargo-ok ] || fail "cargo execution"

OPENSPEC_TELEMETRY=0 openspec --version | grep -qx '2.2.0' || fail "OpenSpec version"
rustc --version | grep -q '^rustc 1\.100\.1 ' || fail "rustc version"
pnpm --version | grep -Fxq '11.29.1' || fail "pnpm version"
uv --version | grep -qE '^uv 0\.13\.17( |$)' || fail "uv version"
obscura --version | grep -Fxq 'obscura 0.2.9' || fail "Obscura version"

# Verify the default CDP origin boundary without publishing a port.
python3 - <<'PY' || fail "CDP origin policy"
import base64, os, socket, subprocess, time
with socket.socket() as probe:
    probe.bind(("127.0.0.1", 0))
    port = probe.getsockname()[1]
proc = subprocess.Popen(["obscura", "serve", "--port", str(port)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    for _ in range(100):
        try:
            with socket.create_connection(("127.0.0.1", port), timeout=0.2):
                break
        except OSError:
            time.sleep(0.1)
    else:
        raise RuntimeError("CDP listener did not start")
    def status(origin):
        with socket.create_connection(("127.0.0.1", port), timeout=5) as client:
            key = base64.b64encode(os.urandom(16)).decode()
            request = (f"GET /devtools/browser HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\n"
                       f"Upgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Version: 13\r\n"
                       f"Sec-WebSocket-Key: {key}\r\n")
            if origin is not None:
                request += f"Origin: {origin}\r\n"
            client.sendall((request + "\r\n").encode())
            return client.recv(1024).split(b"\r\n", 1)[0]
    assert b" 101 " in status(None)
    assert b" 101 " in status(f"http://127.0.0.1:{port}")
    assert b" 403 " in status("http://unrelated.invalid")
finally:
    proc.terminate()
    proc.wait(timeout=10)
PY

# Headless browser smoke test: native fetch/screenshot and the CDP CLI, offline.
fixture='data:text/html,<h1>obscura-ok</h1>'
[ "$(obscura fetch "$fixture" --dump text --timeout 10 | tail -1)" = obscura-ok ] || fail "obscura fetch"
obscura fetch "$fixture" --screenshot /tmp/obscura-check.png --timeout 10 >/dev/null 2>&1 || fail "obscura screenshot"
[ -s /tmp/obscura-check.png ] || fail "obscura screenshot output"
[ "$(browser text "$fixture")" = obscura-ok ] || fail "browser text"
browser shot "$fixture" /tmp/browser-check.png >/dev/null 2>&1 || fail "browser shot"
[ -s /tmp/browser-check.png ] || fail "browser screenshot output"
(cd /opt/browser && node -e "import('playwright-core').then(()=>console.log('playwright-core ok')).catch(e=>{console.error(e);process.exit(1)})") | grep -qx 'playwright-core ok' || fail "playwright-core import"
[ "$(cd /opt/browser && node -p "require('playwright-core/package.json').version")" = 1.66.1 ] || fail "playwright-core version"
rm -f /tmp/obscura-check.png /tmp/browser-check.png

[ "$BUN_INSTALL_CACHE_DIR" = /cache/bun ] || fail "bun cache env"
[ "$GOMODCACHE" = /cache/go/mod ] || fail "GOMODCACHE env"
[ "$GOCACHE" = /cache/go/build ] || fail "GOCACHE env"
[ "$CARGO_HOME" = /cache/cargo ] || fail "CARGO_HOME env"
[ "$UV_CACHE_DIR" = /cache/uv ] || fail "UV_CACHE_DIR env"
[ "$GOTOOLCHAIN" = local ] || fail "GOTOOLCHAIN must be local"
[ "$(npm config get cache)" = /cache/npm ] || fail "npm cache not in /cache"
case "$(pnpm store path)" in
    /cache/pnpm-store/*) ;;
    *) fail "pnpm store not in /cache: $(pnpm store path)" ;;
esac

mkdir -p "$HOME"
printf 'bun     %s\n' "$(bun --version)"
printf 'go      %s\n' "$(go version | awk '{print $3}')"
printf 'rustc   %s\n' "$(rustc --version)"
printf 'cargo   %s\n' "$(cargo --version)"
printf 'node    %s\n' "$(node --version)"
printf 'npm     %s\n' "$(npm --version)"
printf 'pnpm    %s\n' "$(pnpm --version)"
printf 'python  %s\n' "$(python3 --version | awk '{print $2}')"
printf 'uv      %s\n' "$(uv --version | awk '{print $2}')"
printf 'obscura %s\n' "$(obscura --version | awk '{print $2}')"
echo "sandbox image check OK"
