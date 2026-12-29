## MODIFIED Requirements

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
