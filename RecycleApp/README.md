# RecycleApp 🌿

A React Native recycling & sustainability app built with Expo.

## Screens
1. **Login** — Email + Google/Apple sign in
2. **Onboarding** — 3-slide welcome (NEW ✨)
3. **Home** — Points card, shops, recently recycled
4. **QR Code** — Scan to recycle
5. **Well Done** — Success animation
6. **Rewards** — Confetti + points earned
7. **Nearest Points** — Live map with recycling spots
8. **Shops** — Partner store list
9. **Recently Recycled** — Expandable item list with tabs
10. **Profile** — Stats, streak, menu
11. **Impact** — Charts for weeks/months/years

---

## Setup (Step by Step)

### Step 1 — Install Node.js
Download from: https://nodejs.org (choose LTS version)

### Step 2 — Install Expo CLI
Open Terminal / Command Prompt and run:
```
npm install -g expo-cli
```

### Step 3 — Install dependencies
Navigate to this folder in Terminal, then run:
```
npm install
```

### Step 4 — Start the app
```
npx expo start
```

### Step 5 — Run on your phone
1. Download **Expo Go** from the App Store or Google Play
2. Scan the QR code shown in Terminal
3. Your app opens on your phone! 🎉

---

## Publishing to App Stores

When you're ready to publish:

### iOS (App Store)
```
npx expo build:ios
```
Requires: Apple Developer Account ($99/year)

### Android (Google Play)
```
npx expo build:android
```
Requires: Google Play Developer Account ($25 one-time)

Or use EAS Build (recommended):
```
npm install -g eas-cli
eas build --platform all
```

---

## Project Structure
```
RecycleApp/
├── App.js                    # Root navigation
├── src/
│   ├── navigation/
│   │   └── MainTabs.js       # Bottom tab bar
│   └── screens/
│       ├── LoginScreen.js
│       ├── OnboardingScreen.js
│       ├── HomeScreen.js
│       ├── QRCodeScreen.js
│       ├── WellDoneScreen.js
│       ├── RewardsScreen.js
│       ├── NearestPointsScreen.js
│       ├── ShopsScreen.js
│       ├── RecycledListScreen.js
│       ├── ProfileScreen.js
│       └── ImpactScreen.js
└── package.json
```

## Colors
- Primary Green: `#2D9B5A`
- Dark Green: `#1A7A42`
- Light Green BG: `#E8F8EF`

Built with ❤️ using React Native + Expo
