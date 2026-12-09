# ፈለገ መዝሙራት (Felege Mezmur)

A mobile app for browsing, searching, and managing Ethiopian Orthodox Christian hymns (mezmurs). Built with Expo and React Native.

## Tech Stack

- **Expo SDK 56** + **Expo Router** (file-based routing)
- **React 19** + **React Native 0.85**
- **Supabase** (backend/database)
- **AsyncStorage** (local persistence)
- **TypeScript** (strict mode)
- **Moti + Reanimated** (animations)

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment

Create a `.env` file in the project root:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Start the Project

```bash
npm run start         # Start Expo development server
npm run android       # Launch Android emulator
npm run ios           # Launch iOS simulator
npm run web           # Start the web version
```

### 4. Lint the Code

```bash
npm run lint
```

### 5. Run Tests

```bash
npm test
```

## Project Structure

```
app/                    # File-based routes (Expo Router)
  (tabs)/               # Tab navigation (Home, Favorites, Manage)
  category/             # Category detail screen
  mezmur/               # Mezmur reader with swipe navigation
components/ui/          # Reusable UI components
contexts/               # React Context providers (Theme, Mezmur, Onboarding)
hooks/                  # Custom hooks
services/               # Data layer (Supabase, Storage, Sync, PDF)
constants/              # App constants and color palette
types/                  # TypeScript type definitions
```

## Features

- Browse mezmurs by 16 Ethiopian Orthodox categories
- Full-text search with recent search history
- Favorites with reorder support
- PDF export with watermark
- Light/dark/auto theme
- Offline access to locally stored hymns, with manual catalog sync
- User-created mezmurs
- Animated onboarding flow

## Offline catalog and sync

On a fresh install, the app tries to fetch the catalog. If the fetch fails, it stores three sample hymns. A successful but empty catalog response can leave a fresh install with no hymns.

If you first opened the app offline, reconnect and tap the **refresh icon on Home** to fetch the catalog. Reopening alone does not fetch once the samples are stored. Manual sync adds hymns with new IDs; it does not remove the samples or update already-cached hymns with the same ID. See [sync behavior](services/syncService.ts).

## Development

**Caution:** `npm run reset-project` replaces the app with an Expo starter. It prompts to move the current source folders into `app-example` or delete them. It is not a cache-clear command. For troubleshooting, restart Metro with `npx expo start --clear`.

## License

Private project. For collaboration inquiries, contact the author.
