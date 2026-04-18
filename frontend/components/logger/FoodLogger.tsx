'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DEFAULT_MEAL_PORTION_KG, FOOD_EMISSION_FACTORS, FOOD_OPTIONS } from '@/lib/emissionFactors';
import type { FoodItemName, FoodLog } from '@/types';

export function FoodLogger({ onSave }: { onSave: (entry: FoodLog) => Promise<void> }) {
  const [meal, setMeal] = useState<FoodLog['meal']>('breakfast');
  const [selectedItems, setSelectedItems] = useState<FoodItemName[]>(['vegetables']);
  const [portionKg, setPortionKg] = useState(DEFAULT_MEAL_PORTION_KG.toString());

  async function handleSubmit() {
    const portion = Number(portionKg) || DEFAULT_MEAL_PORTION_KG;
    const splitPortion = portion / selectedItems.length;
    if (!selectedItems.length) {
      toast.error('Choose at least one food item');
      return;
    }
    const items = selectedItems.map((item) => ({ name: item, portionKg: Number(splitPortion.toFixed(2)), emissionKg: Number((FOOD_EMISSION_FACTORS[item] * splitPortion).toFixed(2)) }));
    const totalEmissionKg = Number(items.reduce((sum, item) => sum + item.emissionKg, 0).toFixed(2));
    await onSave({ meal, items, totalEmissionKg, timestamp: new Date().toISOString() });
    setSelectedItems(['vegetables']);
    setPortionKg(DEFAULT_MEAL_PORTION_KG.toString());
  }

  return (
    <Card>
      <CardHeader><CardTitle>Food</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label>Meal type</Label>
          <div className="mt-2 flex flex-wrap gap-2">
            {(['breakfast', 'lunch', 'dinner', 'snacks'] as const).map((item) => (
              <button key={item} type="button" onClick={() => setMeal(item)} className={`rounded-full px-4 py-2 text-sm ${meal === item ? 'bg-emerald-400/15 text-emerald-200' : 'bg-white/5 text-muted-foreground'}`}>
                {item}
              </button>
            ))}
          </div>
        </div>
        <div>
          <Label>Items</Label>
          <div className="mt-2 grid grid-cols-2 gap-2 md:grid-cols-4">
            {FOOD_OPTIONS.map((item) => {
              const active = selectedItems.includes(item);
              return (
                <button key={item} type="button" onClick={() => setSelectedItems((prev) => active ? prev.filter((value) => value !== item) : [...prev, item])} className={`rounded-2xl border px-3 py-3 text-sm capitalize ${active ? 'border-emerald-400 bg-emerald-400/10 text-emerald-100' : 'border-white/10 bg-white/5 text-muted-foreground'}`}>
                  {item.replaceAll('_', ' ')}
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <Label>Total meal weight (kg)</Label>
          <Input type="number" min="0.1" step="0.1" value={portionKg} onChange={(e) => setPortionKg(e.target.value)} />
        </div>
        <Button onClick={handleSubmit}>Save Food Log</Button>
      </CardContent>
    </Card>
  );
}

