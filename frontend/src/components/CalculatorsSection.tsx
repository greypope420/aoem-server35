import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import DamageCalculator from './calculators/DamageCalculator';
import ExperienceCalculator from './calculators/ExperienceCalculator';
import GearCalculator from './calculators/GearCalculator';
import TroopCalculator from './calculators/TroopCalculator';
import ResourceCalculator from './calculators/ResourceCalculator';
import BattleCalculator from './calculators/BattleCalculator';
import ConstructionCalculator from './calculators/ConstructionCalculator';
import ResearchCalculator from './calculators/ResearchCalculator';
import { 
  Sword, 
  TrendingUp, 
  Shield, 
  Users, 
  Coins, 
  Swords, 
  Building, 
  BookOpen 
} from 'lucide-react';

export default function CalculatorsSection() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Game Calculators</CardTitle>
          <CardDescription>
            Comprehensive calculation tools for Age of Empires Mobile
          </CardDescription>
        </CardHeader>
      </Card>

      <Tabs defaultValue="damage" className="w-full">
        <TabsList className="grid w-full grid-cols-4 lg:grid-cols-8">
          <TabsTrigger value="damage" className="flex items-center gap-1">
            <Sword className="h-4 w-4" />
            <span className="hidden sm:inline">Damage</span>
          </TabsTrigger>
          <TabsTrigger value="experience" className="flex items-center gap-1">
            <TrendingUp className="h-4 w-4" />
            <span className="hidden sm:inline">Experience</span>
          </TabsTrigger>
          <TabsTrigger value="gear" className="flex items-center gap-1">
            <Shield className="h-4 w-4" />
            <span className="hidden sm:inline">Gear</span>
          </TabsTrigger>
          <TabsTrigger value="troop" className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">Troop</span>
          </TabsTrigger>
          <TabsTrigger value="resource" className="flex items-center gap-1">
            <Coins className="h-4 w-4" />
            <span className="hidden sm:inline">Resource</span>
          </TabsTrigger>
          <TabsTrigger value="battle" className="flex items-center gap-1">
            <Swords className="h-4 w-4" />
            <span className="hidden sm:inline">Battle</span>
          </TabsTrigger>
          <TabsTrigger value="construction" className="flex items-center gap-1">
            <Building className="h-4 w-4" />
            <span className="hidden sm:inline">Construction</span>
          </TabsTrigger>
          <TabsTrigger value="research" className="flex items-center gap-1">
            <BookOpen className="h-4 w-4" />
            <span className="hidden sm:inline">Research</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="damage" className="mt-6">
          <DamageCalculator />
        </TabsContent>

        <TabsContent value="experience" className="mt-6">
          <ExperienceCalculator />
        </TabsContent>

        <TabsContent value="gear" className="mt-6">
          <GearCalculator />
        </TabsContent>

        <TabsContent value="troop" className="mt-6">
          <TroopCalculator />
        </TabsContent>

        <TabsContent value="resource" className="mt-6">
          <ResourceCalculator />
        </TabsContent>

        <TabsContent value="battle" className="mt-6">
          <BattleCalculator />
        </TabsContent>

        <TabsContent value="construction" className="mt-6">
          <ConstructionCalculator />
        </TabsContent>

        <TabsContent value="research" className="mt-6">
          <ResearchCalculator />
        </TabsContent>
      </Tabs>
    </div>
  );
}
