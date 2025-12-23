import { useGetApprovedRankRequests, useGetUserProfile } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, User } from 'lucide-react';
import { RankRequest } from '../backend';

function RankingRow({ ranking }: { ranking: RankRequest }) {
  const { data: profile } = useGetUserProfile(ranking.user);
  
  return (
    <div className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors">
      <div className="flex items-center gap-4">
        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 font-bold text-lg">
          #{ranking.rankPosition.toString()}
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <User className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">
              {profile?.name || `${ranking.user.toString().slice(0, 20)}...`}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Trophy className="h-3 w-3" />
            Hero: {ranking.desiredHero}
          </div>
        </div>
      </div>
      <Badge className="bg-green-500/20 text-green-700 dark:text-green-400">
        Approved
      </Badge>
    </div>
  );
}

export default function RankDisplay() {
  const { data: rankings, isLoading } = useGetApprovedRankRequests();

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-6 w-6 text-yellow-500" />
            Mightiest Empire Event Rank
          </CardTitle>
          <CardDescription>
            Top 10 approved rank assignments for this week
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : !rankings || rankings.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No approved rankings yet for this week
            </div>
          ) : (
            <div className="space-y-3">
              {rankings.map((ranking, idx) => (
                <RankingRow key={idx} ranking={ranking} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
