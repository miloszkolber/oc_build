# Release pipeline

## MODIFIED Requirements

### Requirement: Checked app publication
App publication SHALL preflight the release bundle, verify the built image before pushing, and verify the published digest/provenance afterward.

#### Scenario: Bundle preflight
- **WHEN** an app candidate is selected for building
- **THEN** the workflow builds the shared bundle stage before assembling the final image
- **AND** a failed integrity, layout, strict patch or production dependency check prevents image assembly and publication
- **AND** the preflight and final image use the same release inputs and exact build-time npm version

#### Scenario: Publication sequence
- **WHEN** an app candidate builds
- **THEN** its labels identify source revision and upstream release, and the real image check passes before push
- **AND** the pushed manifest digest, expected public package/repository visibility and pulled config labels are verified afterward
- **AND** the former repository source URL remains accepted for rename-era images

#### Scenario: Read-only recovery
- **WHEN** `verify_digest` is dispatched with release ID and original source commit
- **THEN** recovery checks the recorded published artifact without rebuilding or overwriting it
