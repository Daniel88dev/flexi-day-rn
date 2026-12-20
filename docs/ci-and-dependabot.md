# CI and Dependabot

Every PR and every push to `main` runs one job in `.github/workflows/ci.yml` on Ubuntu: lint,
prettier, typecheck, Jest, and an advisory `pnpm expo install --check`. There is no native build in
CI. A native change is checked by hand in the simulator (`pnpm run ios`) before its PR merges.

## Dependabot and the Expo SDK

`.github/dependabot.yml` groups `expo`, `expo-*`, `@expo/*`, `jest-expo` and `babel-preset-expo` into one
`expo-sdk` PR that takes minors and patches but never a major, and ignores the packages whose
versions the SDK or ADR 0001 pins. Expo ships minor lines inside an SDK (58.0 to 58.1), and a
patch-only group never proposes them. Dependabot cannot run `pnpm expo install --fix`, and an Expo
release can move those pins. On every `expo-sdk` PR:

```bash
gh pr checkout <number>
pnpm expo install --fix
pnpm expo install --check
git commit -am "Align SDK-pinned packages with pnpm expo install --fix"
git push
```

SDK upgrades stay by hand: `pnpm expo install expo@^<sdk>`, then `pnpm expo install --fix`.

## Expo releases and the age gate

`pnpm expo install --fix` asks Expo's servers for the newest release of each package within the
SDK, and Expo publishes them in batches. Any of them younger than the 3-day `minimumReleaseAge`
fails the install (`ERR_PNPM_NO_MATURE_MATCHING_VERSION`). Install the newest mature release of
each one with `pnpm add <pkg>@~<version>` instead, and leave the rest to the next `expo-sdk` PR.
`pnpm expo install --check` and `expo-doctor` report the gap as a version mismatch until then.

`typescript` is excluded from Expo's version checks (`expo.install.exclude` in `package.json`).
It is an alias for `@typescript/typescript6`, whose versions do not follow the `typescript` patches
Expo asks for, and `typecheck` runs TypeScript 7 through `@typescript/native`.

`expo-doctor` always fails one check, "Check for legacy global CLI installed locally", because
eas-cli is a devDependency on purpose (see [`releasing.md`](releasing.md)). It has no switch to turn
that check off.
