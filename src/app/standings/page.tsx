"use client";

import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { Team, StandingEntry } from "@/lib/types";
import { collection, query, orderBy } from "firebase/firestore";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Trophy, Star, ChevronUp, ChevronDown, ArrowLeft, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function StandingsPage() {
  const firestore = useFirestore();
  
  const teamsQuery = useMemoFirebase(() => 
    query(collection(firestore, "teams"), orderBy("points", "desc")),
    [firestore]
  );

  const { data: teams } = useCollection<Team>(teamsQuery);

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
    <div className="space-y-8 animate-in fade-in duration-700 max-w-7xl mx-auto p-8">
      <div className="flex flex-col gap-4">
        <Link href="/">
          <Button variant="ghost" size="sm" className="w-fit gap-2 -ml-2 text-slate-500 hover:text-slate-900 font-bold">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Button>
        </Link>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-5xl font-black tracking-tighter text-slate-900">Leaderboard</h2>
            <p className="text-slate-500 font-medium mt-1">Real-time tournament tabulation and performance ranking.</p>
          </div>
          <div className="flex gap-2">
            <Badge variant="outline" className="px-4 py-2 rounded-xl bg-white font-bold text-slate-600 border-slate-200 premium-shadow">
              Live Updates
            </Badge>
            <Badge className="px-4 py-2 rounded-xl bg-primary font-black shadow-lg shadow-primary/30">
              Season 2024
            </Badge>
          </div>
        </div>
      </div>

      <Card className="rounded-[3rem] overflow-hidden border-none shadow-2xl shadow-slate-200/50 bg-white premium-shadow">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-900 border-b border-slate-800">
              <TableRow className="hover:bg-transparent border-0">
                <TableHead className="w-20 text-center font-black uppercase text-[9px] tracking-[0.2em] text-slate-400 py-8">Rank</TableHead>
                <TableHead className="font-black uppercase text-[9px] tracking-[0.2em] text-slate-400 py-8">Team Identity</TableHead>
                <TableHead className="text-center font-black uppercase text-[9px] tracking-[0.2em] text-slate-400 py-8">GP</TableHead>
                <TableHead className="text-center font-black uppercase text-[9px] tracking-[0.2em] text-green-500/80 py-8">W</TableHead>
                <TableHead className="text-center font-black uppercase text-[9px] tracking-[0.2em] text-red-500/80 py-8">L</TableHead>
                <TableHead className="text-center font-black uppercase text-[9px] tracking-[0.2em] text-blue-500/80 py-8">D</TableHead>
                <TableHead className="text-center font-black uppercase text-[9px] tracking-[0.2em] text-slate-400 py-8">SF</TableHead>
                <TableHead className="text-center font-black uppercase text-[9px] tracking-[0.2em] text-slate-400 py-8">SA</TableHead>
                <TableHead className="text-center font-black uppercase text-[9px] tracking-[0.2em] text-slate-400 py-8">SD</TableHead>
                <TableHead className="text-center font-black uppercase text-[9px] tracking-[0.2em] text-primary py-8">Points</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {standings.length > 0 ? (
                standings.map((team, index) => {
                  return (
                    <TableRow key={team.id} className={`group transition-all ${index % 2 === 0 ? "bg-white" : "bg-slate-50/20"} hover:bg-slate-50`}>
                      <TableCell className="text-center py-6">
                        <div className={`flex items-center justify-center w-10 h-10 mx-auto rounded-xl font-black text-lg ${
                          index === 0 ? "bg-amber-100 text-amber-600 ring-2 ring-amber-200/50 shadow-xl shadow-amber-500/10" :
                          index === 1 ? "bg-slate-100 text-slate-500" :
                          index === 2 ? "bg-orange-100 text-orange-600" : "text-slate-400 font-bold"
                        }`}>
                          {index === 0 ? <Trophy className="w-5 h-5" /> : index + 1}
                        </div>
                      </TableCell>
                      <TableCell className="py-6">
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 ${index === 0 ? 'bg-amber-50' : 'bg-slate-50'}`}>
                            <Shield className={`w-5 h-5 ${index === 0 ? 'text-amber-500' : 'text-slate-300'}`} />
                          </div>
                          <div>
                            <span className="font-black text-slate-900 text-xl block group-hover:text-primary transition-colors">{team.name}</span>
                            {index === 0 && <Badge className="bg-amber-500 hover:bg-amber-600 text-[8px] font-black uppercase px-2 py-0 mt-1">Champion</Badge>}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center font-bold text-slate-600">{team.gp}</TableCell>
                      <TableCell className="text-center text-green-600 font-black">{team.wins}</TableCell>
                      <TableCell className="text-center text-red-500 font-black">{team.losses}</TableCell>
                      <TableCell className="text-center text-blue-500 font-black">{team.draws}</TableCell>
                      <TableCell className="text-center text-slate-400 text-xs font-bold">{team.scoreFor}</TableCell>
                      <TableCell className="text-center text-slate-400 text-xs font-bold">{team.scoreAgainst}</TableCell>
                      <TableCell className={`text-center`}>
                        <div className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black ${team.scoreDiff >= 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                          {team.scoreDiff > 0 ? <ChevronUp className="w-3 h-3" /> : team.scoreDiff < 0 ? <ChevronDown className="w-3 h-3" /> : null}
                          {Math.abs(team.scoreDiff)}
                        </div>
                      </TableCell>
                      <TableCell className="text-center py-6">
                        <span className="text-3xl font-black text-primary tracking-tighter">{team.points}</span>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={10} className="h-64 text-center">
                    <div className="flex flex-col items-center gap-4 py-20 text-slate-300">
                      <Star className="w-16 h-16 opacity-10 animate-pulse" />
                      <div className="space-y-1">
                        <p className="font-black uppercase tracking-widest text-sm">Awaiting Competition Results</p>
                        <p className="text-xs font-medium">Standings will be tabulated as soon as match reports are submitted.</p>
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-10 bg-slate-900 rounded-[3rem] text-white premium-shadow">
        <div className="space-y-6">
          <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">Legend & Glossary</h4>
          <div className="grid grid-cols-2 gap-x-8 gap-y-6">
            <div className="space-y-1 border-l-2 border-slate-800 pl-4">
              <p className="text-[10px] font-black uppercase text-slate-500">GP</p>
              <p className="text-sm font-bold">Games Played</p>
            </div>
            <div className="space-y-1 border-l-2 border-slate-800 pl-4">
              <p className="text-[10px] font-black uppercase text-slate-500">W / L / D</p>
              <p className="text-sm font-bold">Win / Loss / Draw</p>
            </div>
            <div className="space-y-1 border-l-2 border-slate-800 pl-4">
              <p className="text-[10px] font-black uppercase text-slate-500">SF / SA</p>
              <p className="text-sm font-bold">Score For / Against</p>
            </div>
            <div className="space-y-1 border-l-2 border-slate-800 pl-4">
              <p className="text-[10px] font-black uppercase text-slate-500">SD</p>
              <p className="text-sm font-bold">Score Difference</p>
            </div>
          </div>
        </div>
        <div className="flex flex-col justify-center items-center md:items-end">
          <div className="text-center md:text-right">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-6">Standard Scoring System</p>
            <div className="flex gap-10">
              <div className="text-center">
                <p className="text-5xl font-black text-white">3</p>
                <p className="text-[10px] uppercase font-black text-slate-500 mt-2">Win</p>
              </div>
              <div className="text-center">
                <p className="text-5xl font-black text-slate-400">1</p>
                <p className="text-[10px] uppercase font-black text-slate-500 mt-2">Draw</p>
              </div>
              <div className="text-center">
                <p className="text-5xl font-black text-slate-600">0</p>
                <p className="text-[10px] uppercase font-black text-slate-500 mt-2">Loss</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
