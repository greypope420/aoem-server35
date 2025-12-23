import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { TrendingUp } from 'lucide-react';
import TranslatedText from '../TranslatedText';

export default function ExperienceCalculator() {
  const [currentLevel, setCurrentLevel] = useState('1');
  const [targetLevel, setTargetLevel] = useState('10');
  const [currentExp, setCurrentExp] = useState('0');
  const [result, setResult] = useState<{ expNeeded: number; timeEstimate: string } | null>(null);

  const calculateExperience = () => {
    const current = parseInt(currentLevel) || 1;
    const target = parseInt(targetLevel) || 1;
    const exp = parseInt(currentExp) || 0;

    if (target <= current) {
      setResult({ expNeeded: 0, timeEstimate: 'Target level must be higher than current level' });
      return;
    }

    let totalExpNeeded = 0;
    for (let level = current; level < target; level++) {
      totalExpNeeded += Math.floor(100 * Math.pow(1.5, level - 1));
    }

    const expNeeded = Math.max(0, totalExpNeeded - exp);
    
    const hoursNeeded = expNeeded / 1000;
    const days = Math.floor(hoursNeeded / 24);
    const hours = Math.floor(hoursNeeded % 24);
    const timeEstimate = days > 0 
      ? `${days} day${days > 1 ? 's' : ''} ${hours} hour${hours !== 1 ? 's' : ''}`
      : `${hours} hour${hours !== 1 ? 's' : ''}`;

    setResult({ expNeeded, timeEstimate });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          <TranslatedText text="Experience Calculator" showIndicator={false} />
        </CardTitle>
        <CardDescription>
          <TranslatedText text="Calculate experience points needed for level progression" showIndicator={false} />
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="currentLevel"><TranslatedText text="Current Level" showIndicator={false} /></Label>
            <Input
              id="currentLevel"
              type="number"
              value={currentLevel}
              onChange={(e) => setCurrentLevel(e.target.value)}
              placeholder="1"
              min="1"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="targetLevel"><TranslatedText text="Target Level" showIndicator={false} /></Label>
            <Input
              id="targetLevel"
              type="number"
              value={targetLevel}
              onChange={(e) => setTargetLevel(e.target.value)}
              placeholder="10"
              min="1"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="currentExp"><TranslatedText text="Current Experience" showIndicator={false} /></Label>
            <Input
              id="currentExp"
              type="number"
              value={currentExp}
              onChange={(e) => setCurrentExp(e.target.value)}
              placeholder="0"
              min="0"
            />
          </div>
        </div>

        <Button onClick={calculateExperience} className="w-full">
          <TranslatedText text="Calculate Experience" showIndicator={false} />
        </Button>

        {result && (
          <div className="space-y-3">
            <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
              <p className="text-sm text-muted-foreground mb-1">
                <TranslatedText text="Experience Needed:" showIndicator={false} />
              </p>
              <p className="text-3xl font-bold text-primary">{result.expNeeded.toLocaleString()}</p>
            </div>
            <div className="p-4 bg-secondary/10 rounded-lg border border-secondary/20">
              <p className="text-sm text-muted-foreground mb-1">
                <TranslatedText text="Estimated Time:" showIndicator={false} />
              </p>
              <p className="text-xl font-semibold">{result.timeEstimate}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
