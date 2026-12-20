# CLAUDE.md

Guidance for Claude Code working in `flexi-day-rn`, the iPhone app of Flexi Day, a vacation/day-off
management product. Expo SDK 58 with Expo Router, React Native 0.88, TypeScript, NativeWind v5
(Tailwind v4 on native), expo-sqlite + Drizzle for the local store, better-auth's `expo` plugin
for the native session.

## Working style

Solo developer and owner, expert with this stack. Skip explanations of standard conventions and
framework basics. Be terse: lead with results, and while working say a line when you start a new
phase or hit something unexpected. When several
implementation approaches are open, state which you chose and why. Propose a plan and wait for
approval before starting any non-trivial implementation.

## It is a client of a live backend

Every request goes to `flexi-day-be`. This repo holds no server code and no business rules the
backend already enforces. The local store is a projection of the server, never a source of truth,
and writes need connectivity. `GLOSSARY.md` defines the words for that (local store, sync pull,
sync cursor, tombstone, sync reset, pending change, provisional row); use them, not synonyms.

## Continuous native generation

`ios/` is generated, gitignored, and never committed. `pnpm run prebuild` regenerates it from
`app.json`; `pnpm run ios` builds and runs the dev client through Xcode. A native change goes into
`app.json` or a config plugin, never into `ios/` by hand. Android is untouched for now: the code
stays cross-platform, but nothing is configured or tested there.

Bundle id `com.flexiday.app`, URL scheme `flexiday`, display name "Flexi Day". The home-screen icon
is `assets/icon.png` (`ios.icon`), 1024 px, opaque and square because iOS masks the corners; it
is rendered from `assets/icon.svg`, the web's `app/icon.svg` without the corner radius. The app
signs with the paid Apple Developer Program team, whose id sits in `app.json` as
`ios.appleTeamId` so prebuild signs without Xcode clicks. Release builds run on EAS Build and reach
TestFlight through `eas submit`; the loop, the credentials and the App Store Connect ids are in
[`docs/releasing.md`](docs/releasing.md). eas-cli is a devDependency, so `pnpm run release:ios` runs
the loop and any other EAS command is `pnpm exec eas`, never a global `eas`. Dev-client builds stay
on Xcode; the phone setup and how the app finds the backend are in
[`docs/device-testing.md`](docs/device-testing.md). `pnpm run ios` targets the simulator,
`pnpm run ios:device` the phone. The latter is `scripts/ios-device.js`, not `expo run:ios --device`:
Expo drops `-allowProvisioningUpdates` whenever the project names a team, so it cannot refill an
empty profile store. The script passes the flags itself. `--configuration Release` embeds the bundle
and reads the backend URL from `.env`; see "Production build" in the same doc.
Prebuild runs `expo-notifications`' own config plugin whenever the package is installed, listed
or not, and it writes the push entitlement (`aps-environment`). The push client
(`src/lib/push/`) needs it, and the first `eas build` after it landed has to run interactively; see
"Push notifications" in [`docs/releasing.md`](docs/releasing.md).
`ios.associatedDomains` makes invite links on `www.flexi-day.com/join/*` open the app. A new
capability invalidates the App ID's profiles, and the refresh is the user's; see "Invite links
open the app" in [`docs/device-testing.md`](docs/device-testing.md).
Setting a purpose string to `false` can pass every local build and still fail App Store processing
(ITMS-90683); see "When Apple rejects an upload" in [`docs/releasing.md`](docs/releasing.md).
Since SDK 58, prebuild writes the `UIApplicationSceneManifest` and the scene delegate by default.
iOS 27 kills an app built with Xcode 27 that lacks them, and only a real phone shows that.

Adding a package that ships native iOS code (most `expo-*` modules, and
`@react-native-community/datetimepicker`; `package.json` lists the ones already here) means
`pnpm run prebuild` and then `pnpm run ios` or `pnpm run ios:device` to rebuild the dev client. Metro
alone cannot load them, and the JavaScript fails at the import with a missing native module until
the rebuild lands. `expo-file-system` is a direct dependency as well, but `expo` itself already
links it, so it needs no rebuild. A non-interactive shell has no UTF-8 `LANG`, and CocoaPods quits
without one, so run `LANG=en_US.UTF-8 pnpm run prebuild` there.

