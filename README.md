# EcoTrack

EcoTrack is an AI-powered carbon footprint tracking monorepo built by Team Code Cracker for Hackfest 2026. It includes a Next.js 14 frontend with Firebase Auth + Firestore and a FastAPI backend with a real scikit-learn emission prediction pipeline.

## Structure

```text
ecotrack/
├── frontend/   # Next.js 14 App Router + Tailwind + Chart.js + Firebase
├── backend/    # FastAPI + scikit-learn + recommendation engine
└── README.md
```

## Features

- Firebase email/password and Google authentication
- 3-step onboarding stored per authenticated UID
- Travel, electricity, and food logging with real emission factors
- Real Random Forest prediction model trained on 10,000 synthetic samples
- Personalized recommendation engine with optional Claude polishing via `ANTHROPIC_API_KEY`
- Carbon score dashboard with gauge, trend, donut, heatmap, comparison, progress, streak, and badges
- Gamification with XP, badges, challenges, and leaderboard sync
- Historical analytics with date filters and CSV export
- Settings page for profile updates, targets, notifications, and account deletion
- Dark mode and responsive green/black 3D-inspired dashboard styling

## Frontend Environment

Create `frontend/.env.local`:

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=
NEXT_PUBLIC_FASTAPI_URL=http://localhost:8000
ANTHROPIC_API_KEY=
```

## Backend Environment

Create `backend/.env`:

```bash
ANTHROPIC_API_KEY=
FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccount.json
```

## Run Locally

```bash
# 1. Clone and install frontend
cd frontend
npm install
npm run dev

# 2. Setup Python backend
cd ../backend
python -m venv venv
# Windows
venv\Scripts\activate
# macOS/Linux
# source venv/bin/activate
pip install -r requirements.txt
python data/generate_training_data.py
python models/emission_predictor.py
uvicorn main:app --reload --port 8000
```

## Firebase Setup

1. Create a Firebase project in the Firebase console.
2. Enable Authentication with Email/Password and Google.
3. Enable Firestore in production or test mode.
4. Add your web app config values to `frontend/.env.local`.
5. Optionally download a service account JSON file to `backend/serviceAccount.json` if you want backend-side Firebase admin workflows later.

## API Endpoints

### `GET /health`
Returns API status and whether the trained model is available.

### `POST /predict`
Sample request:

```json
{
  "travel_km": 15,
  "transport_mode": "petrol_car",
  "electricity_kwh": 8.5,
  "diet_type": "omnivore",
  "food_items": ["chicken", "rice", "vegetables"],
  "household_size": 3
}
```

### `POST /recommend`
Sample request:

```json
{
  "user_id": "uid123",
  "daily_emission_kg": 5.23,
  "breakdown": { "travel": 2.88, "electricity": 1.72, "food": 0.63 },
  "transport_mode": "petrol_car",
  "travel_km": 15,
  "diet_type": "omnivore",
  "history_avg_7day": 6.1
}
```

## Notes

- The frontend proxies AI requests through `frontend/app/api/predict/route.ts` and `frontend/app/api/recommend/route.ts`.
- If `ANTHROPIC_API_KEY` is not set, recommendations still work using the deterministic engine.
- Google Maps distance fetching requires the Distance Matrix API to be enabled for your key.
- The design system is intentionally green/black with glassmorphism and perspective transforms to match the requested professional 3D look.
