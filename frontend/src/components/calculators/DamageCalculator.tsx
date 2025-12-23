import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calculator } from 'lucide-react';
import TranslatedText from '../TranslatedText';

export default function DamageCalculator() {
  const [baseDamage, setBaseDamage] = useState('100');
  const [attackBonus, setAttackBonus] = useState('0');
  const [defenseValue, setDefenseValue] = useState('50');
  const [damageType, setDamageType] = useState('melee');
  const [result, setResult] = useState<number | null>(null);

  const calculateDamage = () => {
    const base = parseFloat(baseDamage) || 0;
    const bonus = parseFloat(attackBonus) || 0;
    const defense = parseFloat(defenseValue) || 0;

    const typeMultiplier = damageType === 'melee' ? 1.0 : damageType === 'ranged' ? 0.9 : 1.1;
    const totalAttack = (base + bonus) * typeMultiplier;
    const damageReduction = Math.max(0, 1 - defense / 1000);
    const finalDamage = Math.max(0, totalAttack * damageReduction);

    setResult(Math.round(finalDamage));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5" />
          <TranslatedText text="Damage Calculator" showIndicator={false} />
        </CardTitle>
        <CardDescription>
          <TranslatedText text="Calculate attack damage based on base damage, bonuses, and enemy defense" showIndicator={false} />
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="baseDamage"><TranslatedText text="Base Damage" showIndicator={false} /></Label>
            <Input
              id="baseDamage"
              type="number"
              value={baseDamage}
              onChange={(e) => setBaseDamage(e.target.value)}
              placeholder="100"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="attackBonus"><TranslatedText text="Attack Bonus (%)" showIndicator={false} /></Label>
            <Input
              id="attackBonus"
              type="number"
              value={attackBonus}
              onChange={(e) => setAttackBonus(e.target.value)}
              placeholder="0"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="defenseValue"><TranslatedText text="Enemy Defense" showIndicator={false} /></Label>
            <Input
              id="defenseValue"
              type="number"
              value={defenseValue}
              onChange={(e) => setDefenseValue(e.target.value)}
              placeholder="50"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="damageType"><TranslatedText text="Damage Type" showIndicator={false} /></Label>
            <Select value={damageType} onValueChange={setDamageType}>
              <SelectTrigger id="damageType">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="melee"><TranslatedText text="Melee" showIndicator={false} /></SelectItem>
                <SelectItem value="ranged"><TranslatedText text="Ranged" showIndicator={false} /></SelectItem>
                <SelectItem value="magic"><TranslatedText text="Magic" showIndicator={false} /></SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button onClick={calculateDamage} className="w-full">
          <TranslatedText text="Calculate Damage" showIndicator={false} />
        </Button>

        {result !== null && (
          <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
            <p className="text-sm text-muted-foreground mb-1">
              <TranslatedText text="Final Damage:" showIndicator={false} />
            </p>
            <p className="text-3xl font-bold text-primary">{result}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
