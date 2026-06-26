# RAD4Rcalltimer

RAD4Rcalltimer is a Vencord userplugin that adds a live stopwatch to Discord voice calls.

The timer appears in the voice connection status area and resets when you switch voice channels or start a new call.

## Features

- Shows a live call duration timer in voice calls.
- Resets automatically when the active voice channel changes.
- Supports two display formats:
  - `30d 23:00:42`
  - `30d 23h 00m 42s`
- Includes a small layout fix so the voice panel can fit the extra timer line cleanly.

## Installation

This is a Vencord/BetterVencord userplugin.

1. Copy these files into:

   ```text
   src/userplugins/RAD4Rcalltimer/
   ```

2. Rebuild Vencord/BetterVencord.
3. Restart Discord.
4. Enable `RAD4Rcalltimer` in Vencord settings.

## Files

- `index.tsx`: Plugin source.
- `alignedChatInputFix.css`: Managed CSS for voice panel spacing.

## Settings

- `format`: Choose the timer display style.

## Author

Created for RAD4R.
