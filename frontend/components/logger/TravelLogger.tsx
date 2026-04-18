'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TRANSPORT_EMISSION_FACTORS, TRANSPORT_OPTIONS } from '@/lib/emissionFactors';
import type { TravelLog, TransportMode } from '@/types';

export function TravelLogger({ onSave }: { onSave: (entry: TravelLog) => Promise<void> }) {
  const [distance, setDistance] = useState(0);

const handleFetchDistance = async () => {
  try {
    const res = await fetch("http://127.0.0.1:8000/travel", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: origin,
        to: destination,
        fuel: "petrol",
        mileage: 15
      })
    });

    const data = await res.json();

    setDistance(data.distance_km || 0);

  } catch (err) {
    console.error("Map fetch error:", err);
  }
};
  const [mode, setMode] = useState<TransportMode>('petrol_car');
  const [distanceKm, setDistanceKm] = useState('');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [loading, setLoading] = useState(false);

  async function fetchDistance() {
    if (!origin || !destination) return;
    try {
      setLoading(true);
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
      const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${encodeURIComponent(origin)}&destinations=${encodeURIComponent(destination)}&key=${apiKey}&units=metric`;
      const response = await fetch(url);
      const data = await response.json();
      const meters = data.rows?.[0]?.elements?.[0]?.distance?.value;
      if (!meters) throw new Error('No route found');
      setDistanceKm((meters / 1000).toFixed(1));
      toast.success('Distance fetched from Google Maps');
    } catch {
      toast.error('Could not fetch distance, please enter it manually');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit() {
    const km = Number(distanceKm);
    if (!km) {
      toast.error('Enter travel distance in km');
      return;
    }
    const emissionKg = Number((km * TRANSPORT_EMISSION_FACTORS[mode]).toFixed(2));
    await onSave({ mode, distanceKm: km, emissionKg, origin, destination, timestamp: new Date().toISOString() });
    setDistanceKm('');
    setOrigin('');
    setDestination('');
  }

  return (
    <Card>
      <CardHeader><CardTitle>Travel</CardTitle></CardHeader>
      <CardContent className="grid gap-4">
        <div>
          <Label>Transport mode</Label>
          <div className="mt-2 grid grid-cols-2 gap-2 md:grid-cols-3">
            {TRANSPORT_OPTIONS.map((item) => (
              <button key={item} type="button" onClick={() => setMode(item)} className={`rounded-2xl border px-3 py-3 text-sm capitalize ${mode === item ? 'border-emerald-400 bg-emerald-400/10 text-emerald-200' : 'border-white/10 bg-white/5 text-muted-foreground'}`}>
                {item.replaceAll('_', ' ')}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Label>Origin</Label>
            <Input value={origin} onChange={(e) => setOrigin(e.target.value)} placeholder="Pune Station" />
          </div>
          <div>
            <Label>Destination</Label>
            <Input value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="PVPIT, Bavdhan" />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-[1fr_auto]">
          <div>
            <Label>Distance (km)</Label>
            <Input type="number" min="0" step="0.1" value={distanceKm} onChange={(e) => setDistanceKm(e.target.value)} placeholder="15" />
          </div>
          <button onClick={handleFetchDistance}>
            Fetch via Maps
          </button>
        </div>
        <Button onClick={handleSubmit}>Save Travel Log</Button>
      </CardContent>
    </Card>
  );
}

