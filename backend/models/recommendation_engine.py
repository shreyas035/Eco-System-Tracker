from __future__ import annotations

from dataclasses import dataclass, asdict
import json
import os
import re

import numpy as np
from dotenv import load_dotenv
from openai import OpenAI
from sklearn.cluster import KMeans

from models.emission_predictor import TRANSPORT_FACTORS

load_dotenv()

TRANSPORT_ALTERNATIVES = {
    'petrol_car': ('metro', 0.041, 'Switch to metro for your primary commute', 'easy'),
    'diesel_car': ('bus', 0.089, 'Replace diesel car trips with bus rides', 'moderate'),
    'electric_car': ('metro', 0.041, 'Reserve your EV for essential trips and use metro more often', 'moderate'),
    'bike': ('metro', 0.041, 'Avoid fuel-based two-wheeler trips by using metro on longer routes', 'moderate'),
    'auto': ('bus', 0.089, 'Swap auto-rickshaw trips for bus routes where available', 'easy'),
    'bus': ('metro', 0.041, 'Shift your busiest bus trips onto metro corridors', 'moderate'),
    'metro': ('metro', 0.041, 'Double down on public transit and remove the remaining private trips', 'easy'),
    'domestic_flight': ('metro', 0.041, 'Replace short-haul flights with rail or consolidated travel', 'hard'),
    'international_flight': ('metro', 0.041, 'Reduce long-haul flying by consolidating international travel', 'hard'),
}

FOOD_SWAPS = {
    'meat_heavy': ('Replace 2 meat-heavy meals with plant-based meals', 1.8, 'moderate'),
    'omnivore': ('Make one daily meal vegetarian', 1.0, 'easy'),
    'vegetarian': ('Reduce dairy-heavy meals and choose lentils more often', 0.5, 'easy'),
    'vegan': ('Choose local seasonal produce and reduce packaged foods', 0.3, 'easy'),
}

ENERGY_ACTIONS = [
    ('Set AC 1°C higher and cut runtime by 2 hours', 0.9, 'easy'),
    ('Run washing machine only on full loads', 0.4, 'easy'),
    ('Replace evening bulbs with LEDs', 0.3, 'easy'),
    ('Move refrigerator and AC to energy-efficient settings', 0.25, 'moderate'),
]

CHALLENGE_LIBRARY = [
    'Go car-free for 3 days this week',
    'Keep your daily footprint below your 7-day average for 5 days',
    'Have a plant-based lunch every day this week',
]


@dataclass
class Recommendation:
    category: str
    action: str
    current_emission: float
    alternative_emission: float
    savings_kg_day: float
    savings_kg_month: float
    savings_kg_year: float
    impact: str
    difficulty: str
    priority_score: float
    category_share_pct: float
    why_this_matters: str
    action_plan: list[str]
    timeframe: str
    tip: str


