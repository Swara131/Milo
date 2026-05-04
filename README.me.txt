# 🛡️ Milo – Women Safety App

A complete women safety app with 5 pages, AI chat, emergency SOS, live location, voice trigger, and premium features.

---

## 📁 Project Structure

```
milo-app/
├── milo-frontend/
│   ├── index.html      ← Main app (all 5 pages)
│   ├── styles.css      ← All styles
│   └── app.js          ← Frontend logic + API calls
│
└── milo-backend/
    ├── server.js       ← Express API server
    ├── package.json
    └── .env.example    ← Copy to .env and fill values
```

---

## 🚀 Quick Start

### Frontend (No setup needed)
Just open `milo-frontend/index.html` in any browser.

> **Note:** API calls will fail gracefully — the app has local fallbacks for all features.

---

### Backend Setup

```bash
cd milo-backend

# 1. Install dependencies
npm install

# 2. Set up environment
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY

# 3. Start server
npm start
# or for development with auto-reload:
npm run dev
```

Server runs at: `http://localhost:3000`

---

## 📱 App Pages

| Page | Features |
|------|----------|
| **Home** | Safety status, SOS button, voice trigger, quick actions, recent activity |
| **Location** | Live map, real-time coordinates, daily routine manager, family tracking (Premium) |
| **Chat** | Milo AI assistant (Claude-powered), quick reply buttons, safety tips |
| **Contacts** | Emergency contacts (1 free / unlimited Premium), national helplines |
| **Settings** | Voice "Hey Milo" activation, live location toggle, loud alarm, premium features, logout |

---

## 🔑 Key Features

### Free Plan
- 1 emergency contact
- Manual SOS button
- Voice trigger ("Hey Milo")
- AI chat assistant
- Location sharing
- Daily routine

### Premium Plan (₹149/mo or ₹999/yr)
- Unlimited emergency contacts
- Real-time family tracking
- Auto call recording
- Device integration (watch, earbuds)
- Silent SOS mode
- Fake call feature

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/register` | Register |
| POST | `/api/emergency/trigger` | Trigger SOS |
| POST | `/api/emergency/cancel` | Cancel SOS |
| POST | `/api/location/update` | Update location |
| POST | `/api/location/share` | Share with contacts |
| GET | `/api/contacts` | Get contacts |
| POST | `/api/contacts/add` | Add contact |
| GET | `/api/routine` | Get daily routine |
| POST | `/api/routine/add` | Add routine stop |
| POST | `/api/settings/voice` | Toggle voice activation |
| POST | `/api/chat` | AI chat (Claude) |
| POST | `/api/premium/initiate` | Start premium upgrade |
| GET | `/api/family/locations` | Family tracking (Premium) |

---

## 🛠️ Production Upgrades

To make this production-ready, add:

1. **Database**: Replace in-memory `db` with MongoDB/PostgreSQL
2. **SMS/Calls**: Integrate [Twilio](https://twilio.com) for real alerts
3. **Auth**: Add proper JWT authentication
4. **Payments**: Integrate [Razorpay](https://razorpay.com) for India
5. **Push Notifications**: Firebase Cloud Messaging
6. **Background Voice**: Use a native app (React Native) for screen-off voice detection
7. **Maps**: Integrate Google Maps or Mapbox for real map display

---

## 🆘 Emergency Numbers (India)
- Police: **100**
- Ambulance: **108**
- Women Helpline: **1091**
- Distress Helpline: **181**
