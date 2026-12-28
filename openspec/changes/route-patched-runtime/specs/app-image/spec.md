## ADDED Requirements

### Requirement: Effective server patches
The packaged CLI SHALL serve the patched modules rather than an unpatched compiled copy.

#### Scenario: Offline CLI startup
- **GIVEN** a disposable configuration and a loopback external API fixture
- **WHEN** the packaged CLI serves the application
- **THEN** it reports no available update, refuses installation and publishes the Linux bridge namespace with a namespace-aware plugin