The repo uses pnpm on its default isolated linker, pinned by `packageManager` in `package.json`.
`pnpm-workspace.yaml` denies the `esbuild`, `@tailwindcss/oxide`, `@parcel/watcher`,
`unrs-resolver`, `dtrace-provider` and `protobufjs` build scripts and fails an install that brings a
new one. `Podfile.lock` records pod paths inside `node_modules/.pnpm/<peer hash>/`, which move
whenever a dependency does, so after any dependency change run `pnpm run prebuild` before building
the dev client with `pnpm run ios`. `pnpm run ios:device` reruns `pod install` itself when
`pnpm-lock.yaml` is newer than the pods, which refreshes the same paths. `eas.json` pins the same
pnpm version as `packageManager`; see [`docs/releasing.md`](docs/releasing.md).

Every preset or plugin `babel.config.js` names must be a direct dependency. Babel resolves them from
the project root, where the isolated linker puts only what `package.json` declares. A local bundle
can still find a missing one, but EAS's clean install fails at "Bundle React Native code and
images" with `Cannot find module 'babel-preset-expo'`.

The backend base URL comes from `src/lib/api.ts`: `EXPO_PUBLIC_API_URL` when set, otherwise the
Metro host on port 8080. Never hardcode `localhost`; a phone cannot reach it.

## Styling is NativeWind v5, on a release candidate

`nativewind@5.0.0-rc.0` with `react-native-css@3.1.0-rc.0`, `tailwindcss@4.1.12`,
`@tailwindcss/postcss@4.1.12` and `lightningcss@1.30.1`, all pinned exactly
([`docs/adr/0001`](docs/adr/0001-nativewind-v5-release-candidate.md)). The stable `latest` tag is
v4 with Tailwind v3 and rejects OKLCH, so never install `nativewind` without the exact version.

- `src/global.css` is the Tailwind entry; Metro compiles it through `metro.config.js`. Import it
  once, in `src/app/_layout.tsx`.
- `src/theme.css` holds the design tokens, copied by hand from `flexi-day/app/globals.css`. The
  OKLCH strings stay identical to the web so the two `:root` blocks diff by eye. Accent variables
  are inlined and the dark block sits under `prefers-color-scheme`. A token change on the web is a
  copy-paste here, never a regeneration.
- Dark mode follows the system: `userInterfaceStyle` is `automatic` and the media query is the
  only switch. Never call `Appearance.setColorScheme`.
- Native `rem` is pinned to 16px in `theme.css`; radii are px. Shadows use NativeWind's
  `elevation-*` and `shadow-*` utilities, not the web's `--shadow-*` strings.
- The font files are embedded through the `expo-font` config plugin in `app.json`. Native text
  inherits nothing, so every text node goes through `Text` from `src/components/ui/text.tsx`,
  which adds `font-sans`.
- Never put an opacity modifier on a token. `bg-primary/10` compiles to `color-mix()` on this
  release and paints nothing. The primary tint has a utility of its own, `bg-accent`, because
  `--accent` is `var(--primary-soft)` in `src/theme.css`; warm, danger and ok have their own
  `*-soft` utilities; anything else takes an inline `opacity`, as `src/components/ui/logo.tsx`
  does for its halo.
- One radius scale for new screens, settled by the prototypes: `rounded-full` for buttons and
  links, 24 px for cards and slots, 16 px for tiles and rows, 12 px for fields. The `--radius-*`
  tokens are the web's derived values and only `rounded-lg` lands on the scale, so the rest are
  written as px, the way the fields use `rounded-[12px]`. The shell predates it: the dashboard
  cards are `rounded-2xl` and `rounded-3xl`, the More sheet is `rounded-t-[28px]` with its
  pressable rows at `rounded-2xl`, and moving them is open work.
- `className` only works on React Native core components. Third-party ones, including
  `SafeAreaView` from `react-native-safe-area-context`, silently drop it; use a `View` with the
  `pt-safe` / `pb-safe` utilities for safe areas instead.

## The native session

better-auth's client is `src/lib/session/auth-client.ts`: the `expo` plugin, on the app's URL
scheme with the storage prefix `flexi-day` and SecureStore as its storage, keeps the cookie jar
and the session cache in the Keychain, and the two-factor client plugin rides beside it. Screens
read the viewer through `useViewer()` rather than the client.

Every Keychain read and write goes through `keychain` in `src/lib/session/keychain.ts`, which
stores entries as when-unlocked-this-device-only. Backups leave those out, so a phone restored
from another phone's backup mints its own Device id and signs in again. An entry keeps the class
it was first written with, so a dev install from before the change keeps the old one until the
app's Keychain entries are cleared.

