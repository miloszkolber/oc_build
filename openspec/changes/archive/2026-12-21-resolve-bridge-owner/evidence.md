# Verification

Before the fix, the native server listed the plugin as active but logged that the bridge PID belonged to another process. The directory proof was false. The actual web process matched the namespace, innermost PID and recorded boot/start identity.

The local 2.11.1 image built from the checksum-verified release with all three zero-fuzz patches. The restricted offline image check ran the real bridge writer and generated plugin with stubbed registration. Both a same-namespace owner and a simulated nested PID produced the expected RPC proof. A stale start identity, unavailable namespace, wrong namespace, wrong inner PID and removed bridge did not. The nested fixture changes only the process status line in the isolated test. No host plugin was installed for testing.

The Compose sandbox passed 52 tests, the documentation checker and pinned strict validation. Publication and live activation are separate checks.

[Build 50812046620](https://github.com/miloszkolber/oc_build/actions/runs/50812046620) and [documentation 50812046450](https://github.com/miloszkolber/oc_build/actions/runs/50812046450) passed for `cf6684f`. The canonical tag, latest, pulled and running image matched `sha256:fe24a7a03accdb1663f3bc16fa441777285b12e0093ea66fca55fc122ecde457`. Source and revision labels matched. The previous `sha256:7816da3fd0f268150a6ab1625c435042a01ee8346a270acb77053f8af4013f94` was retained for rollback.

During the approved window only the UI was recreated. The native OpenCode 2.6.6 process remained unchanged. The UI returned HTTP 200, health and compatibility passed, the active session remained visible, and both project and home directory probes returned `bridgeActive: true` and `loadedInDirectory: true`. The live tool catalog gained OpenChamber tools. No desktop or rewind behavior was tested.
