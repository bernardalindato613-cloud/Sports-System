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
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Event Identity Banner */}
      <div className="relative overflow-hidden rounded-[3.5rem] bg-slate-900 border border-white/5 premium-shadow">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/10 to-transparent pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="p-10 md:p-16 flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="space-y-6 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/20 rounded-full border border-primary/30">
              <Zap className="w-4 h-4 text-primary animate-pulse" />
              <span className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">Live Event Active</span>
            </div>
            <h1 className="text-5xl md:text-8xl font-black text-white tracking-tighter leading-none">
              Elite <span className="text-primary italic">Champions</span> Cup
            </h1>
            <p className="text-slate-400 text-xl font-medium max-w-2xl leading-relaxed">
              Official real-time results for the Regional Sports Championship. All data is verified by the ArenaLeader Tabulation Engine.
            </p>
          </div>
          <div className="flex flex-col items-center justify-center p-10 bg-black/50 rounded-[3rem] border border-white/10 backdrop-blur-3xl min-w-[240px] shadow-2xl">
             <div className="relative mb-4">
               <Trophy className="w-20 h-20 text-amber-500 drop-shadow-[0_0_20px_rgba(245,158,11,0.6)]" />
               <Star className="w-8 h-8 text-primary absolute -top-3 -right-3 animate-pulse" />
             </div>
             <p className="text-[11px] font-black uppercase text-slate-500 tracking-[0.4em] mb-2">Current Leader</p>
             <p className="text-2xl font-black text-white truncate max-w-[200px]">{stats.activeLeader}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 bg-slate-900/60 p-10 rounded-[3rem] border border-white/5 backdrop-blur-sm">
        <div className="flex items-center gap-8">
          <Avatar className="h-24 w-24 border-4 border-primary/20 shadow-2xl ring-4 ring-black/50">
            <AvatarImage src={user?.photoURL || ""} />
            <AvatarFallback className="bg-primary text-white text-3xl font-black uppercase">
              {user?.displayName?.charAt(0) || user?.email?.charAt(0) || <UserIcon className="w-10 h-10" />}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="text-[11px] font-black uppercase text-slate-500 tracking-[0.3em] mb-2">
              Welcome back, {user?.displayName || "Official"}
            </p>
            <h2 className="text-5xl font-black tracking-tighter text-white">
              {isAdmin ? "Tabulation Center" : "Viewer Portal"}
            </h2>
            <div className="flex items-center gap-4 mt-4">
              {isAdmin ? (
                <Badge className="px-4 py-1.5 rounded-full bg-primary/20 text-primary border-primary/30 gap-2 font-black uppercase text-[10px] tracking-widest shadow-lg shadow-primary/10">
                  <ShieldCheck className="w-4 h-4" /> Verified Official Status
                </Badge>
              ) : (
                <Badge variant="outline" className="px-4 py-1.5 rounded-full border-slate-800 text-slate-500 gap-2 font-black uppercase text-[10px] tracking-widest bg-slate-900/50">
                  <ShieldAlert className="w-4 h-4" /> Viewer Access Mode
                </Badge>
              )}
              <span className="text-[11px] font-black text-slate-600 uppercase tracking-widest">{user?.email}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="secondary" asChild className="rounded-2xl px-10 h-14 font-black bg-slate-800 hover:bg-slate-700 text-white shadow-2xl transition-all hover:scale-105 active:scale-95">
            <Link href="/standings">
              View All Standings <ChevronRight className="w-5 h-5 ml-2" />
            </Link>
          </Button>
        </div>
      </div>

      {isAuthorizedPending && (
        <Card className="rounded-[3rem] border-none bg-amber-900/20 border-l-8 border-l-amber-500 overflow-hidden shadow-2xl animate-bounce-subtle">
          <CardContent className="p-10 flex flex-col md:flex-row items-center justify-between gap-10">
            <div className="flex items-center gap-8">
              <div className="p-6 bg-amber-500 rounded-[2rem] shadow-2xl shadow-amber-500/30">
                <AlertTriangle className="w-10 h-10 text-black" />
              </div>
              <div>
                <h4 className="font-black text-white text-2xl uppercase tracking-tight">Administrative Activation Required</h4>
                <p className="text-amber-200/60 text-lg font-medium mt-2">
                  Logged in as {user?.email}. You are authorized for official status. Complete identity verification to unlock management tools.
                </p>
              </div>
            </div>
            <Button asChild className="bg-amber-500 hover:bg-amber-600 text-black font-black rounded-2xl h-16 px-12 shadow-2xl shadow-amber-500/20 text-lg">
              <Link href="/admin-setup">Initialize Official Role</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {isAdmin && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="rounded-[3rem] border-none bg-slate-900 hover:bg-slate-800/80 transition-all border border-white/10 group cursor-pointer premium-shadow hover:-translate-y-1" asChild>
            <Link href="/teams">
              <CardContent className="p-10 flex items-center gap-6">
                <div className="p-5 bg-blue-900/40 rounded-[2rem] group-hover:scale-110 transition-transform shadow-lg shadow-blue-500/5">
                  <PlusCircle className="w-10 h-10 text-blue-400" />
                </div>
                <div>
                  <h4 className="font-black text-white text-xl">Register Team</h4>
                  <p className="text-[11px] uppercase font-black text-slate-500 tracking-[0.2em] mt-1">Manage Roster</p>
                </div>
              </CardContent>
            </Link>
          </Card>
          <Card className="rounded-[3rem] border-none bg-slate-900 hover:bg-slate-800/80 transition-all border border-white/10 group cursor-pointer premium-shadow hover:-translate-y-1" asChild>
            <Link href="/matches">
              <CardContent className="p-10 flex items-center gap-6">
                <div className="p-5 bg-primary/20 rounded-[2rem] group-hover:scale-110 transition-transform shadow-lg shadow-primary/5">
                  <Calculator className="w-10 h-10 text-primary" />
                </div>
                <div>
                  <h4 className="font-black text-white text-xl">Encode Score</h4>
                  <p className="text-[11px] uppercase font-black text-slate-500 tracking-[0.2em] mt-1">Official Tabulation</p>
                </div>
              </CardContent>
            </Link>
          </Card>
          <Card className="rounded-[3rem] border-none bg-slate-900 hover:bg-slate-800/80 transition-all border border-white/10 group cursor-pointer premium-shadow hover:-translate-y-1" asChild>
            <Link href="/officials">
              <CardContent className="p-10 flex items-center gap-6">
                <div className="p-5 bg-indigo-900/40 rounded-[2rem] group-hover:scale-110 transition-transform shadow-lg shadow-indigo-500/5">
                  <UserCheck className="w-10 h-10 text-indigo-400" />
                </div>
                <div>
                  <h4 className="font-black text-white text-xl">Verify Officials</h4>
                  <p className="text-[11px] uppercase font-black text-slate-500 tracking-[0.2em] mt-1">Identity Registry</p>
                </div>
              </CardContent>
            </Link>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="rounded-[3rem] border-none shadow-sm bg-slate-900 premium-shadow border border-white/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2 p-8">
            <CardTitle className="text-[11px] font-black text-slate-500 uppercase tracking-[0.3em]">Validated Roster</CardTitle>
            <div className="p-3 bg-blue-900/20 rounded-2xl"><Users className="w-6 h-6 text-blue-400" /></div>
          </CardHeader>
          <CardContent className="p-8 pt-0">
            <div className="text-5xl font-black text-white">{stats.totalTeams}</div>
            <p className="text-xs text-slate-500 mt-2 uppercase font-black tracking-widest">Participating Teams</p>
          </CardContent>
        </Card>

        <Card className="rounded-[3rem] border-none shadow-sm bg-slate-900 premium-shadow border-l-8 border-l-amber-500">
          <CardHeader className="flex flex-row items-center justify-between pb-2 p-8">
            <CardTitle className="text-[11px] font-black text-slate-500 uppercase tracking-[0.3em]">Rank 1 Leader</CardTitle>
            <div className="p-3 bg-amber-900/20 rounded-2xl"><Trophy className="w-6 h-6 text-amber-500" /></div>
          </CardHeader>
          <CardContent className="p-8 pt-0">
            <div className="text-5xl font-black text-white truncate">{stats.activeLeader}</div>
            <p className="text-xs text-slate-500 mt-2 uppercase font-black tracking-widest">Tournament Leader</p>
          </CardContent>
        </Card>

        <Card className="rounded-[3rem] border-none shadow-sm bg-slate-900 premium-shadow border border-white/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2 p-8">
            <CardTitle className="text-[11px] font-black text-slate-500 uppercase tracking-[0.3em]">Encoded Entries</CardTitle>
            <div className="p-3 bg-indigo-900/20 rounded-2xl"><FileCheck className="w-6 h-6 text-indigo-400" /></div>
          </CardHeader>
          <CardContent className="p-8 pt-0">
            <div className="text-5xl font-black text-white">{stats.totalMatches}</div>
            <p className="text-xs text-slate-500 mt-2 uppercase font-black tracking-widest">Verified Results</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <Card className="lg:col-span-2 rounded-[3.5rem] border-none premium-shadow bg-slate-900 overflow-hidden border border-white/5">
          <CardHeader className="border-b border-slate-800 bg-slate-900/50 p-10 flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-4 text-3xl font-black text-white tracking-tighter">
              <BarChart3 className="text-primary w-10 h-10" />
              Performance Analytics
            </CardTitle>
          </CardHeader>
          <CardContent className="p-10">
            <div className="h-[350px] w-full">
              <ChartContainer config={{
                points: { label: "Points", color: "hsl(var(--primary))" }
              }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis 
                      dataKey="name" 
                      stroke="#475569" 
                      fontSize={11} 
                      fontWeight="black" 
                      axisLine={false} 
                      tickLine={false}
                      tick={{ dy: 10 }}
                    />
                    <YAxis 
                      stroke="#475569" 
                      fontSize={11} 
                      fontWeight="black" 
                      axisLine={false} 
                      tickLine={false}
                    />
                    <Tooltip content={<ChartTooltipContent hideLabel />} />
                    <Bar 
                      dataKey="points" 
                      radius={[15, 15, 0, 0]}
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

        <Card className="rounded-[3.5rem] border-none premium-shadow bg-slate-900 overflow-hidden border border-white/5">
          <CardHeader className="border-b border-slate-800 bg-slate-900/50 p-10">
            <CardTitle className="flex items-center gap-4 text-2xl font-black text-white tracking-tighter">
              <Clock className="text-indigo-400 w-8 h-8" />
              Latest Trace
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <div className="space-y-6">
              {recentMatches && recentMatches.length > 0 ? (
                recentMatches.slice(0, 5).map((match) => (
                  <div key={match.id} className="p-6 rounded-[2rem] border border-white/5 bg-slate-950/50 group hover:bg-slate-900 transition-all duration-300">
                    <div className="flex items-center justify-between text-[11px] font-black text-slate-500 uppercase tracking-widest mb-3">
                      <span>{match.date}</span>
                      <Badge variant="outline" className="text-[9px] px-2 py-0 border-slate-800 text-slate-600">Verified Result</Badge>
                    </div>
                    <div className="flex items-center justify-between gap-6 font-black text-white text-base">
                      <span className="truncate flex-1 text-right group-hover:text-primary transition-colors">{getTeamName(match.teamAId)}</span>
                      <div className="px-5 py-2 bg-slate-900 rounded-2xl text-primary font-mono text-xl font-black ring-1 ring-white/5">
                        {match.scoreA}:{match.scoreB}
                      </div>
                      <span className="truncate flex-1 group-hover:text-primary transition-colors">{getTeamName(match.teamBId)}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-24 text-center opacity-30">
                  <Swords className="w-16 h-16 mx-auto mb-6 text-slate-700" />
                  <p className="text-sm font-black uppercase tracking-[0.3em] text-slate-600">Awaiting First Match</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-[3.5rem] border-none premium-shadow bg-slate-900 overflow-hidden border border-white/5">
        <CardHeader className="border-b border-slate-800 bg-slate-900/50 p-10">
          <CardTitle className="flex items-center gap-4 text-3xl font-black text-white tracking-tighter">
            <Calculator className="text-primary w-10 h-10" />
            Live Ranking Tabulation
          </CardTitle>
        </CardHeader>
        <CardContent className="p-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {topTeams && topTeams.length > 0 ? (
              topTeams.map((team, index) => (
                <div key={team.id} className="group flex items-center justify-between p-8 rounded-[2.5rem] bg-slate-800/40 hover:bg-slate-800 border border-transparent hover:border-slate-700 transition-all duration-500 shadow-xl">
                  <div className="flex items-center gap-8">
                    <div className={`flex items-center justify-center w-16 h-16 rounded-[1.5rem] font-black text-2xl ${
                      index === 0 ? "bg-amber-500 text-black shadow-2xl shadow-amber-500/30" : "bg-slate-950 text-slate-500 border border-white/5"
                    }`}>
                      {index + 1}
                    </div>
                    <div>
                      <span className="text-2xl font-black text-white group-hover:text-primary transition-colors block leading-none">{team.name}</span>
                      <div className="flex gap-4 text-[11px] uppercase font-black text-slate-500 mt-3 tracking-widest">
                        <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-green-500" /> W: {team.wins}</span>
                        <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-red-500" /> L: {team.losses}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-4xl font-black text-primary tracking-tighter">{team.points}</div>
                    <div className="text-[11px] uppercase font-black text-slate-600 tracking-[0.4em] mt-1">Pts</div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-2 py-32 text-center">
                <p className="text-slate-700 font-black uppercase tracking-[0.4em]">No results found for tabulation.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}