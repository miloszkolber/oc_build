# Run the patched server modules

## Why

The 2.12 server entry imports a precompiled copy of the server. Patching the individual modules still succeeds but no longer fixes the running server.

## What Changes

Select the shipped modular runtime from the packaged entry, retaining upstream bootstrap logic. Verify the served routes and generated bridge with a disposable external API fixture. Preserve the existing release gates and service boundary.
