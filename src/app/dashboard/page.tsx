
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, Users, Swords, TrendingUp } from "lucide-react";
import { collection, onSnapshot, query, orderBy, limit } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Team, Match } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalTeams: 0,
    totalMatches: 0,
    topTeams: [] as Team[],
    loading: true
  });

  useEffect(() => {
    const teamsQuery = query(collection(db, "teams"), orderBy("points", "desc"), limit(3));
    const matchesQuery = query(collection(db, "matches"));

    const unsubTeams = onSnapshot(teamsQuery, (snapshot) => {
      const teamsList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Team));
      setStats(prev => ({ ...prev, topTeams: teamsList, totalTeams: snapshot.size }));
    });

    const unsubMatches = onSnapshot(matchesQuery, (snapshot) => {
      setStats(prev => ({ ...prev, totalMatches: snapshot.size, loading: false }));
    });

    return () => {
      unsubTeams();
      unsubMatches();
    };
  }, []);

  const cards = [
    { title: "Total Teams", value: stats.totalTeams, icon: Users, color: "text-blue-500" },
    { title: "Matches Played", value: stats.totalMatches, icon: Swords, color: "text-aqua-500" },
    { title: "Championship Points", value: stats.topTeams.reduce((acc, t) => acc + t.points, 0), icon: TrendingUp, color: "text-green-500" },
  ];

  if (stats.loading) {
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
              Top 3 Teams
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.topTeams.length > 0 ? (
                stats.topTeams.map((team, index) => (
                  <div key={team.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/50 border">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-bold">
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
                <p className="text-muted-foreground py-10 text-center">No teams found.</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
              <Swords className="w-12 h-12 mb-4 opacity-20" />
              <p>Match feed updates appear here in real-time.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
