# A-Z Hospital AI Voice Agent — Frontend v3.0

A production-ready AI hospital management SaaS built with React + Vite + Tailwind.

## Quick Start

```bash
npm install
cp .env.example .env
npm run dev
```

Open: http://localhost:5173

## Features

| Feature | Status |
|---------|--------|
| EN / HI / KN language switching | ✅ Working |
| Notification dropdown with badges | ✅ Working |
| Accessibility: high contrast + large text | ✅ Working |
| Real browser voice recognition (Chrome/Edge) | ✅ Working |
| Text-to-speech (read aloud) | ✅ Working |
| Patient CSV export | ✅ Working |
| Appointment Excel export | ✅ Working |
| BookingModal with natural date parsing | ✅ Working |
| Follow-up modal (SMS/call scheduling) | ✅ Working |
| AI patient summary with read aloud | ✅ Working |
| Dashboard KPIs from Railway backend | ✅ Working |
| Analytics with weekly/monthly tabs | ✅ Working |
| Calendar with week navigation + booking | ✅ Working |
| Call history with status filters + export | ✅ Working |
| Voice agent → Railway backend (with local fallback) | ✅ Working |

## Folder Structure

```
src/
├── components/
│   ├── cards/          KpiCard, ActivityFeed, AIInsightsCard
│   ├── charts/         6 Recharts components
│   ├── layout/         Sidebar, Topbar
│   ├── modals/         BookingModal, FollowUpModal, PatientSummaryPanel
│   ├── ui/             Avatar, Badge, Button, SearchBar, etc.
│   └── voice/          VoiceAgentWidget
├── context/            AppContext (lang, notifications, accessibility, toasts)
├── data/               mockData.js
├── hooks/              useSpeech, useSpeechRecognition, useTranslation,
│                       useBackendStats, useOnlineStatus
├── i18n/               en.json, hi.json, kn.json
├── layouts/            MainLayout
├── pages/              Dashboard, Patients, Analytics, Calendar,
│                       Calls, AISummary, Voice, Appointments, Settings, Landing
├── services/           api.js (Railway backend integration)
├── styles/             globals.css
└── utils/              helpers.js, exportUtils.js, dateParser.js
```

## Backend Connection

The frontend connects to:
`https://web-production-fe0cfe.up.railway.app`

Set `VITE_API_URL` in `.env` to change this.

All API calls fall back to mock data if backend is offline.

## Twilio

See `TWILIO_FIX.md` for complete Twilio configuration guide.
Phone: +1 252 769 4092

## Voice Recognition

- Requires Chrome or Edge
- Works in English, Hindi, Kannada
- Connects to Railway backend for AI replies
- Falls back to local AI engine if offline
