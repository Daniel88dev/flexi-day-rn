# App Review risk audit (December 2026)

Research for Fenro T-1004, under the map T-1001 "Ship the iPhone app on the App Store".

Question: which App Review Guidelines could reject a first submission of the app as it is today,
and what is the smallest fix for each?

Read on 2026-12-20 against `origin/main` of each repo:

| Repo                       | Commit    |
| -------------------------- | --------- |
| `flexi-day-rn` (this repo) | `1d0d584` |
| `flexi-day-be`             | `6e5b772` |
| `flexi-day` (web)          | `64e5d1c` |

Paths without a repo prefix are in this repo. `be:` is `flexi-day-be`, `web:` is `flexi-day`.

## Sources

- App Review Guidelines, <https://developer.apple.com/app-store/review/guidelines/>, read
  2026-12-20. The page carries no "last updated" date.
- Offering account deletion in your app,
  <https://developer.apple.com/support/offering-account-deletion-in-your-app/>, read 2026-12-20.
  No date on the page.

Settled on the map before this audit: the app stays free, sells nothing and shows no prices or
"upgrade on the web" prompts; it is listed in every storefront; the developer account stays
Individual; App Review gets an Enterprise demo organisation in production.

## Which purchase rule applies

The map named 3.1.3(b). It does not fit: 3.1.3(b) lets an app unlock what was bought elsewhere
"provided those items are also available as in-app purchases within the app", and Flexi Day
offers no in-app purchase.

The rule that fits is **3.1.3(c) Enterprise Services**: "If your app is only sold directly by you
to organizations or groups for their employees or students ... you may allow enterprise users to
access previously-purchased content or subscriptions. Consumer, single user, or family sales must
use in-app purchase." Plans are bought per organisation by its owner on the web, which is that
case. The review notes should say so in those words.

Under 3.1.3 the app still "cannot, within the app, encourage users to use a purchasing method
other than in-app purchase", except on the United States storefront. Under 3.1.1(a), outside the
US "apps and their metadata may not include buttons, external links, or other calls to action that
direct customers to purchasing mechanisms other than in-app purchase". The app ships to every
storefront, so the non-US rule is the one to meet.

## Findings, ranked

| #   | Risk   | Guideline         | In short                                                                |
| --- | ------ | ----------------- | ----------------------------------------------------------------------- |
| 1   | High   | 3.1.1(a), 3.1.3   | Every web sheet the app opens is one or two taps from prices or Upgrade |
| 2   | High   | 3.1.1(a), 3.1.3   | In-app strings name paid plans, and one points admins to the web        |
| 3   | High   | 5.1.1(v)          | An account made in the app with Apple/Google/Microsoft deletes only on the web |
| 4   | Medium | 5.1.1(ii), T-135  | Purpose strings: motion says "not used", dev-launcher string in Release, Czech gaps |
| 5   | Medium | 5.1.1(ix)         | Individual account with HR data (sick days, home address, birth date)   |
| 6   | Medium | 2.1, 5.1.1(v)     | A new social sign-up lands in an empty app; hidden Apple emails may never verify |
| 7   | Low    | 4.5.4             | Push alerts carry the leave type, sick leave included, on the lock screen |
| 8   | Low    | 4.8 / HIG         | The Apple button is a custom drawing with a Phosphor glyph              |
| 9   | Low    | 2.1               | Dead "lands here" placeholder component still in the bundle             |
| 10  | Passes | 2.1               | `dev-sign-in` and the development card are cut from Release             |
| 11  | Passes | 4.8               | Sign in with Apple offered first, beside Google and Microsoft           |
| 12  | Passes | 5.1.1(v)          | Password accounts delete in the app; Apple tokens are revoked            |
| 13  | Passes | 5.1.2, 5.1.5      | Location: explained first, optional, only when the org turns it on      |
| 14  | Passes | 4.5.4             | Push is transactional, asked for after an explainer, not required        |
| 15  | Passes | 4.2               | Native app with offline store, clock, calendar and push; not a wrapper   |
| 16  | Passes | 5.1.1(i)          | Privacy policy linked in Settings and in the clock location notice      |

### 1. High: web sheets lead to prices and Upgrade (3.1.1(a), 3.1.3)

`openWebPage` (`src/lib/web.ts:25-33`) opens web pages in an in-app Safari sheet. Each of these
pages reaches a price or a purchase CTA:

