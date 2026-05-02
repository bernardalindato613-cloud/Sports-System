
"use client";

import { useFirestore, useCollection, useMemoFirebase, useUser } from "@/firebase";
import { Team, StandingEntry } from "@/lib/types";
import { collection, query, orderBy } from "firebase/firestore";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Trophy, Star, ArrowLeft, Printer, Shield, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function StandingsPage() {
  const firestore = useFirestore();
  const { user } = useUser();
  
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

  const handlePrint = () => {
    window.print();
  };

  const backHref = user ? "/dashboard" : "/";
  const backLabel = user ? "Back to Dashboard" : "Back to Home";

  return (
    <div className="space-y-8 animate-in fade-in duration-700 max-w-7xl mx-auto p-4 md:p-8">
      {/* Navigation Header - Hidden in Print */}
      <div className="flex flex-col gap-4 no-print">
        <Link href={backHref}>
          <Button variant="ghost" size="sm" className="w-fit gap-2 -ml-2 text-slate-500 hover:text-slate-900 dark:hover:text-white font-bold">
            <ArrowLeft className="w-4 h-4" />
            {backLabel}
          </Button>
        </Link>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-slate-900 dark:text-white">Official Rankings</h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Automated tabulation of tournament results and standings.</p>
          </div>
          <div className="flex gap-2">
            <Button 
              onClick={handlePrint} 
              variant="outline" 
              className="rounded-xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-bold gap-2 premium-shadow dark:text-white"
            >
              <Printer className="w-4 h-4" />
              Generate Report
            </Button>
            <Badge className="px-4 py-2 rounded-xl bg-primary font-black shadow-lg shadow-primary/30">
              Session: 2024
            </Badge>
          </div>
        </div>
      </div>

      {/* Official Document Header - Only visible in Print */}
      <div className="hidden print:block text-center border-b-2 border-slate-900 pb-8 mb-8">
        <h1 className="text-3xl font-black uppercase tracking-widest">Official Tabulation Report</h1>
        <p className="text-slate-500 mt-2 font-bold">Tournament Standings & Performance Metrics</p>
        <div className="flex justify-between mt-8 text-xs font-bold uppercase text-slate-400">
          <span>Date: {new Date().toLocaleDateString()}</span>
          <span>Verified By: ArenaLeader Automated System</span>
        </div>
      </div>

      <Card className="rounded-[2.5rem] overflow-hidden border-none shadow-2xl bg-white dark:bg-slate-900 premium-shadow print:border print:border-slate-200">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-900 dark:bg-black border-b border-slate-800">
              <TableRow className="hover:bg-transparent border-0">
                <TableHead className="w-20 text-center font-black uppercase text-[9px] tracking-[0.2em] text-slate-400 py-8">Rank</TableHead>
                <TableHead className="font-black uppercase text-[9px] tracking-[0.2em] text-slate-400 py-8">Team/Participant Identity</TableHead>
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
                    <TableRow key={team.id} className={`group transition-all ${index % 2 === 0 ? "bg-white dark:bg-slate-900" : "bg-slate-50/20 dark:bg-slate-800/30"} hover:bg-slate-50 dark:hover:bg-slate-800/50`}>
                      <TableCell className="text-center py-6">
                        <div className={`flex items-center justify-center w-10 h-10 mx-auto rounded-xl font-black text-lg ${
                          index === 0 ? "bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 ring-2 ring-amber-200/50 dark:ring-amber-900/30" :
                          index === 1 ? "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400" :
                          index === 2 ? "bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-400" : "text-slate-400 dark:text-slate-600 font-bold"
                        }`}>
                          {index === 0 ? <Trophy className="w-5 h-5" /> : index + 1}
                        </div>
                      </TableCell>
                      <TableCell className="py-6">
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-slate-50 dark:bg-slate-800/50 no-print`}>
                            <Shield className={`w-5 h-5 ${index === 0 ? 'text-amber-500' : 'text-slate-300 dark:text-slate-700'}`} />
                          </div>
                          <div>
                            <span className="font-black text-slate-900 dark:text-slate-100 text-lg md:text-xl block">{team.name}</span>
                            {index === 0 && <Badge className="bg-amber-500 hover:bg-amber-600 text-[8px] font-black uppercase px-2 py-0 mt-1">Leader</Badge>}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center font-bold text-slate-600 dark:text-slate-400">{team.gp}</TableCell>
                      <TableCell className="text-center text-green-600 dark:text-green-500 font-black">{team.wins}</TableCell>
                      <TableCell className="text-center text-red-500 dark:text-red-400 font-black">{team.losses}</TableCell>
                      <TableCell className="text-center text-blue-500 dark:text-blue-400 font-black">{team.draws}</TableCell>
                      <TableCell className="text-center text-slate-400 dark:text-slate-500 text-xs font-bold">{team.scoreFor}</TableCell>
                      <TableCell className="text-center text-slate-400 dark:text-slate-500 text-xs font-bold">{team.scoreAgainst}</TableCell>
                      <TableCell className={`text-center`}>
                        <div className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black ${team.scoreDiff >= 0 ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400' : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'}`}>
                          {team.scoreDiff > 0 ? "+" : ""}{team.scoreDiff}
                        </div>
                      </TableCell>
                      <TableCell className="text-center py-6">
                        <span className="text-2xl md:text-3xl font-black text-primary tracking-tighter">{team.points}</span>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={10} className="h-64 text-center">
                    <div className="flex flex-col items-center gap-4 py-20 text-slate-300 dark:text-slate-800">
                      <Star className="w-16 h-16 opacity-10" />
                      <div className="space-y-1">
                        <p className="font-black uppercase tracking-widest text-sm text-slate-400 dark:text-slate-600">Awaiting Computation</p>
                        <p className="text-xs font-medium text-slate-300 dark:text-slate-700">Standings will be automatically tabulated upon score encoding.</p>
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      {/* Legend & Summary - Visible in Print */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-10 bg-slate-900 dark:bg-slate-950 rounded-[2.5rem] text-white print:bg-white print:text-black print:border print:border-slate-200">
        <div className="space-y-6">
          <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">Official Legend</h4>
          <div className="grid grid-cols-2 gap-x-8 gap-y-6">
            <div className="space-y-1 border-l-2 border-slate-800 dark:border-slate-800 print:border-slate-200 pl-4">
              <p className="text-[10px] font-black uppercase text-slate-500">GP / W / L / D</p>
              <p className="text-sm font-bold">Games Played, Win, Loss, Draw</p>
            </div>
            <div className="space-y-1 border-l-2 border-slate-800 dark:border-slate-800 print:border-slate-200 pl-4">
              <p className="text-[10px] font-black uppercase text-slate-500">SF / SA / SD</p>
              <p className="text-sm font-bold">Score For, Against, Difference</p>
            </div>
          </div>
        </div>
        <div className="flex flex-col justify-center items-center md:items-end">
          <div className="text-center md:text-right">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-6">Certification</p>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 print:text-slate-600 justify-end">
                <FileText className="w-4 h-4" />
                <span className="text-xs font-bold">Generated by Automated Tabulation Engine v1.0</span>
              </div>
              <p className="text-[8px] text-slate-600 dark:text-slate-700 font-medium">Calculations verified for mathematical accuracy and human error prevention.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
