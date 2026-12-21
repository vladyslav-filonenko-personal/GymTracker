---
name: device-check
description: Runs the pending checks from .claude/device-checks.md on a simulator, emulator or phone, guiding the user through them one at a time.
argument-hint: "[GT-<n>] [ios | android]"
disable-model-invocation: true
---

# device-check instructions

Guide the user through the pending device checks. Arguments (both optional): $ARGUMENTS

This check is optional. Only the user starts it, and it never blocks development or commits.

1. **Read the list.** Read `.claude/device-checks.md`. Take the items under **Pending**, limited to the given `GT-<n>` if there is one. If there are none, say so, list any **Failed** items that still wait for a fix, and stop.
2. **Check the code.** Show the current branch and any uncommitted changes. If the branch does not contain the stories being checked, tell the user which branch does and stop. Do not switch branches or pull without asking.
3. **Check the environment.**
   - iOS: needs macOS with Xcode (`xcrun simctl list devices available`)
   - Android: needs a running emulator or a connected phone (`adb devices`)
   - Use the platform the user named, otherwise one that is available. If neither is, say what is missing and stop; leave the list unchanged.
4. **Launch the app.** If it is not already running, start Metro in the background with `yarn start`, then run `yarn ios` or `yarn android`. If the iOS build fails on missing or outdated pods, ask before installing them. If the launch fails, show the error and stop; leave the list unchanged.
5. **Go through the items one at a time.** Give the steps and the expected result, then ask (AskUserQuestion): **Pass**, **Fail** or **Skip**. The user performs the check; never mark an item as passed yourself.
6. **Update the list after every answer**, so stopping early loses nothing.
   - Pass on every platform named in the item: delete the item. Otherwise remove only the checked platform.
   - Fail: ask what happened, then move the item to **Failed** as `- GT-<n> (<failed platform>): <steps> → <expected result>. Actual: <what happened>`. Platforms not checked yet stay in **Pending**.
   - Skip: leave it unchanged.
7. **Finish.** Report passed, failed and remaining items. For failures, suggest `/ba` to write a bugfix AC that quotes the failed item. The `developer` moves the item back to **Pending** with the fix, and the next `/device-check` tests it again. Do not fix code here, and do not commit the updated list unless the user asks. Stop Metro only if you started it.
