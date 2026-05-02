"use client";

import { useState } from "react";
import { collection, doc, increment, serverTimestamp, writeBatch } from "firebase/firestore";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { Team, Match } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Trash2, Swords, ArrowLeft, Calendar, Trophy, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";
import Link from "next/link";

export default function MatchesPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const teamsQuery = useMemoFirebase(() => collection(firestore, "teams"), [firestore]);
  const matchesQuery = useMemoFirebase(() => collection(firestore, "matches"), [firestore]);

  const { data: teams } = useCollection<Team>(teamsQuery);
  const { data: matches } = useCollection<Match>(matchesQuery);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [form, setForm] = useState({
    teamAId: "",
    teamBId: "",
    scoreA: 0,
    scoreB: 0,
    date: format(new Date(), "yyyy-MM-dd")
  });

  const handleAddMatch = async () => {
    if (!form.teamAId || !form.teamBId) return;
    if (form.teamAId === form.teamBId) {
      toast({ title: "Invalid Match", description: "A team cannot play itself.", variant: "destructive" });
      return;
    }

    const batch = writeBatch(firestore);
    const matchRef = doc(collection(firestore, "matches"));
    
    const sA = Number(form.scoreA);
    const sB = Number(form.scoreB);

    let wA = 0, lA = 0, dA = 0, pA = 0;
    let wB = 0, lB = 0, dB = 0, pB = 0;

    if (sA > sB) { wA = 1; lB = 1; pA = 3; }
    else if (sA < sB) { lA = 1; wB = 1; pB = 3; }
    else { dA = 1; dB = 1; pA = 1; pB = 1; }

    batch.set(matchRef, {
      id: matchRef.id,
      teamAId: form.teamAId,
      teamBId: form.teamBId,
      scoreA: sA,
      scoreB: sB,
      date: form.date,
      createdAt: serverTimestamp()
    });

    const teamARef = doc(firestore, "teams", form.teamAId);
    const teamBRef = doc(firestore, "teams", form.teamBId);

    batch.update(teamARef, {
      wins: increment(wA),
      losses: increment(lA),
      draws: increment(dA),
      points: increment(pA),
      scoreFor: increment(sA),
      scoreAgainst: increment(sB)
    });

    batch.update(teamBRef, {
      wins: increment(wB),
      losses: increment(lB),
      draws: increment(dB),
      points: increment(pB),
      scoreFor: increment(sB),
      scoreAgainst: increment(sA)
    });

    batch.commit().then(() => {
      setIsDialogOpen(false);
      setForm({ teamAId: "", teamBId: "", scoreA: 0, scoreB: 0, date: format(new Date(), "yyyy-MM-dd") });
      toast({ title: "Match Recorded", description: "Tournament standings updated." });
    }).catch(err => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: 'matches',
        operation: 'create',
        requestResourceData: form
      }));
    });
  };

  const handleDeleteMatch = async (match: Match) => {
    if (!confirm("Are you sure you want to delete this match? Team statistics will be adjusted automatically.")) return;

    const batch = writeBatch(firestore);
    const matchRef = doc(firestore, "matches", match.id);
    
    const sA = Number(match.scoreA);
    const sB = Number(match.scoreB);

    let wA = 0, lA = 0, dA = 0, pA = 0;
    let wB = 0, lB = 0, dB = 0, pB = 0;

    if (sA > sB) { wA = -1; lB = -1; pA = -3; }
    else if (sA < sB) { lA = -1; wB = -1; pB = -3; }
    else { dA = -1; dB = -1; pA = -1; pB = -1; }

    const teamARef = doc(firestore, "teams", match.teamAId);
    const teamBRef = doc(firestore, "teams", match.teamBId);

    batch.update(teamARef, {
      wins: increment(wA),
      losses: increment(lA),
      draws: increment(dA),
      points: increment(pA),
      scoreFor: increment(-sA),
      scoreAgainst: increment(-sB)
    });

    batch.update(teamBRef, {
      wins: increment(wB),
      losses: increment(lB),
      draws: increment(dB),
      points: increment(pB),
      scoreFor: increment(-sB),
      scoreAgainst: increment(-sA)
    });

    batch.delete(matchRef);

    batch.commit().then(() => {
      toast({ title: "Match Deleted", description: "Standings corrected successfully." });
    }).catch(err => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: `matches/${match.id}`,
        operation: 'delete'
      }));
    });
  };

  const getTeamName = (id: string) => teams?.find(t => t.id === id)?.name || "Unknown";

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col gap-4">
        <Link href="/dashboard">
          <Button variant="ghost" size="sm" className="w-fit gap-2 -ml-2 text-slate-500 hover:text-slate-900 font-bold">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Button>
        </Link>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-4xl font-black tracking-tight text-slate-900">Match Center</h2>
            <p className="text-slate-500 font-medium mt-1">Official match reporting and score verification hub.</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="h-12 px-8 text-md font-bold gap-3 rounded-2xl premium-shadow bg-primary">
                <Plus className="w-5 h-5" />
                Add Result
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[450px] rounded-[2rem] p-8 border-none premium-shadow">
              <DialogHeader>
                <DialogTitle className="text-2xl font-black">Enter Match Results</DialogTitle>
              </DialogHeader>
              <div className="grid gap-6 py-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Home Team</label>
                    <Select onValueChange={(v) => setForm({...form, teamAId: v})}>
                      <SelectTrigger className="h-12 rounded-xl border-slate-200"><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        {teams?.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Score</label>
                    <Input type="number" value={form.scoreA} onChange={(e) => setForm({...form, scoreA: parseInt(e.target.value)})} className="h-12 rounded-xl border-slate-200 text-center text-lg font-bold" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Away Team</label>
                    <Select onValueChange={(v) => setForm({...form, teamBId: v})}>
                      <SelectTrigger className="h-12 rounded-xl border-slate-200"><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        {teams?.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Score</label>
                    <Input type="number" value={form.scoreB} onChange={(e) => setForm({...form, scoreB: parseInt(e.target.value)})} className="h-12 rounded-xl border-slate-200 text-center text-lg font-bold" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Competition Date</label>
                  <Input type="date" value={form.date} onChange={(e) => setForm({...form, date: e.target.value})} className="h-12 rounded-xl border-slate-200" />
                </div>
              </div>
              <DialogFooter className="gap-2">
                <Button variant="ghost" className="font-bold text-slate-500" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button className="font-black px-8 rounded-xl" onClick={handleAddMatch}>Commit Result</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card className="rounded-[2.5rem] overflow-hidden border-none shadow-2xl shadow-slate-200/50 bg-white premium-shadow">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/80 border-b border-slate-100">
              <TableRow className="hover:bg-transparent border-0">
                <TableHead className="w-32 font-black uppercase text-[10px] tracking-widest py-6 pl-8">Match Date</TableHead>
                <TableHead className="font-black uppercase text-[10px] tracking-widest py-6">Matchup & Distribution</TableHead>
                <TableHead className="text-center font-black uppercase text-[10px] tracking-widest py-6">Final Result</TableHead>
                <TableHead className="text-right font-black uppercase text-[10px] tracking-widest py-6 pr-8">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {matches && matches.length > 0 ? (
                matches.map((match) => (
                  <TableRow key={match.id} className="group transition-colors border-slate-50 hover:bg-slate-50/30">
                    <TableCell className="pl-8">
                      <div className="flex items-center gap-2 text-slate-400 font-bold text-xs">
                        <Calendar className="w-3 h-3" />
                        {match.date}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-4 text-slate-800 font-bold">
                        <span className={match.scoreA > match.scoreB ? "text-primary font-black" : "text-slate-600"}>{getTeamName(match.teamAId)}</span>
                        <div className="w-8 h-[1px] bg-slate-200" />
                        <span className={match.scoreB > match.scoreA ? "text-primary font-black" : "text-slate-600"}>{getTeamName(match.teamBId)}</span>
                        {match.scoreA === match.scoreB && <Badge variant="secondary" className="bg-slate-100 text-slate-500 font-black text-[8px] uppercase">Draw</Badge>}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="inline-flex items-center justify-center bg-slate-900 text-white px-4 py-1.5 rounded-xl font-mono text-xl font-black shadow-lg shadow-slate-900/10">
                        {match.scoreA} <span className="mx-2 text-slate-500 text-sm font-normal">—</span> {match.scoreB}
                      </div>
                    </TableCell>
                    <TableCell className="text-right pr-8">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="rounded-xl transition-all text-slate-400 hover:text-destructive hover:bg-red-50"
                        onClick={() => handleDeleteMatch(match)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-64 text-center">
                    <div className="flex flex-col items-center justify-center gap-4">
                      <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center">
                        <Swords className="w-10 h-10 text-slate-200" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-slate-400 font-black uppercase tracking-widest text-sm">No Match Records</p>
                        <p className="text-slate-300 text-xs font-medium">Recorded results will appear here in chronological order.</p>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => setIsDialogOpen(true)} className="rounded-xl font-bold mt-2 border-slate-100">
                        Add First Result
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      <div className="flex items-center gap-3 bg-amber-50 border border-amber-100 p-4 rounded-2xl">
        <AlertCircle className="w-5 h-5 text-amber-500" />
        <p className="text-xs font-bold text-amber-700">Deleting a match will automatically revert all statistical updates for the associated teams.</p>
      </div>
    </div>
  );
}
