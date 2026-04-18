from fastapi import APIRouter
from services.electricity_api import get_carbon_intensity
from utils.calculator import calculate_electricity

router = APIRouter()

@router.post("/electricity")
def electricity(data: dict):
    units = data.get("units", 0)

    carbon_intensity = get_carbon_intensity()

    emission = calculate_electricity(units, carbon_intensity)

    return {
        "units": units,
        "carbon_intensity": carbon_intensity,
        "emission": emission,
        "unit": "kg CO2"
    }