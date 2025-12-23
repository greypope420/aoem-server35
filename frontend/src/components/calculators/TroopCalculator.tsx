import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users } from 'lucide-react';

export default function TroopCalculator() {
  const [troopCount, setTroopCount] = useState('100');
  const [troopType, setTroopType] = useState('infantry');
  const [troopTier, setTroopTier] = useState('1');
  const [result, setResult] = useState<{ food: number; wood: number; time: string } | null>(null);

  const calculateTroops = () => {
    const count = parseInt(troopCount) || 0;
    const tier = parseInt(troopTier) || 1;

    const baseCosts = {
      infantry: { food: 50, wood: 20, time: 30 },
      cavalry: { food: 80, wood: 40, time: 60 },
      archer: { food: 40, wood: 60, time: 45 },
      siege: { food: 100, wood: 150, time: 120 }
    };

    const costs = baseCosts[troopType as keyof typeof baseCosts] || baseCosts.infantry;
    const tierMultiplier = Math.pow(1.5, tier - 1);

    const totalFood = Math.round(costs.food * count * tierMultiplier);
    const totalWood = Math.round(costs.wood * count * tierMultiplier);
    const totalSeconds = Math.round(costs.time * count * tierMultiplier);

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const timeString = hours > 0 
      ? `${hours}h ${minutes}m`
      : `${minutes}m`;

    setResult({
      food: totalFood,
      wood: totalWood,
      time: timeString
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Troop Calculator
        </CardTitle>
        <CardDescription>
          Calculate troop training costs and time requirements
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="troopCount">Number of Troops</Label>
            <Input
              id="troopCount"
              type="number"
              value={troopCount}
              onChange={(e) => setTroopCount(e.target.value)}
              placeholder="100"
              min="1"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="troopType">Troop Type</Label>
            <Select value={troopType} onValueChange={setTroopType}>
              <SelectTrigger id="troopType">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="infantry">Infantry</SelectItem>
                <SelectItem value="cavalry">Cavalry</SelectItem>
                <SelectItem value="archer">Archer</SelectItem>
                <SelectItem value="siege">Siege</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="troopTier">Troop Tier</Label>
            <Select value={troopTier} onValueChange={setTroopTier}>
              <SelectTrigger id="troopTier">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Tier 1</SelectItem>
                <SelectItem value="2">Tier 2</SelectItem>
                <SelectItem value="3">Tier 3</SelectItem>
                <SelectItem value="4">Tier 4</SelectItem>
                <SelectItem value="5">Tier 5</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button onClick={calculateTroops} className="w-full">
          Calculate Training Cost
        </Button>

        {result && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
              <p className="text-sm text-muted-foreground mb-1">Food Required:</p>
              <p className="text-2xl font-bold text-primary">{result.food.toLocaleString()}</p>
            </div>
            <div className="p-4 bg-secondary/10 rounded-lg border border-secondary/20">
              <p className="text-sm text-muted-foreground mb-1">Wood Required:</p>
              <p className="text-2xl font-bold">{result.wood.toLocaleString()}</p>
            </div>
            <div className="p-4 bg-accent/10 rounded-lg border border-accent/20">
              <p className="text-sm text-muted-foreground mb-1">Training Time:</p>
              <p className="text-2xl font-bold text-accent">{result.time}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
