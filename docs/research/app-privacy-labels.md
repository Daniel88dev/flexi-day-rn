# App Privacy labels and the privacy manifest (December 2026)

Research for Fenro T-1003, under the map T-1001 "Ship the iPhone app on the App Store".

Question: what are the App Store Connect **App Privacy** answers for the iPhone app, and does the
build's privacy manifest need anything beyond what Expo SDK 58 generates?

Read on 2026-12-20 against `origin/main` of each repo:

| Repo                       | Commit    |
| -------------------------- | --------- |
| `flexi-day-rn` (this repo) | `1d0d584` |
| `flexi-day-be`             | `6e5b772` |
| `flexi-day` (web)          | `64e5d1c` |

Paths without a prefix are in this repo. `be:` is `flexi-day-be`, `web:` is `flexi-day`. The
build evidence comes from a local `expo prebuild` + `pod install` (`ios/`, 2026-12-20, same
commit), the Debug simulator build in DerivedData, `pnpm exec expo config --type introspect`, and
the EAS logs of production builds 11 (2026-11-02) and 13 (2026-12-20).

## Sources

All read 2026-12-20. Apple's pages carry no "last updated" date.

- App privacy details on the App Store,
  <https://developer.apple.com/app-store/app-privacy-details/>: data types, purposes, "collect",
  "linked", "tracking", third-party SDK duty.
- Describing use of required reason API,
  <https://developer.apple.com/documentation/bundleresources/describing-use-of-required-reason-api>
- NSPrivacyAccessedAPITypeReasons (reason codes),
  <https://developer.apple.com/documentation/bundleresources/app-privacy-configuration/nsprivacyaccessedapitypes/nsprivacyaccessedapitypereasons>
- Adding a privacy manifest to your app or third-party SDK,
  <https://developer.apple.com/documentation/bundleresources/adding-a-privacy-manifest-to-your-app-or-third-party-sdk>
- Third-party SDK requirements, <https://developer.apple.com/support/third-party-SDK-requirements/>
- Expo, Privacy manifests, <https://docs.expo.dev/guides/apple-privacy/> (page modified
  2026-12-02).
- Apple Developer Forums, DTS answer on SQLite's `statfs`/`fstatfs`,
  <https://developer.apple.com/forums/thread/861564> (relative date only, about two weeks old).

The rules that drive the answers, from the App privacy details page:

- **Collect** means sending data off the device so that you or a third-party partner can reach it
  for longer than the real-time request needs. Server logs and database rows count.
- You declare what **third-party partners** collect too, "analytics tools, advertising networks,
  third-party SDKs, or other external vendors whose code you've added to your app".
- **Linked** is the default for anything tied to an account or device; personal data under privacy
  law is linked.
- **Tracking** is linking app data with third-party data for targeted advertising or ad
  measurement, or sharing it with a data broker. Flexi Day does neither: no ad SDK, no analytics
  SDK, no IDFA, no `NSUserTrackingUsageDescription` (introspected Info.plist), and the web policy
  says "no analytics, advertising or cross-site tracking" (`web:app/(legal)/privacy/page.tsx:561`).
  **No ATT prompt; "used for tracking" is No for every type.**

## (a) App Privacy answers

First question in App Store Connect: "Do you or your third-party partners collect data from this
app?" **Yes.**

Paste-ready table. Every row: **Linked to the user: Yes. Used for tracking: No.**

| Category         | Data type             | Purposes                     | Source                                       |
| ---------------- | --------------------- | ---------------------------- | -------------------------------------------- |
| Contact Info     | Name                  | App Functionality            | Sign-in (Apple, Google, Microsoft)           |
| Contact Info     | Email Address         | App Functionality            | Sign-in                                      |
| Contact Info     | Phone Number          | App Functionality            | Google Sign-In SDK only                      |
| Health & Fitness | Health                | App Functionality            | Sick leave, doctor's notes                   |
| Location         | Precise Location      | App Functionality            | Clock in/out fix                             |
| Location         | Coarse Location       | App Functionality            | Clock fix with Precise off; Google SDK       |
| User Content     | Photos or Videos      | App Functionality            | Request attachments                          |
| User Content     | Other User Content    | App Functionality            | Notes, comments, files, group events         |
| Identifiers      | User ID               | App Functionality, Analytics | Account id; Analytics from Google SDK        |
| Identifiers      | Device ID             | App Functionality, Analytics | Device id, push token; Analytics: Google SDK |
| Usage Data       | Other Usage Data      | Analytics                    | Google Sign-In SDK only                      |
| Diagnostics      | Other Diagnostic Data | App Functionality            | Server request logs (Sentry, CloudWatch)     |
| Other Data       | Other Data Types      | App Functionality, Analytics | Birth date; Analytics from Google SDK        |

