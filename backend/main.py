from fastapi import FastAPI
from dotenv import load_dotenv
import os

load_dotenv()
from fastapi.middleware.cors import CORSMiddleware

from routes.electricity import router as electricity_router
from routes.travel import router as travel_router
from routes.recommend import router as recommend_router

app = FastAPI(title="EcoTrack API v2")
print("GOOGLE KEY:", os.getenv("GOOGLE_API_KEY"))
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(electricity_router)
app.include_router(travel_router)
app.include_router(recommend_router)

@app.get("/health")
def health():
    return {
        "status": "ok",
        "api_mode": True,
        "ml_removed": True
    }

# ✅ NO MODEL LOADING

# ✅ NEW ROUTES
app.include_router(electricity_router)
app.include_router(travel_router)

# ✅ KEEP AI SUGGESTION ROUTE
app.include_router(recommend_router)


@app.get('/health')
def health_check():
    return {
        'status': 'ok',
        'ml_removed': True,
        'api_based': True
    }