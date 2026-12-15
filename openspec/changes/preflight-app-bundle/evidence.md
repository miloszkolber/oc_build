# Evidence

The local 2.10.1 bundle target accepted its published SHA-256, applied both zero-fuzz patches and installed production dependencies. Running the bundle target offline reported npm 12.2.3; its registry manifest supports the Node 22 build base. A second preflight with an all-zero SHA-256 failed. The subsequent full build reused the bundle install layer (`CACHED`) and passed the restricted offline image check. This demonstrates cache reuse on one builder, not a fully reproducible dependency tree.
