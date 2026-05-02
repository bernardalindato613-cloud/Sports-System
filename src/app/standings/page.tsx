
"use client";

import { useState, useEffect } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Team, StandingEntry } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Trophy, Medal, Star } from "lucide-react";

export default function StandingsPage() {
  const [standings, setStandings] = useState<StandingEntry[]>([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "teams"), (snapshot) => {
      const teams = snapshot.docs.map(doc => {
        const data = doc.data() as Team;
        return {
          ...data,
          id: doc.id,
          gp: data.wins + data.losses + data.draws,
          scoreDiff: data.scoreFor - data.scoreAgainst
        } as StandingEntry;
      });

      // Ranking Sorting Logic:
      // 1. Points
      // 2. Score Difference
      // 3. Wins
      const sorted = teams.sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        if (b.scoreDiff !== a.scoreDiff) return b.scoreDiff - a.scoreDiff;
        return b.wins - a.wins;
      });

      setStandings(sorted);
    });
    return unsub;
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Standings</h2>
        <p className="text-muted-foreground">Live tournament tabulation and rankings.</p>
      </div>

      <Card className="overflow-hidden border-2 border-primary/10">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="w-12 text-center">Pos</TableHead>
                <TableHead>Team Name</TableHead>
                <TableHead className="text-center">GP</TableHead>
                <TableHead className="text-center">W</TableHead>
                <TableHead className="text-center">L</TableHead>
                <TableHead className="text-center">D</TableHead>
                <TableHead className="text-center">SF</TableHead>
                <TableHead className="text-center">SA</TableHead>
                <TableHead className="text-center">SD</TableHead>
                <TableHead className="text-center font-bold text-primary">Pts</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {standings.length > 0 ? (
                standings.map((team, index) => {
                  const isTop3 = index < 3;
                  return (
                    <TableRow key={team.id} className={isTop3 ? "bg-primary/5" : ""}>
                      <TableCell className="text-center font-bold">
                        {index === 0 ? <Trophy className="w-4 h-4 mx-auto text-yellow-500" /> :
                         index === 1 ? <Medal className="w-4 h-4 mx-auto text-gray-400" /> :
                         index === 2 ? <Medal className="w-4 h-4 mx-auto text-amber-600" /> :
                         index + 1}
                      </TableCell>
                      <TableCell className="font-semibold">
                        <div className="flex items-center gap-2">
                          {team.name}
                          {index === 0 && <Badge variant="secondary" className="ml-2 bg-secondary text-secondary-foreground">Leader</Badge>}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">{team.gp}</TableCell>
                      <TableCell className="text-center text-green-600 font-medium">{team.wins}</TableCell>
                      <TableCell className="text-center text-red-600 font-medium">{team.losses}</TableCell>
                      <TableCell className="text-center text-blue-600 font-medium">{team.draws}</TableCell>
                      <TableCell className="text-center">{team.scoreFor}</TableCell>
                      <TableCell className="text-center">{team.scoreAgainst}</TableCell>
                      <TableCell className={`text-center font-medium ${team.scoreDiff >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {team.scoreDiff > 0 ? `+${team.scoreDiff}` : team.scoreDiff}
                      </TableCell>
                      <TableCell className="text-center font-black text-primary text-lg">{team.points}</TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={10} className="h-32 text-center text-muted-foreground">
                    Standings will appear once teams and matches are added.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-muted-foreground">
        <div className="flex flex-wrap gap-4">
          <span><strong>GP:</strong> Games Played</span>
          <span><strong>W:</strong> Wins</span>
          <span><strong>L:</strong> Losses</span>
          <span><strong>D:</strong> Draws</span>
        </div>
        <div className="flex flex-wrap gap-4 md:justify-end">
          <span><strong>SF:</strong> Score For</span>
          <span><strong>SA:</strong> Score Against</span>
          <span><strong>SD:</strong> Score Difference</span>
          <span className="text-primary font-bold">Points: Win=3, Draw=1, Loss=0</span>
        </div>
      </div>
    </div>
  );
}
