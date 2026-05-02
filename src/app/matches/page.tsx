
"use client";

import { useState, useEffect } from "react";
import { collection, onSnapshot, addDoc, deleteDoc, doc, updateDoc, increment, serverTimestamp, writeBatch } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Team, Match } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Trash2, Swords, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

export default function MatchesPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const [form, setForm] = useState({
    teamAId: "",
    teamBId: "",
    scoreA: 0,
    scoreB: 0,
    date: format(new Date(), "yyyy-MM-dd")
  });

  useEffect(() => {
    const unsubTeams = onSnapshot(collection(db, "teams"), (snapshot) => {
      setTeams(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Team)));
    });
    const unsubMatches = onSnapshot(collection(db, "matches"), (snapshot) => {
      setMatches(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Match)));
    });
    return () => { unsubTeams(); unsubMatches(); };
  }, []);

  const handleAddMatch = async () => {
    if (!form.teamAId || !form.teamBId) return;
    if (form.teamAId === form.teamBId) {
      toast({ title: "Invalid Match", description: "A team cannot play itself.", variant: "destructive" });
      return;
    }

    try {
      const batch = writeBatch(db);
      
      // 1. Add Match
      const matchRef = doc(collection(db, "matches"));
      batch.set(matchRef, {
        teamAId: form.teamAId,
        teamBId: form.teamBId,
        scoreA: Number(form.scoreA),
        scoreB: Number(form.scoreB),
        date: form.date,
        createdAt: serverTimestamp()
      });

      // 2. Update Team Stats (Auto Tabulation Logic)
      const teamARef = doc(db, "teams", form.teamAId);
      const teamBRef = doc(db, "teams", form.teamBId);

      const sA = Number(form.scoreA);
      const sB = Number(form.scoreB);

      let wA = 0, lA = 0, dA = 0, pA = 0;
      let wB = 0, lB = 0, dB = 0, pB = 0;

      if (sA > sB) { wA = 1; lB = 1; pA = 3; }
      else if (sA < sB) { lA = 1; wB = 1; pB = 3; }
      else { dA = 1; dB = 1; pA = 1; pB = 1; }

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

      await batch.commit();
      setIsDialogOpen(false);
      setForm({ teamAId: "", teamBId: "", scoreA: 0, scoreB: 0, date: format(new Date(), "yyyy-MM-dd") });
      toast({ title: "Match Recorded", description: "Stats updated automatically." });
    } catch (error) {
      toast({ title: "Error", description: "Failed to record match.", variant: "destructive" });
    }
  };

  const getTeamName = (id: string) => teams.find(t => t.id === id)?.name || "Unknown";

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Matches</h2>
          <p className="text-muted-foreground">Record and review tournament results.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              New Match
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
                    <SelectTrigger><SelectValue placeholder="Select Team" /></SelectTrigger>
                    <SelectContent>
                      {teams.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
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
                    <SelectTrigger><SelectValue placeholder="Select Team" /></SelectTrigger>
                    <SelectContent>
                      {teams.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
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
              <Button onClick={handleAddMatch}>Save Result</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Matchup</TableHead>
                <TableHead className="text-center">Score</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {matches.length > 0 ? (
                matches.map((match) => (
                  <TableRow key={match.id}>
                    <TableCell className="text-muted-foreground">{match.date}</TableCell>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-4">
                        <span className={match.scoreA > match.scoreB ? "font-bold text-primary" : ""}>{getTeamName(match.teamAId)}</span>
                        <span className="text-muted-foreground text-xs">vs</span>
                        <span className={match.scoreB > match.scoreA ? "font-bold text-primary" : ""}>{getTeamName(match.teamBId)}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center font-mono font-bold bg-muted/30">
                      {match.scoreA} - {match.scoreB}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" disabled title="Delete disabled to prevent stat de-sync in this demo">
                        <Trash2 className="w-4 h-4 text-muted-foreground/50" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                    No match records found.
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
