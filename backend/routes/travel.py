from fastapi import APIRouter
from services.maps_api import get_distance
from utils.calculator import calculate_travel

router = APIRouter()

@router.post("/travel")
def travel(data: dict):
    origin = data.get("from")
    destination = data.get("to")
    fuel = data.get("fuel")
    mileage = data.get("mileage")

    distance = get_distance(origin, destination)

    emission = calculate_travel(distance, fuel, mileage)

    return {
        "distance_km": distance,
        "emission": emission,
        "unit": "kg CO2"
    }