- **"Create a group on the web"** (`src/components/dashboard/no-groups-card.tsx:33-36`,
  `src/components/groups/empty-groups-card.tsx:32-36`) opens `/groups/`. For an owner the create
  form shows an **Upgrade** button and link to `/billing`
  (`web:components/groups/create-group-form.tsx:103-105`, `:120-123`); the invites tab has another
  (`web:components/groups/invites-tab.tsx:116-119`).
- Any signed-in web page in the sheet carries the web shell: **Billing** in the nav for owners and
  org admins (`web:lib/navigation/shell-links.ts:123`) and, during grace, a banner linking to
  `/billing` (`web:components/billing/grace-banner.tsx:41-43`). Sheets that land signed in:
  `/groups/`, `/settings/` (`src/lib/session/use-social-sign-in.ts:61`,
  `src/components/settings/delete-account-sheet.tsx:86`), the directory edit page
  (`src/components/directory/profile-screen.tsx:138`), and `/organization/` from a notification
  (`src/lib/notifications/route.ts:84-89`, `src/lib/notifications/open.ts:19`, `:53`).
- **Sign-up, forgot password, privacy, terms** (`src/app/(auth)/welcome.tsx:13`,
  `src/app/(auth)/sign-in.tsx:10-11`, `src/components/settings/settings-screen.tsx:173`, `:182`,
  `src/components/clock/clock-widget.tsx:210`): the logo in the auth layout and the legal header
  links to `/` when signed out (`web:components/brand/logo.tsx:15`,
  `web:components/legal/legal-header.tsx:36`), and `/` has a pricing section with plan prices and
  sign-up buttons (`web:app/page.tsx:286` onwards, `web:components/landing/marketing-nav.tsx:16`).
  Terms section 10 describes the plans and points to the pricing page
  (`web:app/(legal)/terms/page.tsx:122-126`); that is legal text and is lower risk.

A reviewer who taps "Create an account on the web" and then the logo sees prices in two taps.

**Smallest fix.** An app mode on the web. `openWebPage` appends `?app=ios` (or a fixed path
prefix); the web stores the flag in `sessionStorage` for the sheet's lifetime and, while it is set,
hides the Billing nav item, every Upgrade link and button, the grace banner's link, and makes the
logo inert instead of linking to `/`. The terms page keeps its text.
Repos: `flexi-day` (the flag and the hiding), `flexi-day-rn` (`src/lib/web.ts`).

Also for the demo org (T-1008): make the reviewer account a group manager and approver, not the
organisation owner or an org admin, so no web sheet shows Billing even if the flag misses a page.

### 2. High: in-app strings name paid plans (3.1.1(a), 3.1.3)

The app shows these, in English and Czech (`src/i18n/en.ts`, `src/i18n/cs.ts`):

| Key                                             | en.ts | cs.ts | Text (en)                                                                         | Seen by                                                                                   |
| ----------------------------------------------- | ----- | ----- | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `settings.birthday.noPaidGroup`                 | 508   | 527   | "None of your groups is on a paid plan, so there is nowhere to share your birthday yet. ..." | Anyone with no paid group, including a brand-new account, in Settings (`src/components/settings/birthday-card.tsx:157-165`) |
| `settings.birthday.lapsed`                      | 510   | 529   | "Your groups are no longer on Pro or Enterprise. ... needs a group on a paid plan." | Lapsed orgs                                                                               |
| `directory.lapsed`                              | 1297  | 1357  | "... is no longer on Enterprise. ..."                                             | Lapsed directory (`src/components/directory/directory-states.tsx:99`)                     |
| `directory.lapsedAdmin`                         | 1299  | 1359  | "Plans are managed on the web."                                                   | Owners and org admins of a lapsed org (`directory-states.tsx:100`)                        |
| `directory.profile.selfNoticeLapsed`            | 1323  | 1383  | "...'s plan no longer includes the directory. ..."                                | Lapsed directory                                                                          |
| `attachments.paidPlanOnly`                      | 738   | 759   | "Attachments need a paid plan. ..."                                               | Free groups (`src/components/requests/attachments/attachment-section.tsx:77`, `src/lib/requests/use-attachment-uploads.ts:47`) |
| `groupEvents.editor.planRequired`               | 1243  | 1302  | "This group isn't on a paid plan, so it can't take new group events."             | Free groups (`src/lib/group-events/failure.ts:9`)                                         |
| `newRequest.readOnlyGroup`                      | 819   | 844   | "This group is read-only on your current plan."                                   | Over-limit groups                                                                         |

