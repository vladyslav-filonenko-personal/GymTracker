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
- [ ] GT-11 (ios, android): in Exercises, tap the filter button with the keyboard open → the keyboard hides, the sheet slides up over a dimmed screen, and "Apply filters" is above the home indicator or navigation bar; check it in the dark and light themes
- [ ] GT-11 (ios, android): in the filter sheet, select a value, then swipe down on its header → a short drag springs back, a long or fast one slides the sheet out; the Exercises screen responds to taps, and reopening the sheet shows no unapplied value
- [ ] GT-11 (ios, android): in the filter sheet, tap "Clear all" and X → both work on the first tap and are not taken as a swipe
- [ ] GT-11 (android): in the filter sheet, select a value and use the system back button or gesture → only the sheet slides out and closes, and the value is discarded
- [ ] GT-11 (ios, android): in the filter sheet, close it with X, then with "Apply filters" → each time the sheet slides out completely before the dimmed screen fades, without a flash of the sheet, and only "Apply filters" changes the list
- [ ] GT-11 (ios, android): only possible once GT-14 exists: open the filter sheet from inside another modal → it opens above that modal, its values scroll, a swipe down on its header closes only the sheet, and so does system back on android
- [ ] GT-11 (ios, android): with the app in Ukrainian, create an exercise with a very long name and many muscles, then expand its section → the name wraps without overlapping the equipment name, and the badges wrap to the next line inside the card
- [ ] GT-11 (ios, android): switch to the light theme and expand a section in Exercises → the search row, section headers, cards and all muscle badge colours are readable

## Failed
