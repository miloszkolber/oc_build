# Refresh the sandbox browser and uv

## Why

New upstream releases include credential redaction and dependency fixes. The installed browser and Python package tools consume these releases directly.

## What Changes

Update the copied uv and uvx binaries, the standard Obscura archive and the Playwright CDP library. Retain the existing restrictions and no bundled browser download. Do not select the WebGL preview archive or enable extra capabilities.
