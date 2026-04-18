from __future__ import annotations

from pathlib import Path
import sys
from typing import Iterable

import joblib
import pandas as pd
import sklearn
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

BASE_DIR = Path(__file__).resolve().parent.parent
if str(BASE_DIR) not in sys.path:
    sys.path.append(str(BASE_DIR))

from data.generate_training_data import generate_training_data

DATA_FILE = BASE_DIR / 'data' / 'synthetic_emissions.csv'
MODEL_FILE = BASE_DIR / 'emission_model.pkl'
CURRENT_SKLEARN_VERSION = sklearn.__version__

TRANSPORT_FACTORS = {
    'petrol_car': 0.192,
    'diesel_car': 0.171,
    'electric_car': 0.053,
    'bike': 0.103,
    'auto': 0.087,
    'metro': 0.041,
    'bus': 0.089,
    'domestic_flight': 0.255,
    'international_flight': 0.195,
}

DIET_BASELINE = {
    'vegan': 1.2,
    'vegetarian': 1.8,
    'omnivore': 2.6,
    'meat_heavy': 3.6,
}

FOOD_FACTORS = {
    'beef': 27.0,
    'lamb': 39.2,
    'pork': 12.1,
    'chicken': 6.9,
    'fish': 13.6,
    'eggs': 4.5,
    'dairy': 3.2,
    'milk': 3.2,
    'rice': 2.7,
    'wheat': 1.4,
    'bread': 1.4,
    'vegetables': 2.0,
    'legumes': 0.9,
    'lentils': 0.9,
    'fruits': 1.1,
    'processed_food': 5.5,
}

NUMERICAL_FEATURES = ['travel_km', 'electricity_kwh', 'household_size']
CATEGORICAL_FEATURES = ['transport_mode', 'diet_type']
FEATURE_COLUMNS = NUMERICAL_FEATURES + CATEGORICAL_FEATURES


def _ensure_dataset() -> pd.DataFrame:
    if DATA_FILE.exists():
        return pd.read_csv(DATA_FILE)
    df = generate_training_data()
    df.to_csv(DATA_FILE, index=False)
    return df


def build_pipeline() -> Pipeline:
    preprocessor = ColumnTransformer(
        transformers=[
            ('num', StandardScaler(), NUMERICAL_FEATURES),
            ('cat', OneHotEncoder(handle_unknown='ignore'), CATEGORICAL_FEATURES),
        ]
    )
    return Pipeline(
        steps=[
            ('preprocessor', preprocessor),
            ('model', RandomForestRegressor(n_estimators=100, random_state=42)),
        ]
    )


def _load_artifact() -> dict | None:
    if not MODEL_FILE.exists():
        return None
    try:
        artifact = joblib.load(MODEL_FILE)
        if artifact.get('sklearn_version') != CURRENT_SKLEARN_VERSION:
            return None
        return artifact
    except Exception:
        return None


def train_model(force: bool = False) -> tuple[Pipeline, float]:
    if not force:
        artifact = _load_artifact()
        if artifact:
            return artifact['pipeline'], artifact['r2_score']

    df = _ensure_dataset()
    X = df[FEATURE_COLUMNS]
    y = df['target_emission_kg']
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    pipeline = build_pipeline()
    pipeline.fit(X_train, y_train)
    predictions = pipeline.predict(X_test)
    score = r2_score(y_test, predictions)
    joblib.dump({'pipeline': pipeline, 'r2_score': score, 'sklearn_version': CURRENT_SKLEARN_VERSION}, MODEL_FILE)
    print(f'Model trained. R2 score: {score:.4f}')
    return pipeline, score


def load_model() -> tuple[Pipeline, float]:
    return train_model(force=False)


def estimate_food_emission(food_items: Iterable[str], diet_type: str) -> float:
    normalized = [item.strip().lower().replace(' ', '_') for item in food_items if item]
    if not normalized:
        return DIET_BASELINE.get(diet_type, 2.0)
    portion_size = 0.133
    emission = 0.0
    for item in normalized:
        emission += FOOD_FACTORS.get(item, 2.5) * portion_size
    return round(emission, 3)


def calculate_breakdown(
    travel_km: float,
    transport_mode: str,
    electricity_kwh: float,
    diet_type: str,
    food_items: Iterable[str],
) -> dict[str, float]:
    travel_factor = TRANSPORT_FACTORS.get(transport_mode, TRANSPORT_FACTORS['petrol_car'])
    travel = round(travel_km * travel_factor, 3)
    electricity = round(electricity_kwh * 0.82, 3)
    food = round(estimate_food_emission(food_items, diet_type), 3)
    return {'travel': travel, 'electricity': electricity, 'food': food}


def predict_emission(payload: dict) -> dict[str, float | dict[str, float]]:
    pipeline, r2 = load_model()
    input_df = pd.DataFrame(
        [
            {
                'travel_km': payload['travel_km'],
                'electricity_kwh': payload['electricity_kwh'],
                'household_size': payload['household_size'],
                'transport_mode': payload['transport_mode'],
                'diet_type': payload['diet_type'],
            }
        ]
    )
    prediction = float(pipeline.predict(input_df)[0])
    breakdown = calculate_breakdown(
        travel_km=payload['travel_km'],
        transport_mode=payload['transport_mode'],
        electricity_kwh=payload['electricity_kwh'],
        diet_type=payload['diet_type'],
        food_items=payload.get('food_items', []),
    )
    return {
        'predicted_emission_kg': round(prediction, 3),
        'breakdown': breakdown,
        'confidence': round(min(0.98, max(0.75, r2)), 2),
    }


if __name__ == '__main__':
    train_model(force=True)