"Plans are managed on the web" is the nearest thing to a call to action and has to go. The rest
state a lock without a link, which is usually tolerated, but they name Pro and Enterprise and
"paid plan", and a reviewer who signs up fresh with Apple meets the birthday notice in Settings
within a minute.

**Smallest fix.** Reword every row to describe what the organisation has turned on, with no plan
names, no "paid", and no pointer to the web. For example: "Birthday sharing isn't available in
your groups.", "Attachments aren't available in this group.", "The directory is read-only for
<org>.", and drop `lapsedAdmin`. The Attendance `PLAN_LIMIT` text (en.ts:335, "Attendance is
paused for your organization ... Ask an org admin about it.") is already the right shape.
Repo: `flexi-day-rn` only. The backend's 402 messages carry no plan names or upgrade wording
(`be:src/services/billing/guards.ts`), and the app maps the 402s it meets to its own text.

### 3. High: social accounts delete only on the web (5.1.1(v))

Native sign-in with Apple, Google or Microsoft creates a user when the address is new: no
`disableSignUp` or `disableImplicitSignUp` in `be:src/utils/socialProviders.ts` or
`be:src/utils/auth.ts`. So the app "supports account creation", and Apple's page says such apps
"must also let people initiate deletion of their account within the app".

For an account without a password the backend answers `confirmation: "recent-sign-in"`
(`be:src/services/accountDeletion/accountDeletionServices.ts:175`), and the app always maps that
to the web: `deletionView` returns `{ kind: "web" }` (`src/lib/session/account-deletion.ts:100`),
and the sheet says "This account signs in with Google, Microsoft or Apple, so it is deleted on the
web. Sign in there, then delete it." with a "Delete on the web" button
(`src/components/settings/delete-account-sheet.tsx:78-89`, en.ts:650-652). The web sheet does not
share the app's session, so the person signs in a second time.

Apple allows a link "directly to the page on your website where they can complete the process",
and the link does go straight to `/settings/?delete-account`, which survives the web sign-in
(`web:components/auth/auth-guard.tsx:18-20`). But the same page warns that "apps that make it
unnecessarily difficult for someone to delete their account will not pass review", and reviewers
commonly test Sign in with Apple and then deletion on the same fresh account. The backend would
have accepted the app's own session: it checks only that the session is under 24 hours old
(`be:src/controllers/users/handlePostDeleteMe.ts:52`,
`be:src/services/accountDeletion/types.ts:36`), which a reviewer's new account always is.

**Smallest fix.** In the app, for `recent-sign-in` show the same confirm step as for a password
account, without the password field, and send the delete. On `REAUTH_REQUIRED` (already parsed,
`account-deletion.ts:63`) offer the native provider buttons to sign in again, then send it again.
Keep the web link only as a fallback. Apple token revocation already runs on this endpoint
(`be:src/controllers/users/handlePostDeleteMe.ts:94-104`). Repo: `flexi-day-rn` only.

### 4. Medium: purpose strings (5.1.1(ii), backlog T-135)

5.1.1(ii): "Ensure your purpose strings clearly and completely describe your use of the data."
In `app.json`:

- `motionUsagePermission` (`app.json:61`) reads "Flexi Day does not use motion or fitness data and
  never asks for it." It exists only because `expo-location` links CoreMotion and ITMS-90683
  rejected build 1 without it (`docs/releasing.md:138-141`). A string that denies the use can draw
  a question.
- T-135 found `NSLocalNetworkUsageDescription` with Expo Dev Launcher wording in the Release
  `Info.plist`, from `expo-dev-client` (`package.json:40`). Not re-checked here: confirming it needs
  `npx expo config --type introspect` or a Release build.
- `locales/cs.json` localises only the location string. Camera and photos (`app.json:68-69`) show
  in English to Czech users.
- The location string (`app.json:58`) is specific but leaves out who sees the place. Suggested:
  "Your organization asks Flexi Day to record where you clock in and out. Its admins see the
  place on your attendance."

