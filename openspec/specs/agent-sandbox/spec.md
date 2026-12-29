# Agent sandbox

## Purpose

Provide container-owned development toolchains, reusable package caches and run-scoped temporary state without requiring new development tools on the host. Source and commands: [sandbox package](../../../docker/sandbox/README.md). Checks: image check and dated change evidence. Writable host mounts grant host-user access, not hostile-code isolation.

## Requirements

### Requirement: Explicit container execution
Development commands SHALL execute in the running OpenChamber service as its non-root user from a mounted working directory. The service SHALL NOT receive a Docker endpoint, socket or CLI. Docker commands run on the host.

#### Scenario: Run a development command
- **WHEN** the operator invokes the workspace helper in a mounted checkout
- **THEN** it executes in the existing UI container with the requested working directory and returns the command's exit status
- **AND** it does not start a separate tool or preview service

#### Scenario: Caller selects another Docker context
- **WHEN** a caller has DOCKER_HOST or DOCKER_CONTEXT set
- **THEN** the command receives neither a Docker endpoint nor a socket or CLI

#### Scenario: Unsupported working directory or root identity
- **WHEN** the helper is invoked outside mounted roots or by a privileged host caller
- **THEN** unsupported directories are rejected and accepted commands retain the service's non-root identity

#### Scenario: Browser QA of a container dev server
- **WHEN** a development server is needed on the shared host network
- **THEN** the caller binds it to loopback without a port-publishing option

### Requirement: Run-owned temporary state
The workspace helper SHALL supply unique scratch directories and a clean command environment inside the shared UI container. This SHALL NOT be described as hostile-code isolation.

#### Scenario: Completed command
- **WHEN** a command exits normally or returns a failure
- **THEN** its temporary home, TMPDIR and XDG directories are removed
- **AND** service credentials are not inherited through the helper's environment

#### Scenario: Abandoned run
- **WHEN** a command is killed before cleanup
- **THEN** leftover scratch is confined to the service tmpfs and disappears on container replacement

#### Scenario: Interrupted command
- **WHEN** a command is interrupted
- **THEN** the helper does not stop or recreate the UI to clean up
- **AND** no host-side scratch directory is allocated

#### Scenario: Old active run
- **WHEN** commands overlap
- **THEN** each uses independent scratch and cleanup never removes another run's scratch

### Requirement: Persistent dependency caches
The image SHALL direct Bun, npm, pnpm, Go, Cargo and uv dependency caches into /cache. Project dependency trees and authored outputs SHALL remain project-owned. The sandbox SHALL NOT own Docker or BuildKit caches.

#### Scenario: Repeated build
- **WHEN** a second run builds the same locked project
- **THEN** the dependency caches from the first run remain available
- **AND** each run has independent temporary state.

### Requirement: Recorded tool ownership
Reusable development tools SHALL be recorded in the OpenChamber image source, tool README and verification, not installed globally on the host. Agents SHALL use the workspace reference.

#### Scenario: Missing development runtime
- **WHEN** an agent needs a runtime absent from the image
- **THEN** it updates the image and checks, rebuilds and verifies the consumer
- **AND** it does not install that runtime on the host

#### Scenario: Container build requested inside the sandbox
- **WHEN** a task needs Docker, Compose or Buildx
- **THEN** it uses host-installed tooling on the host
- **AND** the application image is not extended with container-engine tooling

### Requirement: Reviewed image publication
CI SHALL check the workspace before publishing the single application image. Pull requests SHALL NOT publish. Publication SHALL NOT imply deployment.

#### Scenario: Proposed image change
- **WHEN** a pull request changes the application toolchain
- **THEN** CI checks the workspace stage without publishing an independent artifact

### Requirement: Headless browser CLI
The sandbox SHALL provide a headless browser for agents through a command-line interface, not an MCP service or separate image. It SHALL pin the engine and its automation library and verify them offline.

#### Scenario: Offline browser smoke test
- **WHEN** the image check runs without network access
- **THEN** `obscura fetch` renders local HTML and `obscura fetch --screenshot` writes a PNG
- **AND** the `browser` CLI prints text and writes a screenshot through the CDP connection
- **AND** `playwright-core` imports successfully

#### Scenario: Private network policy
- **GIVEN** a loopback or private LAN URL
- **WHEN** a caller has not passed `--allow-private-network`
- **THEN** the engine refuses the target
- **AND** the caller can opt in explicitly for local development

#### Scenario: One-shot lifecycle
- **WHEN** a `browser` command completes or fails
- **THEN** its ephemeral engine process exits
- **AND** no browser port is published outside the sandbox

### Requirement: Rust development toolchain
The sandbox SHALL provide Rust and Cargo for native builds without installing tools on the host.

#### Scenario: Offline compilation
- **WHEN** the image is checked without network access
- **THEN** Rust and Cargo compile and execute a small native program.

### Requirement: CDP origin behavior
The sandbox browser engine SHALL retain its host validation and accept native CDP clients without an Origin header. The engine SHALL accept its own HTTP origin by default and reject unrelated origins unless explicitly configured by the operator.

#### Scenario: Unrelated browser origin
- **WHEN** a CDP WebSocket request carries an unrelated Origin and no origin override is configured
- **THEN** the engine rejects the request.
