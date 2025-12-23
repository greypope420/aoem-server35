import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Building } from 'lucide-react';

export default function ConstructionCalculator() {
  const [currentLevel, setCurrentLevel] = useState('1');
  const [targetLevel, setTargetLevel] = useState('10');
  const [buildingType, setBuildingType] = useState('barracks');
  const [result, setResult] = useState<{ 
    wood: number; 
    stone: number; 
    gold: number; 
    time: string;
  } | null>(null);

  const calculateConstruction = () => {
    const current = parseInt(currentLevel) || 1;
    const target = parseInt(targetLevel) || 1;

    if (target <= current) {
      setResult({ wood: 0, stone: 0, gold: 0, time: '0h 0m' });
      return;
    }

    const baseCosts = {
      barracks: { wood: 200, stone: 100, gold: 500, time: 300 },
      archery: { wood: 150, stone: 150, gold: 600, time: 360 },
      stable: { wood: 250, stone: 150, gold: 800, time: 480 },
      workshop: { wood: 300, stone: 200, gold: 1000, time: 600 },
      wall: { wood: 100, stone: 400, gold: 300, time: 240 }
    };

    const costs = baseCosts[buildingType as keyof typeof baseCosts] || baseCosts.barracks;

    let totalWood = 0;
    let totalStone = 0;
    let totalGold = 0;
    let totalTime = 0;

    for (let level = current; level < target; level++) {
      const multiplier = Math.pow(1.5, level - 1);
      totalWood += Math.round(costs.wood * multiplier);
      totalStone += Math.round(costs.stone * multiplier);
      totalGold += Math.round(costs.gold * multiplier);
      totalTime += Math.round(costs.time * multiplier);
    }

    const hours = Math.floor(totalTime / 3600);
    const minutes = Math.floor((totalTime % 3600) / 60);
    const timeString = `${hours}h ${minutes}m`;

    setResult({
      wood: totalWood,
      stone: totalStone,
      gold: totalGold,
      time: timeString
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building className="h-5 w-5" />
          Construction Calculator
        </CardTitle>
        <CardDescription>
          Calculate building upgrade costs and time requirements
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="constructionCurrentLevel">Current Level</Label>
            <Input
              id="constructionCurrentLevel"
              type="number"
              value={currentLevel}
              onChange={(e) => setCurrentLevel(e.target.value)}
              placeholder="1"
              min="1"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="constructionTargetLevel">Target Level</Label>
            <Input
              id="constructionTargetLevel"
              type="number"
              value={targetLevel}
              onChange={(e) => setTargetLevel(e.target.value)}
              placeholder="10"
              min="1"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="buildingType">Building Type</Label>
            <Select value={buildingType} onValueChange={setBuildingType}>
              <SelectTrigger id="buildingType">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="barracks">Barracks</SelectItem>
                <SelectItem value="archery">Archery Range</SelectItem>
                <SelectItem value="stable">Stable</SelectItem>
                <SelectItem value="workshop">Workshop</SelectItem>
                <SelectItem value="wall">Wall</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button onClick={calculateConstruction} className="w-full">
          Calculate Construction Cost
        </Button>

        {result && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
              <p className="text-sm text-muted-foreground mb-1">Wood:</p>
              <p className="text-xl font-bold text-primary">{result.wood.toLocaleString()}</p>
            </div>
            <div className="p-4 bg-secondary/10 rounded-lg border border-secondary/20">
              <p className="text-sm text-muted-foreground mb-1">Stone:</p>
              <p className="text-xl font-bold">{result.stone.toLocaleString()}</p>
            </div>
            <div className="p-4 bg-accent/10 rounded-lg border border-accent/20">
              <p className="text-sm text-muted-foreground mb-1">Gold:</p>
              <p className="text-xl font-bold text-accent">{result.gold.toLocaleString()}</p>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg border">
              <p className="text-sm text-muted-foreground mb-1">Time:</p>
              <p className="text-xl font-bold">{result.time}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
