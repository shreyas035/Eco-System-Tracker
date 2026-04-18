import { DietType, FoodItemName, TransportMode } from '@/types';

export const TRANSPORT_EMISSION_FACTORS: Record<TransportMode, number> = {
  petrol_car: 0.192,
  diesel_car: 0.171,
  electric_car: 0.053,
  bike: 0.103,
  auto: 0.087,
  metro: 0.041,
  bus: 0.089,
  domestic_flight: 0.255,
  international_flight: 0.195,
};

export const ELECTRICITY_EMISSION_FACTOR = 0.82;

export const APPLIANCE_PRESETS = [
  { name: 'AC', watts: 1.5 },
  { name: 'Washing Machine', watts: 0.5 },
  { name: 'Refrigerator', watts: 0.15 },
  { name: 'TV', watts: 0.1 },
  { name: 'Laptop', watts: 0.05 },
  { name: 'Lights', watts: 0.01 },
];

export const FOOD_EMISSION_FACTORS: Record<FoodItemName, number> = {
  beef: 27.0,
  lamb: 39.2,
  pork: 12.1,
  chicken: 6.9,
  fish: 13.6,
  eggs: 4.5,
  dairy: 3.2,
  milk: 3.2,
  rice: 2.7,
  wheat: 1.4,
  bread: 1.4,
  vegetables: 2.0,
  legumes: 0.9,
  lentils: 0.9,
  fruits: 1.1,
  processed_food: 5.5,
};

export const DEFAULT_MEAL_PORTION_KG = 0.4;

export const DIET_OPTIONS: DietType[] = ['vegan', 'vegetarian', 'omnivore', 'meat_heavy'];
export const TRANSPORT_OPTIONS: TransportMode[] = [
  'petrol_car',
  'diesel_car',
  'electric_car',
  'bike',
  'auto',
  'metro',
  'bus',
  'domestic_flight',
  'international_flight',
];

export const FOOD_OPTIONS = Object.keys(FOOD_EMISSION_FACTORS) as FoodItemName[];

export const SCORE_BANDS = [
  { min: 80, label: 'Eco Hero', color: 'text-emerald-300' },
  { min: 60, label: 'Eco Aware', color: 'text-teal-300' },
  { min: 40, label: 'Average', color: 'text-yellow-300' },
  { min: 20, label: 'High Emitter', color: 'text-orange-300' },
  { min: 0, label: 'Critical', color: 'text-red-300' },
];

