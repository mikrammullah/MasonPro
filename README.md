# MasonPro — Field Guide App

A React Native (Expo + TypeScript) app for construction workers. Provides AI-powered task workflows, on-site Q&A, photo support, multilingual UI, and offline caching.

---

## Tech Stack

| Layer | Library |
|---|---|
| Framework | Expo SDK 51 + React Native 0.74 |
| Language | TypeScript (strict) |
| Navigation | React Navigation v6 (Bottom Tabs) |
| AI | Anthropic Claude API (`claude-sonnet-4-20250514`) |
| Storage | `@react-native-async-storage/async-storage` |
| Camera/Photos | `expo-image-picker` |
| Voice | `expo-av` |
| i18n | `i18next` + `react-i18next` |
| Fonts | `@expo-google-fonts/inter` |
| Icons | `@expo/vector-icons` (Feather set) |

---

## Project Structure

```
MasonPro/
├── App.tsx                    # Root — fonts, navigation, i18n bootstrap
├── app.json                   # Expo config (permissions, splash, bundle IDs)
├── package.json
├── tsconfig.json
├── babel.config.js
└── src/
    ├── types/
    │   └── index.ts           # All TypeScript interfaces
    ├── constants/
    │   ├── colors.ts          # Full color palette
    │   └── tasks.ts           # 10 tasks + quick questions
    ├── locales/
    │   ├── en.json            # English strings
    │   └── es.json            # Spanish strings
    ├── services/
    │   ├── aiService.ts       # Anthropic API — workflow + chat
    │   ├── storageService.ts  # AsyncStorage — profile, cache, chat
    │   └── i18nService.ts     # i18next setup + language switching
    ├── hooks/
    │   ├── useWorkflow.ts     # Workflow load → cache → AI fallback
    │   └── useChat.ts         # Chat state + persistence
    ├── components/
    │   ├── TaskCard.tsx       # 2-col grid card (min 72px tap target)
    │   ├── WorkflowSection.tsx # Collapsible section (steps/tips/safety)
    │   └── ChatBubble.tsx     # User + AI message bubbles + typing indicator
    ├── screens/
    │   ├── TasksScreen.tsx    # Task grid + workflow modal
    │   ├── AskAIScreen.tsx    # Chat with photo/voice input
    │   └── ProfileScreen.tsx  # Settings, language, API key, cache mgmt
    └── navigation/
        └── TabNavigator.tsx   # Bottom tab navigator (3 tabs)
```

---

## Quick Start

### 1. Install dependencies

```bash
cd MasonPro
npm install
```

### 2. Add your Anthropic API key

Open the app → **Profile** tab → paste your `sk-ant-...` key and tap **Save Profile**.

You can also set it in `src/services/aiService.ts` as a fallback for development.

### 3. Run the app

```bash
# iOS simulator
npx expo start --ios

# Android emulator
npx expo start --android

# Physical device (Expo Go)
npx expo start
# Scan the QR code with Expo Go
```

---

## Color Palette

| Token | Hex | Usage |
|---|---|---|
| `primary` | `#EA580C` | CTAs, active states, brand |
| `danger` | `#DC2626` | Safety warnings, delete |
| `warning` | `#F59E0B` | Pro tips, caution items |
| `background` | `#F9FAFB` | Screen backgrounds |
| `textPrimary` | `#374151` | Body copy |
| `tabBar` | `#1F2937` | Bottom navigation bar |

---

## Features

### Tasks Screen
- 2-column grid of 10 task cards (minimum 120px height, 72px+ tap target)
- Tap opens a full-screen modal with AI-generated workflow
- Each workflow: Materials · Tools · Steps · Pro Tips · Safety
- Collapsible sections with counts
- Auto-cached after first load; offline badge shown on cache hits
- Refresh button force-fetches fresh content from AI
- Save-offline button on fresh loads

### Ask AI Screen
- Full chat interface with message history persisted to AsyncStorage
- Quick-question chips for common queries
- Photo attachment via gallery or camera (with base64 → API multimodal)
- Voice recording (captures audio; transcription requires STT service)
- Typing indicator, error banner, clear chat

### Profile Screen
- Worker name + job role fields
- Language selector: English / Español (live-switches all UI strings)
- Anthropic API key input (secure, masked)
- Offline mode toggle
- Cached workflow manager: list, per-item delete, clear all
- Save button persists all settings to AsyncStorage

---

## Offline Strategy

1. After any successful AI fetch, the workflow is auto-cached.
2. On subsequent taps of the same task, the cache is used instantly.
3. If network fails and there's no cache, an error + retry button is shown.
4. The "Save Offline" button lets workers proactively cache before going to a site.

---

## Adding Languages

1. Add a new JSON file in `src/locales/` (e.g. `pt.json`) matching the shape of `en.json`.
2. Add the language to `resources` in `src/services/i18nService.ts`.
3. Add an entry to `SUPPORTED_LANGUAGES` in the same file.
4. The Profile screen language selector will automatically show the new option.

---

## Building for Production

```bash
# EAS Build (recommended)
npm install -g eas-cli
eas build --platform ios
eas build --platform android
```

---

## Notes

- Voice-to-text transcription requires integration with a Speech-to-Text API (e.g., Whisper, Google STT). The recording infrastructure is in place in `AskAIScreen.tsx`.
- The API key is stored in AsyncStorage. For production, use `expo-secure-store` for encrypted key storage.
- No swipe gestures are used anywhere — all interactions are taps only, as required.
