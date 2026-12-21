# Verification

Before the fix, the native server listed the plugin as active but logged that the bridge PID belonged to another process. The directory proof was false. The actual web process matched the namespace, innermost PID and recorded boot/start identity.

The local 2.11.1 image built from the checksum-verified release with all three zero-fuzz patches. The restricted offline image check ran the real bridge writer and generated plugin with stubbed registration. Both a same-namespace owner and a simulated nested PID produced the expected RPC proof. A stale start identity, unavailable namespace, wrong namespace, wrong inner PID and removed bridge did not. The nested fixture changes only the process status line in the isolated test. No host plugin was installed for testing.

The Compose sandbox passed 52 tests, the documentation checker and pinned strict validation. Publication and live activation are separate checks.
