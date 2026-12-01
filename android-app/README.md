# Clean & Green Malakand (Android)

Official Android client for **Clean & Green Malakand** — *Together for a Cleaner, Greener and Climate-Resilient Malakand*.

- **Package:** `pk.org.gcm.android`
- **Stack:** Kotlin, Jetpack Compose, Material 3, Firebase (Auth, Firestore, Storage)
- **Min SDK:** 26 · **Target / Compile SDK:** 35

## Demo mode

The app ships with a **demo repository** and a placeholder `google-services.json` (`gcm-malakand-demo`). If Firebase is unavailable or credentials fail, the UI falls back to local demo data so you can explore the full experience offline.

### Demo accounts (login screen)

| Email | Password | Role |
|-------|----------|------|
| `volunteer@gcm.org.pk` | `Vol@123` | Volunteer |
| `coordinator@gcm.org.pk` | `Coord@123` | Coordinator |
| `admin@gcm.org.pk` | `Admin@123` | District Admin |
| `super@gcm.org.pk` | `Super@123` | Super Admin |

## Build locally

1. Install Android SDK and JDK 17.
2. Open `android-app` in Android Studio, or from this directory:

```bash
./gradlew :app:assembleDebug
```

Output: `app/build/outputs/apk/debug/`.

Replace `app/google-services.json` with your Firebase project file before production use.

## CI

`.github/workflows/build-apk.yml` assembles a debug APK on push/PR (when `android-app/**` changes) and uploads it as a workflow artifact.

## Brand colors

| Token | Hex |
|-------|-----|
| Forest | `#063B2B` |
| Emerald | `#087F5B` |
| Gold | `#D8B34A` |
| Background | `#F7FAF7` |
| Foreground | `#1E2A25` |