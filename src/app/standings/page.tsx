"use client";

import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { Team, StandingEntry } from "@/lib/types";
import { collection, query, orderBy } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Trophy, Medal, Star, ChevronUp, ChevronDown, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function StandingsPage() {
  const firestore = useFirestore();
  
  const teamsQuery = useMemoFirebase(() => 
    query(collection(firestore, "teams"), orderBy("points", "desc")),
    [firestore]
  );

  const { data: teams, isLoading } = useCollection<Team>(teamsQuery);

  const standings: StandingEntry[] = (teams || []).map(data => ({
    ...data,
    gp: data.wins + data.losses + data.draws,
    scoreDiff: data.scoreFor - data.scoreAgainst
  })).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.scoreDiff !== a.scoreDiff) return b.scoreDiff - a.scoreDiff;
    return b.wins - a.wins;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col gap-4">
        <Link href="/dashboard">
          <Button variant="ghost" size="sm" className="w-fit gap-2 -ml-2 text-slate-500 hover:text-slate-900">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Button>
        </Link>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-4xl font-black tracking-tight text-slate-900">Leaderboard</h2>
            <p className="text-slate-500 font-medium mt-1">Real-time tournament tabulation and rank distribution.</p>
          </div>
          <div className="flex gap-2">
            <Badge variant="outline" className="px-4 py-1.5 rounded-full bg-white font-bold text-slate-600 border-slate-200">
              Live Updates
            </Badge>
            <Badge className="px-4 py-1.5 rounded-full bg-primary font-bold">
              Season 2024
            </Badge>
          </div>
        </div>
      </div>

      <Card className="rounded-[2.5rem] overflow-hidden border-none shadow-2xl shadow-slate-200/50 premium-shadow bg-white">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/80 border-b border-slate-100">
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-16 text-center font-black uppercase text-[10px] tracking-widest">Rank</TableHead>
                <TableHead className="font-black uppercase text-[10px] tracking-widest">Team Identity</TableHead>
                <TableHead className="text-center font-black uppercase text-[10px] tracking-widest">GP</TableHead>
                <TableHead className="text-center font-black uppercase text-[10px] tracking-widest">W</TableHead>
                <TableHead className="text-center font-black uppercase text-[10px] tracking-widest">L</TableHead>
                <TableHead className="text-center font-black uppercase text-[10px] tracking-widest">D</TableHead>
                <TableHead className="text-center font-black uppercase text-[10px] tracking-widest">SF</TableHead>
                <TableHead className="text-center font-black uppercase text-[10px] tracking-widest">SA</TableHead>
                <TableHead className="text-center font-black uppercase text-[10px] tracking-widest">SD</TableHead>
                <TableHead className="text-center font-black uppercase text-[10px] tracking-widest text-primary">Points</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {standings.length > 0 ? (
                standings.map((team, index) => {
                  const isTop3 = index < 3;
                  return (
                    <TableRow key={team.id} className={index % 2 === 0 ? "bg-white" : "bg-slate-50/30"}>
                      <TableCell className="text-center">
                        <div className={`flex items-center justify-center w-8 h-8 mx-auto rounded-lg font-black ${
                          index === 0 ? "bg-amber-100 text-amber-600 ring-2 ring-amber-200" :
                          index === 1 ? "bg-slate-100 text-slate-500" :
                          index === 2 ? "bg-orange-100 text-orange-600" : "text-slate-400"
                        }`}>
                          {index === 0 ? <Trophy className="w-4 h-4" /> : index + 1}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <span className="font-black text-slate-800 text-lg">{team.name}</span>
                          {index === 0 && <Badge className="bg-amber-500 hover:bg-amber-600 text-[9px] font-black uppercase">Champion</Badge>}
                        </div>
                      </TableCell>
                      <TableCell className="text-center font-bold text-slate-500">{team.gp}</TableCell>
                      <TableCell className="text-center text-green-600 font-black">{team.wins}</TableCell>
                      <TableCell className="text-center text-red-500 font-black">{team.losses}</TableCell>
                      <TableCell className="text-center text-blue-500 font-black">{team.draws}</TableCell>
                      <TableCell className="text-center text-slate-400 text-xs font-bold">{team.scoreFor}</TableCell>
                      <TableCell className="text-center text-slate-400 text-xs font-bold">{team.scoreAgainst}</TableCell>
                      <TableCell className={`text-center`}>
                        <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-black ${team.scoreDiff >= 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                          {team.scoreDiff > 0 ? <ChevronUp className="w-3 h-3" /> : team.scoreDiff < 0 ? <ChevronDown className="w-3 h-3" /> : null}
                          {Math.abs(team.scoreDiff)}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="text-2xl font-black text-primary">{team.points}</span>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={10} className="h-48 text-center">
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <Star className="w-12 h-12 opacity-10 animate-spin-slow" />
                      <p className="font-bold uppercase tracking-widest text-xs">Waiting for competition data...</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      <div className="flex flex-col md:flex-row justify-between gap-6 p-8 bg-slate-900 rounded-[2rem] text-white">
        <div className="space-y-4">
          <h4 className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Legend</h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            <div className="space-y-1">
              <p className="text-[10px] font-black uppercase text-slate-500">GP</p>
              <p className="text-sm font-bold">Games Played</p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-black uppercase text-slate-500">W / L / D</p>
              <p className="text-sm font-bold">Win / Loss / Draw</p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-black uppercase text-slate-500">SF / SA</p>
              <p className="text-sm font-bold">Score For / Against</p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-black uppercase text-slate-500">SD</p>
              <p className="text-sm font-bold">Score Difference</p>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-center md:justify-end">
          <div className="text-right">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Scoring System</p>
            <div className="flex gap-4">
              <div className="text-center"><p className="text-2xl font-black">3</p><p className="text-[8px] uppercase font-bold text-slate-400">Win</p></div>
              <div className="text-center"><p className="text-2xl font-black">1</p><p className="text-[8px] uppercase font-bold text-slate-400">Draw</p></div>
              <div className="text-center"><p className="text-2xl font-black">0</p><p className="text-[8px] uppercase font-bold text-slate-400">Loss</p></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
