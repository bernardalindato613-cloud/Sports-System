
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, Users, Swords, TrendingUp, Clock } from "lucide-react";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { Team, Match } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

export default function DashboardPage() {
  const firestore = useFirestore();

  const teamsQuery = useMemoFirebase(() => 
    query(collection(firestore, "teams"), orderBy("points", "desc"), limit(3)),
    [firestore]
  );
  
  const allTeamsQuery = useMemoFirebase(() => 
    collection(firestore, "teams"),
    [firestore]
  );

  const recentMatchesQuery = useMemoFirebase(() => 
    query(collection(firestore, "matches"), orderBy("createdAt", "desc"), limit(5)),
    [firestore]
  );

  const { data: topTeams, isLoading: teamsLoading } = useCollection<Team>(teamsQuery);
  const { data: allTeams } = useCollection<Team>(allTeamsQuery);
  const { data: recentMatches, isLoading: matchesLoading } = useCollection<Match>(recentMatchesQuery);

  const stats = {
    totalTeams: allTeams?.length || 0,
    totalMatches: recentMatches?.length || 0, // In a real app, this would be a separate count or from a metadata doc
    totalPoints: allTeams?.reduce((acc, t) => acc + (t.points || 0), 0) || 0
  };

  const getTeamName = (id: string) => allTeams?.find(t => t.id === id)?.name || "Unknown";

  const cards = [
    { title: "Total Teams", value: stats.totalTeams, icon: Users, color: "text-blue-500" },
    { title: "Matches Tracked", value: stats.totalMatches, icon: Swords, color: "text-cyan-500" },
    { title: "Tournament Points", value: stats.totalPoints, icon: TrendingUp, color: "text-green-500" },
  ];

  if (teamsLoading || matchesLoading) {
    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Dashboard Overview</h2>
        <p className="text-muted-foreground">Tournament highlights and key statistics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card) => (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
              <card.icon className={`w-4 h-4 ${card.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="text-yellow-500" />
              Top Ranking Teams
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topTeams && topTeams.length > 0 ? (
                topTeams.map((team, index) => (
                  <div key={team.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/50 border transition-all hover:bg-muted">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-bold text-xs">
                        {index + 1}
                      </div>
                      <span className="font-semibold">{team.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">Points:</span>
                      <span className="text-lg font-bold text-primary">{team.points}</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground py-10 text-center">No team rankings available.</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="text-cyan-500" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentMatches && recentMatches.length > 0 ? (
                recentMatches.map((match) => (
                  <div key={match.id} className="flex items-center justify-between p-3 border-b last:border-0">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">
                        {getTeamName(match.teamAId)} vs {getTeamName(match.teamBId)}
                      </p>
                      <p className="text-xs text-muted-foreground">{match.date}</p>
                    </div>
                    <div className="text-sm font-mono font-bold bg-muted px-2 py-1 rounded">
                      {match.scoreA} - {match.scoreB}
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
                  <Swords className="w-12 h-12 mb-4 opacity-20" />
                  <p>No recent matches recorded.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