`createApiFetch` in `src/lib/api.ts` is the wrapper every `/api/*` call goes through, and no
screen builds a request of its own. It names the backend, attaches the Device id, the per-launch
session id, the platform and the app version (`src/lib/session/client-headers.ts`), carries the
cookie from the auth client's jar and omits the platform's own credentials, because iOS keeps a
cookie jar of its own and only this one may answer. The auth client sends sign-in, the session
lookup and sign-out itself, and its request hook attaches the same client headers.

`signedOutWipe()` in `src/lib/session/signed-out-wipe.ts` is the only way out. A 401 from the
wrapper, a session lookup that answers with none, and sign-out all end there: the cookie jar, the
session cache, the local store, the query cache, the scheduled clock reminders and their settings
go, the Device id stays, and welcome says why. The Google SDK's own tokens go too. The phone
unregisters from APNs itself, so a sign-out the server never heard still stops the pushes, and the
badge, the delivered notices and the last tapped notification go with it.
`signOut()` is the one path that tells the server first, and it wipes whatever the server answers.
Deleting the account (`useAccountDeletion`) runs the wipe directly, not `signOut()`, because the
204 already ended the server session; welcome then says the account was deleted.
Never clear a piece of the session on its own.

The held invite (`src/lib/session/held-invite.ts`) carries an invite link across sign-in: its
token and the invited address, in memory only, never in the Keychain, the session cache, the query
cache or a log line. "Sign in to join", the web sign-up hand-off and "Sign out and continue" on
the Join screen hold it, the sign-in form starts with its address, and the signed-out wipe leaves
it alone. Once its store is open the shell takes the dev sign-in landing first and, failing that,
the held invite, and pushes the Join screen with its token. A killed app forgets it.

`src/app/_layout.tsx` waits for the Device id, reads the expo plugin's session cache
(`src/lib/session/session-cache.ts`) and hands both to `rootRoute()`, which decides the launch
once: a cached session lands in `(app)`, none lands on `(auth)`'s welcome. The answer then lives
in `src/lib/session/root-route-context.tsx`, because sign-in, two-factor and the wipe all move
it; the guards read that, not the Keychain again.

The session revalidates against the server on the same foreground event the sync pull runs on,
from `src/lib/app-state.ts`, subscribed separately so neither waits for the other. Only an answer
that arrived and carries no session wipes: a server that faults or cannot be reached says nothing
about the session.

`EXPO_PUBLIC_WEB_URL` is the second environment variable, beside the backend URL above: the web
app that sign-up and password reset open in a browser sheet, `https://flexi-day.com` unless it is
set. Both are read as literal `process.env.EXPO_PUBLIC_*` expressions so Expo inlines them, and
both are documented in [`README.md`](README.md) and [`.env.example`](.env.example). EAS never sees
`.env`, so a variable the release build needs also goes into the production profile's `env` in
`eas.json`.

## The local store

`src/lib/local-store/` is one deep module: its `index.ts` is the whole interface and screens
import nothing else. The schema, the connection, the adapters and the generated DDL stay
unexported.

It is a cache, so it never migrates
([`docs/adr/0002`](docs/adr/0002-local-store-is-a-cache-never-migrated.md)). `drizzle-kit generate`
writes the one migration file in `src/lib/local-store/drizzle/`, and `pnpm run store:ddl`
regenerates it and copies it into `ddl.generated.ts`; neither is edited by hand. A schema change
is: edit `schema.ts`, run `pnpm run store:ddl`, which deletes that folder and regenerates it, then
bump `STORE_VERSION` in `version.ts`. On open, a `STORE_VERSION` that differs from
`PRAGMA user_version` deletes the file and creates it again, and the next sync pull refills it
from a snapshot. `__tests__/ddl-drift.test.ts` fails on a schema changed without a regeneration,
so the only step it cannot catch is the version bump.

Pending changes are never persisted. `pending.ts` keeps them in memory and the queries module lays
them over the rows they target; nothing about them reaches SQLite. A restart mid-request leaves
nothing behind and the next pull tells the truth. Never repair a lost pending change by writing it
to a table: that is the offline outbox this repo does not have. A write the server confirms without
sending rows writes a provisional row instead, and the after-write pull overwrites it.

