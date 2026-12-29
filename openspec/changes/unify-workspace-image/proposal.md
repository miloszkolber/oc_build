# One OpenChamber container

## Why

The operator wants the development tools directly available in the running UI, without a second image or temporary build containers. The project preview service is no longer needed.

## What Changes

Build one application image on the Debian development stage. Keep the pinned server runtime, workspace runtimes, browser, checks, caches and external OpenCode. Retire independent sandbox publication. Change host commands and maintenance to use the main service. Remove the preview service and its listener without deleting the mounted projects.
