# Project context

## Scope

`oc_build` packages an upstream OpenChamber web release and agent development tools in one image.

| Deliverable | Source | Artifact |
| --- | --- | --- |
| Web app | `docker/openchamber/` | `ghcr.io/miloszkolber/openchamber` |

The [development workspace](specs/agent-sandbox/spec.md) shares the running UI's user, processes, network, resources and writable mounts. Use it for trusted workloads only.

## Goals and boundaries

- Support one self-hosted OpenChamber shared by an operator and coding agents.
- Reuse native workspace/browser surfaces rather than adding another orchestrator.
- Keep lean images, explicit dependencies and independently runnable build checks.
- Make future changes reviewable through requirements, scenarios and evidence.

The app consumes an **external** OpenCode service. It does not own OpenCode's native APIs, the desktop client or their feature guarantees. The sandbox browser CLI is a separate engine with its own profile; it shares no desktop tabs, cookies or login state.

The non-root Debian image includes a pinned application runtime, development toolchains and Obscura/playwright-core. Mutable base tags, apt and upstream package resolutions mean builds are **not bit-reproducible**.

## Owners

| Subject | Owner |
| --- | --- |
| Implemented behavior | `openspec/specs/<capability>/spec.md` alongside source |
| Proposed behavior, tasks and evidence | One scoped folder in `openspec/changes/` |
| Build/install/configuration commands | The affected package README |
| Host deployment, credentials, recovery | Local deployment docs, outside this repository |
| Host agent guidance | Host agent guidance collection, outside this repository |
| Upstream app and desktop behavior | `openchamber/openchamber`, not this build repository |

Publication does not itself deploy. Watchtower or an authorized host rollout does. Keep tokens out of source, artifacts, URLs and diagnostics. Host mounts, integration permissions and sandbox access are trust grants, not OS isolation.
