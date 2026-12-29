# Development in the OpenChamber container

Run trusted builds, dependencies, tests and dev servers inside the running OpenChamber service, not on the host. Enter a mounted checkout first. Use the deployment's `sandbox` helper or its Compose equivalent:

```sh
docker compose -f <deployment-compose> exec -T -w "$PWD" openchamber workspace bun test
sandbox sh -lc 'go test ./... && go vet ./...'
sandbox uv run --python 3.12 python -m unittest discover
sandbox browser text http://127.0.0.1:5173 --allow-private-network
```

- `workspace` supplies a clean environment, development PATH, persistent package caches under `/cache` and a temporary home, TMPDIR and XDG directories. Normal exit cleans scratch. Abrupt termination can leave files until container replacement. Keep deliverables in the checkout.
- This is the live UI container. Commands share its user, mounts, processes, network and resources. Direct exec inherits service credentials. The wrapper reduces accidental inheritance but does not isolate hostile code. Do not restart the UI to clean up a command.
- Bind dev servers to `127.0.0.1` only. No port mapping is needed. Keep them in the foreground and stop only processes you started. Use the [browser procedure](browser.md) for headless checks.
- Docker, Compose and Buildx run on the host. Never expose a Docker socket or endpoint inside the service. Host deployment and native file operations are separate from builds.
- Add reusable tools to the OpenChamber Dockerfile, tool README and checks. Project dependencies stay in the project's manifests and lockfiles. Verify changes with the image checks and the real consumer. If the service is unavailable, report it rather than installing development tools on the host.
