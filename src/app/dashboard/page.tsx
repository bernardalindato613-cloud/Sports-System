
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, Users, Swords, Clock, ChevronRight, Calculator, FileCheck, ShieldAlert, PlusCircle, UserCheck, ShieldCheck, AlertTriangle, User as UserIcon, BarChart3, Star, Zap } from "lucide-react";
import { collection, query, orderBy, limit, doc } from "firebase/firestore";
import { useFirestore, useCollection, useMemoFirebase, useUser, useDoc } from "@/firebase";
import { Team, Match } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

const AUTHORIZED_ADMIN_EMAIL = "admin@Sports.com";

export default function DashboardPage() {
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();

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

  const chartData = topTeams?.map(team => ({
    name: team.name,
    points: team.points
  })) || [];

  const getTeamName = (id: string) => allTeams?.find(t => t.id === id)?.name || "Unknown";

  if (isUserLoading || adminLoading || teamsLoading || matchesLoading) {
    return (
      <div className="space-y-8 animate-pulse p-8">
        <div className="flex items-center gap-4 mb-8">
          <Skeleton className="h-14 w-14 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-8 w-64" />
          </div>
        </div>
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
      {/* Event Identity Banner */}
      <div className="relative overflow-hidden rounded-[3rem] bg-slate-900 border border-white/5 premium-shadow">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-primary/10 to-transparent pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/20 rounded-full border border-primary/30">
              <Zap className="w-3.5 h-3.5 text-primary" />
              <span className="text-[10px] font-black uppercase tracking-widest text-primary">Live Event Active</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter leading-none">
              Elite <span className="text-primary italic">Champions</span> Cup
            </h1>
            <p className="text-slate-400 text-lg font-medium max-w-xl">
              Official real-time results for the Regional Sports Championship. All data is verified by the ArenaLeader Tabulation Engine.
            </p>
          </div>
          <div className="flex flex-col items-center justify-center p-8 bg-black/40 rounded-[2.5rem] border border-white/5 backdrop-blur-xl min-w-[200px]">
             <div className="relative">
               <Trophy className="w-16 h-16 text-amber-500 mb-2 drop-shadow-[0_0_15px_rgba(245,158,11,0.5)]" />
               <Star className="w-6 h-6 text-primary absolute -top-2 -right-2 animate-pulse" />
             </div>
             <p className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Current Leader</p>
             <p className="text-xl font-black text-white truncate max-w-[150px]">{stats.activeLeader}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900/40 p-8 rounded-[2.5rem] border border-white/5">
        <div className="flex items-center gap-6">
          <Avatar className="h-20 w-20 border-4 border-primary/20 shadow-2xl">
            <AvatarImage src={user?.photoURL || ""} />
            <AvatarFallback className="bg-primary text-white text-2xl font-black uppercase">
              {user?.displayName?.charAt(0) || user?.email?.charAt(0) || <UserIcon className="w-8 h-8" />}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="text-xs font-black uppercase text-slate-500 tracking-[0.2em] mb-1">
              Welcome back, {user?.displayName || "Official"}
            </p>
            <h2 className="text-4xl font-black tracking-tight text-white">
              {isAdmin ? "Tabulation Center" : "Viewer Portal"}
            </h2>
            <div className="flex items-center gap-3 mt-3">
              {isAdmin ? (
                <Badge className="px-3 py-1 rounded-full bg-primary/20 text-primary border-primary/30 gap-1.5 font-black uppercase text-[10px] tracking-widest">
                  <ShieldCheck className="w-3 h-3" /> Verified Official Status
                </Badge>
              ) : (
                <Badge variant="outline" className="px-3 py-1 rounded-full border-slate-800 text-slate-500 gap-1.5 font-black uppercase text-[10px] tracking-widest">
                  <ShieldAlert className="w-3 h-3" /> Viewer Access Mode
                </Badge>
              )}
              <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tighter">{user?.email}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" asChild className="rounded-full px-8 h-12 font-black bg-slate-800 hover:bg-slate-700 text-white shadow-xl">
            <Link href="/standings">
              View All Standings <ChevronRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>

      {isAuthorizedPending && (
        <Card className="rounded-[2rem] border-none bg-amber-900/20 border-l-4 border-l-amber-500 overflow-hidden shadow-2xl animate-bounce-subtle">
          <CardContent className="p-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              <div className="p-4 bg-amber-500 rounded-2xl shadow-lg shadow-amber-500/20">
                <AlertTriangle className="w-8 h-8 text-black" />
              </div>
              <div>
                <h4 className="font-black text-white text-xl uppercase tracking-tight">Administrative Activation Required</h4>
                <p className="text-amber-200/60 text-sm font-medium mt-1">
                  Logged in as {user?.email}. You are authorized for official status. Complete identity verification to unlock management tools.
                </p>
              </div>
            </div>
            <Button asChild className="bg-amber-500 hover:bg-amber-600 text-black font-black rounded-2xl h-14 px-10 shadow-xl shadow-amber-500/20 text-md">
              <Link href="/admin-setup">Initialize Official Role</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {isAdmin && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="rounded-[2rem] border-none bg-slate-900 hover:bg-slate-800/80 transition-all border border-white/5 group cursor-pointer premium-shadow" asChild>
            <Link href="/teams">
              <CardContent className="p-8 flex items-center gap-5">
                <div className="p-4 bg-blue-900/30 rounded-2xl group-hover:scale-110 transition-transform">
                  <PlusCircle className="w-8 h-8 text-blue-400" />
                </div>
                <div>
                  <h4 className="font-black text-white text-lg">Register Team</h4>
                  <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mt-0.5">Manage Roster</p>
                </div>
              </CardContent>
            </Link>
          </Card>
          <Card className="rounded-[2rem] border-none bg-slate-900 hover:bg-slate-800/80 transition-all border border-white/5 group cursor-pointer premium-shadow" asChild>
            <Link href="/matches">
              <CardContent className="p-8 flex items-center gap-5">
                <div className="p-4 bg-primary/20 rounded-2xl group-hover:scale-110 transition-transform">
                  <Calculator className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h4 className="font-black text-white text-lg">Encode Score</h4>
                  <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mt-0.5">Official Tabulation</p>
                </div>
              </CardContent>
            </Link>
          </Card>
          <Card className="rounded-[2rem] border-none bg-slate-900 hover:bg-slate-800/80 transition-all border border-white/5 group cursor-pointer premium-shadow" asChild>
            <Link href="/officials">
              <CardContent className="p-8 flex items-center gap-5">
                <div className="p-4 bg-indigo-900/30 rounded-2xl group-hover:scale-110 transition-transform">
                  <UserCheck className="w-8 h-8 text-indigo-400" />
                </div>
                <div>
                  <h4 className="font-black text-white text-lg">Verify Officials</h4>
                  <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mt-0.5">Identity Registry</p>
                </div>
              </CardContent>
            </Link>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="rounded-[2rem] border-none shadow-sm bg-slate-900 premium-shadow border border-white/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Validated Roster</CardTitle>
            <div className="p-2 bg-blue-900/20 rounded-xl"><Users className="w-5 h-5 text-blue-400" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-white">{stats.totalTeams}</div>
            <p className="text-xs text-slate-500 mt-1 uppercase font-bold tracking-tight">Participating Teams</p>
          </CardContent>
        </Card>

        <Card className="rounded-[2rem] border-none shadow-sm bg-slate-900 premium-shadow border-l-4 border-l-amber-500">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Rank 1 Leader</CardTitle>
            <div className="p-2 bg-amber-900/20 rounded-xl"><Trophy className="w-5 h-5 text-amber-500" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-white truncate">{stats.activeLeader}</div>
            <p className="text-xs text-slate-500 mt-1 uppercase font-bold tracking-tight">Tournament Leader</p>
          </CardContent>
        </Card>

        <Card className="rounded-[2rem] border-none shadow-sm bg-slate-900 premium-shadow border border-white/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Encoded Entries</CardTitle>
            <div className="p-2 bg-indigo-900/20 rounded-xl"><FileCheck className="w-5 h-5 text-indigo-400" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-white">{stats.totalMatches}</div>
            <p className="text-xs text-slate-500 mt-1 uppercase font-bold tracking-tight">Verified Results</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 rounded-[2.5rem] border-none premium-shadow bg-slate-900 overflow-hidden border border-white/5">
          <CardHeader className="border-b border-slate-800 bg-slate-900/50 p-8 flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-3 text-2xl font-black text-white">
              <BarChart3 className="text-primary w-8 h-8" />
              Performance Analytics
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <div className="h-[300px] w-full">
              <ChartContainer config={{
                points: { label: "Points", color: "hsl(var(--primary))" }
              }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis 
                      dataKey="name" 
                      stroke="#475569" 
                      fontSize={10} 
                      fontWeight="bold" 
                      axisLine={false} 
                      tickLine={false}
                    />
                    <YAxis 
                      stroke="#475569" 
                      fontSize={10} 
                      fontWeight="bold" 
                      axisLine={false} 
                      tickLine={false}
                    />
                    <Tooltip content={<ChartTooltipContent hideLabel />} />
                    <Bar 
                      dataKey="points" 
                      radius={[10, 10, 0, 0]}
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index === 0 ? "hsl(var(--primary))" : "#1e293b"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[2.5rem] border-none premium-shadow bg-slate-900 overflow-hidden border border-white/5">
          <CardHeader className="border-b border-slate-800 bg-slate-900/50 p-8">
            <CardTitle className="flex items-center gap-3 text-xl font-black text-white">
              <Clock className="text-indigo-400 w-6 h-6" />
              Latest Trace
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              {recentMatches && recentMatches.length > 0 ? (
                recentMatches.slice(0, 4).map((match) => (
                  <div key={match.id} className="p-4 rounded-2xl border border-white/5 bg-slate-950/50">
                    <div className="flex items-center justify-between text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">
                      <span>{match.date}</span>
                    </div>
                    <div className="flex items-center justify-between gap-4 font-bold text-white text-sm">
                      <span className="truncate flex-1 text-right">{getTeamName(match.teamAId)}</span>
                      <div className="px-3 py-1 bg-slate-900 rounded-lg text-primary font-mono font-black">
                        {match.scoreA}:{match.scoreB}
                      </div>
                      <span className="truncate flex-1">{getTeamName(match.teamBId)}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-20 text-center opacity-20">
                  <Swords className="w-12 h-12 mx-auto mb-4" />
                  <p className="text-xs font-black uppercase tracking-widest">Awaiting First Match</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-[2.5rem] border-none premium-shadow bg-slate-900 overflow-hidden border border-white/5">
        <CardHeader className="border-b border-slate-800 bg-slate-900/50 p-8">
          <CardTitle className="flex items-center gap-3 text-2xl font-black text-white">
            <Calculator className="text-primary w-8 h-8" />
            Live Ranking Tabulation
          </CardTitle>
        </CardHeader>
        <CardContent className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {topTeams && topTeams.length > 0 ? (
              topTeams.map((team, index) => (
                <div key={team.id} className="group flex items-center justify-between p-6 rounded-2xl bg-slate-800/30 hover:bg-slate-800 border border-transparent hover:border-slate-700 transition-all duration-300">
                  <div className="flex items-center gap-6">
                    <div className={`flex items-center justify-center w-12 h-12 rounded-2xl font-black text-xl ${
                      index === 0 ? "bg-amber-500 text-black shadow-lg shadow-amber-500/20" : "bg-slate-950 text-slate-500 border border-white/5"
                    }`}>
                      {index + 1}
                    </div>
                    <div>
                      <span className="text-xl font-bold text-white group-hover:text-primary transition-colors">{team.name}</span>
                      <div className="flex gap-3 text-[10px] uppercase font-black text-slate-500 mt-0.5 tracking-tight">
                        <span>Wins: {team.wins}</span>
                        <span>Losses: {team.losses}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-black text-primary">{team.points}</div>
                    <div className="text-[10px] uppercase font-black text-slate-500 tracking-widest">Points</div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-2 py-20 text-center">
                <p className="text-slate-600 font-bold uppercase tracking-widest">No results found for tabulation.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
