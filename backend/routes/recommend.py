from __future__ import annotations

from fastapi import APIRouter
from pydantic import BaseModel

from models.recommendation_engine import engine

router = APIRouter(prefix='/recommend', tags=['recommend'])


class Breakdown(BaseModel):
    travel: float
    electricity: float
    food: float


class RecommendRequest(BaseModel):
    user_id: str
    daily_emission_kg: float
    breakdown: Breakdown
    transport_mode: str
    travel_km: float
    diet_type: str
    history_avg_7day: float = 0


@router.post('')
def recommend(payload: RecommendRequest):
    recommendations = engine.generate(payload.model_dump())
    return {'recommendations': recommendations}

