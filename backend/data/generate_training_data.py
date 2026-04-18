from __future__ import annotations

from pathlib import Path

import numpy as np
import pandas as pd

TRANSPORT_WEIGHTS = {
    'petrol_car': 0.40,
    'bike': 0.20,
    'bus': 0.15,
    'metro': 0.10,
    'electric_car': 0.08,
    'auto': 0.05,
    'flight': 0.02,
}

TRANSPORT_FACTORS = {
    'petrol_car': 0.192,
    'bike': 0.103,
    'bus': 0.089,
    'metro': 0.041,
    'electric_car': 0.053,
    'auto': 0.087,
    'flight': 0.255,
}

DIET_WEIGHTS = {
    'omnivore': 0.45,
    'vegetarian': 0.30,
    'vegan': 0.15,
    'meat_heavy': 0.10,
}

DIET_EMISSION = {
    'omnivore': 2.6,
    'vegetarian': 1.8,
    'vegan': 1.2,
    'meat_heavy': 3.6,
}

FOOD_OPTIONS = {
    'omnivore': ['chicken', 'rice', 'vegetables', 'eggs'],
    'vegetarian': ['rice', 'vegetables', 'dairy', 'legumes'],
    'vegan': ['legumes', 'vegetables', 'fruits', 'rice'],
    'meat_heavy': ['beef', 'chicken', 'processed_food', 'rice'],
}

OUTPUT_FILE = Path(__file__).resolve().parent / 'synthetic_emissions.csv'


def generate_training_data(samples: int = 10_000, seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    transport_modes = list(TRANSPORT_WEIGHTS.keys())
    transport_probs = list(TRANSPORT_WEIGHTS.values())
    diet_types = list(DIET_WEIGHTS.keys())
    diet_probs = list(DIET_WEIGHTS.values())

    travel_km = np.clip(rng.normal(20, 15, samples), 0, 200).round(2)
    electricity_kwh = np.clip(rng.normal(8, 4, samples), 0, 30).round(2)
    household_size = rng.integers(1, 6, samples)
    transport_mode = rng.choice(transport_modes, size=samples, p=transport_probs)
    diet_type = rng.choice(diet_types, size=samples, p=diet_probs)

    food_items = [','.join(FOOD_OPTIONS[diet]) for diet in diet_type]
    travel_emission = np.array([km * TRANSPORT_FACTORS[mode] for km, mode in zip(travel_km, transport_mode)])
    electricity_emission = electricity_kwh * 0.82
    food_emission = np.array([DIET_EMISSION[diet] + rng.normal(0, 0.15) for diet in diet_type])
    label = (travel_emission + electricity_emission + food_emission).round(3)

    df = pd.DataFrame(
        {
            'travel_km': travel_km,
            'transport_mode': transport_mode,
            'electricity_kwh': electricity_kwh,
            'diet_type': diet_type,
            'food_items': food_items,
            'household_size': household_size,
            'target_emission_kg': label,
        }
    )
    return df


if __name__ == '__main__':
    dataframe = generate_training_data()
    dataframe.to_csv(OUTPUT_FILE, index=False)
    print(f'Synthetic training data saved to {OUTPUT_FILE}')

