## MODIFIED Requirements

### Requirement: Scoped workflow triggers
Workflows SHALL build only their configured deliverables for relevant source changes.

#### Scenario: Trigger matrix
- **WHEN** workflow events are evaluated
- **THEN** the following configured behavior applies

| Workflow | Source trigger | Schedule (UTC) | Artifact |
| --- | --- | --- | --- |
| Build | `main` pushes matching app or tool inputs | Hourly `:17`, Monday `04:37` | One app image with development tools |
| Workspace tool checks | Pull requests matching the app directory or check workflow | None | Local check stage only, never published |
| Documentation contracts | Matching pushes to `main` and pull requests | None | Local checker/tests and upstream strict validation |

Build and documentation workflows accept manual dispatch. The publishing workflow has no pull-request trigger.
