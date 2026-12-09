# App image

## MODIFIED Requirements

### Requirement: Explicit build dependencies
The build SHALL use its declared base-image and runtime-artifact sources and retain runtime attribution.

#### Scenario: Base resolution
- **WHEN** a Docker Hub base/frontend resolves
- **THEN** it is pulled through `mirror.gcr.io`, while distroless comes from `gcr.io`
- **AND** a cache miss fails instead of an implicit direct-pull fallback
- **AND** runtime licences accompany copied software

#### Scenario: Verified runtime patch level
- **WHEN** the Node.js runtime binary is installed over the distroless one
- **THEN** its official archive is downloaded over HTTPS and its pinned SHA-256 is verified before extraction
- **AND** the image reports that pinned runtime version
- **AND** the replacement stage adds no package manager or shell to the runtime
