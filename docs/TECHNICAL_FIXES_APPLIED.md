# Nodysom AI — Technical Fixes Applied

Date: 2026-12-23

## Changes in this update

### 1. Account data isolation
- Existing authenticated accounts now use their cloud profile and cloud-owned collections as the source of truth.
- Local data is merged into a cloud account only when the local profile is explicitly marked as a guest (`isGuest === true`).
- New accounts do not inherit a local cache marked as belonging to a previously authenticated account.
- Successful sign-out first attempts to save the current account snapshot, checks the Supabase sign-out result, and then clears the account-specific local cache.
- The local `isGuest` flag is set to `false` after cloud account hydration/creation.

This is a client-side isolation improvement. It does not replace database Row Level Security. The `user_data` table policies still need to be verified in the actual Supabase project.

### 2. Supabase auth callback
- Auth-state work is deferred with `queueMicrotask` so cloud/database operations do not execute inside the synchronous `onAuthStateChange` callback.
- `INITIAL_SESSION` is ignored in the callback because the existing `loadSession()` flow handles initial session restoration.

### 3. Agent input bounds
- Agent messages are normalized, NUL characters removed, and capped at 12,000 characters at the controller boundary.

### 4. Android CI workflow
- Replaced the malformed Android workflow YAML.
- Removed duplicate SDK installation/license steps.
- Added a TypeScript validation step before building.
- Uses one dependency installation flow, Java 21, Android SDK setup, Capacitor sync, Gradle AAB build, and artifact upload.
- Added a root `capacitor.config.ts` so Capacitor CLI can find the config in its expected project-root location.

### 5. Deployment workflow
- Removed a required `EXPLABS_API_KEY` gate because the source code in this archive does not reference that environment variable. The old gate could block deployment despite the key not being used by this codebase.

## Verification status

- YAML parsing: passed for `.github/workflows/android.yml`, `.github/workflows/deploy.yml`, and `android.yml`.
- TypeScript: not fully verifiable in this workspace because dependencies are not installed and package installation timed out. The reported TypeScript errors are dominated by missing dependency/type declarations.
- Production build: not run; dependencies unavailable.
- Android AAB build: not run; requires GitHub Actions/Android SDK environment.
- Supabase RLS: not verified; no SQL migrations/policies were included in the source archive and no live database schema was inspected.

## Required before production release

1. Install dependencies and generate/commit `package-lock.json` from the project environment.
2. Run `npm run lint` and `npm run build`; fix every reported error.
3. Confirm `public.user_data` has RLS enabled and policies enforce `auth.uid() = user_id` for SELECT, INSERT, and UPDATE (including UPDATE `USING` and `WITH CHECK`). Verify the actual schema before applying SQL.
4. Test account switching on one device: guest → account A → sign out → account B; confirm no profile, memories, planner items, habits, or chat history cross accounts.
5. Run the Android workflow and inspect the generated AAB before release.
