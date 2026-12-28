# Verification

The published 2.12.1 image passed direct module checks but its `build/server/index.js` imported `bundle.js`. The live bridge lacked a PID namespace. The generated plugin lacked the identity resolver and the directory proof failed. See upstream change `ed1a4f995`.

The new restricted offline check failed on the original digest: the updater tried to resolve the npm registry. The corrected image passed through the actual shell entrypoint with only a loopback API fixture. It returned exactly `{ available: false }`, rejected installation with 503, recognized the opted-in home checkout and wrote a namespace-aware plugin and bridge in temporary storage. The existing generated-plugin test also covered a simulated nested PID and stale identities.

The sandbox passed 52 tests, documentation checks and strict validation. [Build 52229606805](https://github.com/miloszkolber/oc_build/actions/runs/52229606805) verified the bundle, final image, origin and promotion for `21c06c6`. Both registry tags matched `sha256:8473f84374375f194dba39128e13a722e34fa1c4ff791976b787bbf2c97f1bf5`. A second restricted check on that published digest passed. This verifies the image, not live activation. The UI was not recreated.
