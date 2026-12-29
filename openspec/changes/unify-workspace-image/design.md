# Execution boundary

The operator selected live execution over disposable containers from one image. Builds now share the UI's UID, processes, host network, writable mounts and resource limits. A command wrapper starts with a clean environment and unique temporary home. It limits accidental credential inheritance, not access by a hostile process. Direct exec inherits the service environment. Bind development servers explicitly to loopback. Preserve the read-only root, dropped capabilities, no-new-privileges and absence of Docker access.

Retain the workspace Node distribution for development. Put the pinned app Node first for the server. Keep the bundle preflight independent of toolchain assembly. The only published image follows the existing application provenance and promotion rules. A failed deployment can restore the old Compose definitions and previous images with no data conversion.
