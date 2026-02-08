# Specification

## Summary
**Goal:** Build VIBEBOARD as a noir-minimal (strict black/white) social gaming hub on the Internet Computer with Game Vault, tab navigation, Internet Identity auth, matchmaking + session scaffolding, friends, The Space chat rooms, and in-session chat.

**Planned changes:**
- Apply VIBEBOARD branding and a strict Noir Minimalism UI theme (monochrome #000/#fff, grey only for borders/disabled, bold sans-serif, flat/sharp components, no gradients) across all screens.
- Add bottom navigation with exactly four tabs: Games | The Space | Profile | Settings, each routing to its screen.
- Integrate Internet Identity authentication (sign in/out) and gate identity-required actions (friends, matchmaking, chat posting, creating rooms/groups).
- Implement Games (Game Vault) screen listing: Ludo, Chess, Carrom, Uno, 8-Ball Pool, Rummy, Arcade Cricket; each with a clear action to start matchmaking for that game.
- Build backend matchmaking + session APIs/models: queue per game, global matching, create session records, and list active/recent sessions (no external services).
- Add a basic turn-based session loop: store session state + ordered move/event log; allow submitting moves/events and polling/refreshing for updates (no WebSockets).
- Implement friends system: search/add (follow), unfollow, block/unblock; show friends/following with status labels (Online, In-Game, Busy) derived from activity.
- Create The Space with room categories: General, Dating/Match (age-verification prompt before posting), Interest-Based, and invitation-based Secret Spaces with member management.
- Implement room messaging: text posts for signed-in users, paginated history, and quick-emoji reactions (predefined set), enforcing blocking rules.
- Implement in-session chat per game session: text + quick-emoji reactions for participants while active, enforcing blocking rules.
- Add Profile and Settings screens: Profile shows Principal-based identity, editable display name, and friends/following/blocked lists; Settings includes sign-out and a simple preference (e.g., reduced motion).
- Ensure all user-facing UI text and prompts are in English.
- Generate and integrate a monochrome VIBEBOARD logo asset into the app shell.

**User-visible outcome:** Users can browse the Game Vault and public rooms, sign in with Internet Identity to start matchmaking for a selected game, get matched into a session with basic turn-based updates, chat in rooms and in-session with reactions, manage friends/follow/block with status indicators, and use Profile/Settings within a consistent noir-minimal UI.
