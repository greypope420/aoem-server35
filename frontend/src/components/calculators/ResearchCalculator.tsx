import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BookOpen } from 'lucide-react';

export default function ResearchCalculator() {
  const [currentLevel, setCurrentLevel] = useState('1');
  const [targetLevel, setTargetLevel] = useState('5');
  const [researchType, setResearchType] = useState('military');
  const [result, setResult] = useState<{ 
    knowledge: number; 
    gold: number; 
    time: string;
    prerequisites: string[];
  } | null>(null);

  const calculateResearch = () => {
    const current = parseInt(currentLevel) || 1;
    const target = parseInt(targetLevel) || 1;

    if (target <= current) {
      setResult({ knowledge: 0, gold: 0, time: '0h 0m', prerequisites: [] });
      return;
    }

    const baseCosts = {
      military: { knowledge: 500, gold: 1000, time: 600 },
      economy: { knowledge: 400, gold: 800, time: 480 },
      defense: { knowledge: 600, gold: 1200, time: 720 },
      technology: { knowledge: 800, gold: 1500, time: 900 }
    };

    const costs = baseCosts[researchType as keyof typeof baseCosts] || baseCosts.military;

    let totalKnowledge = 0;
    let totalGold = 0;
    let totalTime = 0;
    const prerequisites: string[] = [];

    for (let level = current; level < target; level++) {
      const multiplier = Math.pow(1.6, level - 1);
      totalKnowledge += Math.round(costs.knowledge * multiplier);
      totalGold += Math.round(costs.gold * multiplier);
      totalTime += Math.round(costs.time * multiplier);

      if (level % 5 === 0) {
        prerequisites.push(`${researchType.charAt(0).toUpperCase() + researchType.slice(1)} Level ${level - 5}`);
      }
    }

    const hours = Math.floor(totalTime / 3600);
    const minutes = Math.floor((totalTime % 3600) / 60);
    const timeString = `${hours}h ${minutes}m`;

    setResult({
      knowledge: totalKnowledge,
      gold: totalGold,
      time: timeString,
      prerequisites: prerequisites.length > 0 ? prerequisites : ['None']
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          Research Calculator
        </CardTitle>
        <CardDescription>
          Calculate technology research costs and prerequisites
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="researchCurrentLevel">Current Level</Label>
            <Input
              id="researchCurrentLevel"
              type="number"
              value={currentLevel}
              onChange={(e) => setCurrentLevel(e.target.value)}
              placeholder="1"
              min="1"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="researchTargetLevel">Target Level</Label>
            <Input
              id="researchTargetLevel"
              type="number"
              value={targetLevel}
              onChange={(e) => setTargetLevel(e.target.value)}
              placeholder="5"
              min="1"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="researchType">Research Type</Label>
            <Select value={researchType} onValueChange={setResearchType}>
              <SelectTrigger id="researchType">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="military">Military</SelectItem>
                <SelectItem value="economy">Economy</SelectItem>
                <SelectItem value="defense">Defense</SelectItem>
                <SelectItem value="technology">Technology</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button onClick={calculateResearch} className="w-full">
          Calculate Research Cost
        </Button>

        {result && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
                <p className="text-sm text-muted-foreground mb-1">Knowledge:</p>
                <p className="text-2xl font-bold text-primary">{result.knowledge.toLocaleString()}</p>
              </div>
              <div className="p-4 bg-secondary/10 rounded-lg border border-secondary/20">
                <p className="text-sm text-muted-foreground mb-1">Gold:</p>
                <p className="text-2xl font-bold">{result.gold.toLocaleString()}</p>
              </div>
              <div className="p-4 bg-accent/10 rounded-lg border border-accent/20">
                <p className="text-sm text-muted-foreground mb-1">Time:</p>
                <p className="text-2xl font-bold text-accent">{result.time}</p>
              </div>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg border">
              <p className="text-sm text-muted-foreground mb-2">Prerequisites:</p>
              <ul className="list-disc list-inside space-y-1">
                {result.prerequisites.map((prereq, index) => (
                  <li key={index} className="text-sm">{prereq}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