Camera ("photograph a document for your time-off request") and photos ("attaches the photos you
choose to your time-off requests") are specific enough.

**Fix.** T-135 is already this ticket; pull it into the map. Motion: word it as the use that
would happen ("... uses motion data only to improve location accuracy when you clock in. Flexi Day
does not ask for it.") or check whether the expo-location version in use can drop CoreMotion.
Drop or reword the dev-launcher key in Release. Fill `locales/cs.json` for every key.
Repo: `flexi-day-rn`.

### 5. Medium: Individual account and HR data (5.1.1(ix))

5.1.1(ix): "Apps that provide services in highly regulated fields (such as banking and financial
services, healthcare, ...) or that require sensitive user information should be submitted by a
legal entity that provides the services, and not by an individual developer."

The app shows sick leave, attendance with clock-in location, and on Enterprise the directory's
private phone, private email, emergency contacts, home address and date of birth
(`src/i18n/en.ts:1370-1374`, `src/components/directory/sensitive-sections.tsx`). HR software is not
on Apple's list, so this is a judgement call by the reviewer, not a rule the code breaks. The map
settled on staying Individual.

**What to do.** No code fix. Make the demo data and review notes plain about what is collected
and that the employer (the organisation) is the controller. If App Review cites 5.1.1(ix), the
answer is an Organization developer account, which the map lists as out of scope; the user should
know that before submitting.

### 6. Medium: a brand-new social sign-up (2.1, 5.1.1(v))

A reviewer who taps "Sign in with Apple" with a fresh Apple ID gets a new, empty account. The
dashboard then shows "No groups yet" with "Join a group" (code or link, in the app) and "Create a
group on the web" (`src/components/dashboard/no-groups-card.tsx`, en.ts:117-122). That is a path
forward and is normal for a business app; the review notes should say that the app is for members
of an organisation and give the demo account.

Two things need checking outside the code:

- Social sign-in creates the account with an unverified address on purpose, and the backend mails
  its own confirmation (`be:src/utils/socialProviders.ts`, `NEVER_TRUST_PROVIDER_EMAIL`). For an
  Apple ID that hides its email, that mail goes to `@privaterelay.appleid.com`, which only
  delivers when the sender (`no-reply@flexi-day.com`, `be:src/config.ts:726`) or its domain is
  registered under "Sign in with Apple for Email Communication" in the developer account. Joining
  through an email-bound invite needs a verified address
  (`be:src/controllers/groupUser/handlePostGroupUser.ts:54`,
  `be:src/controllers/groupUser/handlePostInviteJoin.ts:32`).
- Deleting that account hits finding 3.

**Fix.** Confirm the relay registration in the Apple developer account (a human step), and
cover the "no organisation" state in the review notes. No code change unless the relay is missing.

### 7. Low: lock-screen push names the leave type (4.5.4)

4.5.4: push "should not be used to send sensitive personal or confidential information". Time-off
pushes put the leave type in the body, e.g. "<Type> · <dates> (<days>)"
(`be:src/services/vacation/vacationNotifier.ts`, the `body:` lines in the requested, requested for
you and updated cases), and `be:src/services/push/pushServices.ts:27` sends title and body as the
visible alert. For sick leave that shows a health-related absence on a manager's lock screen.

**Smallest fix.** For sick-type leave, send a neutral alert ("<name> requested time off ·
<dates>") and keep the type in the in-app notification. Repo: `flexi-day-be`.

### 8. Low: custom Apple button (4.8 and the HIG)

`src/components/auth/provider-button.tsx:21-25` draws the Apple button as a `Pressable` with
Phosphor's `AppleLogoIcon`, black on light and white on dark, same size as the others, label "Sign
in with Apple" (en.ts:436). The HIG lets apps draw a custom button but asks for Apple's own logo
artwork. Rarely a rejection on its own.

**Smallest fix.** Use `AppleAuthenticationButton` from `expo-apple-authentication` (already a
plugin, `app.json:79`), or swap the glyph for Apple's downloadable logo asset. Repo: `flexi-day-rn`.

### 9. Low: dead placeholder (2.1)

2.1(a) asks that "placeholder text ... be scrubbed". `t.common.comingSoon` ("<screen> lands
here.", en.ts:1386) renders from `src/components/shell/coming-soon.tsx` (used nowhere) and as the
fallback of `StackScreen` when it has no children (`src/components/shell/stack-screen.tsx:62-66`).
Every current `StackScreen` passes children, so nothing shows it today.

**Smallest fix.** Delete `ComingSoon`, the `StackScreen` fallback and the string. Repo:
`flexi-day-rn`.

### 10 to 16. Passes

- **2.1, dev screens.** `src/app/dev-sign-in.tsx:7` redirects to `/` when `!__DEV__`, and
  `src/components/dashboard/development-card.tsx:65` returns null. Both are off in a Release build.
  No "lorem", "TODO" or "coming soon" text in `src/i18n/en.ts`.
- **4.8.** Sign in with Apple is offered, first, as an equal option beside Google and Microsoft
  (`src/lib/auth/providers/index.ts:9`). It meets the three conditions (name and email only, email
  can stay hidden, no ad tracking).
- **5.1.1(v), password accounts.** Delete account sits in Settings, asks for the password, lists
  what goes and that it can't be undone (en.ts:625-652), and deletes in the app. Blockers (owning
  an organisation that still has members, a renewing subscription, en.ts:631-638) are business
  rules, not support flows. Sign in with Apple tokens are revoked through the REST API on delete
  (`be:src/controllers/users/handlePostDeleteMe.ts:94-104`).
- **5.1.2, 5.1.5 location.** Requested only when the organisation turned location on
  (`src/components/clock/clock-widget.tsx:76`); an in-app notice explains it first, says "You can
  say no: nothing is recorded then, and nothing else changes." and links the privacy policy
  (en.ts:872-877, `clock-widget.tsx:185-212`). A refusal never blocks the clock
  (`src/lib/attendance/location-capture.ts:110-112`; the capture runs after the clock call, `src/lib/attendance/use-clock-location.ts`). When-in-use only; Always is off
  (`app.json:59-60`).
- **4.5.4.** Every push is transactional: time-off requests and decisions, attendance, account
  deletion notices, person exports (`be:` callers of `createNotification`). Billing mail goes by
  email only (`be:src/services/billing/billingNotifier.ts`). The app asks after its own explainer
  (`src/components/reminders/notifications-intro.tsx`) and works without push.
- **4.2.** Native screens for the dashboard calendar, requests, clock, My attendance, report,
  groups, directory and settings, an offline local store and push. Only sign-up, password reset,
  creating a group, editing a directory profile and the legal pages hand off to the web.
- **5.1.1(i).** Privacy policy in Settings (`src/components/settings/settings-screen.tsx:173`) and
  in the location notice.

## Store listing rules about plans and pricing

From 3.1.1(a), 3.1.3, 2.3.1(a), 2.3.7 and 2.3.10, for every field in both languages (name,
subtitle, promotional text, description, keywords, what's new, screenshots):

- No prices, no currency amounts, no "free trial", no "€8".
- No plan names (Free, Pro, Enterprise, Custom) and no "paid plan", "subscription", "upgrade",
  "billing", "Paddle".
- No call to action toward buying anywhere: no "sign up on our website to unlock", no "buy at
  flexi-day.com", no URL in the description that leads to pricing. 3.1.1(a) bans these in
  metadata outside the US storefront, and the listing is global.
- Don't say features need a purchase. Say what the app does for members, and that features
  depend on what the organisation has turned on, e.g. "Attendance and the directory appear when
  your organization uses them."
- Say that it needs an account from the organisation, e.g. "Sign in with the Flexi Day account
  your team uses." Creating an account on the web is fine to mention; buying is not.
- 2.3.7: no pricing information or keyword stuffing in the name, subtitle or keywords; the name
  is at most 30 characters.
- 2.3.10: no other mobile platforms (Android, Google Play) in the listing. "Sign in with Google"
  and "Microsoft" as sign-in options are fine.
- 2.3.1(a): describe only features the build has. No iPad, no Assistant or AI connections (web
  only), no team attendance or billing (web only).
- Screenshots (T-1006) must not show a lapsed banner, an "Attachments need a paid plan" line,
  the birthday notice, or a web sheet with a Billing link.
- Review notes: state the 3.1.3(c) position ("sold only to organisations for their employees, on
  the web; the app sells nothing and links to no purchase"), the demo account, that location is
  on in the demo organisation, and that a new account has no organisation until invited.

## Not settled from code

- Whether a reviewer treats the HR data as "sensitive user information" under 5.1.1(ix) for an
  Individual account (finding 5).
- Whether `no-reply@flexi-day.com` or `flexi-day.com` is registered for Apple's private email
  relay (finding 6).
- The exact Release `Info.plist` keys, including the dev-launcher local network string (finding 4).
- Enterprise's group cap, which decides whether the demo account's `/groups/` page shows the
  Upgrade button. Finding 1's fix and the reviewer-role advice make this moot.
