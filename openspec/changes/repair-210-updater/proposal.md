# Repair the 2.10.0 updater patch

## Why

OpenChamber 2.10.0 adds an enterprise hub guard to the self-update routes and changes the install handler signature. The strict patch fails closed.

## What changes

Retarget the patch after the new guard, preserving both its refusal and the image-managed disabled-update behavior. The operator approved reviewing and adopting 2.10.0 subject to trust-boundary and compatibility checks.

Remove the private account-core development dependency from the extracted manifest only when its vendored runtime entry point is present. npm otherwise attempts to resolve this unpublished package even with `--omit=dev`. Preserve all production dependencies.
