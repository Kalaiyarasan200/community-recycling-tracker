# Community Recycling Tracker

A full-stack **Community Recycling Tracker** built with **Django REST Framework** (backend) and **Expo / React Native + TypeScript + Expo Router + TanStack Query** (cross-platform mobile & web app).

Residents can sign up under their neighborhood, scan product barcodes (powered by Open Food Facts + local caching) or log items manually, earn server-computed eco-points and milestone badges, locate nearby recycling drop-off centers on an interactive map, and track personal and neighborhood leaderboards.

---

## App Screenshots & Walkthrough

| Home Dashboard | Barcode Scan & Manual Entry | Drop-Off Map |
| :---: | :---: | :---: |
| ![Home Screen](docs/screenshots/home.jpg) | ![Scan Screen](docs/screenshots/scan.jpg) | ![Map Screen](docs/screenshots/map.jpg) |
| Greeting, **Log Activity** CTA, impact points card, earned badges (`First Step`), neighborhood totals, and recent activities. | Live barcode scanning via `expo-camera` with Open Food Facts lookup, graceful camera permission prompt, and manual entry fallback. | Interactive `react-native-maps` view using `expo-location`, material filter chips (`All`, `Plastic`, `Paper`, `Glass`, `Metal`), and directions. |

| Stats — Me | Stats — Neighborhood | Stats — Leaderboard | Profile |
| :---: | :---: | :---: | :---: |
| ![Stats Me](docs/screenshots/stats-me.jpg) | ![Stats Neighborhood](docs/screenshots/stats-neighborhood.jpg) | ![Stats Leaderboard](docs/screenshots/stats-leaderboard.jpg) | ![Profile Screen](docs/screenshots/profile.jpg) |
| Personal totals and plain-`View` horizontal bar chart by material. | Community totals (`Points`, `Weight`, `Residents`) and material breakdown. | Ranked neighborhood leaderboard by points and diverted weight. | Displays username, assigned neighborhood, and **Log Out** (clears stored token). |

---

## Project Folder Structure

