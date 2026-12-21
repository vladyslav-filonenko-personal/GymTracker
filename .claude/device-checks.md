# Device checks

Behaviour that Jest cannot verify, waiting for a manual check on a simulator, emulator or phone.
The `developer` agent adds items. `/device-check` runs them. Pending items never block a commit.

- Passed: the item is deleted.
- Failed: the item moves to **Failed**. The bugfix moves it back to **Pending** for a new check.
- No longer relevant: delete the line by hand.

## Pending

- [ ] GT-11 (ios, android): open Exercises with the seeded database → sections load with correct names, counts and muscle badge colours (real SQLite joins), and "Other" is last
- [ ] GT-11 (ios, android): expand a long section, scroll down, collapse it and expand another → the list does not jump to a wrong place, overlap rows or leave blank space
- [ ] GT-11 (ios, android): in Exercises, focus the search input and type "press" → with the keyboard open, the first tap on a section header toggles it, and dragging the list scrolls it and hides the keyboard
- [ ] GT-11 (ios, android): expand a long section, scroll down, type a query, then clear it → the list goes to the top each time, with no blank space or section hidden above
- [ ] GT-11 (ios, android): open Exercises on a phone with a notch → the search input is just below the header, not covered by it, and rows do not overlap it while scrolling

## Failed
