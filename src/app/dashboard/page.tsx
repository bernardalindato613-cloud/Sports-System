"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, Users, Swords, TrendingUp, Clock, ChevronRight, ArrowLeft } from "lucide-react";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { Team, Match } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const firestore = useFirestore();

  const teamsQuery = useMemoFirebase(() => 
    query(collection(firestore, "teams"), orderBy("points", "desc"), limit(4)),
    [firestore]
  );
  
  const allTeamsQuery = useMemoFirebase(() => 
    collection(firestore, "teams"),
    [firestore]
  );

  const recentMatchesQuery = useMemoFirebase(() => 
    query(collection(firestore, "matches"), orderBy("date", "desc"), limit(6)),
    [firestore]
  );

  const { data: topTeams, isLoading: teamsLoading } = useCollection<Team>(teamsQuery);
  const { data: allTeams } = useCollection<Team>(allTeamsQuery);
  const { data: recentMatches, isLoading: matchesLoading } = useCollection<Match>(recentMatchesQuery);

  const stats = {
    totalTeams: allTeams?.length || 0,
    totalMatches: recentMatches?.length || 0,
    topScorer: topTeams?.[0]?.name || "N/A"
  };

  const getTeamName = (id: string) => allTeams?.find(t => t.id === id)?.name || "Unknown";

  if (teamsLoading || matchesLoading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-10 w-64 bg-slate-200 rounded mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 w-full rounded-2xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-[400px] w-full rounded-2xl" />
          <Skeleton className="h-[400px] w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col gap-4">
        <Link href="/">
          <Button variant="ghost" size="sm" className="w-fit gap-2 -ml-2 text-slate-500 hover:text-slate-900">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Button>
        </Link>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-4xl font-black tracking-tight text-slate-900">Tournament Hub</h2>
            <p className="text-slate-500 font-medium">Analytics and real-time performance tracking.</p>
          </div>
          <Link href="/standings">
            <Badge variant="secondary" className="px-4 py-2 rounded-full cursor-pointer hover:bg-slate-200 transition-colors">
              View Live Standings <ChevronRight className="w-3 h-3 ml-2" />
            </Badge>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="rounded-[1.5rem] border-none shadow-sm bg-gradient-to-br from-white to-slate-50 premium-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-bold text-slate-500 uppercase tracking-wider">Total Teams</CardTitle>
            <div className="p-2 bg-blue-50 rounded-xl"><Users className="w-5 h-5 text-blue-600" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-slate-900">{stats.totalTeams}</div>
            <p className="text-xs text-slate-400 mt-1">Active participants</p>
          </CardContent>
        </Card>

        <Card className="rounded-[1.5rem] border-none shadow-sm bg-gradient-to-br from-white to-slate-50 premium-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-bold text-slate-500 uppercase tracking-wider">Current Leader</CardTitle>
            <div className="p-2 bg-amber-50 rounded-xl"><Trophy className="w-5 h-5 text-amber-500" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-slate-900 truncate">{stats.topScorer}</div>
            <p className="text-xs text-slate-400 mt-1">Rank 1 Standing</p>
          </CardContent>
        </Card>

        <Card className="rounded-[1.5rem] border-none shadow-sm bg-gradient-to-br from-white to-slate-50 premium-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-bold text-slate-500 uppercase tracking-wider">Matches</CardTitle>
            <div className="p-2 bg-indigo-50 rounded-xl"><Swords className="w-5 h-5 text-indigo-600" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-slate-900">{stats.totalMatches}</div>
            <p className="text-xs text-slate-400 mt-1">Completed events</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="rounded-[2rem] border-none premium-shadow bg-white overflow-hidden">
          <CardHeader className="border-b border-slate-50 bg-slate-50/50">
            <CardTitle className="flex items-center gap-2 text-xl font-black">
              <TrendingUp className="text-primary w-6 h-6" />
              Power Rankings
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              {topTeams && topTeams.length > 0 ? (
                topTeams.map((team, index) => (
                  <div key={team.id} className="group flex items-center justify-between p-5 rounded-2xl bg-slate-50/50 hover:bg-white border border-transparent hover:border-slate-100 transition-all duration-300">
                    <div className="flex items-center gap-6">
                      <div className={`flex items-center justify-center w-10 h-10 rounded-2xl font-black text-lg ${
                        index === 0 ? "bg-amber-100 text-amber-600" : 
                        index === 1 ? "bg-slate-200 text-slate-600" :
                        index === 2 ? "bg-orange-100 text-orange-600" : "bg-slate-100 text-slate-400"
                      }`}>
                        {index + 1}
                      </div>
                      <div>
                        <span className="text-lg font-bold text-slate-800">{team.name}</span>
                        <div className="flex gap-3 text-[10px] uppercase font-bold text-slate-400 mt-0.5 tracking-tighter">
                          <span>W: {team.wins}</span>
                          <span>L: {team.losses}</span>
                          <span>D: {team.draws}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-black text-primary">{team.points}</div>
                      <div className="text-[10px] uppercase font-black text-slate-400">Points</div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-20 text-center">
                  <p className="text-slate-400 font-medium">No team rankings available.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[2rem] border-none premium-shadow bg-white overflow-hidden">
          <CardHeader className="border-b border-slate-50 bg-slate-50/50">
            <CardTitle className="flex items-center gap-2 text-xl font-black">
              <Clock className="text-indigo-600 w-6 h-6" />
              Recent Results
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              {recentMatches && recentMatches.length > 0 ? (
                recentMatches.map((match) => (
                  <div key={match.id} className="flex items-center justify-between p-4 rounded-xl border-b border-slate-50 last:border-0 hover:bg-slate-50/30 transition-colors">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 text-sm font-bold text-slate-700">
                        <span className="flex-1 text-right">{getTeamName(match.teamAId)}</span>
                        <div className="flex items-center gap-2 bg-slate-900 text-white px-3 py-1 rounded-lg font-mono text-lg">
                          <span>{match.scoreA}</span>
                          <span className="text-slate-500 font-normal">:</span>
                          <span>{match.scoreB}</span>
                        </div>
                        <span className="flex-1 text-left">{getTeamName(match.teamBId)}</span>
                      </div>
                      <p className="text-center text-[10px] text-slate-400 mt-2 font-bold uppercase tracking-widest">{match.date}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                  <Swords className="w-16 h-16 mb-4 opacity-10" />
                  <p className="font-medium">Waiting for match data...</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
