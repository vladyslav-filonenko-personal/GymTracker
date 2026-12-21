# Device checks

Behaviour that Jest cannot verify, waiting for a manual check on a simulator, emulator or phone.
The `developer` agent adds items. `/device-check` runs them. Pending items never block a commit.

- Passed: the item is deleted.
- Failed: the item moves to **Failed**. The bugfix moves it back to **Pending** for a new check.
- No longer relevant: delete the line by hand.

## Pending

## Failed
