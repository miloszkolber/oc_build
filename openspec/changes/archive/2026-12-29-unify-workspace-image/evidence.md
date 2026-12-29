# Evidence

The original deployment had a host-network UI, an on-demand tool container and a read-only preview serving two project trees. The operator selected live command execution. A successful image build alone does not establish a successful cutover.

The combined 2.12.1 image passed the final restricted offline check with writable temporary and cache mounts. The test exercised Node 24 for the app, Node 22 under `workspace`, removal of a fixture credential, failing command status and cleanup, Rust compilation, headless browser checks, the packaged server, Git and plugin lifecycle. All 52 repository tests passed against a read-only checkout. The operator approved a brief UI replacement after verification.

The PR check stage also passed locally under UID 1000. Concurrent wrapper invocations used distinct homes, cleaned both and shared a cache marker. Login shells found Go and Rust. The documentation checks and strict validation passed.

[Build 52508491157](https://github.com/miloszkolber/oc_build/actions/runs/52508491157) and [documentation 52508491201](https://github.com/miloszkolber/oc_build/actions/runs/52508491201) passed for `2dedae8`. Canonical, latest, pulled and running digest matched `sha256:a3ccbb6c5a691ddc9a09aa1a592a5548560754eaa4f8b86c8aaa8d6c1bca620a`. The published image passed a second offline check before activation.

The approved cutover left one running service with a read-only root, dropped capabilities, no Docker socket and the existing cache. The UI returned 200, directory proof succeeded, updates stayed disabled and native OpenCode kept its PID. All 52 repository tests and a headless text fixture passed through the live helper. The helper rejected port mapping and unsupported roots. The preview container and its listener were removed. The scheduled job retained its ID, schedule and target. No desktop acceptance is claimed.
