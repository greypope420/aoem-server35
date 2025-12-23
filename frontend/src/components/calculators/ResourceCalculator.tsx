import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Coins } from 'lucide-react';

export default function ResourceCalculator() {
  const [productionRate, setProductionRate] = useState('100');
  const [hours, setHours] = useState('24');
  const [bonusPercent, setBonusPercent] = useState('0');
  const [storageCapacity, setStorageCapacity] = useState('10000');
  const [result, setResult] = useState<{ total: number; timeToFull: string; overflow: number } | null>(null);

  const calculateResources = () => {
    const rate = parseFloat(productionRate) || 0;
    const time = parseFloat(hours) || 0;
    const bonus = parseFloat(bonusPercent) || 0;
    const capacity = parseFloat(storageCapacity) || 0;

    const effectiveRate = rate * (1 + bonus / 100);
    const totalProduced = effectiveRate * time;
    const overflow = Math.max(0, totalProduced - capacity);
    const actualStored = Math.min(totalProduced, capacity);

    const timeToFull = capacity / effectiveRate;
    const fullHours = Math.floor(timeToFull);
    const fullMinutes = Math.floor((timeToFull % 1) * 60);
    const timeString = `${fullHours}h ${fullMinutes}m`;

    setResult({
      total: Math.round(actualStored),
      timeToFull: timeString,
      overflow: Math.round(overflow)
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Coins className="h-5 w-5" />
          Resource Calculator
        </CardTitle>
        <CardDescription>
          Calculate resource production rates and storage capacity
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="productionRate">Production Rate (per hour)</Label>
            <Input
              id="productionRate"
              type="number"
              value={productionRate}
              onChange={(e) => setProductionRate(e.target.value)}
              placeholder="100"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="hours">Time Period (hours)</Label>
            <Input
              id="hours"
              type="number"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              placeholder="24"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="bonusPercent">Production Bonus (%)</Label>
            <Input
              id="bonusPercent"
              type="number"
              value={bonusPercent}
              onChange={(e) => setBonusPercent(e.target.value)}
              placeholder="0"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="storageCapacity">Storage Capacity</Label>
            <Input
              id="storageCapacity"
              type="number"
              value={storageCapacity}
              onChange={(e) => setStorageCapacity(e.target.value)}
              placeholder="10000"
            />
          </div>
        </div>

        <Button onClick={calculateResources} className="w-full">
          Calculate Production
        </Button>

        {result && (
          <div className="space-y-3">
            <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
              <p className="text-sm text-muted-foreground mb-1">Total Resources Stored:</p>
              <p className="text-3xl font-bold text-primary">{result.total.toLocaleString()}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-4 bg-secondary/10 rounded-lg border border-secondary/20">
                <p className="text-sm text-muted-foreground mb-1">Time to Full Storage:</p>
                <p className="text-xl font-semibold">{result.timeToFull}</p>
              </div>
              {result.overflow > 0 && (
                <div className="p-4 bg-destructive/10 rounded-lg border border-destructive/20">
                  <p className="text-sm text-muted-foreground mb-1">Overflow (Lost):</p>
                  <p className="text-xl font-semibold text-destructive">{result.overflow.toLocaleString()}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
