import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Swords } from 'lucide-react';
import TranslatedText from '../TranslatedText';

export default function BattleCalculator() {
  const [attackerTroops, setAttackerTroops] = useState('1000');
  const [attackerPower, setAttackerPower] = useState('100');
  const [defenderTroops, setDefenderTroops] = useState('800');
  const [defenderPower, setDefenderPower] = useState('120');
  const [result, setResult] = useState<{ 
    winner: string; 
    attackerLosses: number; 
    defenderLosses: number;
    battleScore: number;
  } | null>(null);

  const calculateBattle = () => {
    const aTroops = parseInt(attackerTroops) || 0;
    const aPower = parseFloat(attackerPower) || 0;
    const dTroops = parseInt(defenderTroops) || 0;
    const dPower = parseFloat(defenderPower) || 0;

    const attackerStrength = aTroops * aPower;
    const defenderStrength = dTroops * dPower * 1.2;

    const totalStrength = attackerStrength + defenderStrength;
    const attackerRatio = attackerStrength / totalStrength;
    const defenderRatio = defenderStrength / totalStrength;

    const attackerLosses = Math.round(aTroops * (1 - attackerRatio) * 0.7);
    const defenderLosses = Math.round(dTroops * (1 - defenderRatio) * 0.7);

    const winner = attackerStrength > defenderStrength ? 'Attacker' : 'Defender';
    const battleScore = Math.round(Math.abs(attackerStrength - defenderStrength) / 100);

    setResult({
      winner,
      attackerLosses,
      defenderLosses,
      battleScore
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Swords className="h-5 w-5" />
          <TranslatedText text="Battle Calculator" showIndicator={false} />
        </CardTitle>
        <CardDescription>
          <TranslatedText text="Simulate battle outcomes based on troop compositions" showIndicator={false} />
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4 p-4 bg-primary/5 rounded-lg border">
            <h3 className="font-semibold text-primary">
              <TranslatedText text="Attacker" showIndicator={false} />
            </h3>
            <div className="space-y-2">
              <Label htmlFor="attackerTroops"><TranslatedText text="Number of Troops" showIndicator={false} /></Label>
              <Input
                id="attackerTroops"
                type="number"
                value={attackerTroops}
                onChange={(e) => setAttackerTroops(e.target.value)}
                placeholder="1000"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="attackerPower"><TranslatedText text="Average Power per Troop" showIndicator={false} /></Label>
              <Input
                id="attackerPower"
                type="number"
                value={attackerPower}
                onChange={(e) => setAttackerPower(e.target.value)}
                placeholder="100"
              />
            </div>
          </div>

          <div className="space-y-4 p-4 bg-secondary/5 rounded-lg border">
            <h3 className="font-semibold text-secondary">
              <TranslatedText text="Defender" showIndicator={false} />
            </h3>
            <div className="space-y-2">
              <Label htmlFor="defenderTroops"><TranslatedText text="Number of Troops" showIndicator={false} /></Label>
              <Input
                id="defenderTroops"
                type="number"
                value={defenderTroops}
                onChange={(e) => setDefenderTroops(e.target.value)}
                placeholder="800"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="defenderPower"><TranslatedText text="Average Power per Troop" showIndicator={false} /></Label>
              <Input
                id="defenderPower"
                type="number"
                value={defenderPower}
                onChange={(e) => setDefenderPower(e.target.value)}
                placeholder="120"
              />
            </div>
          </div>
        </div>

        <Button onClick={calculateBattle} className="w-full">
          <TranslatedText text="Simulate Battle" showIndicator={false} />
        </Button>

        {result && (
          <div className="space-y-3">
            <div className={`p-4 rounded-lg border ${
              result.winner === 'Attacker' 
                ? 'bg-primary/10 border-primary/20' 
                : 'bg-secondary/10 border-secondary/20'
            }`}>
              <p className="text-sm text-muted-foreground mb-1">
                <TranslatedText text="Battle Winner:" showIndicator={false} />
              </p>
              <p className="text-3xl font-bold">
                <TranslatedText text={result.winner} showIndicator={false} />
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-4 bg-destructive/10 rounded-lg border border-destructive/20">
                <p className="text-sm text-muted-foreground mb-1">
                  <TranslatedText text="Attacker Losses:" showIndicator={false} />
                </p>
                <p className="text-2xl font-bold text-destructive">{result.attackerLosses.toLocaleString()}</p>
              </div>
              <div className="p-4 bg-destructive/10 rounded-lg border border-destructive/20">
                <p className="text-sm text-muted-foreground mb-1">
                  <TranslatedText text="Defender Losses:" showIndicator={false} />
                </p>
                <p className="text-2xl font-bold text-destructive">{result.defenderLosses.toLocaleString()}</p>
              </div>
              <div className="p-4 bg-accent/10 rounded-lg border border-accent/20">
                <p className="text-sm text-muted-foreground mb-1">
                  <TranslatedText text="Battle Score:" showIndicator={false} />
                </p>
                <p className="text-2xl font-bold text-accent">{result.battleScore}</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
