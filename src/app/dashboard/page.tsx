
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, Users, Swords, Clock, ChevronRight, Calculator, FileCheck, ShieldAlert, PlusCircle, UserCheck, ShieldCheck, AlertTriangle } from "lucide-react";
import { collection, query, orderBy, limit, doc } from "firebase/firestore";
import { useFirestore, useCollection, useMemoFirebase, useUser, useDoc } from "@/firebase";
import { Team, Match } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const AUTHORIZED_ADMIN_EMAIL = "admin@Sports.com";

export default function DashboardPage() {
  const firestore = useFirestore();
  const { user } = useUser();

  const adminDocRef = useMemoFirebase(() => 
    user ? doc(firestore, "roles_admin", user.uid) : null,
    [firestore, user]
  );
  const { data: adminData, isLoading: adminLoading } = useDoc(adminDocRef);
  
  const isAdmin = !!adminData;
  const isAuthorizedPending = user?.email?.toLowerCase() === AUTHORIZED_ADMIN_EMAIL.toLowerCase() && !isAdmin;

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

  if (adminLoading || teamsLoading || matchesLoading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-12 w-64 bg-slate-800 rounded-2xl mb-8" />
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
          <h2 className="text-4xl font-black tracking-tight text-white">
            {isAdmin ? "Tabulation Center" : "Viewer Portal"}
          </h2>
          <p className="text-slate-400 font-medium">
            {isAdmin 
              ? "Official administrative console for real-time tournament management."
              : "Live tournament metrics and verified standings overview."}
          </p>
        </div>
        <div className="flex items-center gap-4">
          {isAdmin ? (
            <Badge className="px-4 py-2 rounded-full bg-primary/10 text-primary border-primary/20 gap-2 font-black uppercase text-[10px] tracking-widest">
              <ShieldCheck className="w-3 h-3" /> Official Access
            </Badge>
          ) : (
            <Badge variant="outline" className="px-4 py-2 rounded-full border-slate-800 text-slate-500 gap-2 font-black uppercase text-[10px] tracking-widest">
              <ShieldAlert className="w-3 h-3" /> Viewer Mode
            </Badge>
          )}
          <Button variant="secondary" asChild className="rounded-full px-6 font-bold bg-slate-800 hover:bg-slate-700 text-white">
            <Link href="/standings">
              Full Rankings <ChevronRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>

      {isAuthorizedPending && (
        <Card className="rounded-[2rem] border-none bg-amber-900/20 border-l-4 border-l-amber-500 overflow-hidden">
          <CardContent className="p-6 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-amber-500/20 rounded-2xl">
                <AlertTriangle className="w-6 h-6 text-amber-500" />
              </div>
              <div>
                <h4 className="font-black text-white text-lg">Administrative Action Required</h4>
                <p className="text-amber-200/60 text-sm font-medium">Your email is authorized for official status. Verify your identity to activate tools.</p>
              </div>
            </div>
            <Button asChild className="bg-amber-500 hover:bg-amber-600 text-black font-black rounded-xl h-12 px-8">
              <Link href="/admin-setup">Activate Official Privileges</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {isAdmin && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="rounded-[2rem] border-none bg-slate-900 hover:bg-slate-800/80 transition-all border border-white/5 group cursor-pointer" asChild>
            <Link href="/teams">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 bg-blue-900/30 rounded-2xl group-hover:scale-110 transition-transform">
                  <PlusCircle className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <h4 className="font-black text-white">Register Team</h4>
                  <p className="text-[10px] uppercase font-bold text-slate-500 tracking-tighter">Add Participant</p>
                </div>
              </CardContent>
            </Link>
          </Card>
          <Card className="rounded-[2rem] border-none bg-slate-900 hover:bg-slate-800/80 transition-all border border-white/5 group cursor-pointer" asChild>
            <Link href="/matches">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 bg-primary/20 rounded-2xl group-hover:scale-110 transition-transform">
                  <Calculator className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h4 className="font-black text-white">Encode Score</h4>
                  <p className="text-[10px] uppercase font-bold text-slate-500 tracking-tighter">Tabulate Match</p>
                </div>
              </CardContent>
            </Link>
          </Card>
          <Card className="rounded-[2rem] border-none bg-slate-900 hover:bg-slate-800/80 transition-all border border-white/5 group cursor-pointer" asChild>
            <Link href="/officials">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 bg-indigo-900/30 rounded-2xl group-hover:scale-110 transition-transform">
                  <UserCheck className="w-6 h-6 text-indigo-400" />
                </div>
                <div>
                  <h4 className="font-black text-white">Verify Officials</h4>
                  <p className="text-[10px] uppercase font-bold text-slate-500 tracking-tighter">Access Registry</p>
                </div>
              </CardContent>
            </Link>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="rounded-[2rem] border-none shadow-sm bg-slate-900 premium-shadow border border-white/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Registries</CardTitle>
            <div className="p-2 bg-blue-900/20 rounded-xl"><Users className="w-5 h-5 text-blue-400" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-white">{stats.totalTeams}</div>
            <p className="text-xs text-slate-500 mt-1">Validated Participants</p>
          </CardContent>
        </Card>

        <Card className="rounded-[2rem] border-none shadow-sm bg-slate-900 premium-shadow border-l-4 border-l-amber-400">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active Leader</CardTitle>
            <div className="p-2 bg-amber-900/20 rounded-xl"><Trophy className="w-5 h-5 text-amber-500" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-white truncate">{stats.activeLeader}</div>
            <p className="text-xs text-slate-500 mt-1">Automatic Rank 1</p>
          </CardContent>
        </Card>

        <Card className="rounded-[2rem] border-none shadow-sm bg-slate-900 premium-shadow border border-white/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Encoded Results</CardTitle>
            <div className="p-2 bg-indigo-900/20 rounded-xl"><FileCheck className="w-5 h-5 text-indigo-400" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-white">{stats.totalMatches}</div>
            <p className="text-xs text-slate-500 mt-1">Verified Entries</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="rounded-[2.5rem] border-none premium-shadow bg-slate-900 overflow-hidden border border-white/5">
          <CardHeader className="border-b border-slate-800 bg-slate-900/50">
            <CardTitle className="flex items-center gap-2 text-xl font-black text-white">
              <Calculator className="text-primary w-6 h-6" />
              Real-time Standings
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              {topTeams && topTeams.length > 0 ? (
                topTeams.map((team, index) => (
                  <div key={team.id} className="group flex items-center justify-between p-5 rounded-2xl bg-slate-800/30 hover:bg-slate-800 border border-transparent hover:border-slate-700 transition-all duration-300">
                    <div className="flex items-center gap-6">
                      <div className={`flex items-center justify-center w-10 h-10 rounded-2xl font-black text-lg ${
                        index === 0 ? "bg-amber-900/30 text-amber-400" : "bg-slate-800 text-slate-500"
                      }`}>
                        {index + 1}
                      </div>
                      <div>
                        <span className="text-lg font-bold text-white">{team.name}</span>
                        <div className="flex gap-3 text-[9px] uppercase font-black text-slate-500 mt-0.5 tracking-tight">
                          <span>Verified Wins: {team.wins}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-black text-primary">{team.points}</div>
                      <div className="text-[10px] uppercase font-black text-slate-500">Total Pts</div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-20 text-center">
                  <p className="text-slate-500 font-medium">No results found for tabulation.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[2.5rem] border-none premium-shadow bg-slate-900 overflow-hidden border border-white/5">
          <CardHeader className="border-b border-slate-800 bg-slate-900/50">
            <CardTitle className="flex items-center gap-2 text-xl font-black text-white">
              <Clock className="text-indigo-400 w-6 h-6" />
              Latest Results
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              {recentMatches && recentMatches.length > 0 ? (
                recentMatches.map((match) => (
                  <div key={match.id} className="flex items-center justify-between p-4 rounded-2xl border border-slate-800 bg-slate-800/20 hover:bg-slate-800 transition-all">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 text-sm font-bold text-slate-300">
                        <span className="flex-1 text-right truncate">{getTeamName(match.teamAId)}</span>
                        <div className="flex items-center gap-2 bg-slate-950 text-white px-3 py-1 rounded-xl font-mono text-base">
                          <span>{match.scoreA}</span>
                          <span className="text-slate-600">:</span>
                          <span>{match.scoreB}</span>
                        </div>
                        <span className="flex-1 text-left truncate">{getTeamName(match.teamBId)}</span>
                      </div>
                      <p className="text-center text-[9px] text-slate-500 mt-2 font-black uppercase tracking-widest">{match.date}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-slate-800">
                  <Swords className="w-12 h-12 mb-4 opacity-10" />
                  <p className="font-medium text-sm text-slate-600">Awaiting first encoding...</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
