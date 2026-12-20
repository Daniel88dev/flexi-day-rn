# App Store Connect: what a first iOS release asks for (December 2026)

Research for Fenro T-1002, under the map T-1001 "Ship the iPhone app on the App Store". Read on
2026-12-20 from Apple's App Store Connect Help, App Review Help, the App Review Guidelines, Apple
Developer News, and Expo's EAS Build docs for the build image. Every claim carries a source number
from [Sources](#sources). Anything Apple does not state outright is marked **Unconfirmed**.

Settled inputs from the map: free app, every App Store country, English (U.S.) primary with Czech,
Individual account declaring EU trader, iPhone only (`supportsTablet: false`), manual release.

## Answer in brief

- The build side is already fine. Uploads need Xcode 26 or later since 2026-04-28 and a minimum
  deployment target of iOS 13 since 2026-09-09 [S5]. The EAS `sdk-58` image builds with Xcode 27.1
  [S17], and TestFlight already accepts these builds.
- Screenshots: the one **required** iPhone set is "iPhone with Dynamic Island (medium display)",
  1206 x 2622 or 1179 x 2556 portrait [S3]. The 6.9" size (1320 x 2868) is an optional larger set.
  Render both. PNGs must carry **no alpha channel** [S3].
- Age rating: the questionnaire works out to **4+**. The Terms of Service require users to be 16, so
  Apple's rule makes us **override to 16+** [S8]. Declaring Shared Location gets **A16** in Brazil
  [S10].
- DSA trader verification is the long pole. Apple publishes no turnaround. Developers on Apple's
  forums report two to seven weeks or more "In Review", with an approved app unavailable in all 27
  EU countries until then [S12][S13]. Czechia is one of them. **Start it now**, before the pack is
  done.
- China mainland: without an ICP Filing Number the app shows "ICP Filing Number Missing" and is not
  available there [S15]. "Every country" in practice means every country but China mainland.
- No agreement, tax or banking step is needed for a free app [S11]. The one exception: Apple's DSA
  flow asks every trader for "payment account details" if none are on file [S12].

## Checklist

Each row: where the field lives, whether Apple requires it, its limits, whether it is localised,
and whether it can change after release without a new version. "Any time" means Apple's table
marks it editable "at any time without submitting a new version" [S4]. "Next version" means it
changes only while a version is in an editable status: Prepare for Submission, Ready for Review
(text only), Invalid Binary, Waiting for Review (text only), or Rejected [S14].

### 1. Account level (Business, Account Holder only)

| Step                       | Where                                                     | Required for us          | Notes                                                                                                                                                                                                                                                                                    |
| -------------------------- | --------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Program agreement          | Business > Agreements                                     | Yes, already in effect   | Free apps ship under the Apple Developer Program License Agreement. The Paid Apps Agreement is needed only to sell apps or offer In-App Purchases [S11]. Accept any newer version of the program agreement before submitting: "Ready for Distribution" needs agreements in effect [S15]. |
| Paid Apps Agreement, tax   | Business > Agreements, Tax                                | No                       | Tax forms follow the Paid Apps Agreement [S11a]. Skip.                                                                                                                                                                                                                                   |
| Banking                    | Business > Banking                                        | Probably, through DSA    | Not needed to distribute a free app. But the DSA flow says "All traders: You'll need to provide payment account details, if you haven't already entered them" [S12]. **Unconfirmed** whether that means a bank account in Banking or something lighter for a free-only developer.        |
| DSA trader status, account | Business > Agreements > Compliance > Digital Services Act | Yes, for EU distribution | Choose "This is a trader account". See [DSA trader flow](#dsa-trader-flow).                                                                                                                                                                                                              |

### 2. App Information (Apps > Flexi Day > General > App Information)

| Field               | Required | Limits                                                                                                 | Localised | After release | Notes for Flexi Day                                                                                                                                                                                  |
| ------------------- | -------- | ------------------------------------------------------------------------------------------------------ | --------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Name                | Yes      | 2 to 30 characters [S2]                                                                                | Yes       | Next version  | "Flexi Day". No prices or unrelated terms (guideline 2.3.7) [S18].                                                                                                                                   |
| Subtitle            | No       | 30 characters [S2]                                                                                     | Yes       | Next version  | Shown under the name. Same 2.3.7 rules.                                                                                                                                                              |
| Bundle ID           | Yes      | Fixed once a build is uploaded [S2]                                                                    | No        | Never         | `com.flexiday.app`, done.                                                                                                                                                                            |
| SKU                 | Yes      | Fixed once the app is added [S2]                                                                       | No        | Never         | `flexi-day-ios`, done.                                                                                                                                                                               |
| Primary language    | Yes      |                                                                                                        | No        | Any time      | English (U.S.). Shown wherever no localisation matches. Czechia's storefront defaults to English (U.K.) with Czech as an additional language [S16], so Czech-language devices get our Czech listing. |
| Category, primary   | Yes      |                                                                                                        | No        | Next version  | Business.                                                                                                                                                                                            |
| Category, secondary | No       |                                                                                                        | No        | Next version  | Productivity.                                                                                                                                                                                        |
| Content Rights      | Yes      | Declaration: does the app contain, show or access third-party content, and do you hold the rights [S2] | No        | Next version  | Content is the organisation's own data. Bank holidays are public facts. Suggested answer: does not use third-party content. Revisit if T-1004 finds otherwise.                                       |
| Age Rating          | Yes      | Questionnaire [S7]                                                                                     | No        | Next version  | See [Age rating](#age-rating).                                                                                                                                                                       |
| License Agreement   | No       | Apple's standard EULA by default [S2]                                                                  | Yes       | Any time      | Keep the standard EULA.                                                                                                                                                                              |
| Made for Kids       | No       | Locked once approved [S2][S7]                                                                          | No        | Never         | Leave off.                                                                                                                                                                                           |

### 3. App Compliance (General > App Compliance, new since 2026-11-16)

Apple moved regulations and permits off App Information onto this page on 2026-11-16 [S6].

| Field                              | Required for us                  | Notes                                                                                                                                                                                                                                                               |
| ---------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Digital Services Act, per app      | Yes [S4]                         | Any time [S4]. Account Holder and Admin. Trader status is set per account and can be turned off per app [S12].                                                                                                                                                      |
| China mainland (ICP Filing Number) | Only to appear in China mainland | "Some apps" need one; Apple doesn't define which [S2a]. Without it the status reads "ICP Filing Number Missing: Your app isn't available in China mainland" [S15]. Either untick China mainland in availability or accept the red status. Not a submission blocker. |
| Republic of Korea (GRAC)           | No                               | Only for KR-19, 17+ Casino, or Games and Entertainment apps with intense content [S2a].                                                                                                                                                                             |
| Regulated Medical Devices          | No                               | Only Health & Fitness or Medical category, or "frequent" medical content [S2a].                                                                                                                                                                                     |
| China AIGC, Security Assessment    | No                               | China mainland only [S6].                                                                                                                                                                                                                                           |

### 4. Pricing and Availability

| Field                                   | Required | After release | Notes                                                                  |
| --------------------------------------- | -------- | ------------- | ---------------------------------------------------------------------- |
| Price                                   | Yes      | Any time      | Free (USD 0.00) [S4].                                                  |
| App Availability                        | Yes      | Any time      | All countries and regions. China mainland needs an ICP number (above). |
| Pre-order                               | No       |               | Off.                                                                   |
| Distribution for Business and Education | No       |               | Leave the default.                                                     |
| Tax Category                            | No       | Any time      | Irrelevant for a free app.                                             |

### 5. App Privacy (General > App Privacy)

T-1003 answers the data types. Fields here [S4]:

| Field               | Required | Localised | After release | Value                             |
| ------------------- | -------- | --------- | ------------- | --------------------------------- |
| Privacy Policy URL  | Yes      | Yes       | Next version  | `https://flexi-day.com/privacy`   |
| Privacy Choices URL | No       | Yes       | Next version  | Leave empty unless T-1003 says so |
| Data Types          | Yes      | No        | Any time      | From T-1003                       |

Guideline 5.1.1(i) also wants the privacy policy reachable inside the app [S18].

### 6. App Accessibility (optional)

Accessibility Nutrition Labels (VoiceOver, Voice Control, Larger Text, Dark Interface,
Differentiate Without Color Alone, Sufficient Contrast, Reduced Motion, Captions, Audio
Descriptions) and an Accessibility URL. Voluntary for now; Apple says they will become required
"over time" with no date set [S9]. Skip for the first release unless we want the labels.

### 7. Version page (iOS App > 1.0 Prepare for Submission)

| Field                  | Required                | Limits                                                                            | Localised | After release | Notes                                                                                                                                               |
| ---------------------- | ----------------------- | --------------------------------------------------------------------------------- | --------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Screenshots            | Yes                     | 1 to 10 per display size, `.png`/`.jpg`/`.jpeg`, no alpha [S3]                    | Yes       | Next version  | See [Screenshots](#screenshots).                                                                                                                    |
| App Previews           | No                      | Up to 3 per size and language, 15 to 30 s [S3a]                                   | Yes       | Next version  | Skip.                                                                                                                                               |
| Promotional Text       | No                      | 170 characters [S1]                                                               | Yes       | Any time      | Apple: changes "without requiring an updated submission" [S1]. The one listing text we can fix after launch without a build.                        |
| Description            | Yes                     | 4,000 characters, plain text, no HTML [S1]                                        | Yes       | Next version  |                                                                                                                                                     |
| Keywords               | Yes                     | 100 **bytes**, each keyword over two characters, comma separated [S1]             | Yes       | Next version  | Bytes, not characters: Czech letters with diacritics take two bytes each in UTF-8. Don't repeat the app or company name, no other apps' names [S1]. |
| Support URL            | Yes                     | Full URL with protocol; must lead to real contact details [S1]                    | Yes       | Next version  | `https://flexi-day.com/help` once T-1005 adds the "Contact us" block. Guideline 1.5 wants an easy way to contact us [S18].                          |
| Marketing URL          | No                      | Full URL with protocol [S1]                                                       | Yes       | Next version  | `https://flexi-day.com`.                                                                                                                            |
| Version number         | Yes                     | [S1]                                                                              | No        | Next version  | Should match the build's marketing version, `1.0.0` in `app.json`. **Unconfirmed** in Apple's text whether a mismatch blocks build selection.       |
| Copyright              | Yes                     | Year rights were obtained plus owner name; App Store Connect adds the symbol [S1] | No        | Any time      | `2026 <Account Holder name>`.                                                                                                                       |
| Build                  | Yes                     |                                                                                   | No        | Next version  | Pick a processed EAS build in the Build section [S14a].                                                                                             |
| App Review Information | Yes                     | See below                                                                         | No        | Any time      | Not shown to customers [S1].                                                                                                                        |
| Version Release        | Yes                     | Manual, automatic, or automatic no earlier than a date [S19]                      | No        | Next version  | "Manually release this version".                                                                                                                    |
| What's New             | Not for a first version | 4,000 characters [S1]                                                             | Yes       |               | Not offered on version 1.0 [S1].                                                                                                                    |
| Phased Release         | Not for a first version | 7 days: 1, 2, 5, 10, 20, 50, 100 % [S20]                                          | No        |               | Apple describes it for version updates only [S20], and it targets users with automatic updates. Nothing to set for 1.0.                             |
| Reset overview rating  | Not for a first version |                                                                                   | No        |               | Updates only [S4].                                                                                                                                  |

#### App Review Information

| Field                       | Required                     | Limits                                                                                           | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                |
| --------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Sign-in required (checkbox) | Yes for us                   |                                                                                                  | The app needs an account.                                                                                                                                                                                                                                                                                                                                                                                                            |
| User name, password         | Yes when sign-in is required | Must not expire [S1]; must work when submitted [S21]                                             | The reviewer account in the "Flexi Day Demo" organisation (T-1008). Email and password, no 2FA: if a code is needed it goes in Notes in advance, or review waits on a call of three to five business days [S21]. The user types these, never an agent.                                                                                                                                                                               |
| Contact first and last name | Yes                          |                                                                                                  |                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Contact phone               | Yes                          | International format with `+` and country code, e.g. `+420...`; digits only is rejected [S1][S6] |                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Contact email               | Yes                          |                                                                                                  |                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Notes                       | No, but expected             | 4,000 **bytes**, any language [S1]                                                               | Apple asks for: concept and business model, purpose and audience, devices and OS versions tested, external services used (Google and Apple sign-in, AWS email, Anthropic if the Assistant shows), regional differences or "works the same everywhere", and extra credentials per account type (member and approver) [S21]. State that the app is free, has no purchases, and that organisations pay on the web (guideline 3.1.3(b)). |
| Attachment                  | No                           |                                                                                                  | For documents or a demo video [S21]. Apple's pages give no file type or size limits (**Unconfirmed**). Not needed for us.                                                                                                                                                                                                                                                                                                            |

Guideline 2.1(a): include demo account info "(and turn on your back-end service!)" [S18]. The
production API has to be up through the review.

### 8. Build and upload

| Requirement                                       | Status                                                                                                                                                                                                                                                                                                                                     |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Xcode 26 or later, iOS 26 SDK or later            | Since 2026-04-28 [S5]. Met: `eas.json` sets no `image`, so EAS picks one by SDK [S17]. The `sdk-58` image is `macos-tahoe-26.6-xcode-27.1` (Xcode 27.1 RC, 27A9275) [S17]. App Store Connect accepts Xcode 27.x uploads; 27.3 is accepted since 2026-12-14 [S6]. Check "Spin up build environment" in the build log to see the image used. |
| Minimum deployment target iOS 13 or later         | Since 2026-09-09 [S5]. Expo SDK 58 targets far above that.                                                                                                                                                                                                                                                                                 |
| Privacy manifest, required reason APIs            | Since 2024-05-01 [S5]. T-1003.                                                                                                                                                                                                                                                                                                             |
| Export compliance                                 | Answered in the build: `ios.config.usesNonExemptEncryption: false` in `app.json`, so no per-build question.                                                                                                                                                                                                                                |
| Account deletion in the app                       | Since 2022-06-30 [S5]. Done (T-37).                                                                                                                                                                                                                                                                                                        |
| Sign in with Apple when other social logins exist | Since 2020-06-30 [S5]. Done.                                                                                                                                                                                                                                                                                                               |
| On-Demand Resources                               | Refused for new apps from early 2027 [S6]. We use none.                                                                                                                                                                                                                                                                                    |

### 9. Submit and release

1. On the version page, check the Build section, then "Add for Review"; the status becomes Ready
   for Review [S14a].
2. "Submit for Review": status Waiting for Review, then In Review [S14a][S15]. Role: Account
   Holder, Admin or App Manager [S14a].
3. With manual release, approval leaves the version in Pending Developer Release. "Release This
   Version", then "Confirm". It can take up to 24 hours to appear. No deadline; Apple emails a
   reminder after 30 days [S19].

## Screenshots

For an iPhone-only app Apple requires exactly one set: "At least one screenshot for iPhone with
Dynamic Island (medium display)" [S3]. iPad sets apply only "if your app supports iPadOS" [S3].

| Display group (App Store Connect name)            | Devices                                                   | Portrait sizes accepted                        | Status for us                                                                                                                                                                                       |
| ------------------------------------------------- | --------------------------------------------------------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| iPhone with Dynamic Island (large display)        | iPhone Air, 18/17/16 Pro Max, 16/15 Plus, 15/14 Pro Max   | 1260 x 2736, 1290 x 2796, **1320 x 2868**      | Optional. Falls back to scaled Face ID (large).                                                                                                                                                     |
| iPhone with Face ID (large display)               | iPhone 14 Plus, 13/12/11 Pro Max, 11, XS Max, XR          | 1284 x 2778, 1242 x 2688                       | "Required if app runs on iPhone and screenshots for iPhone with Dynamic Island (large display) aren't provided". Falls back to scaled Dynamic Island (large).                                       |
| iPhone with Dynamic Island (medium display)       | iPhone 18 Pro, 17 Pro, 17, 16 Pro, 16, 15 Pro, 15, 14 Pro | 1179 x 2556, **1206 x 2622**                   | **Required.** Falls back to scaled Face ID (large).                                                                                                                                                 |
| iPhone with Face ID (medium display)              | iPhone 17e, 16e, 14, 13, 12, 11 Pro, XS, X                | 1170 x 2532, 1125 x 2436, 1080 x 2340          | Optional. Scaled from Dynamic Island (medium).                                                                                                                                                      |
| iPhone with Home Button (large, medium, 4", 3.5") | iPhone 8 Plus down to iPhone 4S                           | 1242 x 2208, 750 x 1334, 640 x 1136, 640 x 960 | Optional. Each scaled from the next size up.                                                                                                                                                        |
| iPhone Duo                                        | iPhone Duo                                                | 1398 x 2034 outer, 2007 x 2853 inner           | Not yet. Required "starting in April 2027" for apps built with the iOS 27.1 SDK or later [S3][S6]. Our `sdk-58` builds use Xcode 27.1, so this applies to any submission or update from April 2027. |

Landscape sizes are the same numbers swapped; the app is portrait only. All sizes are from [S3].

Rules that bind the renderer (T-1006):

- 1 to 10 screenshots per display size and language; `.png`, `.jpg` or `.jpeg` [S3].
- **No alpha channel or transparency** [S3], a rule Apple added on 2026-07-08 [S6]. A PNG exported
  from a browser or a canvas often carries alpha; flatten it or export JPEG.
- Screenshots "should show the app in use, and not merely the title art, login page, or splash
  screen" (guideline 2.3.3) [S18]. Captions over a captured screen are fine; a frame that is only a
  caption is not.
- No prices or terms that don't belong in screenshots (2.3.7) [S18]. Matters because Pro and
  Enterprise exist on the web.
- Scaling: with the same UI across sizes, provide the highest required resolution and App Store
  Connect scales it down [S3].

**Unconfirmed**: whether a 6.9" set alone satisfies the "medium display" requirement. The fallback
chain (medium uses scaled Face ID large, which uses scaled Dynamic Island large) suggests it does,
but the required-sizes sentence names the medium group. Apple's text doesn't settle it, so the
pack should carry both:

- **1320 x 2868** (Dynamic Island large, iPhone 17 Pro Max simulator), and
- **1206 x 2622** (Dynamic Island medium, iPhone 17 Pro simulator).

Frames built as code make the second set cheap. The map's "5 to 6 frames per language at 6.9"
becomes 5 to 6 frames per language at both sizes.

App previews, if ever: 886 x 1920 portrait for all Face ID and Dynamic Island groups, 15 to 30 s,
H.264 or ProRes 422 HQ, up to 30 fps, 500 MB, up to three per size and language, processing up to
24 hours [S3a].

## Age rating

Set under App Information > Age Ratings > "Set Up Age Ratings" [S7]. Apple moved all apps to the
new scale (4+, 9+, 13+, 16+, 18+) by 2026-01-31 [S5]. The questionnaire has grown since: social
media questions from 2026-07-09, required for submissions from September 2026 [S6][S9a], and Shared
Location plus Dating and Relationships from 2026-11-16, required for all apps by 2027-01-12
[S6][S10]. A first submission now answers all of them.

Flow [S7]: first a list of in-app controls and capabilities, then sections with a frequency level
per content description (and yes or no for gambling and loot boxes), then Additional Information
with the calculated rating and "Age Categories and Override", then an optional Age Suitability URL.

Suggested answers for Flexi Day. Definitions are Apple's [S8].

| Section             | Item                                     | Answer                                 | Reason                                                                                                                                                                                                                                                                                                         |
| ------------------- | ---------------------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| In-app controls     | Parental Controls                        | No                                     | None in the app.                                                                                                                                                                                                                                                                                               |
| In-app controls     | Age Assurance                            | No                                     | No age check.                                                                                                                                                                                                                                                                                                  |
| Capabilities        | Unrestricted Web Access                  | No                                     | "Navigate to any webpage within the app or freely browse the web." The app opens fixed pages (attachments, help, privacy) in an in-app Safari sheet with no address bar. T-1004 should confirm.                                                                                                                |
| Capabilities        | User-Generated Content                   | No                                     | "Broad distribution of content created by users." Notes, comments and attachments reach only the request's approvers and group, not a public audience.                                                                                                                                                         |
| Capabilities        | Social Media                             | No                                     | No feed or discovery surface that spreads content to many users [S8][S9a].                                                                                                                                                                                                                                     |
| Capabilities        | Messaging and Chat                       | **Yes**                                | Members and approvers comment to each other on a request (`CommentComposer` in `src/components/requests/request-detail.tsx`). Stays 4+ [S8].                                                                                                                                                                   |
| Capabilities        | Shared Location                          | **Yes**                                | "Sharing of real-world location with another person or group" [S10]. Where an organisation turns on attendance location, the phone sends clock-in and clock-out coordinates the organisation's admins can see. Stays 4+ globally; **A16 in Brazil** [S10]. Declaring No would be the riskier error.            |
| Capabilities        | Advertising                              | No                                     | No ads.                                                                                                                                                                                                                                                                                                        |
| Mature themes       | Profanity, Horror, Alcohol/Tobacco/Drugs | None                                   |                                                                                                                                                                                                                                                                                                                |
| Mature themes       | Dating and Relationships                 | No                                     | Would force 18+ [S10].                                                                                                                                                                                                                                                                                         |
| Medical or wellness | Medical or Treatment Information         | None                                   | Sick days are a leave type; the app gives no diagnosis or guidance.                                                                                                                                                                                                                                            |
| Medical or wellness | Health or Wellness Topics                | None                                   |                                                                                                                                                                                                                                                                                                                |
| Sexuality, nudity   | All three                                | None                                   |                                                                                                                                                                                                                                                                                                                |
| Violence            | All four                                 | None                                   |                                                                                                                                                                                                                                                                                                                |
| Chance-based        | Gambling, Loot Boxes                     | No                                     |                                                                                                                                                                                                                                                                                                                |
| Chance-based        | Simulated Gambling, Contests             | None                                   |                                                                                                                                                                                                                                                                                                                |
| Additional info     | Age Categories and Override              | **Override to Higher Age Rating: 16+** | Apple: "If your app has a EULA with minimum age requirements that exceed the rating that Apple calculated, you must override to a rating that adheres to the requirements" [S7]. `flexi-day.com/terms` says "You must be at least 16 years old to use the Service." The override applies in every region [S7]. |
| Additional info     | Age Suitability URL                      | Empty                                  | Optional.                                                                                                                                                                                                                                                                                                      |

The answers above add up to **4+** before the override [S8]. With the override the store shows
**16+**, and the content descriptors still reflect the answers [S7].

**Unconfirmed**: whether Apple treats the web Terms of Service as "a EULA with minimum age
requirements" when the app uses Apple's standard EULA. Overriding to 16+ is the safe reading and
costs nothing for a workplace app.

## DSA trader flow

Individual account, declaring trader [S12]:

1. Business > Agreements > Compliance > Digital Services Act > "Complete Compliance Requirements".
   Account Holder or Admin.
2. "This is a trader account".
3. Enter the contact details shown on the product page to EU users: **address or P.O. Box, phone
   number, email address**. Display only; the membership record doesn't change. Pick these before
   starting (map decision 3).
4. Verify the email by two-factor code.
5. Verify the phone by two-factor code, or request manual verification if the number can't
   receive codes.
6. Upload "a current document that verifies your business name and address. Acceptable documents
   include business or legal records." A P.O. Box needs extra proof of association, such as a bill.
   Apple's wording says "business" even in the individual path. **Unconfirmed** which document an
   individual should use; for a Czech sole trader a trade-register extract fits "business or legal
   records", but Apple names no document.
7. Payment account details if none are on file, and a certification that we offer only products
   and services that comply with EU law [S12].
8. Review and confirm. Optional: a Labels and Markings URL, shown on the product page.

Per app: General > App Compliance > Digital Services Act > Edit [S12]. Once verified, Apple
publishes the details on the product page in all 27 EU countries [S12].

Timing: Apple's help gives none [S12]. Developer forum threads report "In Review" for about two
weeks in the best case and seven weeks or more in many others, with approved apps unavailable in
all 27 EU countries while waiting and the App Store Connect API returning
`TRADER_STATUS_NOT_PROVIDED` [S13]. These are developer reports, not Apple policy. Apple's news
page confirms that since 2025-02-17 apps without verified trader status are removed from the EU
storefronts until it is provided and verified [S5].

## Deadlines after December 2026

| Date       | What                                                                                      | Effect on us                                                                                                     |
| ---------- | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| 2027-01-12 | Shared Location and Dating and Relationships declarations required for all apps [S6][S10] | Covered by the answers above.                                                                                    |
| Early 2027 | No On-Demand Resources in uploads from new apps [S6]                                      | None.                                                                                                            |
| April 2027 | iPhone Duo screenshots required for apps built with the iOS 27.1 SDK or later [S3][S6]    | Our builds use Xcode 27.1. A submission or update from April 2027 needs a Duo set (1398 x 2034 and 2007 x 2853). |
| Not dated  | Accessibility Nutrition Labels become mandatory "over time" [S9]                          | Watch.                                                                                                           |

Apple's Upcoming Requirements page lists no 2027 Xcode or SDK minimum yet [S5]. Apple usually
raises the minimum each spring; expect Xcode 27 to become the floor around April 2027
(**Unconfirmed**, not announced).

## Open points for the pack

- Which address and phone go public under DSA (the user's call, map decision 3).
- Whether banking must be filled in for the DSA "payment account details" step.
- Confirm "Unrestricted Web Access: No" and "Content Rights: no third-party content" in the T-1004
  audit.
- China mainland: untick it, or accept the "ICP Filing Number Missing" status.
- Who is the App Review contact (name, `+420` phone, email).

## Sources

All read 2026-12-20. Apple's help pages carry no last-updated date; the release notes [S6] date
each change.

- [S1] App Store Connect Help, Platform version information:
  https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information
- [S2] App Store Connect Help, App information:
  https://developer.apple.com/help/app-store-connect/reference/app-information/app-information
- [S2a] App Store Connect Help, App and compliance information:
  https://developer.apple.com/help/app-store-connect/reference/app-information/app-and-compliance-information/
- [S3] App Store Connect Help, Screenshot specifications:
  https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications
- [S3a] App Store Connect Help, App preview specifications:
  https://developer.apple.com/help/app-store-connect/reference/app-information/app-preview-specifications
- [S4] App Store Connect Help, Required, localizable, and editable properties:
  https://developer.apple.com/help/app-store-connect/reference/app-information/required-localizable-and-editable-properties
- [S5] Apple Developer, Upcoming requirements: https://developer.apple.com/news/upcoming-requirements/
- [S6] App Store Connect Help, Release notes (entries 2026-07-08, 2026-07-09, 2026-08-19,
  2026-10-05, 2026-11-12, 2026-11-16, 2026-11-19, 2026-12-14):
  https://developer.apple.com/help/app-store-connect/release-notes/
- [S7] App Store Connect Help, Set an app age rating:
  https://developer.apple.com/help/app-store-connect/manage-app-information/set-an-app-age-rating
- [S8] App Store Connect Help, Age ratings values and definitions:
  https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions
- [S9] App Store Connect Help, Overview of Accessibility Nutrition Labels:
  https://developer.apple.com/help/app-store-connect/manage-app-accessibility/overview-of-accessibility-nutrition-labels
- [S9a] Apple Developer News, social media questions in the age rating questionnaire (2026-07-09):
  https://developer.apple.com/news/?id=tlur8uvi
- [S10] Apple Developer News, "Upcoming: New age rating content descriptors in App Store Connect"
  (2026-11-02): https://developer.apple.com/news/?id=yxkh08us
- [S11] App Store Connect Help, Sign and update agreements:
  https://developer.apple.com/help/app-store-connect/manage-agreements/sign-and-update-agreements
- [S11a] App Store Connect Help, Provide tax information:
  https://developer.apple.com/help/app-store-connect/manage-tax-information/provide-tax-information
- [S12] App Store Connect Help, Manage European Union Digital Services Act trader requirements:
  https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements
- [S13] Apple Developer Forums, developer reports on DSA verification time (not Apple statements):
  https://developer.apple.com/forums/thread/864941 (In Review since 2026-12-04, approved app
  unavailable in the EU), https://developer.apple.com/forums/thread/860202,
  https://developer.apple.com/forums/thread/826151,
  https://developer.apple.com/forums/thread/748818
- [S14] App Store Connect Help, App and submission statuses (editable statuses):
  https://developer.apple.com/help/app-store-connect/reference/app-information/app-and-submission-statuses
- [S14a] App Store Connect Help, Submit an app:
  https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app
- [S15] Same page as [S14], ICP and release statuses.
- [S16] App Store Connect Help, App Store localizations:
  https://developer.apple.com/help/app-store-connect/reference/app-information/app-store-localizations
- [S17] Expo docs, Build server infrastructure, iOS server images:
  https://docs.expo.dev/build-reference/infrastructure/
- [S18] App Review Guidelines (2.1(a), 2.3.3, 2.3.7, 1.5, 5.1.1(i)):
  https://developer.apple.com/app-store/review/guidelines/
- [S19] App Store Connect Help, Select an App Store version release option:
  https://developer.apple.com/help/app-store-connect/manage-your-apps-availability/select-an-app-store-version-release-option
- [S20] App Store Connect Help, Release a version update in phases:
  https://developer.apple.com/help/app-store-connect/update-your-app/release-a-version-update-in-phases
- [S21] App Review Help, Provide information for a complete review:
  https://developer.apple.com/help/app-review/before-submitting-for-review/complete-review