```text
community-recycling-tracker/
├── config/                         # Django project settings & root URL routing
│   ├── settings.py                 # Environment config, DRF TokenAuth, CORS, installed apps
│   ├── urls.py                     # Root JSON status view, /admin/, and /api/* includes
│   └── wsgi.py                     # WSGI entry point for Gunicorn / production hosting
├── users/                          # Authentication & neighborhood profiles
│   ├── models.py                   # Neighborhood & Profile models (auto-created via signal)
│   ├── serializers.py
│   ├── views.py                    # Register, Login, Neighborhood list
│   └── urls.py
├── recycling/                      # Core recycling domain
│   ├── models.py                   # Product, DropOffLocation, Activity, MaterialType, ActivityKind
│   ├── serializers.py
│   ├── services.py                 # Open Food Facts barcode lookup + local DB caching
│   ├── views.py                    # ActivityViewSet, ProductLookupView, DropOffLocationListView
│   ├── urls.py
│   └── management/commands/
│       └── seed_demo.py            # Seeds demo neighborhoods and drop-off locations
├── gamification/                   # Server-side points & badge engine
│   ├── models.py
│   └── services.py                 # award_for_activity() computes points & milestone badges
├── stats/                          # Aggregated personal, neighborhood & leaderboard analytics
│   ├── views.py                    # /stats/me/, /stats/neighborhood/, /stats/leaderboard/
│   └── urls.py
├── docs/
│   └── screenshots/                # App screenshots embedded in this README
├── mobile/                         # Expo (React Native + TypeScript) client
│   ├── app/
│   │   ├── _layout.tsx             # QueryClientProvider, AuthProvider, auth route guard
│   │   ├── index.tsx               # Startup redirect (tabs if token exists, else login)
│   │   ├── (auth)/
│   │   │   ├── _layout.tsx
│   │   │   ├── login.tsx           # Sign in screen with password visibility toggle
│   │   │   └── register.tsx        # Sign up screen with /neighborhoods/ picker
│   │   └── (tabs)/
│   │       ├── _layout.tsx         # Bottom tab navigator (Home, Scan, Map, Stats, Profile)
│   │       ├── home.tsx            # Dashboard, points, badges, neighborhood totals, recent items
│   │       ├── scan.tsx            # CameraView barcode scanner + manual entry + badge modal
│   │       ├── map.tsx             # MapView (native) / location list (web) + material filters
│   │       ├── stats.tsx           # Segmented control (Me / Neighborhood / Leaderboard)
│   │       └── profile.tsx         # User info + logout
│   ├── src/
│   │   ├── api/
│   │   │   ├── client.ts           # apiFetch<T>() helper with Token auth & error parsing
│   │   │   ├── auth.ts             # loginUser, registerUser, fetchNeighborhoods
│   │   │   ├── activities.ts       # lookupProduct, createActivity, fetchActivities
│   │   │   ├── stats.ts            # fetchMyStats, fetchNeighborhoodStats, fetchLeaderboard
│   │   │   └── locations.ts        # fetchLocations
│   │   ├── components/
│   │   │   ├── BadgeCelebrationModal.tsx
│   │   │   ├── HorizontalBarChart.tsx
│   │   │   ├── ProductCard.tsx
│   │   │   ├── ResponsiveContainer.tsx
│   │   │   └── StateFeedback.tsx   # LoadingView, ErrorView, EmptyView
│   │   ├── constants/theme.ts      # Eco-green palette, shadows, labels, press feedback
│   │   ├── context/AuthContext.tsx # Session state & token persistence
│   │   ├── types/index.ts          # Shared TypeScript interfaces
│   │   └── utils/storage.ts        # expo-secure-store (native) / localStorage (web)
│   ├── plugins/
│   │   └── withWorkletsApiTarget.js # Config plugin fixing C++ worklets target on EAS Android
│   ├── app.json                    # App metadata, permissions, Maps key, plugins, EAS projectId
│   ├── eas.json                    # EAS Build profiles (development, preview APK, production AAB)
│   ├── .env                        # EXPO_PUBLIC_API_URL
│   └── package.json
├── manage.py
└── db.sqlite3                      # Local SQLite database (dev)
```

---

## Prerequisites & Dependencies

### System Tools to Install First
1. **Python 3.12+** (for the Django backend)
2. **Node.js 20+ & npm** (for Expo / React Native)
3. **Expo Go** on your Android/iOS phone (optional, for instant wireless testing)
4. **EAS CLI** (for building standalone APKs):
   ```powershell
   npm install -g eas-cli
   ```

### Backend Dependencies (`backend\venv\requirements.txt`)
- `Django>=5.1,<6.0` — Web framework & ORM
- `djangorestframework>=3.15` — REST API serializers, viewsets, and TokenAuthentication
- `django-cors-headers>=4.4` — Cross-origin headers for Expo Web & local dev
- `requests>=2.32` — Outbound HTTP requests to Open Food Facts
- `gunicorn>=23.0` — Production WSGI server

### Mobile App Dependencies (`mobile/package.json`)
- `expo`, `expo-router`, `react`, `react-native`, `react-native-web`, `react-dom`
- `@tanstack/react-query` — Server state caching, loading/error states, and automatic refetching
- `expo-camera` — Barcode scanning (`CameraView`)
- `expo-location` — GPS coordinates for nearby drop-off centers
- `expo-secure-store` — Encrypted token storage on iOS/Android
- `react-native-maps` — Native Google/Apple Maps integration
- `expo-build-properties`, `expo-font`, `@expo/vector-icons`, `react-native-safe-area-context`, `react-native-screens`

---

## Setup, Development & Build Commands

### 1. Backend Setup & Run (Windows PowerShell)

```powershell
# From project root: c:\Users\kalai\community-recycling-tracker
.\backend\venv\Scripts\Activate.ps1

# Install Python dependencies (if not already installed)
pip install -r .\backend\venv\requirements.txt

# Apply database migrations & seed demo neighborhoods/locations
python manage.py migrate
python manage.py seed_demo

# Run server accessible on both localhost and your Wi-Fi LAN IP
python manage.py runserver 0.0.0.0:8000
```