class RecommendationEngine:
    def __init__(self) -> None:
        self.model = KMeans(n_clusters=3, random_state=42, n_init=10)
        api_key = os.getenv('OPENROUTER_API_KEY')
        self.openrouter_model = os.getenv('OPENROUTER_MODEL', 'openai/gpt-4o-mini')
        self.client = OpenAI(api_key=api_key, base_url='https://openrouter.ai/api/v1') if api_key else None

        training = np.array(
            [
                [2.0, 3.0, 1.5],
                [5.0, 4.0, 2.5],
                [8.0, 6.0, 3.5],
                [1.2, 2.2, 1.0],
                [6.8, 5.0, 2.8],
                [3.4, 1.5, 2.0],
            ]
        )
        self.model.fit(training)

    def _impact(self, savings: float) -> str:
        if savings >= 1.5:
            return 'high'
        if savings >= 0.7:
            return 'medium'
        return 'low'

    def _priority(self, savings: float, category_share_pct: float, difficulty: str) -> float:
        difficulty_weight = {'easy': 1.15, 'moderate': 1.0, 'hard': 0.8}[difficulty]
        return round((savings * 45 + category_share_pct * 0.55) * difficulty_weight, 1)

    def _share(self, value: float, total: float) -> float:
        if total <= 0:
            return 0.0
        return round((value / total) * 100, 1)

    def _coach_plan(self, category: str, action: str) -> list[str]:
        if category == 'travel':
            return [
                'Identify the 3 highest-frequency trips this week.',
                f'Apply this change first: {action}.',
                'Track how many private-vehicle trips you replaced over 7 days.',
            ]
        if category == 'energy':
            return [
                'Target the appliance or habit creating the highest load first.',
                f'Implement this immediately: {action}.',
                'Review your electricity entries after 3 days and compare the drop.',
            ]
        if category == 'food':
            return [
                'Start with one repeatable meal swap instead of changing every meal.',
                f'Adopt this food change: {action}.',
                'Repeat the same lower-carbon meal choice for at least 5 days.',
            ]
        return [
            'Focus on the single largest emitting category first.',
            f'Run this action for one week: {action}.',
            'Compare your next 7-day average against today.',
        ]

    def generate(self, payload: dict) -> list[dict]:
        breakdown = payload['breakdown']
        total_emission = max(0.001, float(payload.get('daily_emission_kg') or sum(breakdown.values())))
        clusters = self.model.predict([[breakdown['travel'], breakdown['electricity'], breakdown['food']]])
        cluster = int(clusters[0])
        recs: list[Recommendation] = []

        mode = payload.get('transport_mode', 'petrol_car')
        travel_km = float(payload.get('travel_km', 0))

        if travel_km > 0:
            alt_mode, alt_factor, action, difficulty = TRANSPORT_ALTERNATIVES.get(mode, TRANSPORT_ALTERNATIVES['petrol_car'])
            current_factor = TRANSPORT_FACTORS.get(mode, TRANSPORT_FACTORS['petrol_car'])
            current_emission = round(current_factor * travel_km, 2)
            alternative_emission = round(alt_factor * travel_km, 2)
            savings = max(0.0, round(current_emission - alternative_emission, 2))
            share = self._share(breakdown.get('travel', current_emission), total_emission)
            recs.append(
                Recommendation(
                    category='travel',
                    action=action,
                    current_emission=current_emission,
                    alternative_emission=alternative_emission,
                    savings_kg_day=savings,
                    savings_kg_month=round(savings * 30, 1),
                    savings_kg_year=round(savings * 365, 1),
                    impact=self._impact(savings),
                    difficulty=difficulty,
                    priority_score=self._priority(savings, share, difficulty),
                    category_share_pct=share,
                    why_this_matters=f'Travel is contributing {share}% of today\'s footprint, so changing commute behavior gives the fastest reduction.',
                    action_plan=self._coach_plan('travel', action),
                    timeframe='Start tomorrow and review after 7 days.',
                    tip=f'Your current {travel_km:.0f} km {mode.replace("_", " ")} travel emits about {current_emission} kg CO2. Moving that same distance to {alt_mode.replace("_", " ")} cuts it to roughly {alternative_emission} kg.',
                )
            )

        electricity = round(float(breakdown.get('electricity', 0)), 2)
        energy_share = self._share(electricity, total_emission)
        for action, savings, difficulty in ENERGY_ACTIONS[:2 if electricity < 3 else 3]:
            recs.append(
                Recommendation(
                    category='energy',
                    action=action,
                    current_emission=electricity,
                    alternative_emission=max(0.0, round(electricity - savings, 2)),
                    savings_kg_day=round(savings, 2),
                    savings_kg_month=round(savings * 30, 1),
                    savings_kg_year=round(savings * 365, 1),
                    impact=self._impact(savings),
                    difficulty=difficulty,
                    priority_score=self._priority(savings, energy_share, difficulty),
                    category_share_pct=energy_share,
                    why_this_matters=f'Energy is adding {electricity} kg CO2 today. Tightening appliance efficiency gives dependable daily savings.',
                    action_plan=self._coach_plan('energy', action),
                    timeframe='Apply this tonight and compare your next 3 electricity logs.',
                    tip=f'If you follow this change consistently, your electricity footprint can drop from about {electricity} kg to {max(0.0, round(electricity - savings, 2))} kg on similar days.',
                )
            )

        food_emission = round(float(breakdown.get('food', 0)), 2)
        food_action, food_savings, difficulty = FOOD_SWAPS.get(payload.get('diet_type', 'omnivore'), FOOD_SWAPS['omnivore'])
        food_share = self._share(food_emission, total_emission)
        recs.append(
            Recommendation(
                category='food',
                action=food_action,
                current_emission=food_emission,
                alternative_emission=max(0.0, round(food_emission - food_savings, 2)),
                savings_kg_day=round(food_savings, 2),
                savings_kg_month=round(food_savings * 30, 1),
                savings_kg_year=round(food_savings * 365, 1),
                impact=self._impact(food_savings),
                difficulty=difficulty,
                priority_score=self._priority(food_savings, food_share, difficulty),
                category_share_pct=food_share,
                why_this_matters=f'Food is {food_share}% of today\'s footprint. Repeating one lower-carbon meal swap is easier to sustain than changing your entire diet at once.',
                action_plan=self._coach_plan('food', food_action),
                timeframe='Repeat for 5 lunches or dinners this week.',
                tip=f'Your food choices added about {food_emission} kg CO2 today. This swap can bring it down to roughly {max(0.0, round(food_emission - food_savings, 2))} kg on similar days.',
            )
        )

        history_avg = float(payload.get('history_avg_7day', 0))
        if history_avg and payload.get('daily_emission_kg', 0) > history_avg:
            savings = round(payload['daily_emission_kg'] - history_avg, 2)
            share = self._share(savings, total_emission)
            recs.append(
                Recommendation(
                    category='habits',
                    action='Bring tomorrow below your 7-day average',
                    current_emission=round(float(payload['daily_emission_kg']), 2),
                    alternative_emission=round(history_avg, 2),
                    savings_kg_day=savings,
                    savings_kg_month=round(savings * 20, 1),
                    savings_kg_year=round(savings * 240, 1),
                    impact=self._impact(savings),
                    difficulty='moderate',
                    priority_score=self._priority(savings, share, 'moderate'),
                    category_share_pct=share,
                    why_this_matters='Today is running above your own recent baseline, which means your next best win is reducing one high-emission habit immediately.',
                    action_plan=self._coach_plan('habits', 'Bring tomorrow below your 7-day average'),
                    timeframe='Reset in the next 24 hours.',
                    tip='Use today as a signal, not a failure. Focus on your biggest category first and beat your current 7-day average tomorrow.',
                )
            )

        challenge_savings = round(0.6 + (cluster * 0.2), 2)
        recs.append(
            Recommendation(
                category='challenge',
                action=CHALLENGE_LIBRARY[cluster],
                current_emission=round(float(payload.get('daily_emission_kg', total_emission)), 2),
                alternative_emission=max(0.0, round(total_emission - challenge_savings, 2)),
                savings_kg_day=challenge_savings,
                savings_kg_month=round((18 + (cluster * 6)), 1),
                savings_kg_year=round(challenge_savings * 180, 1),
                impact='medium',
                difficulty='moderate',
                priority_score=self._priority(challenge_savings, 25.0, 'moderate'),
                category_share_pct=25.0,
                why_this_matters='Short-term challenges create measurable behavior change and help the lower-carbon choice become routine.',
                action_plan=['Commit to the challenge publicly inside the app.', 'Track it daily for the next week.', 'Convert the challenge into a repeatable habit if the emissions drop.'],
                timeframe='Run it for the next 7 days.',
                tip='Treat this as your weekly carbon-cut sprint. The goal is to create one habit that lowers your baseline, not just one good day.',
            )
        )

        sorted_recs = [asdict(item) for item in sorted(recs, key=lambda x: x.priority_score, reverse=True)[:5]]
        return self._polish_with_llm(sorted_recs, payload)

    def _extract_json(self, content: str) -> list[dict] | None:
        try:
            parsed = json.loads(content)
            return parsed if isinstance(parsed, list) else None
        except json.JSONDecodeError:
            match = re.search(r'```json\s*(\[.*\])\s*```', content, re.DOTALL)
            if not match:
                match = re.search(r'(\[.*\])', content, re.DOTALL)
            if not match:
                return None
            try:
                parsed = json.loads(match.group(1))
                return parsed if isinstance(parsed, list) else None
            except json.JSONDecodeError:
                return None

    def _polish_with_llm(self, recommendations: list[dict], payload: dict) -> list[dict]:
        if not self.client:
            return recommendations

        try:
            prompt = (
                'Rewrite the tip and why_this_matters fields into stronger full-fledged carbon coaching. '
                'Return only a valid JSON array. Keep category, action, current_emission, alternative_emission, savings_kg_day, savings_kg_month, savings_kg_year, impact, difficulty, priority_score, category_share_pct, action_plan, and timeframe unchanged. '
                'Make the coaching specific, serious, and motivating based on the user\'s actual footprint breakdown and recent pattern. '
                f'User context: {payload}. Recommendations: {recommendations}'
            )

            response = self.client.chat.completions.create(
                model=self.openrouter_model,
                messages=[
                    {
                        'role': 'system',
                        'content': 'You are an expert carbon reduction coach. Return only valid JSON and keep every field except tip and why_this_matters unchanged.',
                    },
                    {
                        'role': 'user',
                        'content': prompt,
                    },
                ],
                temperature=0.45,
                max_tokens=1200,
            )

            content = response.choices[0].message.content or ''
            parsed = self._extract_json(content)
            if parsed:
                return parsed
        except Exception:
            return recommendations

        return recommendations


engine = RecommendationEngine()
