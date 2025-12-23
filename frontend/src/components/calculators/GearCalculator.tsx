import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Shield } from 'lucide-react';

export default function GearCalculator() {
  const [currentLevel, setCurrentLevel] = useState('1');
  const [targetLevel, setTargetLevel] = useState('10');
  const [gearRarity, setGearRarity] = useState('common');
  const [result, setResult] = useState<{ materials: number; gold: number; statIncrease: number } | null>(null);

  const calculateGear = () => {
    const current = parseInt(currentLevel) || 1;
    const target = parseInt(targetLevel) || 1;

    if (target <= current) {
      setResult({ materials: 0, gold: 0, statIncrease: 0 });
      return;
    }

    const rarityMultiplier = {
      common: 1,
      uncommon: 2,
      rare: 4,
      epic: 8,
      legendary: 16
    }[gearRarity] || 1;

    let totalMaterials = 0;
    let totalGold = 0;
    let statIncrease = 0;

    for (let level = current; level < target; level++) {
      const baseMaterials = Math.floor(10 * Math.pow(1.3, level - 1));
      const baseGold = Math.floor(100 * Math.pow(1.4, level - 1));
      totalMaterials += baseMaterials * rarityMultiplier;
      totalGold += baseGold * rarityMultiplier;
      statIncrease += Math.floor(5 * rarityMultiplier * (1 + level * 0.1));
    }

    setResult({
      materials: Math.round(totalMaterials),
      gold: Math.round(totalGold),
      statIncrease: Math.round(statIncrease)
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Gear Calculator
        </CardTitle>
        <CardDescription>
          Calculate equipment upgrade costs and stat improvements
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="gearCurrentLevel">Current Level</Label>
            <Input
              id="gearCurrentLevel"
              type="number"
              value={currentLevel}
              onChange={(e) => setCurrentLevel(e.target.value)}
              placeholder="1"
              min="1"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="gearTargetLevel">Target Level</Label>
            <Input
              id="gearTargetLevel"
              type="number"
              value={targetLevel}
              onChange={(e) => setTargetLevel(e.target.value)}
              placeholder="10"
              min="1"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="gearRarity">Gear Rarity</Label>
            <Select value={gearRarity} onValueChange={setGearRarity}>
              <SelectTrigger id="gearRarity">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="common">Common</SelectItem>
                <SelectItem value="uncommon">Uncommon</SelectItem>
                <SelectItem value="rare">Rare</SelectItem>
                <SelectItem value="epic">Epic</SelectItem>
                <SelectItem value="legendary">Legendary</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button onClick={calculateGear} className="w-full">
          Calculate Gear Upgrade
        </Button>

        {result && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
              <p className="text-sm text-muted-foreground mb-1">Materials Needed:</p>
              <p className="text-2xl font-bold text-primary">{result.materials.toLocaleString()}</p>
            </div>
            <div className="p-4 bg-secondary/10 rounded-lg border border-secondary/20">
              <p className="text-sm text-muted-foreground mb-1">Gold Cost:</p>
              <p className="text-2xl font-bold">{result.gold.toLocaleString()}</p>
            </div>
            <div className="p-4 bg-accent/10 rounded-lg border border-accent/20">
              <p className="text-sm text-muted-foreground mb-1">Stat Increase:</p>
              <p className="text-2xl font-bold text-accent">+{result.statIncrease}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