### Evidence per row

- **Name.** Sign in with Apple passes the given and family name
  (`src/lib/auth/providers/apple.ts:20-23`, `:45`); Google and Microsoft pass an ID token that
  carries it (`src/lib/auth/providers/google.ts:21-23`, `src/lib/auth/providers/microsoft.ts:65-68`).
  Stored as `user.name` (`be:src/db/schema/auth-schema.ts:14`). Google Sign-In's own manifest
  declares Name, linked, App Functionality (`ios/Pods/GoogleSignIn/.../PrivacyInfo.xcprivacy`).
- **Email Address.** Email sign-in sends it (`src/lib/session/use-sign-in.ts:20-25`, `:57`);
  social ID tokens carry it. Stored as `user.email` (`be:src/db/schema/auth-schema.ts:15`).
- **Phone Number.** The app never asks for one. Google Sign-In 10.1.0's manifest declares Phone
  Number, linked, App Functionality, and Apple holds the developer to its SDKs' practices. Drop
  this row only if Google Sign-In leaves the app.
- **Health.** The request form offers Sick as a primary type (`src/lib/requests/form.ts:6`) and
  Sick day among the record types (`src/lib/local-store/schema.ts:8-9`), sent with an optional note
  (`src/lib/local-store/pending.ts:18-22`, `src/lib/local-store/writes.ts:198-203`); stored as
  `vacation_type` and `note` (`be:src/db/schema/vacation-schema.ts:51`, `:73`). Attachments are
  typically a doctor's note, which the web policy already treats as health data under Art. 9 GDPR
  (`web:app/(legal)/privacy/page.tsx:150-157`). Apple's Health type includes "other user-provided
  health or medical data".
- **Precise Location.** At clock in and out the app asks When In Use permission and reads a fix
  with `Accuracy.Highest` (`src/lib/attendance/location-device.ts:19-28`,
  `src/lib/attendance/location-capture.ts:41-49`, `:109-125`), then posts latitude, longitude and
  accuracy (`src/lib/attendance/use-clock-location.ts:18-23`). Stored per session
  (`be:src/db/schema/attendance-schema.ts:78-83`). Only when the organisation turns location on.
- **Coarse Location.** With Precise Location off, iOS hands back an approximate fix and the app
  sends that (`src/lib/attendance/location-capture.ts:122-124`). Google Sign-In's manifest also
  declares Coarse Location, App Functionality.
- **Photos or Videos.** Camera and photo library pickers for request attachments
  (`src/lib/requests/attachment-sources.ts:37-60`), uploaded to S3 after a presign
  (`src/lib/query/attachments.ts:28-42`, `be:src/db/schema/attachment-schema.ts:33-36`).
- **Other User Content.** Request notes and cancel/reject reasons
  (`src/lib/local-store/writes.ts:93-104`), request comments
  (`src/lib/query/vacation-detail.ts:122-124`), PDF and other files from the Files picker
  (`src/lib/requests/attachment-sources.ts:62-77`), group events
  (`src/lib/query/group-events.ts:125-131`), attendance entries and corrections
  (`src/lib/attendance/use-enter-session.ts:40-42`, `src/lib/attendance/use-correct-session.ts`).
- **User ID.** Every row the backend keeps is keyed to `user.id`, and every log line carries
  `user.id` (`be:src/middleware/logger.ts:62`). Google Sign-In's manifest declares User ID for App
  Functionality and Analytics.
- **Device ID.** The app mints a UUID once, keeps it in the Keychain (this-device-only, so it
  survives sign-out and reinstall), and sends it as `x-client-device-id` on every request
  (`src/lib/session/device-id.ts:12-26`, `src/lib/session/keychain.ts:3-8`,
  `src/lib/session/client-headers.ts:30-56`). The backend binds the session to it
  (`be:src/db/schema/auth-schema.ts:47`) and logs it (`be:src/middleware/requestContext.ts:74`,
  `be:src/middleware/logger.ts:64`). The APNs device token goes to
  `PUT /api/users/me/push-registration` (`src/lib/push/device.ts:10-18`) and is stored against the
  session (`be:src/db/schema/push-registration-schema.ts:17-21`). Google Sign-In's manifest
  declares Device ID for Analytics.
- **Other Usage Data.** Google Sign-In's manifest only (Analytics). Flexi Day's own code records
  no UI events.
