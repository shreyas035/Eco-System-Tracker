from __future__ import annotations

from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from models.emission_predictor import MODEL_FILE, load_model
from routes.predict import router as predict_router
from routes.recommend import router as recommend_router

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / '.env')

app = FastAPI(title='EcoTrack AI API', version='1.0.0')
app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

pipeline, r2_score = load_model()

app.include_router(predict_router)
app.include_router(recommend_router)


@app.get('/health')
def health_check():
    return {'status': 'ok', 'model_loaded': MODEL_FILE.exists(), 'r2_score': round(r2_score, 4)}

