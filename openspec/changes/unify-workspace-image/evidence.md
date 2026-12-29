# Evidence

The original deployment had a host-network UI, an on-demand tool container and a read-only preview serving two project trees. The operator selected live command execution. A successful image build alone does not establish a successful cutover.

The combined 2.12.1 image passed the final restricted offline check with writable temporary and cache mounts. The test exercised Node 24 for the app, Node 22 under `workspace`, removal of a fixture credential, failing command status and cleanup, Rust compilation, headless browser checks, the packaged server, Git and plugin lifecycle. All 52 repository tests passed against a read-only checkout. The operator approved a brief UI replacement after verification.

The PR check stage also passed locally under UID 1000. Concurrent wrapper invocations used distinct homes, cleaned both and shared a cache marker. Login shells found Go and Rust. The documentation checks and strict validation passed.