- **Other Diagnostic Data.** Each request logs method, path, user id, device id, a per-launch
  session id, platform, app version and user agent (`src/lib/session/client-headers.ts:39-56`,
  `be:src/middleware/requestContext.ts:35-77`, `be:src/middleware/logger.ts:52-68`). Winston sends
  them to the console (App Runner logs) and to Sentry Logs (`be:src/middleware/logger.ts:41-45`,
  `:113`). Sentry gets no bodies, cookies or IP headers (`be:src/utils/sentryOptions.ts:18-34`).
  Purpose is keeping the service working, which Apple lists under App Functionality.
- **Other Data Types.** Birthday month, day and optional year
  (`src/lib/query/birthday.ts:46-47`, `be:src/db/schema/user-birthday-schema.ts:16-19`); Apple has
  no birth-date type. Google Sign-In's manifest declares Other Data Types for App Functionality and
  Analytics.

The Analytics purpose on User ID, Device ID, Other Usage Data and Other Data Types comes only from
Google Sign-In's manifest. It is there because Apple's page makes the developer answer for SDK
collection and Xcode's privacy report for the archive will list it. Flexi Day itself runs no
analytics.

### Considered and ruled out

| Type                             | Why not                                                                                                                                                                                      |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Physical Address                 | Home address lives in the directory profile, which the app only reads; editing hands off to the web (sibling audit, finding 15). Add it if profile editing moves into the app.               |
| Other User Contact Info          | Same: directory contact fields are entered on the web.                                                                                                                                       |
| Fitness                          | No motion or HealthKit use; `NSMotionUsageDescription` exists only because expo-location links the API.                                                                                      |
| Payment, Credit, Other Financial | Billing is Paddle, on the web only. The app sells nothing.                                                                                                                                   |
| Sensitive Info                   | No leave type carries pregnancy, disability, religion or similar (`src/lib/local-store/schema.ts:5-15`). Free-text notes could, but Apple asks about data types the app sets out to collect. |
| Contacts                         | The app never reads the address book. The people directory is the organisation's data, fetched from the server.                                                                              |
| Emails or Text Messages, Audio   | No messaging, no microphone (`microphonePermission: false`, `app.json:70`).                                                                                                                  |
| Gameplay Content                 | Not a game.                                                                                                                                                                                  |
| Customer Support                 | No support channel in the app; support is email.                                                                                                                                             |
| Browsing History                 | Web pages open in `SFSafariViewController` (`src/lib/web.ts`); the app sees nothing of them.                                                                                                 |
| Search History                   | Directory search filters on the phone (`src/lib/directory/filters.ts:38`, `src/components/directory/directory-screen.tsx:327`); no query leaves the device.                                  |
| Purchases                        | No in-app purchase, no purchase history read in the app.                                                                                                                                     |
| Product Interaction              | No UI event logging. Server request logs record API calls for diagnosis and are answered as Other Diagnostic Data.                                                                           |
| Advertising Data                 | No ads.                                                                                                                                                                                      |
| Crash Data                       | No crash reporter in the app (no Sentry or Crashlytics in `package.json`). Apple's own crash reports are Apple's, not the developer's.                                                       |
| Performance Data                 | Sentry traces measure the server's spans, not the app's launch time or hangs.                                                                                                                |
| Surroundings, Body               | Not used.                                                                                                                                                                                    |

Not a data type: the session row also keeps the IP address and user agent
(`be:src/db/schema/auth-schema.ts:42-43`), better-auth's default. Apple has no IP type, and the
app never derives location from it.

