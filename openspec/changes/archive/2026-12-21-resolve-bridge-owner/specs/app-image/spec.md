## ADDED Requirements

### Requirement: Linux external bridge identity
The image SHALL publish the Linux PID namespace with the external bridge owner and generate a plugin that validates the namespace, innermost PID and boot/start identity without sharing the host PID namespace.

#### Scenario: Native reader sees a container owner
- **GIVEN** a bridge published from a nested PID namespace
- **WHEN** the recorded PID identifies a different process in the reader's namespace
- **THEN** the plugin uses the visible process matching the writer's full identity, not the same-number process

#### Scenario: Stale or unverifiable identity
- **WHEN** a namespaced owner is gone, unreadable or has a different start identity
- **THEN** the plugin remains dormant and returns no bridge proof
