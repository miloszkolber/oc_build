# Maintenance state

## Run 2026-12-21: sandbox pin refresh

Starting revision `fc7d23b`. No open PRs or active changes. Dependabot covers Actions only. Alerts are disabled (HTTP 403), not a clean scan. Checked release listings for checkout, setup-bun and upload-artifact and sampled upstream advisories for the app, Bun, uv, pnpm, OpenSpec, Obscura and Playwright. The December pnpm advisory GHSA-pr7v-3fmr-r8wp affects 12.25.0–12.25.1, not the retained 11 line.

[Build 50694970802](https://github.com/miloszkolber/oc_build/actions/runs/50694970802) passed the shared bundle and image path for [2.11.1](https://github.com/openchamber/openchamber/releases/tag/v2.11.1), release 490484257, asset SHA-256 `8ed3563b9302a8b27b68b686840d18b2b5c78782dbd6b1410da9fa17fd71c627`. Canonical, latest and running digest matched `sha256:7816da3fd0f268150a6ab1625c435042a01ee8346a270acb77053f8af4013f94`. The image labels identify the starting revision. This release includes 2.10.2 fixes for token forwarding, extension trust and workflow discovery. The [upstream recipe](https://github.com/openchamber/openchamber/blob/v2.11.1/Dockerfile) builds from source with Bun 1.4.5 and Node 26. Keep the prebuilt path, Node 24.24.0 and npm 12.2.3. The restricted offline app check passed. The UI entry asset and app, SDK and Node licenses were present.

Reviewed the tagged OpenCode V2 guide and [bridge source](https://github.com/openchamber/openchamber/blob/v2.11.1/packages/web/server/lib/opencode/external-plugin-bridge.ts). SDK 2.11.1 and external OpenCode 2.6.6 reported healthy compatibility. Plugin listing showed active, but the directory RPC proof returned false. The bridge PID resolves to a different process outside the container. This is a plausible cause, not a confirmed diagnosis. No plugin install, restart or trust change.

| Sandbox input | Source and consumer check |
| --- | --- |
| Rust and Cargo 1.100.1 | [Official recipe](https://github.com/rust-lang/docker-rust/blob/505b6c289ae1d7409261cdef9779c1c96b065341/stable/debian/12/Dockerfile), iterator revert `2b9f2b6b9d` and regression test. Pin the image index and assert the compiler version. |
| pnpm 11.29.1 | [11.x comparison](https://github.com/pnpm/pnpm/compare/v11.29.0...v11.29.1) includes link replacement, audit and build-order fixes. Offline empty project install passed. |
| uv 0.13.17 | [Patch series](https://github.com/astral-sh/uv/compare/0.13.13...0.13.17) includes atomic linked-file replacement. Offline system Python venv passed. Hold 0.14.0 for shared-cache, build policy and lockfile behavior review. |
| Obscura 0.2.9 and playwright-core 1.66.1 | [Standard asset](https://github.com/h4ckf0r0day/obscura/releases/tag/v0.2.9) checksum verified during build. [CDP selector initialization](https://github.com/microsoft/playwright/commit/c76dc5b75f) affects existing pages. Offline image checks passed, including origin validation, text and screenshots. A loopback fixture was denied by default and readable with explicit opt-in. No identity persistence or browser download added. |

The local pull build resolved Node 22.24.0 and Go 1.27.5. Retain Bun 1.4.5 because 1.5 changes serve and build production defaults. Existing pnpm 12 and OpenSpec lifecycle holds remain. Source comparisons, mutable bases, advisories, native libraries and license checks are selective, not full history or a complete OS and transitive dependency inventory. No review cursor advanced. Plugin lifecycle, remote pnpr and native desktop acceptance remain open.

Verification: the separately downloaded web asset matched the release hash. Both patches applied with zero fuzz (offsets −1, −4 and −294). The packaged OpenCode client and schema are 2.6.6. The bridge instance matches the translated process, not the same-number process on the host. An isolated generated plugin with stubbed registration returned a proof for a matching process instance and went dormant for a mismatched one. This reproduces the failure mode, not the full external lifecycle. Preserve process isolation and owner checks.

Pin refresh `03e2abd` passed 52 local tests, documentation checks, strict validation and [sandbox CI](https://github.com/miloszkolber/oc_build/actions/runs/50733024072). The revision and latest tags matched `sha256:b8ffeabf6b10a05267dbaf311aa80dcfd27dd5b1550d029b62fae1f95d66efb2`. After checking source and revision labels, the on-demand pull replaced `sha256:5be7127a9a64d21576b3d587caa24594f6248fcef34727f55b517108326e8ad4`. Restricted offline and non-root Compose checks passed.

The local candidate and outgoing image matched on libc, libstdc++, OpenSSL, CA certificates, curl, Git and OpenSSH versions. No missing shared library was reported for the sampled tool binaries. Node, Go, Rust, npm tools and browser notices were present, but standalone Bun and uv copies lacked separate notices. The follow-up pins the tagged Bun, uv and Obscura notices by checksum. The first build passed as root but created non-traversable notice directories. Creating directories before `ADD` fixed the non-root offline check. Documentation CI now uses the tested Bun 1.4.5 for networked validator resolution. Leave the app's offline entrypoint test and release unit test on 1.4.4 for the next app change. Neither serves HTTP/3 or ships Bun in the final app.

Final sandbox `5a1bba9` passed [publication](https://github.com/miloszkolber/oc_build/actions/runs/50733747849) and [documentation CI](https://github.com/miloszkolber/oc_build/actions/runs/50733747978). The revision tag, latest and on-demand pull matched `sha256:77e21b67e45443b03cfc31b54b00bac7f9548d75eda57d2d5b5f5e5abcd08cc3`. Verified source and revision labels, restricted offline checks, non-root notice checksums, headless text extraction and all three strict specs. No persistent sandbox was started. The app already matched its release and was not restarted.

## Run 2026-12-14: app build and rollout, partial dependency review

Starting revision `60a3c4d`. The checkout was clean, there were no active changes or open Dependabot PRs, and Dependabot manages root GitHub Actions only. Build `49114991113` failed for OpenChamber 2.10.0 because both hunks of `self-update.patch` no longer match. The downloaded release asset matched SHA-256 `26395bb9bcbc30ed2c95d34bab9c3a7b61375d4865fc6b3a0502bf674d3a7a37`; `home-repository.patch` still applies at zero fuzz. The new self-update routes add an enterprise hub refusal before their previous logic. Any repair must preserve that guard and the disabled-update behavior.

[OpenChamber 2.10.0](https://github.com/openchamber/openchamber/releases/tag/v2.10.0) introduces paired machines, remote sessions and SSH-based provisioning. The [comparison](https://github.com/openchamber/openchamber/compare/v2.9.1...v2.10.0) reports 545 commits. Only the first page of subjects and the packaged updater routes were inspected, not the full source or trust boundary. The operator approved review and adoption subject to successful trust-boundary and compatibility checks. The release manifest requires Node >=24.14.0 and OpenCode >=2.2.4. The running 2.9.1 image was healthy on digest `sha256:0dab883b3f89e91d98579d28ed21cbefe9286581a6e0555ecc61b1f45e458fbe`; the external OpenCode 2.5.1 compatibility verdict was `compatible`. The [upstream Dockerfile](https://github.com/openchamber/openchamber/blob/v2.10.0/Dockerfile) uses Bun 1.4.5 and Node 26, whereas this repository uses a prebuilt bundle, Node 24 and external OpenCode.

Release listings and opening release notes were inspected for [uv 0.13.15](https://github.com/astral-sh/uv/releases/tag/0.13.15), [Obscura 0.2.9](https://github.com/h4ckf0r0day/obscura/releases/tag/v0.2.9), [Playwright 1.66.0](https://github.com/microsoft/playwright/releases/tag/v1.66.0), [OpenSpec 2.4.1](https://github.com/Fission-AI/OpenSpec/releases/tag/v2.4.1) and Bun 1.4.5. Obscura adds browser identities and persistent fingerprint options and changes proxy failure behavior. These listings do not establish compatibility or authorize adoption. Review their intermediate releases, relevant merged source, advisories and local integrations before updating.

The source-history, advisory, base-image, OS-package and runtime-closure reviews remain partial. No dependency source cursor is advanced. Sandbox updates, remote pnpr and native desktop acceptance remain unverified.

Follow-up: upstream 2.10.1 fixes server access tokens sent to other hosts when loading assets. Its release bundle matched SHA-256 `80fa1816278e3bdc13070483b547f9ebf18af315e2f8d9a555d667173a31d47b`. Repair `075d4df` retains strict patches and removes only the unpublished account-core development entry when its bundled runtime is present. Build `49422642831` published and promoted 2.10.1 at `sha256:663a7ebad022767db2a46ab2160d6e4dba972249c82b630c1bf48b2a194ff4a7`. Build `49423191429` cleared the 2.10.0 backlog without changing `latest`. After the operator authorized deployment, the existing service was recreated on 2.10.1 and verified with the real session activity API and external OpenCode 2.5.1. Upstream documents that server account-hub access defaults on when unset and session moves require managed OpenCode on both ends. Paired machines, SSH provisioning, relay and plugin lifecycle were not exercised. See the [archived change](changes/archive/2026-12-14-repair-210-updater/evidence.md).

## Run 2026-12-09: missed maintenance catch-up

Starting revision `66758f4`. The December 7 task was marked sent by the scheduler, not verified complete. This run resumes in the existing session without dispatching a second task. Sandbox workflow `47856678739` had passed. Build `48214218636` failed for 2.8.2, 2.9.0 and 2.9.1 on the home-repository patch; the repair evidence is in [the archived change](changes/archive/2026-12-09-repair-git-probe/evidence.md). The sandbox refresh is in [its archive](changes/archive/2026-12-09-december-sandbox-refresh/evidence.md), and the runtime update in [that archive](changes/archive/2026-12-09-pin-node-runtime/evidence.md).

| Area | Evidence inspected | Disposition |
| --- | --- | --- |
| App | [2.9.1 release](https://github.com/openchamber/openchamber/releases/tag/v2.9.1), published manifests, [Git probe change](https://github.com/openchamber/openchamber/commit/d3affb5415), [upstream Dockerfile](https://github.com/openchamber/openchamber/blob/v2.9.1/Dockerfile) and the tag's OpenCode V2 integration guide | Repair the strict patch for all three queued releases. 2.9.1 fixes [relay token validation](https://github.com/openchamber/openchamber/security/advisories/GHSA-m78g-gmm2-7jp6) and includes [host validation](https://github.com/openchamber/openchamber/security/advisories/GHSA-q3x4-48pp-f458) from 2.9.0. Keep the existing external OpenCode topology. Observed 2.5.0 meets the declared minimum |
| Sandbox | [uv 0.13.13](https://github.com/astral-sh/uv/releases/tag/0.13.13), [Obscura 0.2.8](https://github.com/h4ckf0r0day/obscura/releases/tag/v0.2.8), [Playwright 1.65.2](https://github.com/microsoft/playwright/releases/tag/v1.65.2) and selected merged changes in the corresponding change evidence | Update the binaries and CDP client without adopting any optional renderer or expanding access |
| Held | [OpenSpec 2.3.0](https://github.com/Fission-AI/OpenSpec/releases/tag/v2.3.0) and lifecycle-actions source inventory; [pnpm 12.28.0](https://github.com/pnpm/pnpm/releases/tag/v12.28.0) release listing | Keep current pins. No lifecycle action configuration or major pnpm migration authorized |
| Unchanged pins | Bun 1.4.5 release list; pnpm 11.29.0 release list; published advisory indexes for both; SHA-pinned Rust source | Bun and pnpm are beyond the advisory ranges examined. No major or Rust pin change undertaken |
| Base resolution | Declared image references queried; Node and distroless indexes unchanged from the prior review. Go index moved to `sha256:d4287285014a0f2664e06158c254c19ac707abbdc2120e66cf6a5b6b6d29ed8f`. uv 0.13.13 resolves to `sha256:b22461f453ec935bce4a4c3f81f6a0b108868936a28d19ba268187a561bb27af` | Sandbox candidate resolves Go 1.27.5, Node 22.23.5 and Rust 1.100.0. App candidate runs Git 2.39.5, OpenSSH 9.2p1 and GNU tar 1.34 as UID 1000, with its CA bundle, web entry asset and runtime licenses present. Its runtime is the verified Node.js 24.24.0 binary described below |
| Dependabot | Root Actions configuration and open PR list; upstream release tags for checkout, setup-bun and upload-artifact | No open PRs; latest observed tags match existing action versions |

The three app comparisons exposed 157, 490 and 99 commit subjects respectively. Targeted review covered the Git probe diff, host and relay guard change inventories, and the outbound proxy's dispatcher compatibility change. This deployment retains the external OpenCode topology and does not rely on the newer Node 26 outbound-proxy feature. The local 2.9.1 candidate's production npm tree contained 229 unique package names. The npm bulk endpoint returned no entries for those name/version pairs. That does not cover bundled JavaScript, the Node executable, native packages, Debian packages or dynamically fetched assets.

[Node.js 24.24.0](https://github.com/nodejs/node/releases/tag/v24.24.0) and [22.24.0](https://github.com/nodejs/node/releases/tag/v22.24.0) are December 9 security releases. The app base ran 24.14.0, the available Debian 13 distroless image runs 24.23.0, and the verified sandbox runs 22.23.5. None includes today's Node.js patches. The operator approved a scoped runtime update on the existing base: the build verifies the official 24.24.0 archive by SHA-256 and copies only its binary and licence over the distroless one. The sandbox can pick up 22.24.0 through its existing base once the registry tag supplies it. Do not equate the app advisory fixes with a patched Node.js runtime.

Rollout: sandbox CI `48321723668` published `sha256:e0b8b20859ffa579891744e4f696ee4e59191640356e647d6663bd6f5a28916c` and the Compose pull plus `browser` run verified it. Build `48322301886` published canonical tags for 2.8.2, 2.9.0 and 2.9.1 and promoted `latest` to `sha256:9284a0552347bf21676917246e29543a2b70c8d401070b883ab5271dc9c658df`; the deployment recreated on 2.9.1 healthy. Build `48324518093` then rebuilt the newest release with the Node.js runtime: canonical `2.9.1-r474116950` and `latest` resolve to `sha256:0dab883b3f89e91d98579d28ed21cbefe9286581a6e0555ecc61b1f45e458fbe`, and the deployment runs it healthy reporting Node `v24.24.0`. Canonical tags are mutable; `latest` currently identifies that digest. The pre-upgrade UI-state archive and the preview container were untouched.

This is a partial source and advisory review. Unread upstream history, transitive advisories, full package and dynamically loaded asset closures, plugin lifecycle, remote pnpr and native desktop acceptance remain unverified. No cursor advances over those gaps.

Follow-up: the Node 22 bookworm mirror advanced to `sha256:bb1bfa8eeb0ecbb463fc52f1b689d147b73f53cc57ab6cf0d22eb27504e27070` and reports Node 22.24.0. Dispatched sandbox workflow `48399848980` rebuilt and checked revision `9f6b460`, publishing `latest` and its revision tag as `sha256:b80bb9a25a55cd70e16da8ae19cb394405c0c18dbf48e9aee8f6b2e6917870f8`. The Compose pull matched the digest and revision label. Running the pulled image through Compose reported Node 22.24.0, uv 0.13.13, Obscura 0.2.8 and playwright-core 1.65.2. The browser extracted expected text from a data URL. No persistent service restart was required.

## Run 2026-11-30

Starting revision `c2fa422`. The pipeline had already adopted [OpenChamber 2.8.1](https://github.com/openchamber/openchamber/releases/tag/v2.8.1) (release `459971094`, asset digest `sha256:07c248f9779dbf02cd91b9ed2728291a3885e02af7eacfa8303ed80c131398ae`): canonical `2.8.1-r459971094` and `latest` resolve to `sha256:3a4c9a0daef591939b9682c46a37daccb1759c5364399807d4e04f7555535ba7`, running healthy with the external OpenCode at 2.3.2. Scheduled run `45965338841` (2026-11-27) failed its `latest` promotion on a transient digest-pinned pull (`Digest-pinned image pull failed or exceeded its time/output limit`); a subsequent serialized run promoted 2.8.1 and the deployment recreated on it, so the failure was self-healed and needed no repository change. Release notes were inspected; the merged source history was not re-audited.

| Area | Evidence inspected | Disposition |
| --- | --- | --- |
| uv | [0.13.10 release](https://github.com/astral-sh/uv/releases/tag/0.13.10), 66-commit comparison, [GHSA-vjvj-3m3f-fgmm](https://github.com/astral-sh/uv/security-advisories/GHSA-vjvj-3m3f-fgmm) | ZIP payload-obfuscation advisory affecting 0.13.9. Bumped in `1281480`; crafted-archive reproduction not attempted, boundary is the pin plus standing fixtures |
| OpenSpec | [2.2.0 release](https://github.com/Fission-AI/OpenSpec/releases/tag/v2.2.0), 5-commit comparison | Skill router and reference files; validation/archive commands unchanged. Bumped from 2.1.1 |
| pnpm | [GHSA-vhr2-359g-qgjm](https://github.com/pnpm/pnpm/security-advisories/GHSA-vhr2-359g-qgjm), [GHSA-xf7r-48j6-xg78](https://github.com/pnpm/pnpm/security-advisories/GHSA-xf7r-48j6-xg78), release list | 11.29.0 is above the vhr2 patched floor (vulnerable below 11.28.5); xf7r affects the 12.14.0 retry behavior. Latest 11.x remains 11.29.0, so no bump; 12.25.1 stays deferred in the backlog |
| Bun | [GHSA-p268-p2w7-qr8x](https://github.com/oven-sh/bun/security-advisories/GHSA-p268-p2w7-qr8x), release list | 1.4.5 is the patched version and current; no new release |
| Obscura, playwright-core | Release lists, advisory endpoints | 0.2.7 and 1.65.1 current with no advisories |
| Base indexes | Registry resolution on 2026-11-30 | Debian `sha256:e67eeead…`, Node `sha256:be979e55…`, Go `sha256:ce59b414…` and Rust `sha256:75d26c23…` moved since 2026-11-23; distroless unchanged. The sandbox push rebuild adopted the moved indexes; the app's weekly rebuild schedule owns the app's base refresh |
| Dependabot | Root Actions configuration, PR list, run `46088414352` | No open PRs; checkout v7.0.1, setup-bun v2.2.0 and upload-artifact v7.0.2 current |

Sandbox CI `46357240657` published `sha256:917ff66c73666d42b160d4259259b5b4d8145169b42f45727d378863ab2aa053`; documentation CI `46357240731` passed. The deployment's sandbox service pulled the image and reported uv 0.13.10, OpenSpec 2.2.0, pnpm 11.29.0 and Bun 1.4.5. This run did not re-audit 2.8.1's merged source history or perform a full advisory/runtime-closure audit; those remain pending, not assumed.

## Run 2026-11-23

Starting revision `7c9ae6e`. The release pipeline had already adopted [OpenChamber 2.8.0](https://github.com/openchamber/openchamber/releases/tag/v2.8.0) (release `454081447`, asset digest `sha256:21e5cdb3d6502f61ad5d8ff74689336af475106a06e7dcfb372405d4f6dbde21`): canonical `2.8.0-r454081447` and `latest` both resolve to `sha256:2d14332d4989f63f2dd078ea9936b7337e15887a97d342d9fbe32bd73c9ba857`, and the deployment runs it healthy with the external OpenCode at 2.3.2. The 191-commit, 300-file comparison was inspected at release-note and file-count level only; merged source history, advisories and full runtime closure were not re-audited this run.

| Area | Evidence inspected | Disposition |
| --- | --- | --- |
| Bun | [1.4.5 release](https://github.com/oven-sh/bun/releases/tag/bun-v1.4.5), 24-commit comparison, blog security notes | Security release (HTTP/3, TLS, DNS, Zstandard; lsquic, c-ares, SQLite, llhttp, BoringSSL). Sandbox bumped in `454fbab`; the app image's Bun is build-time-only and absent from the runtime closure (verified), so its base stays 1.4.4 |
| uv | [0.13.9 release](https://github.com/astral-sh/uv/releases/tag/0.13.9), 19-commit comparison | Wheel-name mismatch rejection plus marker/lockfile fixes; MSRV raise does not affect image consumption. Bumped from 0.13.8 |
| pnpm | [11.29.0 release](https://github.com/pnpm/pnpm/releases/tag/v11.29.0) | OTP config leak, local filesystem subdependency rejection, `blockExoticSubdeps` lockfile enforcement, HTTPS/loopback credential transport. Bumped from 11.28.12; placeholder registry now fails as `ERR_INVALID_URL` rather than the 11.28 message, still fail-closed. pnpm 12 stays deferred in the backlog |
| OpenSpec | [2.1.0](https://github.com/Fission-AI/OpenSpec/releases/tag/v2.1.0), [2.1.1](https://github.com/Fission-AI/OpenSpec/releases/tag/v2.1.1), 17-commit comparison | Skills install from the CLI without Git; validation and archive workflows unchanged. Bumped from 2.0.0 and strict validation passes |
| Base indexes | Registry resolution on 2026-11-23 | Debian, Node, Go, distroless and rust indexes unchanged from the 2026-11-16 record; uv and bun move with their version pins |
| Dependabot | Root Actions configuration and PR list | No open PRs; checkout v7.0.1, setup-bun v2.2.0 and upload-artifact v7.0.2 remain current |

Sandbox CI `45115653347` published `sha256:06d15a0f4c151e352927cd408966c8a1f63227d440c247fd6b1e116412383146`; documentation CI `45115653191` passed. The deployment's sandbox service pulled the image and reported Bun 1.4.5, pnpm 11.29.0, uv 0.13.9 and OpenSpec 2.1.1. This run did not review the 2.8.0 merged source history or perform a full advisory and closure audit; those remain pending, not assumed.

## Run 2026-11-20: failed build repair

Starting revision `54e7e6a`. Scheduled Build runs 44665863773 and 44728488335 failed on the new OpenChamber 2.7.3 release: its tarball replaced `server/` and `bin/` with a prebuilt `build/` layout, so `self-update.patch` found no target and the strict zero-fuzz build failed closed. Implementation `416cb49` retargets both patches to the compiled files, copies `build/` and `dist/`, and moves the entrypoint CLI to `build/bin/cli.js`. The 2.7.3 asset SHA-256 matched `2a62802ebf8691e5c4a430c4128f5099071a60c46c71c7a059619d50c554208c`; both patches verified offline with zero fuzz; the local image passed the real check; Build 44740027533 published and promoted digest `sha256:56ab5acf…`, and the deployment recreated on it with 2.7.3 healthy, the update-check endpoint returning no update, and the home-repository opt-in verified with and without the variable. This repair did not review 2.7.3's merged source history, advisories or full runtime closure.

## Run 2026-11-16: partial review

Starting revision `5b557d5`. This is not a complete audit. No source-history cursor is advanced by this entry.

Follow-up: the operator approved OpenSpec 2.0. Implementation `9f94998` updates the sandbox and documentation workflow to 2.0.0. The 11-commit comparison and release notes were inspected, and strict validation and offline image checks passed. Sandbox workflow `43882664241` published `sha256:4b21bf9121b056d0b61be977ca018cfb24f130d8827adea8fe145421c3818a8d`; documentation workflow `43882664248` passed. The sandbox service pulled the image and reported 2.0.0. Other reviews below remain pending.

Further follow-up: uv 0.13.8 was adopted in `ffd6f1d` after the 58 comparison commit subjects and relevant credential-store and cached-environment fixes were inspected. An isolated dummy credential test verified mode 0600 for its file and lock. Sandbox CI `43886740054` published `sha256:4d918ede8a8faa282acf954c467371e8f7f83cb5628052f1afa80f595cffc7c5`; documentation CI `43886740053` passed. The sandbox service pulled the image and reported uv 0.13.8. Full source and advisory audit remains pending.

playwright-core follow-up: [1.65.1 release](https://github.com/microsoft/playwright/releases/tag/v1.65.1) and the [13-commit comparison](https://github.com/microsoft/playwright/compare/v1.65.0...v1.65.1) were inspected at subject and changed-file level. The package was updated in `fbc8d3f`; the sandbox CLI uses CDP without a Playwright browser download. Offline image, DOM evaluation and loopback private-network policy checks passed. Sandbox CI `43888649671` published `sha256:5a9ea05a029c8fcfbc4127b89ce92719b2159d57413dafe7512aa8b4186fcdf4`; documentation CI `43888649461` passed. The sandbox service pulled and verified the new version.

App follow-up: the 2.7.2 asset was downloaded and its SHA-256 matched the release digest. Both local patches passed `patch --dry-run --fuzz=0`, with offsets. Its manifest declares Node `>=24.14.0`, OpenCode `>=2.2.4`, SDK 2.7.2 and OpenCode client/schema 2.3.0. The observed external OpenCode was 2.3.0. The [upstream v2.7.2 Dockerfile](https://github.com/openchamber/openchamber/blob/v2.7.2/Dockerfile) uses Bun 1.4.4 and bundles OpenCode, whereas this image deliberately uses an external OpenCode. [GHSA-gmww-48pp-r4w5](https://github.com/openchamber/openchamber/security/advisories/GHSA-gmww-48pp-r4w5) identifies versions before 2.5.2 as affected. The 2.7.0 to 2.7.2 comparison contains 338 commits; its file inventory was inspected, not the full source history or trust integration. Do not treat patch applicability as full compatibility acceptance.

pnpm follow-up: [11.28.12 release notes](https://github.com/pnpm/pnpm/releases/tag/v11.28.12), the [comparison file inventory](https://github.com/pnpm/pnpm/compare/v11.28.11...v11.28.12), [registry-placeholder issue](https://github.com/pnpm/pnpm/issues/17762), and advisory index were inspected. The sandbox exposes pnpm to arbitrary mounted projects. The release changes remote pnpr compatibility and rejects registry placeholders. The documented Rembric consumer was not available in the workspace, so its configuration and actual compatibility were not verified. The update remains pending, not rejected or represented as safe.

Obscura follow-up: upstream pull request titles, merge commits and changed-file lists for [bootstrap removal](https://github.com/h4ckf0r0day/obscura/pull/1429), [CDP origin policy](https://github.com/h4ckf0r0day/obscura/pull/1501), [cookie storage](https://github.com/h4ckf0r0day/obscura/pull/1512), [form ownership](https://github.com/h4ckf0r0day/obscura/pull/1485) and [dialog behavior](https://github.com/h4ckf0r0day/obscura/pull/1475) were inspected, along with the advisory index. The local consumer is `docker/sandbox/browser-cli.mjs`, which connects over CDP. These observations identify relevant changes but do not replace reviewing the patches or verifying compatibility, private-network behavior and native desktop boundaries.

The operator subsequently approved the pnpm 11.28.12 compatibility changes and Obscura 0.2.7 CDP origin behavior. Implementation `1ae400d` updated both. Sandbox CI `43889841617` published `sha256:e095d27d99356d487faa5cc281c3843760c699b0b2604bc68aaea7f772ad78de`; documentation CI `43889841570` passed. Origin-free and same-origin CDP handshakes succeeded, unrelated origin failed, and private-network opt-in and pnpm registry-placeholder rejection were tested in isolated containers. The sandbox service pulled the published image and reported both versions. A remote pnpr integration and native desktop acceptance remain untested.

| Area | Evidence actually inspected | Disposition |
| --- | --- | --- |
| App | [2.7.2 release](https://github.com/openchamber/openchamber/releases/tag/v2.7.2), release `445739052`, listed web asset digest `sha256:85024d82022c6471a114a38b4aeb74c14603af96d05d9dbb7bd3a017d35687c6`; Build `43789675697` | Release notes inspected. Latest run passed discovery and promotion with image job skipped. Running app reported 2.7.2 and healthy. Asset download, patch applicability, SDK/API source history and complete closure remain pending |
| Obscura | [0.2.7 release](https://github.com/h4ckf0r0day/obscura/releases/tag/v0.2.7), [comparison](https://github.com/h4ckf0r0day/obscura/compare/v0.2.6...v0.2.7) | 87 commits in comparison. Notes describe security fixes, CDP origin changes, storage isolation and changed confirm behavior. Sandbox browser CLI consumes CDP; source, policy and compatibility review are pending before an update |
| uv | [0.13.8 release](https://github.com/astral-sh/uv/releases/tag/0.13.8), [comparison](https://github.com/astral-sh/uv/compare/0.13.7...0.13.8) | 58 commits in comparison. Notes include credential-file permission fix and managed Python updates. Source and sandbox integration review pending |
| pnpm | [11.28.12 release](https://github.com/pnpm/pnpm/releases/tag/v11.28.12) | Notes describe a registry-placeholder security fix and a remote pnpr compatibility change. Source and consumer compatibility review pending |
| OpenSpec | [1.17.0 release](https://github.com/Fission-AI/OpenSpec/releases/tag/v1.17.0), [2.0.0 release](https://github.com/Fission-AI/OpenSpec/releases/tag/v2.0.0) | 1.17.0 notes inspected; 2.0.0 is a major migration requiring operator input. Neither update reviewed or applied |
| playwright-core | [npm package](https://registry.npmjs.org/playwright-core) reports 1.65.1 | Sandbox pins 1.65.0. Release, source and CDP integration review pending |
| Base indexes | Registry resolution for the configured Debian, Node, Go, Bun, distroless and uv references | Debian `sha256:734a72b3d6142a71993b4bc580ca01d8ca687f77a2c422d96a961d3376b179bc`; Node `sha256:e9f565d32859f0cbfb52125eafe8be39390f24dac302dc3cdf566e8ba3ab21ee`; Go `sha256:4fa7c968ba93f1635670522dbb01a2c78150443e1385746924566079f36570ea`; Bun `sha256:1d22548f177f4ff38e0c15baa3c2c46c6c2060ba2d1bc573bb4720b407548f1d`; distroless `sha256:61f4f4341db81820c24ce771b83d202eb6452076f58628cd536cc7d94a10978b`; uv 0.13.7 `sha256:96f40d3904aad8d0bd010539001d36c8e2188b981e1334471a90c4a1d93bb490`. Node and Go indexes differ from the 2026-11-09 record. Resolved packages and recipes remain pending |
| Dependabot | Root Actions configuration and open PR list | No open PRs |

Sandbox execution passed the documentation checker, its nine tests, strict OpenSpec validation and 43 release/latest/entrypoint tests. The full advisory, merged source, official recipe, runtime closure, native desktop acceptance and version integration reviews were not completed. No update was applied and no image was rebuilt in this partial pass.

## Review of 2026-11-09 maintenance

The 2026-11-09 pass was partial, not a complete dependency or security audit. Release notes and selected manifests do not establish that merged upstream source history, advisories, recommended recipes, runtime closures or native desktop acceptance were reviewed. The older pending items remain open where still applicable. In particular, there is no reviewed source-history cursor for the 2.7.0 app and SDK or the newly updated sandbox tools in that pass. Do not advance those cursors based on this record.

The earlier change retained a contradictory canary scenario and the app README described a deleted browser service. A subsequent reviewed correction aligns both with the implemented sandbox architecture and rejects missing, empty or non-string prerelease tags instead of silently skipping malformed API records. Scheduled app build `42624349604` and sandbox build `42621556616` succeeded before this correction.

## Run 2026-11-09

Local revision at start: `dd2b449` on `main`. Routine pass over the retained components.

| Area | Evidence inspected | Disposition |
| --- | --- | --- |
| App release | [2.7.0](https://github.com/openchamber/openchamber/releases/tag/v2.7.0), release `437965785`, asset SHA-256 `4eff3cfb10c16a1c748afe420452f768e844f08075f2478c36f253ba4bd9e064` | Asset matched GitHub; both strict patches applied with zero fuzz; dependency delta (SDK 2.7.0, OpenCode 2.2.6, node-pty/simple-git unchanged) inspected. Rebuilt and promoted as `sha256:1dc3f6ab…` |
| Rolling prereleases | Upstream `canary` and `asr-models` rolling releases; scheduled runs `42523669913` and `42542443670` failed | Generalized skip for prereleases without a `v` tag; malformed stable/versioned prerelease tags still fail. Tests pass |
| uv | [0.13.7](https://github.com/astral-sh/uv/releases/tag/0.13.7) | Patch fixes for workspace globs, Windows trampolines, uvx local identifiers and inline dependency groups. Bumped from 0.13.6 |
| pnpm | [11.28.11](https://github.com/pnpm/pnpm/releases/tag/v11.28.11) | Patch fixes for deploy symlinks, bundled dependencies, runtime linking and shell shims. Bumped from 11.28.10 |
| OpenSpec | [1.16.1](https://github.com/Fission-AI/OpenSpec/releases/tag/v1.16.1) | Stricter delta validation and version checks; `validate --all --strict` passes. Bumped from 1.16.0 |
| Sandbox and browser | Local rebuild plus Compose run | uv 0.13.7, pnpm 11.28.11, OpenSpec 1.16.1, Obscura 0.2.6, playwright-core 1.65.0; offline image check and `browser text` pass. Published digest `sha256:84aa6bb8…` |
| Base references | Registry resolution on 2026-11-09 | Debian `sha256:734a72b3…`, Node `sha256:5ec23b7c…`, Go `sha256:dc0963f3…` (go1.27.3), Bun and distroless unchanged. Rebuilds adopted the mutable Debian/Node indexes |
| Browser engine | Obscura v0.2.6 latest; playwright-core 1.65.0 latest | No update; previous review stands |
| Dependabot | No open PRs; Actions pins current (checkout v7.0.1, setup-bun v2.2.0, upload-artifact v7.0.2) | Nothing to merge |


High-water mark for the scheduled dependency-maintenance pass over this repository. Each entry records what was actually read and its disposition. A reviewed revision is not a claim that every scenario was executed, and a missing cursor means unseen history, not "current".

## Run 2026-11-06

Operator-directed architecture change, not a dependency audit. Local revision before the change: `a7e58d4`.

| Area | Change | Evidence |
| --- | --- | --- |
| Extension packages | Removed `extensions/` and the Build plugin job; Rembric is upstream mainline | Build workflow runs release/latest/entrypoint tests in discovery |
| Browser delivery | Removed `docker/browser/`, its workflow, MCP transport and Chromium closure | Sandbox image check covers Obscura and the `browser` CLI offline |
| Sandbox browser | Obscura 0.2.6 (SHA-256 pinned), playwright-core 1.65.0, one-shot CDP CLI | Published sandbox digest `sha256:8e2b3b3d…`; `browser text` verified through Compose |
| Specs and monitoring | Retired Browser MCP and Rembric capability specs; release pipeline lists three workflows; Dependabot tracks only root Actions | `openspec/specs`, `.github/dependabot.yml` |
| Host | Browser service, container and MCP entry removed; sandbox pulled | Compose validates; browser container removed; sandbox CLI returned expected text |
| App | Pipeline republished 2.6.1 after the upstream release | Running label observed as 2.6.1; not reviewed here |

High-water mark for the scheduled dependency-maintenance pass over this repository. Each entry records what was actually read and its disposition. A reviewed revision is not a claim that every scenario was executed, and a missing cursor means unseen history, not "current".

## Run 2026-11-02: partial review

Local revision at start: `51bc673` on `main`. This is not a complete audit. The older entries remain the last cursors for areas not explicitly covered below. The upstream history and recipe reviews, security advisories, integration boundaries and runtime closures still need completion before advancing those cursors.

| Area | Evidence actually inspected | Disposition |
| --- | --- | --- |
| App release assets | [2.5.3](https://github.com/openchamber/openchamber/releases/tag/v2.5.3), release `426789990`, asset SHA-256 `e02778f2aead11421b551ac761a2e8db251ffe591f0180fed5d39aea03b34db8`; [2.6.0](https://github.com/openchamber/openchamber/releases/tag/v2.6.0), release `430970257`, asset SHA-256 `a93256697a4947d7a1eff4aa3e7a0c15813c9484d01562485eda8bf4dfb5a803` | Both assets matched their published digest and both local patches passed zero-fuzz dry runs. Package manifests declare Node >=24.14.0. 2.5.3 requires OpenCode 2.2.0; the observed external OpenCode version was 2.2.5. A rolling upstream `canary` tag blocked release discovery until `492c81a`. Workflow 41524127463 built and promoted 2.6.0 as digest `sha256:d49880051901311e760fa680ac9c57198e2c69f1cf713b7f42d488b3a7d19a7d`. A later source-triggered rebuild in workflow 41525187571 promoted digest `sha256:1f3b4cb8397e6b8df7e6f39dd37b6b184aa00126ab1e47f2d6a268b875777965`; the 2026-11-03 archive fix rebuilt it again as `sha256:0ac400110fa2afaebd91e377459b1182f416d2abdf231b7b748e14f6b77ef9e1`. Release text and manifests were inspected, not the full upstream source history or native desktop integration |
| uv | [0.13.6 release](https://github.com/astral-sh/uv/releases/tag/0.13.6), [merged fix](https://github.com/astral-sh/uv/pull/21464), [comparison](https://github.com/astral-sh/uv/compare/0.13.5...0.13.6), [advisories](https://github.com/astral-sh/uv/security/advisories); image index `sha256:af22a52f5eafef3d78e551599d405c02df61919d18028f0cea8eda93bc9986d0` | The sandbox copies uv and uvx. 0.13.6 fixes deletion of a nonempty non-virtualenv active directory and updates managed CPython patch releases. A locally rebuilt image passed the sandbox check and disposable `uv run` and `uv sync` preservation probes. Published sandbox digest `sha256:f1dfbf4083ad377eaa07e9eb813cf03e1ec6c73697067df920ad7984cae0f961` passed its image check. Commit subjects and the relevant deletion fix were reviewed; the full 85-commit source diff remains pending |
| Rembric | [plugin v0.39.0](https://github.com/susomejias/rembric/releases/tag/plugin-v0.39.0), [server v0.30.6](https://github.com/susomejias/rembric/releases/tag/server-v0.30.6), [upstream V2 adapter commit](https://github.com/susomejias/rembric/commit/6078a6b768f9bc1656c1d32b456bb05422c2b7c2) | Vendored files remain byte-identical at plugin v0.39.0. Both adapters use the same hook surface; the local shutdown event differs but fires on OpenCode 2.2.5. Decision recorded in `6a12abb`: retain the local adapter and use upstream as a reference. Live evidence covers loading, session reporting and flush; direct recall-injection observation is not available in this run |
| Base references | Registry manifests for `mirror.gcr.io/library/debian:bookworm-slim`, `mirror.gcr.io/library/node:22-bookworm-slim`, `mirror.gcr.io/library/golang:1.27-bookworm`, `mirror.gcr.io/oven/bun:1.4.4` and `gcr.io/distroless/nodejs24-debian12` | Index digests respectively `sha256:99c0b25c46d0214d5a2091092e7908907dcaecd6a962cde0ac700acee222b6f3`, `sha256:4b150b48b4116e2a22f2c39cc27025fbf4f153e2078fd3b14d159fdb5c7279da`, `sha256:d9b6a1beb9474adc2a1ce842573639b44b2a0dd49b6669f51d3821baf9ec37c9`, `sha256:1d22548f177f4ff38e0c15baa3c2c46c6c2060ba2d1bc573bb4720b407548f1d` and `sha256:61f4f4341db81820c24ce771b83d202eb6452076f58628cd536cc7d94a10978b`. Debian, Node and Go mutable indexes changed since the previous record; package resolutions and recipe histories remain pending |
| Browser image | [Weekly browser workflow 41447699003](https://github.com/miloszkolber/oc_build/actions/runs/41447699003), published digest `sha256:15da132ef931bd05a3acfe8ba34e6baa0e6d849b91cc44c8e8d1884e588dec13` | The published image records Chromium `156.0.8078.73-1~deb12u1` and certificates `20250419~deb12u2`. Its restricted real-Chromium image check passed locally after publication. Full dependency closure and source history are still pending |
| Dependabot | Configuration and open PR checks on 2026-11-02 | The Canvas integration was removed in `7545890`. Canvas-only PRs #6–#10 were closed as obsolete and their branches deleted, rather than merging updates to a removed package. Browser Bun and Actions remain monitored. No mechanical dependency bumps were duplicated |
| OpenSpec | [1.16.0 release](https://github.com/Fission-AI/OpenSpec/releases/tag/v1.16.0) | Reports Node >=22.12.0 for npm and new strict scenario validation. The sandbox's Node meets the floor, but the validation change and source history need verification before a bump. See backlog |

### Closing review, 2026-11-03

| Area | Finding | Disposition |
| --- | --- | --- |
| App archive runtime | 2.6.0 extracts `.tar.bz2` models with `tar xf`; the image's BusyBox tar failed (`short read`) because it does not auto-detect bzip2. GNU tar and bzip2 applets now ship, with an offline image-check regression | Fixed in this pass |
| App dependency delta 2.5.2 to 2.6.0 | `7zip-bin` 5.2.0 added (Windows-only path, non-executable under skipped scripts), `node-pty` beta.15 to beta.18, `simple-git` 3.x to 4.x, `@opencode/client`/`schema` 2.1.4 to 2.2.5, SDK 2.6.0 | Runtime probes pass; broader Git/desktop use is covered by the operator's native acceptance |
| Sandbox pins | pnpm 11.28.10 and OpenSpec 1.16.0 current; 1.16.0 strict validation passes and its Node 22.12 floor is met | Adopted |
| Native desktop | Operator accepted native desktop UI acceptance on 2026-11-03 | Accepted |
| Rembric injection | Plugin loads on OpenCode 2.2.5, 67 sessions registered, dispose-flush logged; direct recall injection not externally observable | Recorded as access limit |

### Pending and inaccessible

- App and SDK merged source history, security advisories, full image closure and OpenCode integration were not fully reviewed. Do not treat 2.6.0 as accepted solely from patch applicability.
- Browser MCP upstream/source recipes, transport, authentication, destination policy, sandbox behavior, Chromium and Debian resolved package closure were not reviewed this run. Debian security-suite coverage remains the accepted Chromium advisory source.
- Rembric V2 lifecycle and compatibility with the running server, Go/Node/Bun/pnpm source and advisory histories, Actions source changes, Canvas rendering, package licenses and image size/resource effects remain pending.
- Rembric MCP was temporarily absent from the initial tool catalog, then became available for context recall. Its live lifecycle was not exercised.

## Run 2026-10-26

Local revision reviewed: `7be9e49` (`main`). Environment: host Docker for image builds; development checks run in the rebuilt workspace sandbox image.

Cursor advanced from 2026-10-19 to this run. OpenChamber 2.5.0 and 2.5.1 were not reviewed by the previous entry; they were reviewed here from their release bodies, the 2.4.0 to 2.5.2 bundle diff and the published tags, together with 2.5.2.

### Reviewed revisions

| Component | Pinned or resolved in this repository | Reviewed revision | Source | Disposition |
| --- | --- | --- | --- | --- |
| Upstream OpenChamber app release | `latest` resolved at build | 2.5.0 (release `417488689`), 2.5.1 (`421325791`), 2.5.2 (`423752016`, published 2026-10-26T00:48:10Z) | Release bodies for 2.5.0-2.5.2, `openchamber-web-*.tgz` package manifests and trees, strict patch dry-runs | 2.5.0 and 2.5.1 were built, checked and promoted by the pipeline (tags `2.5.0-r417488689` digest `sha256:e1ef77edb23236aa83f4900922ca471878ebc32a4ce5e90b4b4a4a4578b20dd0`; `2.5.1-r421325791` digest `sha256:8ef4ddde1d3876fa19b149c4f900ea64b41356135291eed5041712b985f5607a` as `latest`). 2.5.2 broke `home-repository.patch`: upstream replaced `isGitRepository` with a combined `probeRepository`. Patch adapted and verified; see the merged fix. Bundle layout unchanged (bin, dist, package.json, public, README.md, server). Dependency delta: `@openchamber/sdk` 2.4.0 to 2.5.2, `@opencode/client`/`@opencode/schema` 2.0.32 to 2.1.4, `bun-pty` `^0.4.5` to exact `0.5.1`; nothing else. 2.5.1 requires OpenCode 2.1.0 or newer; 2.5.2's diagnostics memory snapshot needs 2.1.4. Host OpenCode is 2.1.4. New external commands in the bundle (`git-annex`, `sqlite3`, `lsof`, `systemd-run`) are optional or pre-existing, and upstream's dev-server scan falls back to `/proc` when `lsof` is absent |
| Node runtime floor | `gcr.io/distroless/nodejs24-debian12` (Node 24) | upstream `engines.node` for 2.2.0, 2.3.1, 2.4.0 and 2.5.2 is `>=24.14.0`; `.nvmrc` is `lts/krypton` | npm package manifests in each `openchamber-web` tarball, upstream root `package.json` at `v2.5.2`, bundle imports (`node:sqlite` in `server/lib/spaces/places/escape-suite.js`) | Adopted by the operator on 2026-10-26 and merged in `0acda45`; both images moved to Node 24 and `latest` was rebuilt (app digest `sha256:de7b51c3…`, browser `sha256:3acb3892…`). Live checks passed: startup/health, PTY, Git home-root opt-in, browser MCP. `node:sqlite` still warns as an experimental release candidate at 24.14, so the move covers the declared floor rather than that API's maturity |
| Canvas `@openchamber/sdk` | `2.2.0` | 2.5.2 | `@openchamber/sdk` 2.2.0 and 2.5.2 tarballs (`API.md`, `dist/*.d.ts`), OpenChamber API.md diff | Additive: late `generate` answers, `links` on session records, status sections the app draws, source-control providers, 8 MB response cap, `GUEST_UI_LOOK_CSS`. `connectHost`, `applyHostReady`, `parseManifest` and the manifest schema used by the Canvas build are unchanged. Dependabot PR #7 still sits at 2.3.2; Dependabot-owned |
| Canvas other Bun packages | lockfile | `@json-render/*` 0.21.3, mermaid 12.2.0, zod 4.6.7, react/react-dom 19.3.1, esbuild 0.28.2, fflate 0.8.3 | npm dist-tags and release bodies for json-render 0.21.1-0.21.3, mermaid 12.2.0, zod 4.6.6/4.6.7 | All patches or one opt-in mermaid option; no semantic breakage found. Open Dependabot PRs #6-#10 have green Canvas and documentation CI and stay with Dependabot |
| Browser Bun packages | `ws` 8.22.0, esbuild 0.28.2 | current | npm dist-tags | Nothing newer exists; no open Dependabot PR |
| Browser Chromium and fonts | apt resolution from `debian:bookworm-slim` | built image of 2026-10-19 carries Chromium 155.0.8059.79; `bookworm-security` now offers 156.0.8078.47-1~deb12u1 | Debian `bookworm` and `bookworm-security` package lists | Mutable by design; the weekly browser rebuild adopts it. A local rebuild on 2026-10-26 resolved 156.0.8078.47 and passed the real Chromium check |
| Browser runtime closure | apt resolution | `ca-certificates` 20250419~deb12u2, `libnss3` 3.87.1-1+deb12u4, `fonts-liberation` 1:1.07.4-11, `fonts-inter` 4.0~beta7+ds-1, `fonts-jetbrains-mono` 2.242+ds-3, `fonts-noto-color-emoji` 2.042-0+deb12u1 | `bookworm` and `bookworm-security` lists, compared with the 2026-10-19 image record | Certificates moved to `deb12u2`; the next weekly rebuild adopts it. Fonts unchanged |
| Bun base image | `oven/bun:1.4.4` | bun-v1.4.4 (2026-10-22); index digest `sha256:1d22548f177f4ff38e0c15baa3c2c46c6c2060ba2d1bc573bb4720b407548f1d` | `oven-sh/bun` release and v1.4.4 blog notes | Bumped 1.4.3 to 1.4.4: security fixes for TLS, WebSocket, database clients and the package manager, a compile-cache exit regression fix, and NSS 3.131.1 roots. Upstream OpenChamber moved its own images to 1.4.4 in 2.5.1 |
| Node 22 base and distroless | `node:22-bookworm-slim`, `gcr.io/distroless/nodejs22-debian12` | `node:22-bookworm-slim` resolves to Node 22.23.4 (2026-10-20); distroless `latest` (digest `sha256:8a3e96fe3345b5d83ecec2066e7c498139a02a6d1214e4f6c39f9ce359f3f5bc`, unchanged since 2026-10-19) ships Node v22.22.0, as the published 2.5.2 image reports | `nodejs/node` release index, registry resolution, `node --version` in the published app image | Build-resolved. The distroless image trails the Node release line; the sandbox's `node` comes from the Debian Node image and reports 22.23.4. Distroless `nodejs24-debian12` (digest `sha256:61f4f4341db81820c24ce771b83d202eb6452076f58628cd536cc7d94a10978b`) ships v24.14.0; see the held runtime-line row |
| Debian base | `debian:bookworm-slim` | mirror index digest `sha256:7ff6ba31527b9e336162fa061746c366c4b2032f4d2cff2078bea43f78efe3f8` (previous record `sha256:7c7b2c96…` on 2026-10-06) | `mirror.gcr.io` tag resolution | Mutable; rebuild refreshes. `node:22-bookworm-slim` mirror index is now `sha256:de170b39439eb0e5a3444ad7d60b015614a381e10fecae2e30ec9e735122f38d` |
| Go toolchain | `golang:1.27-bookworm` | go1.27.3; index digest `sha256:972b4110ba0f47539a975c31e52c64765e1ff19f2d74469ae4a595c6676e80a5` (1.25 was go1.25.14, digest `sha256:3b4a1151…`) | tag resolution; `go version` in the rebuilt and published image; OSV `stdlib` query | Adopted by the operator on 2026-10-26 as the latest supported line and merged in `7344068`. go1.27.3 reports no stdlib advisory on OSV, against 14 affecting go1.25.14. All seven consumer modules pass their own `go test ./...` and `go vet ./...` under the new line with clean trees. Published as sandbox `latest` digest `sha256:3d989f32…` |
| uv | `ghcr.io/astral-sh/uv:0.13.5` | 0.13.5 (2026-10-22); index digest `sha256:32a7bb39b496babbd997b0a39a4d66c126bdaf5661b302bf6f06abda8deca6ff` | `astral-sh/uv` release notes for 0.13.2-0.13.5 | Bumped 0.13.1 to 0.13.5: GHSA-hq85-5cpj-mr62 compromised eMudhra/emSign root, rebuilt managed CPython (3.15.1, 3.14.9, 3.13.17), retry and resolver fixes |
| pnpm | `11.28.8` | 11.28.8 (2026-10-22) | pnpm release notes | Bumped 11.28.6 to 11.28.8: standalone builds now embed Node.js 26.12.1 instead of 26.0.0, which still trusted the October 2026 distrusted CA intermediates. 12.15.0 remains the next major line, deferred in the backlog |
| `@fission-ai/openspec` | `1.15.0` | 1.15.0 | Changelog 1.15.0 and 1.14.3 | Bumped: standalone binaries (not adopted), `update --dry-run`, `/opsx:verify` matching a REMOVED requirement by exact name, faster `--json` startup. `validate --all --strict` and the local checker pass |
| Rembric vendored core | `core/rembric-plugin-core.mjs` sha256 `481a1d6e…267704`, `core/rembric-dotenv.mjs` `639bf8c4…4bb7b` | plugin v0.35.0 (2026-10-20); server v0.30.2 (2026-10-21) | Release bodies for plugin-v0.35.0 and server-v0.30.0-0.30.2; raw files at `plugin-v0.35.0` | Files byte-identical at v0.35.0, so nothing to re-vendor. The breaking change is in the MCP write tools (`memory.save` and `memory.capture_passive` require 1-64 ASCII-transliterated tags), not in the session protocol this plugin uses; the host server image was rebuilt 2026-10-22 and the agent-side calls carry tags |
| GitHub Actions | SHA-pinned | current: checkout v7.0.1, setup-bun v2.2.0, upload-artifact v7.0.2 | `gh` release lists | Dependabot-owned; no open Actions pull request |

### Advisories checked

- uv GHSA-hq85-5cpj-mr62 (compromised eMudhra/emSign root CA) fixed in 0.13.4 and carried by 0.13.5; the same root update appears in Bun 1.4.4 (NSS 3.131.1), the pnpm 11.28.8 embedded Node, Node 22.23.4 and Debian `ca-certificates` 20250419~deb12u2.
- Bun 1.4.4 security section: TLS, HTTP/1.1-3, WebSocket, Brotli, `Bun.serve`/`listen`/`connect`, `Bun.SQL`, `Bun.RedisClient`, `node:tls`/`http`/`http2`/`net`/`quic`/`crypto`/`vm`/`v8`, `ws`, `fetch` and the package-manager commands. The advisory identifiers are not listed upstream; the release notes are the source.
- Go `stdlib`: the twelve advisories from 2026-10-08 (GO-2026-6599 through GO-2026-6617) were never backported to 1.25. The sandbox moved to go1.27.3, where an OSV query reports none affecting it; go1.25.14 had 14 advisories at the time of the move.
- Chromium 155.0.8059.79 to 156.0.8078.47 arrives only through `bookworm-security`; no separate advisory review was performed beyond the Debian security suite providing it.

### Published and merged in this run

| Item | Reference |
| --- | --- |
| Local revision reviewed | `7be9e49` (`main` before this run) |
| Routine fix commit | `00fc2e5` on `main` |
| App image, promoted by the pipeline before this run | `2.5.1-r421325791`, digest `sha256:8ef4ddde1d3876fa19b149c4f900ea64b41356135291eed5041712b985f5607a` (`latest`) |
| App image 2.5.2 | Tag `2.5.2-r423752016` and `latest`, rebuilt on Node 24 as digest `sha256:de7b51c322b3d6763c96dc57444610b6eaa9ee749a54f5b82dba250e0dc5f9f4` by Build run `40373005961`; the earlier Node 22 build was `sha256:42735013…` (Build run `40273116782`) |
| Republished sandbox image | `sha-00fc2e55c326ad49f586f9d877fd8790c2922814` and `latest`, digest `sha256:3a15a5795d6e6d5a3dea8afe4abf5758f111d14f5b69f89dc2013e7d93d34898`, from Sandbox image run `40273116735` |
| Sandbox image on Go 1.27 | `sha-7344068500f114307c66ee49b0b710039e6a2265` and `latest`, digest `sha256:3d989f3219876e546de3c3d4aa659c49c4ed363c9ee68f38538ee24c34f5d4e3`, go1.27.3, from Sandbox image run `40374689086` |
| Republished browser image | `latest` digest `sha256:3acb3892da17fdf35d8e955bc0c749346e89ec88de4e3c36e8ad86d8b9971fd0` on Node 24, Chromium 156.0.8078.47, from Browser image run `40373006076`; the earlier Node 22 build was `sha256:d33e1ace…` (run `40273116728`) |
| Held for operator input | None. Both runtime-line decisions were adopted by the operator and closed on 2026-10-26: Node 24 (`0acda45`) and Go 1.27 (`7344068`) |

### Failed or inaccessible sources

- The GHCR and GCR registry HTTP APIs answer 401 without a token; image manifests were read with `docker buildx imagetools inspect` instead.
- `vuln.go.dev` module index paths return 404 for `stdlib`; Go advisories were not re-queried this run because the toolchain line did not change.
- `mirror.gcr.io/docker/dockerfile:1` failed three times while fetching one 14.28 MB frontend layer ("not found") between 05:14 and 05:17 UTC, failing the Build, Sandbox image and Browser image runs at the frontend pull. The blob then served normally over HTTP and the same runs passed on rerun with no repository change. The existing contract is to fail explicitly rather than fall back to a rate-limited Docker Hub pull; no workflow change was made.

### Pending checks

- Rembric live lifecycle (registration, recall, reporting) against the running OpenCode/Rembric pair. Bundle contract only; see [backlog](backlog.md).
- Consumer repositories run their own suites and CI under the Go 1.27 sandbox line before their next deployment. Their suites passed in a locally built sandbox image, not the published image. The published image separately passed its toolchain check. Five consumer repositories have no Git remote or GitHub workflow configured, and the other two workflows select Go from their own `go.mod`. Deployment follow-through belongs to their owners.
- Further Chromium patch pick-up by the weekly browser rebuilds. This run's browser build already published Chromium 156.0.8078.47. The scheduled windows are not punctual: the 2026-10-19 window ran at 10:00 and 10:12 UTC for the sandbox and browser jobs rather than 04:23 and 04:37.

## Run 2026-10-19

Local revision reviewed: `d308ce4` (`main`). Environment: host Docker for image builds; development checks run in the workspace sandbox image.

### Reviewed revisions

| Component | Pinned or resolved in this repository | Reviewed revision | Source | Disposition |
| --- | --- | --- | --- | --- |
| Upstream OpenChamber app release | `latest` resolved at build | v2.4.0 (release `415482841`, published 2026-10-17); web asset sha256 `9c523486fb20bf4ae6994b900f2f6d556f277d1d8dc9e98003fc46f45ae63ecb` | `openchamber/openchamber` release bodies for 2.3.2, 2.3.3, 2.4.0 + `git diff v2.2.0 v2.4.0` for `packages/sdk` | Pipeline built, checked and promoted it automatically (run `38990238610`); published tag `2.4.0-r415482841`, manifest digest `sha256:ba91239d711b9ed0184a65de4a228cb7857ce1003b476d1092cf9689e85e29c8`. Both strict patches apply to the 2.4.0 bundle with `--fuzz=0`. Top-level bundle layout unchanged from 2.3.1. No repository change |
| Canvas `@openchamber/sdk` | `2.2.0` | 2.4.0 | `packages/sdk` diff 2.2.0..2.4.0 (`contract.ts`, `API.md`, `GUEST_SERVICES.md`, `ui/`) | Additive only: new `GUEST_UI_LOOK_CSS` export, `GUEST_REQUEST_RESPONSE_MAX` raised to 8 MB, new `REQUEST_FAILED` / `RESPONSE_TOO_LARGE` codes, restyled UI kit. No breaking API for the panel's `connectHost` / `applyHostReady` / `applyHostTheme` / `parseManifest` use. Dependabot-owned bumps |
| Canvas other Bun packages | lockfile | esbuild 0.28.2, mermaid 12.1.0, react 19.3.0, zod 4.6.5, `@json-render/*` 0.21.0 | npm dist-tags; mermaid 12.2.0 release notes | mermaid 12.2.0 is one opt-in mindmap option plus patch fixes; `@json-render/*` 0.21.1 and zod 4.6.7 are patches. No semantic breakage found. Dependabot PRs #6–#10 have green Canvas and documentation CI. Left to Dependabot |
| Browser Bun packages | `ws` 8.22.0, esbuild 0.28.2 | current | npm dist-tags | No open Dependabot PR; nothing newer with a security driver |
| Browser Chromium and fonts | apt resolution from `debian:bookworm-slim` | built image 2026-10-15 carries Chromium 155.0.8059.39; `bookworm-security` now offers 155.0.8059.79-1~deb12u1 | Debian `bookworm` and `bookworm-security` package lists | Mutable by design. The weekly browser rebuild (Monday 04:37 UTC) adopts it without a repository change. Refresh latency is up to a week plus the schedule's own delay |
| Browser runtime closure | apt resolution | `ca-certificates` 20250419~deb12u1, `libnss3` 3.87.1-1+deb12u4, `fonts-inter` 4.0~beta7+ds-1, `fonts-jetbrains-mono` 2.242+ds-3, `fonts-noto-color-emoji` 2.042-0+deb12u1 | Build log of the 2026-10-15 image, compared against the current `bookworm` and `bookworm-security` lists | All current; the security suite is active in the build, so certificates already resolve to the security version. The image records the resolved set in `browser-build.json` |
| Bun base image | `oven/bun:1.4.3` | bun-v1.4.3 (2026-10-10) | `oven-sh/bun` releases and tags (no 1.4.4/1.5) | Current; no action |
| Node 22 base and distroless | `node:22-bookworm-slim`, `gcr.io/distroless/nodejs22-debian12` | Node 22.23.3; distroless `latest` digest `sha256:8a3e96fe3345b5d83ecec2066e7c498139a02a6d1214e4f6c39f9ce359f3f5bc` | `nodejs/node` releases, registry tag resolution | Current; resolved at build time |
| Debian base | `debian:bookworm-slim` | index digest `sha256:7c7b2c966bc9ee8cedfeef67e0e279108992c77681fa595db4a9d65c06ccc587` (2026-10-06) | Docker Hub tag metadata | Mutable; rebuild refreshes |
| Go toolchain | `golang:1.25-bookworm` | go1.25.14 (2026-08-19), the final 1.25 patch; index digest `sha256:3b4a11519ad929d1e1d261a12cff056f0c85b735253d7d861346b9c6f8b36437`. Supported lines are 1.26.9 and 1.27.2 | `go.dev/dl`, Go release notes, OSV `stdlib` query | Held for operator input: 12 stdlib advisories published 2026-10-08 are fixed only on 1.26/1.27. Prepared on `maintenance/go-toolchain-line-2026-10-19`; not merged |
| uv | `ghcr.io/astral-sh/uv:0.13.0` | 0.13.1 (2026-10-14); index digests 0.13.0 `sha256:cdc6093146eb3ff6a40107b38f008b789e050e77ad87865e381d9917da55a168`, 0.13.1 `sha256:4a1f3666816dafadd20ceb71eac9a7d56d7ef30279f7d64048519ab901ada336` | `astral-sh/uv` 0.13.1 release notes | Bumped to 0.13.1 (patch fixes only, no security or breaking change) |
| pnpm | `11.28.5` | 11.28.6 (2026-10-15) | pnpm v11.28.6 release notes | Bumped: security fix for a CI identity token sent to a registry it was not issued for, plus repair of the `httpProxy`/`httpsProxy` regression 11.28.5 introduced |
| `@fission-ai/openspec` | `1.14.1` | 1.14.3 (npm latest) | Changelog for 1.14.2 and 1.14.3; npm manifest dependency diff | Bumped: 1.14.3 drops the `fast-glob`/`braces` chain named by GHSA-vfj7-8cjw-p6xm and fixes `validate --all` spinning on a zero-width TTY; 1.14.2 adds strict warnings for delta text archive would drop |
| Rembric vendored core | `core/rembric-plugin-core.mjs` sha256 `481a1d6e…267704`, `core/rembric-dotenv.mjs` sha256 `639bf8c4…4bb7b` | plugin v0.34.1 (2026-10-16); server v0.29.4 | `susomejias/rembric` release notes and raw files at `plugin-v0.34.1` | Files byte-identical at v0.34.1 (v0.34.1 changed only the pi-plugin). Nothing to re-vendor. Cursor advanced without a repository change |
| GitHub Actions | SHA-pinned | current | `gh run list`, Dependabot queue | Dependabot-owned; no open Actions pull request |

### Advisories checked

- Go `stdlib` via the OSV API: 180 entries; 12 published 2026-10-08 (GO-2026-6599 through GO-2026-6617) covering `html/template`, `net/http`, `net/textproto`, `crypto/tls`, `os` and the go command. Fixed in go1.26.9 and go1.27.2; not backported to the 1.25 line the sandbox still copies.
- GHSA-vfj7-8cjw-p6xm (`braces`) reached the sandbox only through `@fission-ai/openspec@1.14.1` → `fast-glob`; the 1.14.3 dependency set removes it.
- pnpm: the 11.28.6 security entry above. The 11.1.2 advisories closed on 2026-10-13 remain closed.

### Published and merged in this run

| Item | Reference |
| --- | --- |
| Local revision reviewed | `d308ce4` (`main` before this run) |
| Routine fix commit | `08e03f6` on `main` |
| Checklist in CI | Documentation contracts run `39198568876`, Sandbox image run `39198568981`, both `push` and successful |
| Republished sandbox image | `ghcr.io/<owner>/openchamber-sandbox:sha-08e03f69a7516a525a0d59ddf5e103fc8f38819c` and `:latest`, manifest digest `sha256:baf1f9c70e012c51596b9e03a3bca39c886bfe69a2da0308d87e014fb90b0742` |
| App image, promoted by the pipeline | `2.4.0-r415482841`, manifest digest `sha256:ba91239d711b9ed0184a65de4a228cb7857ce1003b476d1092cf9689e85e29c8` |
| Held for operator input | `maintenance/go-toolchain-line-2026-10-19`, commit `9f5725d`, local only, not pushed |

### Failed or inaccessible sources

- The GHCR and GCR registry HTTP APIs answer 401 without a token; image manifests were read with `docker manifest inspect` / `docker buildx imagetools inspect` instead.
- `vuln.go.dev` module index paths return 404 for `stdlib`; the OSV query API was used for Go advisories.
- `golang/go` and `GoogleContainerTools/distroless` publish no GitHub releases, so `go.dev/dl` and registry tag resolution were used instead of release bodies.

### Pending checks

- Rembric live lifecycle (registration, recall, reporting) against the running OpenCode/Rembric pair. Bundle contract only; see [backlog](backlog.md).
- Consumer builds under a Go 1.26 line, which the held branch prepares.
- Chromium update pick-up by the next weekly browser rebuild, which publishes through automation rather than this repository's edits. Scheduled runs are not punctual on this repository: the 2026-10-12 weekly window produced schedule runs at 12:08 and 12:21 UTC instead of 04:23 and 04:37, so the nominal cron time is a floor, not the expected minute. The 2026-10-19 window had not fired when this run ended

## Run 2026-10-13

Recorded in memory by that run and reconciled here; the versions it inherited were not re-verified. It reviewed upstream 2.3.1, Bun 1.4.2 → 1.4.3, pnpm 11.1.2 → 11.28.5, `@fission-ai/openspec` 1.14.1, uv 0.13.0, Node 22.23.3, go1.25.14, Rembric plugin v0.34.0 against server 0.29.4, Canvas `@openchamber/sdk` 2.2.0 and the Bun lockfiles. It re-vendored the Rembric core and merged the sandbox pin changes in `a76453a`. Dependabot had no open pull requests. No repository-owned state file existed before the 2026-10-19 run; its evidence is the change folder, the [change history](changes/history.md) entry and this record.
