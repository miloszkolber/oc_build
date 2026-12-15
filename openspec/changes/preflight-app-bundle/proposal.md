# Preflight the upstream app bundle

The full image build was the first place to detect upstream patch drift and an unpublished workspace dependency. Run the existing Docker bundle stage on its own first. It verifies integrity and layout, applies the real strict patches, and installs production dependencies using an exact npm version. The final image uses the same stage and retains its publication checks. Release selection and promotion stay unchanged.
