export type DietType = 'vegan' | 'vegetarian' | 'omnivore' | 'meat_heavy';
export type TransportMode =
  | 'petrol_car'
  | 'diesel_car'
  | 'electric_car'
  | 'bike'
  | 'auto'
  | 'metro'
  | 'bus'
  | 'domestic_flight'
  | 'international_flight';

export type FoodItemName =
  | 'beef'
  | 'lamb'
  | 'pork'
  | 'chicken'
  | 'fish'
  | 'eggs'
  | 'dairy'
  | 'milk'
  | 'rice'
  | 'wheat'
  | 'bread'
  | 'vegetables'
  | 'legumes'
  | 'lentils'
  | 'fruits'
  | 'processed_food';

export interface UserProfile {
  name: string;
  email: string;
  city: string;
  country: string;
  householdSize: number;
  transportMode: TransportMode;
  electricityKwh: number;
  dietType: DietType;
  targetReduction: number;
  sustainabilityFocus: 'transport' | 'energy' | 'food';
  createdAt?: string;
}

export interface UserStats {
  totalEmissionKg: number;
  currentStreak: number;
  longestStreak: number;
  totalXP: number;
  carbonScore: number;
  carbonSavedKg: number;
  tipsFollowed: number;
  lastLogDate?: string;
}

export interface Badge {
  id: string;
  name: string;
  earnedAt: string;
}

export interface TravelLog {
  mode: TransportMode;
  distanceKm: number;
  emissionKg: number;
  origin?: string;
  destination?: string;
  timestamp: string;
}

export interface ElectricityLog {
  kwh: number;
  appliances: { name: string; hours: number; watts: number }[];
  emissionKg: number;
  timestamp: string;
}

export interface FoodLog {
  meal: 'breakfast' | 'lunch' | 'dinner' | 'snacks';
  items: { name: FoodItemName; portionKg: number; emissionKg: number }[];
  totalEmissionKg: number;
  timestamp: string;
}

export interface Recommendation {
  category: string;
  action: string;
  current_emission?: number;
  alternative_emission?: number;
  savings_kg_day: number;
  savings_kg_month: number;
  savings_kg_year?: number;
  impact: 'high' | 'medium' | 'low';
  difficulty?: 'easy' | 'moderate' | 'hard';
  priority_score?: number;
  category_share_pct?: number;
  why_this_matters?: string;
  action_plan?: string[];
  timeframe?: string;
  tip: string;
  following?: boolean;
}

export interface DailySummary {
  totalKg: number;
  travelKg: number;
  electricityKg: number;
  foodKg: number;
  score: number;
  recommendations: Recommendation[];
}

export interface DailyLogDocument {
  travel: TravelLog[];
  electricity: ElectricityLog[];
  food: FoodLog[];
  summary: DailySummary;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  carbonScore: number;
  totalReductionPct: number;
  city: string;
  weeklyEmissionKg: number;
  updatedAt: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  targetCategory: 'travel' | 'energy' | 'food';
  xpReward: number;
  joined?: boolean;
  completed?: boolean;
  progress?: number;
}

