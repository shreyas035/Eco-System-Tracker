from fastapi import APIRouter

router = APIRouter()

@router.post("/recommend")
def recommend(data: dict):
    emission = data.get("emission", 0)

    if emission > 50:
        return {
            "suggestion": "Reduce usage, use public transport, switch to renewable energy"
        }
    else:
        return {
            "suggestion": "Good job! Your carbon footprint is low"
        }