### 2. Mobile App Setup & Run (Expo Go / Web)

```powershell
cd mobile
npm install
```

Set your backend URL in `mobile/.env`:
```env
EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_IP:8000/api
```

Start Expo:
```powershell
npx expo start
```
- **On your phone:** Scan the QR code with **Expo Go** (phone and computer must be on the same Wi-Fi).
- **On your computer (Web):** Press `w` in the Expo terminal to open `http://localhost:8081`.

### 3. Build a Standalone Android APK with EAS

```powershell
cd mobile
eas login
eas build -p android --profile preview
```
- Before a public release build, replace `"YOUR_GOOGLE_MAPS_KEY"` in `mobile/app.json` with a real Google Maps API key and point `EXPO_PUBLIC_API_URL` to your deployed `https://` backend (e.g., Render or Railway).

---

## What Happens Inside the App (Architecture & Flow)

1. **Startup & Authentication (`app/_layout.tsx`, `AuthContext.tsx`):**
   - On launch, `AuthContext` checks `expo-secure-store` (or `localStorage` on web) for a saved auth token.
   - If a token exists, the user skips login and lands directly on `/(tabs)/home`. Otherwise, they are routed to `/(auth)/login` or `/(auth)/register`.
   - `apiFetch<T>()` in `src/api/client.ts` automatically attaches `Authorization: Token <token>` to authenticated calls and converts DRF validation/network errors into readable messages.

2. **Logging an Activity (`scan.tsx` -> `recycling/views.py` -> `gamification/services.py`):**
   - The user either scans a barcode with `CameraView` (`GET /api/products/lookup/?barcode=...`) or switches to **Manual Entry**.
   - If Open Food Facts doesn't have the barcode (`404`), the app lets the user log it as `"other"` (or choose any material).
   - Submitting (`POST /api/activities/`) sends `{ kind, material, weight_grams, product? }` to Django.
   - The server—never the client—calculates `points_awarded` and checks for newly unlocked badges via `award_for_activity()`, returning `new_badges` so the app can display `BadgeCelebrationModal` and invalidate TanStack Query caches (`activities`, `stats`).

3. **Drop-Off Map (`map.tsx`):**
   - Requests foreground location permission via `expo-location` only when the Map tab is opened (with a graceful fallback if denied).
   - Fetches nearby centers (`GET /api/locations/?lat=&lng=&material=`) sorted by Haversine distance on the backend, filters by material chip, and opens native Maps directions on tap.

4. **Stats & Profile (`stats.tsx`, `profile.tsx`):**
   - `stats.tsx` uses a segmented control (`Me`, `Neighborhood`, `Leaderboard`) backed by `/stats/me/`, `/stats/neighborhood/`, and `/stats/leaderboard/`, rendering material breakdowns with plain `View` horizontal bars.
   - `profile.tsx` displays the user's username and neighborhood and deletes the stored token on **Log Out**.

---

## API Endpoints Reference

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register/` | Public | Create user + profile, returns `{token, username}` |
| `POST` | `/api/auth/login/` | Public | Authenticate user, returns `{token}` |
| `GET` | `/api/neighborhoods/` | Public | List available neighborhoods `[{id, name}]` |
| `GET` | `/api/products/lookup/?barcode=` | Token | Lookup product (local cache or Open Food Facts) |
| `POST` | `/api/activities/` | Token | Log activity, compute points & `new_badges` |
| `GET` | `/api/activities/` | Token | List user's logged activities |
| `GET` | `/api/stats/me/` | Token | Personal points, weight, material breakdown, badges |
| `GET` | `/api/stats/neighborhood/` | Token | Neighborhood totals & material breakdown |
| `GET` | `/api/stats/leaderboard/` | Token | Ranked neighborhoods by points & weight |
| `GET` | `/api/locations/?lat=&lng=&material=` | Public | Nearby drop-off points sorted by distance |
