# Evidence

The local 2.10.1 bundle target accepted its published SHA-256, applied both zero-fuzz patches and installed production dependencies. Running the bundle target offline reported npm 12.2.3; its registry manifest supports the Node 22 build base. A second preflight with an all-zero SHA-256 failed. The subsequent full build reused the bundle install layer (`CACHED`) and passed the restricted offline image check. This demonstrates cache reuse on one builder, not a fully reproducible dependency tree.

Build `49617822243` on `96d9858` passed the preflight, reused bundle step 8/8 from cache, checked the full image and verified its published origin. The separate promotion job reported a digest-pinned pull failure on attempt one and passed on retry. Both `2.10.1-r481850521` and `latest` resolved to `sha256:aad5bb17b2041f96ca2ce9238ee8c750655d9cb2bd41c0ccf26573a3a26846d2`. Documentation CI `49617822420` passed.
