'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { APPLIANCE_PRESETS, ELECTRICITY_EMISSION_FACTOR } from '@/lib/emissionFactors';
import type { ElectricityLog } from '@/types';

export function ElectricityLogger({ onSave }: { onSave: (entry: ElectricityLog) => Promise<void> }) {
  const [manualKwh, setManualKwh] = useState('');
  const [hours, setHours] = useState<Record<string, string>>({});

  const estimatedKwh = useMemo(
    () =>
      APPLIANCE_PRESETS.reduce((sum, appliance) => sum + Number(hours[appliance.name] || 0) * appliance.watts, 0),
    [hours]
  );

  async function handleSubmit() {
    const kwh = Number(manualKwh) || Number(estimatedKwh.toFixed(2));
    if (!kwh) {
      toast.error('Enter kWh or appliance usage hours');
      return;
    }
    const appliances = APPLIANCE_PRESETS.filter((appliance) => Number(hours[appliance.name] || 0) > 0).map((appliance) => ({ name: appliance.name, hours: Number(hours[appliance.name]), watts: appliance.watts }));
    await onSave({ kwh, appliances, emissionKg: Number((kwh * ELECTRICITY_EMISSION_FACTOR).toFixed(2)), timestamp: new Date().toISOString() });
    setManualKwh('');
    setHours({});
  }

  return (
    <Card>
      <CardHeader><CardTitle>Electricity</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label>Units consumed (kWh)</Label>
          <Input type="number" min="0" step="0.1" value={manualKwh} onChange={(e) => setManualKwh(e.target.value)} placeholder="8.5" />
        </div>
        <div>
          <Label>Or estimate from appliance usage</Label>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {APPLIANCE_PRESETS.map((appliance) => (
              <div key={appliance.name} className="rounded-[22px] border border-white/10 bg-white/5 p-4">
                <p className="font-medium">{appliance.name}</p>
                <p className="text-xs text-muted-foreground">{appliance.watts} kW</p>
                <Input className="mt-3" type="number" min="0" step="0.5" value={hours[appliance.name] ?? ''} onChange={(e) => setHours((prev) => ({ ...prev, [appliance.name]: e.target.value }))} placeholder="Hours used" />
              </div>
            ))}
          </div>
        </div>
        <p className="text-sm text-emerald-200">Estimated load: {estimatedKwh.toFixed(2)} kWh</p>
        <Button onClick={handleSubmit}>Save Electricity Log</Button>
      </CardContent>
    </Card>
  );
}

