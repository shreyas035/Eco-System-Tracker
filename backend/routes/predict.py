from __future__ import annotations

from fastapi import APIRouter
from pydantic import BaseModel, Field

from models.emission_predictor import predict_emission

router = APIRouter(prefix='/predict', tags=['predict'])


class PredictRequest(BaseModel):
    travel_km: float = Field(ge=0)
    transport_mode: str
    electricity_kwh: float = Field(ge=0)
    diet_type: str
    food_items: list[str] = []
    household_size: int = Field(ge=1, le=10)


@router.post('')
def predict(payload: PredictRequest):
    return predict_emission(payload.model_dump())

