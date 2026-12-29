# Community Recycling Tracker (Mobile App)

Cross-platform mobile app built with **Expo (React Native)**, **TypeScript**, **Expo Router**, and **TanStack Query**.

## Project Structure

```text
mobile/
├── app/
│   ├── _layout.tsx          # QueryClientProvider, AuthProvider, auth redirect
│   ├── index.tsx            # Entry redirect based on stored token
│   ├── (auth)/
│   │   ├── _layout.tsx
│   │   ├── login.tsx        # Login screen
│   │   └── register.tsx     # Register screen with neighborhood picker
│   └── (tabs)/
│       ├── _layout.tsx      # Bottom tabs
│       ├── home.tsx         # Dashboard, points, badges, recent activities
│       ├── scan.tsx         # Barcode scanner + manual entry + badge modal
│       ├── map.tsx          # Drop-off locations map + material filters
│       ├── stats.tsx        # Me / Neighborhood / Leaderboard + bar chart
│       └── profile.tsx      # User info + logout
├── src/
│   ├── api/
│   │   ├── client.ts        # apiFetch<T>() with Token auth & error parsing
│   │   ├── auth.ts
│   │   ├── activities.ts
│   │   ├── stats.ts
│   │   └── locations.ts
│   ├── components/
│   ├── constants/theme.ts
│   ├── context/AuthContext.tsx
│   └── types/index.ts
├── app.json
├── eas.json
└── .env
```

## Setup Steps

1. Navigate to the mobile directory and install dependencies:
   ```bash
   cd mobile
   npm install
   ```

2. Configure the backend URL in `mobile/.env`:
   ```env
   EXPO_PUBLIC_API_URL=http://192.168.1.10:8000/api
   ```
   Replace `192.168.1.10` with your computer's local IP address (for Expo Go on a physical phone on the same Wi-Fi) or your deployed HTTPS backend URL (for production / APK).

3. Make sure your Django backend is running and reachable from your phone:
   ```bash
   python manage.py runserver 0.0.0.0:8000
   ```

## Run in Development (Expo Go)

```bash
cd mobile
npx expo start
```

Scan the QR code printed in the terminal using **Expo Go** on Android or the Camera app on iOS.

## Changing the API URL

Edit `EXPO_PUBLIC_API_URL` in `mobile/.env`, then restart Expo with cache cleared so the new value is picked up:

```bash
npx expo start -c
```

## Build an Android APK with EAS Build

1. Install the EAS CLI and log in to your Expo account:
   ```bash
   npm install -g eas-cli
   eas login
   ```
2. Update `android.config.googleMaps.apiKey` in `mobile/app.json` with your Google Maps API key (required for `react-native-maps` in standalone Android builds).
3. Update `EXPO_PUBLIC_API_URL` (or set it in `eas.json` / EAS Secrets) to your hosted HTTPS backend URL.
4. Build the APK using the `preview` profile:
   ```bash
   cd mobile
   eas build -p android --profile preview
   ```
