"use client";

import { useState } from "react";
import { collection, doc, increment, serverTimestamp, writeBatch } from "firebase/firestore";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { Team, Match } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Trash2, Swords, ArrowLeft } from "lucide-react";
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

    // Reverse the points and wins/losses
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
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <Link href="/dashboard">
          <Button variant="ghost" size="sm" className="w-fit gap-2 -ml-2 text-slate-500 hover:text-slate-900">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Button>
        </Link>
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Match Center</h2>
            <p className="text-muted-foreground">Manage and track match results.</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Add Result
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Enter Match Results</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Team A</label>
                    <Select onValueChange={(v) => setForm({...form, teamAId: v})}>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        {teams?.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Score A</label>
                    <Input type="number" value={form.scoreA} onChange={(e) => setForm({...form, scoreA: parseInt(e.target.value)})}/>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Team B</label>
                    <Select onValueChange={(v) => setForm({...form, teamBId: v})}>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        {teams?.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Score B</label>
                    <Input type="number" value={form.scoreB} onChange={(e) => setForm({...form, scoreB: parseInt(e.target.value)})}/>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Match Date</label>
                  <Input type="date" value={form.date} onChange={(e) => setForm({...form, date: e.target.value})} />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleAddMatch}>Commit Result</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Matchup</TableHead>
                <TableHead className="text-center">Final Score</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {matches && matches.length > 0 ? (
                matches.map((match) => (
                  <TableRow key={match.id}>
                    <TableCell className="text-muted-foreground text-xs">{match.date}</TableCell>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        <span className={match.scoreA > match.scoreB ? "font-bold text-primary" : ""}>{getTeamName(match.teamAId)}</span>
                        <span className="text-muted-foreground text-[10px] uppercase">vs</span>
                        <span className={match.scoreB > match.scoreA ? "font-bold text-primary" : ""}>{getTeamName(match.teamBId)}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="font-mono font-bold bg-muted/50 px-3 py-1 rounded border">
                        {match.scoreA} - {match.scoreB}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-destructive hover:bg-destructive/10"
                        onClick={() => handleDeleteMatch(match)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                    No matches found. Create one above.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
