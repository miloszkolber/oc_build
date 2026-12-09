# Restore app builds after the upstream Git probe changed

## Why

OpenChamber 2.8.2 added status-layout data to its repository probe, invalidating the zero-fuzz context of the home-checkout patch. The same probe shape occurs in 2.9.0 and 2.9.1, so discovery cannot clear the remaining image backlog.

## What Changes

Retarget the patch to the probe's new return shape without altering its results or broadening the existing opt-in. The app-image contract and pipeline policy stay unchanged.
