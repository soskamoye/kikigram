# Kikigram

Android-first React Native/Expo prototype with a purple upward-looking crystal logo and Telegram/Kikigram workspace switcher.

## Run

```bash
npx expo start --android
```

Telegram credentials belong in local `.env` only. Never commit `.env`; Android should call a backend that owns Telegram authorization and sessions.

## Telegram bridge

```bash
cd server
npm install
npm start
```

Then call `POST /auth/start` with `{ "phone": "+..." }`, finish the one-time Telegram code flow, and use `/chats` and `/messages` from the Android client.
