# Operation Runbooks

Operational procedures for the mw-mylove platform. Each procedure lists prerequisites, steps, verification, and rollback.

## install

1. Verify the release artifact provenance and license review record.
2. Validate the registry generation with smoke tests before publishing.
3. Apply the release to the target environment.
4. Confirm health checks pass and the readiness probe returns success.

Verification: service health is green and the deployed version matches the approved release.

## upgrade

1. Take a backup and record the last successful backup timestamp.
2. Apply the upgrade in the validating worker generation.
3. Run smoke tests against the validating generation.
4. Promote the generation only after smoke tests pass.

Verification: registry generation published only after validation and smoke tests.

## rollback

1. Pin the previous worker generation.
2. Route traffic back to the pinned generation.
3. Pause jobs incompatible with the pinned generation.
4. Record the rollback reason in the operations log.

Verification: traffic serves the previous generation and incompatible jobs are paused.

## uninstall

1. Disable incoming traffic to the affected package.
2. Remove the package from the environment inventory.
3. Revoke the package registry credentials.
4. Archive the uninstall record for audit.

Verification: the package is absent from the environment inventory and credentials are revoked.