The native session meets the store at three points. The user id passed to `openStore` comes from
the session, through `useViewer()` in
`src/app/(app)/_layout.tsx`; the store opens one fixed file, `flexi-day.db`, stamps that id into
`syncState`, and wipes and recreates the file when it opens with a different one. `apiFetch` in
`index.ts` is the request wrapper from `src/lib/api.ts`, so every call it makes carries the client
headers and whatever the auth client's cookie jar holds. A 401 reaches `handleUnauthorized()`, the
store's one overridable handler: the shell passes the signed-out wipe
(`src/lib/session/signed-out-wipe.ts`) through `openStore`, and the wipe calls `destroyStore()`
itself along with everything else the phone holds. The module's own default, a bare destroy, only
answers a request nobody opened the store for. The pull and the writes only report an unauthorized
answer in their own result and never call the handler. Keep the session out of the
rest of the module.

The seam is the Drizzle instance: expo-sqlite on the device, `better-sqlite3` in Jest, on the same
schema and the same DDL. Everything below the adapter is shared code, so the store's SQL is tested
without a device.

## The query layer

Every read the local store does not hold (attendance, permissions, settings, notifications) goes
through `@tanstack/react-query` in `src/lib/query/`, whose `index.ts` is the interface screens
import. Permissions are among those reads: the phone asks the backend, never its own rows.
`QueryLayer` mounts it in the signed-in shell: the app coming back to the foreground is focus,
`expo-network` decides online, and a 401 reaches the shell's signed-out wipe.
Requests go through `apiRequest`, which is `createApiFetch` underneath; an answer outside 2xx
throws `ApiError` with the server's message.

- The cache lives in memory only and is never persisted. The signed-out wipe clears it.
- Query keys are the web's (`qk` in `keys.ts`, copied from `flexi-day/lib/api/queries.ts`), so a
  prefix invalidates the same reads on both clients. The administered-groups read,
  `["groups", "administered"]`, has no web counterpart, because the web reaches those groups
  through its Organization page. It sits under the web's `groups` prefix so that invalidating
  `groups` covers it too.
  The invite preview, `["invite-preview", token]`, keeps the web's prefix but not its hash of
  the token: this cache is memory only, the phone ships no error reporter, and the read drops
  out of the cache when the Join screen closes (`gcTime` 0).
  The directory's reads (`src/lib/query/directory.ts`) are never kept either: no Local store
  table, and `gcTime` 0 drops them once no screen shows them. The values a Show returns never
  enter the query cache at all; `useShownSections` (`src/lib/directory/shown-sections.ts`) holds
  them in the profile's own state and drops them when the person leaves it, and while one is open
  it holds the Privacy cover (`src/lib/privacy-cover.ts`, mounted in `src/app/_layout.tsx`).
- Nothing polls. Every foreground reads again however fresh the answer, through
  `refetchOnWindowFocus: "always"`, and so do screen focus and the phone's own writes. The one
  exception is `useVacationDetail`: while a file on the open screen is still `UPLOADING`, it reads
  the Request every 3 s (`processingPollInterval` in `src/lib/requests/attachments.ts`). It stops
  once every file settles, when a read fails, while another screen covers it, and when it closes.
- Reads and writes run with `networkMode: "always"`: offline they fail at once, so a screen shows
  "can't reach the server" with Retry instead of a paused spinner. The online manager still reads
  again on reconnect, which needs `refetchOnReconnect: true` set by hand under that mode.
