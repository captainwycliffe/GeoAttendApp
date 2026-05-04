# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Dev Commands

```bash
npx expo start          # Start Metro bundler (scan QR with Expo Go)
npx expo start --clear  # Start with cache cleared (required after babel.config.js changes)
npx expo start --android
npx expo start --ios
```

No test runner or linter is configured — TypeScript type-checking is the primary safety net:
```bash
npx tsc --noEmit
```

## Architecture

**GeoAttend** is an Expo SDK 54 React Native app (New Architecture enabled) for GPS-based classroom attendance. Two user roles — **student** and **lecturer** — share the same app; role is set at login and drives which navigator renders.

### Entry & Bootstrap

`App.tsx` → loads fonts via `useFonts` hook (named exports from `@expo-google-fonts/*`), hides splash screen via `useEffect`, then mounts `AppProvider → NavigationContainer → AppNavigator`.

### State

`src/context/AppContext.tsx` — single global context holding:
- `isLoggedIn`, `userRole` (`'student' | 'lecturer'`)
- `isInsideGeofence` — toggled manually for demo (no real GPS in this version)
- `attendanceSubmitted` — set by `AttendanceConfirmScreen`, reset on logout

### Navigation Tree

```
AppNavigator (native-stack, headerShown: false)
├── [logged out]  Login (stack)
├── [student]     StudentTabs (bottom-tabs, custom tab bar)
│   ├── Dashboard → can push AttendanceConfirm onto parent stack
│   ├── Reports
│   └── Profile
└── [lecturer]    LecturerTabs (bottom-tabs, custom tab bar)
    ├── LecturerDashboard
    ├── LecturerReports
    └── LecturerProfile
```

`AttendanceConfirm` lives on the **student stack** (not inside the tab navigator) so it slides up full-screen over the tab bar.

### Key Constraints

- **No `react-native-maps`** — campus map is pure SVG via `react-native-svg`. `GeofenceMapView` draws roads, buildings, the dashed geofence circle, and an animated pulsing dot. `AttendanceConfirmScreen` has its own inline `MapPreview` component.
- **Fonts** — Inter (body) and Lexend (display/headings) loaded as named exports: `import { Inter_400Regular } from '@expo-google-fonts/inter'`. Never use `require('...ttf')`.
- **Reanimated v4** — requires `react-native-worklets` as a peer dep. `babel.config.js` must only include `react-native-reanimated/plugin` (worklets plugin is bundled inside it — adding both causes a duplicate-plugin crash).
- **New Architecture** — `newArchEnabled: true` in `app.json`. Avoid `fontVariant: ['tabular-nums']` in StyleSheet — it crashes on Android New Architecture.
- **npm peer deps** — `.npmrc` sets `legacy-peer-deps=true` to resolve React Navigation v7 conflicts.

### Design System

`src/theme/index.ts` exports `colors`, `spacing`, `radius`, `shadow` — all screens import from here. Palette follows Material Design 3 tokens (primary `#003f98`, secondary `#1b6d24`, error `#ba1a1a`).

### Mock Data

All data lives in `src/data/mockData.ts` (no backend). `AppContext` is the only runtime state.

### Shared Components

| Component | Purpose |
|---|---|
| `TopAppBar` | Sticky header with avatar (navigates to Profile), notifications bell with badge, optional `rightElement` slot |
| `GeofenceMapView` | SVG campus map with animated pulse, color-coded inside/outside states |
| `CircularProgress` | SVG ring chart using stroke-dasharray |
| `BarChart` | Flex-based bar chart with variable heights |
