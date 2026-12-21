# Resolve the external plugin's bridge owner

## Why

The Linux web process publishes its own PID, which can identify an unrelated process in native OpenCode.

## What Changes

Include the writer's PID namespace and validate the translated process before enabling the generated plugin. Keep the existing service boundary, tool settings, authentication and legacy bridge handling. Do not modify OpenCode or add rewind routes.
