
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, Users, Swords, TrendingUp, Clock, ChevronRight, Calculator, FileCheck, ShieldAlert } from "lucide-react";
import { collection, query, orderBy, limit, doc } from "firebase/firestore";
import { useFirestore, useCollection, useMemoFirebase, useUser, useDoc } from "@/firebase";
import { Team, Match } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default function DashboardPage() {
  const firestore = useFirestore();
  const { user } = useUser();

  const adminDocRef = useMemoFirebase(() => 
    user ? doc(firestore, "roles_admin", user.uid) : null,
    [firestore, user]
  );
  const { data: adminData } = useDoc(adminDocRef);
  const isAdmin = !!adminData;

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
    activeLeader: topTeams?.[0]?.name || "None"
  };

  const getTeamName = (id: string) => allTeams?.find(t => t.id === id)?.name || "Unknown";

  if (teamsLoading || matchesLoading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-12 w-64 bg-slate-200 dark:bg-slate-800 rounded-2xl mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 w-full rounded-2xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-[400px] w-full rounded-[2.5rem]" />
          <Skeleton className="h-[400px] w-full rounded-[2.5rem]" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">
            {isAdmin ? "Tabulation Center" : "Viewer Portal"}
          </h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium">
            {isAdmin 
              ? "Real-time computation and official standing verification."
              : "Live tournament metrics and verified standings overview."}
          </p>
        </div>
        <div className="flex gap-2">
          {!isAdmin && (
            <Badge variant="outline" className="px-4 py-2 rounded-full border-slate-800 text-slate-500 gap-2">
              <ShieldAlert className="w-3 h-3" /> Viewer Access
            </Badge>
          )}
          <Link href="/standings">
            <Badge variant="secondary" className="px-4 py-2 rounded-full cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
              Full Rankings <ChevronRight className="w-3 h-3 ml-2" />
            </Badge>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="rounded-[2rem] border-none shadow-sm bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-950 premium-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Registries</CardTitle>
            <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-xl"><Users className="w-5 h-5 text-blue-600 dark:text-blue-400" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-slate-900 dark:text-white">{stats.totalTeams}</div>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Validated Participants</p>
          </CardContent>
        </Card>

        <Card className="rounded-[2rem] border-none shadow-sm bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-950 premium-shadow border-l-4 border-l-amber-400">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Active Leader</CardTitle>
            <div className="p-2 bg-amber-50 dark:bg-amber-900/20 rounded-xl"><Trophy className="w-5 h-5 text-amber-500" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-slate-900 dark:text-white truncate">{stats.activeLeader}</div>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Automatic Rank 1</p>
          </CardContent>
        </Card>

        <Card className="rounded-[2rem] border-none shadow-sm bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-950 premium-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Encoded Results</CardTitle>
            <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl"><FileCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-slate-900 dark:text-white">{stats.totalMatches}</div>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Verified Entries</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="rounded-[2.5rem] border-none premium-shadow bg-white dark:bg-slate-900 overflow-hidden">
          <CardHeader className="border-b border-slate-50 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
            <CardTitle className="flex items-center gap-2 text-xl font-black dark:text-white">
              <Calculator className="text-primary w-6 h-6" />
              Real-time Standings
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              {topTeams && topTeams.length > 0 ? (
                topTeams.map((team, index) => (
                  <div key={team.id} className="group flex items-center justify-between p-5 rounded-2xl bg-slate-50/50 dark:bg-slate-800/30 hover:bg-white dark:hover:bg-slate-800 border border-transparent hover:border-slate-100 dark:hover:border-slate-700 transition-all duration-300">
                    <div className="flex items-center gap-6">
                      <div className={`flex items-center justify-center w-10 h-10 rounded-2xl font-black text-lg ${
                        index === 0 ? "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400" : "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500"
                      }`}>
                        {index + 1}
                      </div>
                      <div>
                        <span className="text-lg font-bold text-slate-800 dark:text-white">{team.name}</span>
                        <div className="flex gap-3 text-[9px] uppercase font-black text-slate-400 dark:text-slate-500 mt-0.5 tracking-tight">
                          <span>Verified Wins: {team.wins}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-black text-primary">{team.points}</div>
                      <div className="text-[10px] uppercase font-black text-slate-400 dark:text-slate-500">Total Pts</div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-20 text-center">
                  <p className="text-slate-400 dark:text-slate-500 font-medium">No results found for tabulation.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[2.5rem] border-none premium-shadow bg-white dark:bg-slate-900 overflow-hidden">
          <CardHeader className="border-b border-slate-50 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
            <CardTitle className="flex items-center gap-2 text-xl font-black dark:text-white">
              <Clock className="text-indigo-600 dark:text-indigo-400 w-6 h-6" />
              Latest Results
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              {recentMatches && recentMatches.length > 0 ? (
                recentMatches.map((match) => (
                  <div key={match.id} className="flex items-center justify-between p-4 rounded-2xl border border-slate-50 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/20 hover:bg-white dark:hover:bg-slate-800 transition-all">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 text-sm font-bold text-slate-700 dark:text-slate-300">
                        <span className="flex-1 text-right truncate">{getTeamName(match.teamAId)}</span>
                        <div className="flex items-center gap-2 bg-slate-900 dark:bg-slate-950 text-white px-3 py-1 rounded-xl font-mono text-base">
                          <span>{match.scoreA}</span>
                          <span className="text-slate-600">:</span>
                          <span>{match.scoreB}</span>
                        </div>
                        <span className="flex-1 text-left truncate">{getTeamName(match.teamBId)}</span>
                      </div>
                      <p className="text-center text-[9px] text-slate-400 dark:text-slate-500 mt-2 font-black uppercase tracking-widest">{match.date}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-slate-300 dark:text-slate-600">
                  <Swords className="w-12 h-12 mb-4 opacity-10" />
                  <p className="font-medium text-sm">Awaiting first encoding...</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
