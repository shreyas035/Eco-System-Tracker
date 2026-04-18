import requests
import os

def get_distance(origin, destination):
    import os
    API_KEY = os.getenv("GOOGLE_API_KEY")

    if not API_KEY:
        print("⚠️ No Google API key, using fallback")
        return 10  # fallback km

    url = "https://maps.googleapis.com/maps/api/distancematrix/json"

    params = {
        "origins": origin,
        "destinations": destination,
        "key": API_KEY
    }

    try:
        res = requests.get(url, params=params)
        data = res.json()

        print("Google API response:", data)  # 🔥 DEBUG

        if data["status"] != "OK":
            return 10

        rows = data.get("rows", [])

        if not rows or not rows[0]["elements"]:
            return 10

        element = rows[0]["elements"][0]

        if element["status"] != "OK":
            return 10

        return element["distance"]["value"] / 1000

    except Exception as e:
        print("Google API failed:", e)
        return 10