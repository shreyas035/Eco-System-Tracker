import requests
import os

def get_carbon_intensity():
    import os
    API_KEY = os.getenv("ELECTRICITY_API_KEY")

    if not API_KEY:
        print("⚠️ No API key, using fallback")
        return 820  # fallback (India avg gCO2/kWh)

    url = "https://api.electricitymap.org/v3/carbon-intensity/latest"

    headers = {
        "auth-token": API_KEY
    }

    params = {
        "zone": "IN"
    }

    try:
        res = requests.get(url, headers=headers, params=params)
        data = res.json()

        print("Electricity API response:", data)  # 🔥 DEBUG

        return data.get("carbonIntensity", 820)  # fallback safe

    except Exception as e:
        print("Electricity API failed:", e)
        return 820  # fallback