Processors that see app-originated data, for the review notes or the policy: AWS (App Runner, RDS,
S3 attachments, Frankfurt), Amazon SES (transactional email to the user's address), Apple APNs
(push text), Sentry (logs and errors, EU region). Anthropic, Paddle and the calendar providers are
reached from the web only; nothing in `src/` calls the Assistant, billing or calendar endpoints.

## (b) Privacy manifest verdict

### What the build ships today

Expo SDK 58 writes no app manifest of its own when `ios.privacyManifests` is unset. React Native's
Podfile step (`privacy_file_aggregation_enabled`, `ios/Podfile`) creates `PrivacyInfo.xcprivacy`
by merging every pod's resource-bundle manifest plus React Native core's
(`react-native/scripts/cocoapods/privacy_manifest_utils.rb:7-50`, `:118-145`). EAS build 13 logs
the same step ("[Privacy Manifest Aggregation] No existing PrivacyInfo.xcprivacy file found,
creating a new one."). Result:

| API category   | Reasons in the app manifest | From                                                       |
| -------------- | --------------------------- | ---------------------------------------------------------- |
| UserDefaults   | CA92.1, C56D.1              | React, expo-* modules, GTMSessionFetcher, GoogleUtilities  |
| FileTimestamp  | C617.1                      | React, folly/glog/boost, expo-application, GoogleUtilities |
| SystemBootTime | 35F9.1                      | React, folly                                               |
| DiskSpace      | none                        |                                                            |

`NSPrivacyTracking` false, `NSPrivacyCollectedDataTypes` empty. The SDKs on Apple's commonly used
list that the app carries (GoogleSignIn, AppAuth, GTMAppAuth, GTMSessionFetcher, GoogleUtilities,
FBLPromises, Promises) each ship their own manifest in a resource bundle, built from source, so no
signature question arises.

### What the binaries use

`nm -u` and `strings` over the Debug simulator build's binaries:

| Binary                                                         | Uses                                                        | Covered by                       |
| -------------------------------------------------------------- | ----------------------------------------------------------- | -------------------------------- |
| App code (static pods)                                         | UserDefaults, FileTimestamp, `fstatfs`/`statfs` (DiskSpace) | App manifest, except DiskSpace   |
| `React.framework`                                              | FileTimestamp, SystemBootTime, UserDefaults                 | Its own root manifest            |
| `ReactNativeDependencies.framework`                            | FileTimestamp                                               | Manifests in nested bundles only |
| `ExpoFileSystem.framework`                                     | FileTimestamp, DiskSpace (volume capacity keys)             | Manifest in a nested bundle only |
| `hermesvm.framework`                                           | FileTimestamp (`stat`, `fstat`)                             | No manifest at all               |
| ExpoFont, ExpoModulesCore, ExpoModulesJSI, ExpoModulesWorklets | none found                                                  |                                  |

The app-code DiskSpace use is the bundled SQLite in expo-sqlite (`statfs`/`fstatfs` at
`expo-sqlite/ios/sqlite3.c:46191`, `:46956`, `:48381`). Apple DTS says none of the four DiskSpace
reasons fits SQLite's file-system probe and points to the new-reason request form
(forum thread 861564).

### Gaps

1. **ExpoFileSystem loses its manifest.** SDK 58 installs ExpoFileSystem as a precompiled dynamic
   framework (EAS builds 11 and 13 both log "[Expo-precompiled] 📦 ExpoFileSystem"). Its manifest
   (FileTimestamp 0A2A.1/3B52.1, DiskSpace E174.1/85F4.1) sits in
   `ExpoFileSystem.framework/expo-file-system_ExpoFileSystem.bundle/`, while Apple places a
   framework's manifest at the framework root, and "the bundle that includes the executable or
   dynamic library needs to include a privacy manifest file that reports the API". The app-root
   `ExpoFileSystem_privacy.bundle` ships empty, and RN's aggregation reads only source pods'
   resource bundles, so DiskSpace reaches no manifest Apple is documented to read.
2. **hermes has no manifest.** `hermes` is on Apple's commonly used SDK list, which has required a
   valid manifest at review submission since 2025-02-12. `hermesvm.framework` in the local build
   has none. Not settled whether Apple's check matches the renamed `hermesvm` or whether the
   Release Hermes artifact differs.
3. **SQLite's DiskSpace use** in the app binary is declared nowhere. Gap 1's fix declares the
   category in the app manifest as a side effect.

Builds 11 to 13 carried gaps 1 and 3 through upload, and `docs/releasing.md` records no
ITMS-91053. Apple only blocks missing required reasons at upload (since 2024-05-01), and missing
SDK manifests at review submission, so upload success settles gap 1 and 3 only if their processing
emails were clean, and says nothing about gap 2.

### Verdict

- No hand-written `ios.privacyManifests` API entries are needed for anything the aggregation
  already covers.
- Fix gap 1 at the source: build Expo modules from source for production, so ExpoFileSystem is a
  static pod and its reasons aggregate into the app manifest. The Podfile honours a Podfile
  property `EXPO_USE_PRECOMPILED_MODULES: "false"` over the EAS environment (`ios/Podfile`,
  comment above `ENV['EXPO_USE_PRECOMPILED_MODULES']`). That also puts DiskSpace E174.1/85F4.1 in
  the app manifest, which covers SQLite's calls for the scanner.
- Add `NSPrivacyCollectedDataTypes` to `ios.privacyManifests` in `app.json` for the app's own
  collection (the table above minus the Google-only rows and purposes), so the manifest and the
  label agree. Expo's plugin merges it into the generated file
  (`@expo/config-plugins/build/ios/PrivacyInfo.js:100-120`) and the aggregation keeps it.
- Check gap 2 on build 13's `.ipa` before submitting.

The aggregated manifest also declares UserDefaults C56D.1, which Apple reserves for third-party SDK
wrappers; it is copied in from GoogleUtilities. Apple has not objected so far; leave it unless an
email names it.

### Info.plist, settled

`pnpm exec expo config --type introspect` (no files changed) shows the Release `Info.plist` keeps:

- `NSLocalNetworkUsageDescription` "Expo Dev Launcher uses the local network to discover and
  connect to development servers running on your computer." and `NSBonjourServices`
  `["_expo._tcp"]`, from expo-dev-client. The sibling audit's open question is settled: they ship.
- `NSFaceIDUsageDescription` "Allow $(PRODUCT_NAME) to access your Face ID biometric data." from
  expo-secure-store, though nothing calls `requireAuthentication`.
- `NSLocationTemporaryUsageDescriptionDictionary` with expo-location's English default.

These belong to the purpose-string fix (T-135, audit finding 4), not to the labels.

## (c) Mismatches with the web privacy policy

`web:app/(legal)/privacy/page.tsx`, English; the Czech page mirrors it.

1. **Scope names only the web app.** "This policy applies to the flexiday web application and
   related services" (`:84-89`). The push token row (`:193-196`) is the only iPhone mention.
2. **No persistent device identifier.** The policy lists IP, browser and device type (`:185-188`)
   and a diagnostics id "that lives only for the current browser tab" (`:198-203`, `:570-573`),
   and says "Nothing we store identifies you across visits" (`:560-562`). The app sends a Keychain
   id that survives reinstall on every request, stored on the session and in logs, plus platform,
   app version and a per-launch id.
3. **Attendance location is written for the browser.** "your browser reports", "your browser asks
   your permission each time" (`:140-148`). On the iPhone, iOS asks once (While Using), the app
   then reads up to two fixes, coarse then precise, in the first 40 seconds after a clock, and the
   permission is changed in iOS Settings.
4. **Google Sign-In's SDK runs inside the app.** The policy covers what Google sends Flexi Day
   (`:110-113`), not that Google's SDK in the iPhone app collects device and usage data for Google
   under its own policy.
5. **The phone keeps a local copy.** The app mirrors the user's visible data in SQLite on the
   phone and wipes it on sign-out; the policy does not say so.
6. Attachments say "images or PDFs" (`:150`); the app also takes photos with the camera. Minor.

## Changes needed

Each is one ticket.

1. **Policy: cover the iPhone app** (`flexi-day`, en + cs). Name the app in Scope; add the device
   id, platform, app version and per-launch id to "Data we collect automatically", with the
   Keychain persistence; limit the "across visits" sentence to the browser; describe iPhone
   location permission and capture; note Google Sign-In's SDK and the on-phone copy wiped at
   sign-out. Bump the policy date.
2. **Build Expo modules from source for production** (`flexi-day-rn`). Set the Podfile property
   `EXPO_USE_PRECOMPILED_MODULES` to `"false"` through config (expo-build-properties' iOS option or
   a small config plugin; confirm the option name for SDK 58.1). Done when the EAS log no longer
   prints "[Expo-precompiled] Precompiled modules:" with ExpoFileSystem and the prebuilt
   `PrivacyInfo.xcprivacy` lists DiskSpace E174.1 and 85F4.1. Report the nested-bundle manifest to
   Expo.
3. **Declare collected data in `app.json`** (`flexi-day-rn`). `ios.privacyManifests` with
   `NSPrivacyTracking: false` and `NSPrivacyCollectedDataTypes` for Name, Email Address, Health,
   Precise Location, Coarse Location, Photos or Videos, Other User Content, User ID, Device ID,
   Other Diagnostic Data, Other Data Types, each linked, not tracking, App Functionality. No
   `NSPrivacyAccessedAPITypes` entries.
4. **Check hermes before submitting** (part of the submission pack). Unzip build 13's `.ipa`, look
   for `Payload/FlexiDay.app/Frameworks/hermesvm.framework/PrivacyInfo.xcprivacy`, and generate
   Xcode's privacy report from an archive. If missing, the remedy is an RN/Expo patch that ships
   one; an ITMS-91061 email at submission would name it.
5. **Paste the label** above into App Store Connect › App Privacy and the pack in
   `docs/app-store/`.

## Not settled

- Whether builds 12 and 13 drew an ITMS-91053 email (the account holder's inbox; not read here).
- Whether Release Hermes ships a manifest, and whether Apple's SDK check matches `hermesvm`.
- Whether App Review expects Google Sign-In's declared types on the label. The table includes them
  because Apple's text says so; dropping them is a judgment the user can make.
- Health as a label category for sick leave: chosen on Apple's "user-provided health or medical
  data" wording and the policy's own Art. 9 treatment of attachments.
