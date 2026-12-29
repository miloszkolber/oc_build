## MODIFIED Requirements

### Requirement: Runtime prerequisites
One non-root Debian image SHALL provide the UI, shell, Git, SSH, process tools and development workspace without bundled Chromium or Docker.

#### Scenario: Runtime contents
- **WHEN** the assembled image is checked
- **THEN** Bash, Git and its helpers, standard file utilities, SSH and `ps` run under UID/GID 1000 with a resolvable `core` identity
- **AND** the app and development tool checks run against the same final image
- **AND** the real-image check exercises PTY output and terminal cleanup, not just CLI health

### Requirement: Explicit build dependencies
The build SHALL use its declared base-image and runtime-artifact sources and retain runtime attribution.

#### Scenario: Base resolution
- **WHEN** a Docker Hub base/frontend resolves
- **THEN** it is pulled through `mirror.gcr.io`
- **AND** a cache miss fails instead of an implicit direct-pull fallback
- **AND** runtime licences accompany copied software

#### Scenario: Verified runtime patch level
- **WHEN** the Node.js application runtime is installed alongside development Node
- **THEN** its official archive is downloaded over HTTPS and its pinned SHA-256 is verified before extraction
- **AND** the application reports the pinned runtime version while the workspace wrapper selects development Node
- **AND** the runtime archive supplies only the binary and license