- A failed write goes to `useWriteFailure()`, never to a screen's own toast. A refusal, meaning a
  402, 403 or 409, shows the server's message, reloads the screen's queries and starts a sync
  pull. Any other 4xx shows the server's message. A 402's own message names a plan, which App
  Review rejects (3.1.1(a)), so `serverFailure` swaps it for the app's `common.notAvailable`. Neither offers Retry, because the same tap
  fails the same way; a 5xx or no answer at all does. It takes a Local store `WriteOutcome` as
  well as a thrown error. Six sheets, the Join screen, the birthday share switch, the group event
  editor and the directory profile's Show are exceptions, because the failure belongs where the person is looking. The Clock sheet sorts its writes' failures with
  `classifyFailure` into notices inside the sheet (`src/lib/attendance/notice.ts`); attendance
  has no sync pull to start. The new-request form shows its failure inline above the entry it kept
  (`submitFailureMessage` in `src/lib/requests/new-request.ts`) and toasts nothing, while a
  refusal still reads the group again and starts a sync pull (`useCreateRequest`). The entry
  sheet words a refusal by its `context.reason` inline (`src/lib/attendance/refusals.ts`), turns
  Save into Retry when no answer came, and reads attendance again whether the write landed or not
  (`useEnterSession`). The correction sheet does the same (`useCorrectSession`); its Save is
  several requests, and a retry sends only what has not landed (`correctionSteps`). An attachment
  upload words its failure on the file's own row (`useAttachmentUploads`), as the web does, and
  the Request is read again either way. The Delete account sheet words its failures inline
  (`src/lib/session/account-deletion.ts`): a wrong password on the field, a 409 reads the check
  again and lists the blockers, and Delete turns into Retry when no answer came
  (`useAccountDeletion`). The Join sheet words an invite refusal under its field (`joinRefusal` in
  `src/lib/groups/invites.ts`) and hands everything else to the handler. The Join screen words
  one above its footer, and a 410 turns the screen into that invite's dead state (`closedInvite`).
  The birthday card words a 402 `BIRTHDAY_SHARE_PLAN_REQUIRED` as the lapsed line under its share
  switch and reads the plan state again (`useSaveMyBirthday`), because the message belongs beside
  the switch; any other failure goes to the handler. The group event editor words a failed save
  inline (`groupEventFailure` in `src/lib/group-events/failure.ts`), because a toast would sit under
  the sheet, and `useGroupEventWrites` reads the group events again and starts a sync pull on a
  refusal itself. Deleting a group event goes to the handler. A failed Show words its failure inside
  the Section (`useShownSections`): a refusal or other 4xx says the Section can't be opened, with
  no Retry, and only a 5xx or no answer offers Retry.

## Testing

- Jest with `jest-expo` and `@testing-library/react-native`: `pnpm run test`, `pnpm run test:watch`.
- Tests live next to their source in a `__tests__/` folder, except for anything under `src/app/`:
  Expo Router would turn a test file there into a route. Route files stay thin and their tests
  go in `src/__tests__/app/`.
- Every new function in `src/lib/` needs unit tests; every new component needs at least a smoke test.
- Naming: `describe("functionName")` with `it("returns …")`.
- A new interactive element or screen root carries a `testID`, on the outer pressable and never on
  a child inside it: iOS hides a pressable's children from the accessibility tree agents drive.
- CI runs lint, prettier, `tsc --noEmit` and the tests on every PR. There is no native build in
  CI, so a change that touches native code or a native module is checked by hand in the simulator
  before it merges ([`docs/ci-and-dependabot.md`](docs/ci-and-dependabot.md)).

## Formatting is automatic

`.claude/settings.json` runs `prettier --write` after every Write and Edit, so files reformat
immediately after you touch them. Take the reformatted version as current rather than re-editing
to restore your own spacing. A file written through Bash skips that hook; run `pnpm run format`.

## Branching

One feature = one branch named `feat/<feature-slug>`, sharing the slug with the same feature's
branch in `flexi-day-be` when it touches both. `main` is protected and merges by squash through a
PR only.

## Supply-chain policy

`pnpm-workspace.yaml` blocks too-new versions and unapproved build scripts. A new `allowBuilds`
entry needs a comment saying what the script does and why the package fails without it, plus a
call-out in the PR. `minimumReleaseAgeExclude` and `trustPolicyExclude` entries are exact-version
(`pkg@1.2.3`), and each GHSA waiver in `.github/dependency-review-config.yml` names its reason and
Fenro task. An Expo release younger than the age gate is skipped, not excluded; see "Expo releases
and the age gate" in [`docs/ci-and-dependabot.md`](docs/ci-and-dependabot.md). Policy: T-561.

## Merging pull requests

Never merge a PR yourself — no `gh pr merge`, no merge button, no auto-merge — unless the user
asks for that merge outright. Push the branch, open the PR, report CI, and stop. Opening a PR is
not permission to merge it, and one merge the user asked for does not carry to the next.

## Agent skills

### Issue tracker

Agent work lives in fenro tasks (`T-12`) through the `fenro-prod` MCP server, each task's
`repository` naming its repo. GitHub Issues stay for external reports and are attached to a task
as its source. See [`docs/agents/issue-tracker.md`](docs/agents/issue-tracker.md).

### Triage labels

The five canonical roles as fenro labels, each paired with a status so only `ready-for-agent`
tasks reach the ready queue. See [`docs/agents/triage-labels.md`](docs/agents/triage-labels.md).

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See
[`docs/agents/domain.md`](docs/agents/domain.md).
