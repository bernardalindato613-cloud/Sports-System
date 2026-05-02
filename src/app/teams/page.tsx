"use client";

import { useState } from "react";
import { collection, doc, serverTimestamp } from "firebase/firestore";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { addDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Team } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Plus, Trash2, Edit2, ArrowLeft, Users, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default function TeamsPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const teamsQuery = useMemoFirebase(() => collection(firestore, "teams"), [firestore]);
  const { data: teams } = useCollection<Team>(teamsQuery);

  const [newTeamName, setNewTeamName] = useState("");
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const handleAddTeam = () => {
    if (!newTeamName.trim()) return;
    
    if (teams?.some(t => t.name.toLowerCase() === newTeamName.toLowerCase())) {
      toast({ title: "Duplicate Team", description: "A team with this name already exists.", variant: "destructive" });
      return;
    }

    addDocumentNonBlocking(collection(firestore, "teams"), {
      name: newTeamName,
      wins: 0,
      losses: 0,
      draws: 0,
      points: 0,
      scoreFor: 0,
      scoreAgainst: 0,
      createdAt: serverTimestamp(),
    });
    
    setNewTeamName("");
    setIsAddOpen(false);
    toast({ title: "Team Added", description: `${newTeamName} has joined the tournament.` });
  };

  const handleEditTeam = () => {
    if (!editingTeam || !editingTeam.name.trim()) return;

    updateDocumentNonBlocking(doc(firestore, "teams", editingTeam.id), {
      name: editingTeam.name
    });

    setIsEditOpen(false);
    setEditingTeam(null);
    toast({ title: "Team Updated", description: "Changes saved successfully." });
  };

  const handleDeleteTeam = (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"? This will not remove their matches, but standings may become inconsistent.`)) return;
    
    deleteDocumentNonBlocking(doc(firestore, "teams", id));
    toast({ title: "Team Removed", description: `${name} has been deleted.` });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col gap-4">
        <Link href="/dashboard">
          <Button variant="ghost" size="sm" className="w-fit gap-2 -ml-2 text-slate-500 hover:text-slate-900 dark:hover:text-white font-bold transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Button>
        </Link>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">Teams</h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Manage participating sports organizations and rosters.</p>
          </div>
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button className="h-12 px-8 text-md font-bold gap-3 rounded-2xl premium-shadow bg-primary hover:bg-primary/90 transition-all">
                <Plus className="w-5 h-5" />
                New Team
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2rem] p-8 border-none premium-shadow bg-white dark:bg-slate-900">
              <DialogHeader>
                <DialogTitle className="text-2xl font-black dark:text-white">Add New Team</DialogTitle>
              </DialogHeader>
              <div className="py-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest">Official Organization Name</label>
                  <Input 
                    placeholder="e.g. Phoenix Suns" 
                    value={newTeamName} 
                    onChange={(e) => setNewTeamName(e.target.value)}
                    className="h-12 rounded-xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 dark:text-white"
                  />
                </div>
              </div>
              <DialogFooter className="gap-2">
                <Button variant="ghost" className="font-bold text-slate-500" onClick={() => setIsAddOpen(false)}>Cancel</Button>
                <Button className="font-black px-8 rounded-xl" onClick={handleAddTeam}>Create Team</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card className="rounded-[2.5rem] overflow-hidden border-none shadow-2xl bg-white dark:bg-slate-900 premium-shadow">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
              <TableRow className="hover:bg-transparent border-0">
                <TableHead className="w-16 text-center font-black uppercase text-[10px] tracking-widest py-6 text-slate-500">ID</TableHead>
                <TableHead className="font-black uppercase text-[10px] tracking-widest py-6 text-slate-500">Team Identity</TableHead>
                <TableHead className="text-center font-black uppercase text-[10px] tracking-widest py-6 text-slate-500">Status</TableHead>
                <TableHead className="text-right font-black uppercase text-[10px] tracking-widest py-6 pr-8 text-slate-500">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {teams && teams.length > 0 ? (
                teams.map((team, index) => (
                  <TableRow key={team.id} className="group transition-colors border-slate-50 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <TableCell className="text-center">
                      <div className="w-8 h-8 mx-auto flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 font-bold text-xs">
                        {index + 1}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 flex items-center justify-center border border-white/50 dark:border-slate-700/50 shadow-sm">
                          <Shield className="w-5 h-5 text-slate-400 dark:text-slate-600" />
                        </div>
                        <div>
                          <p className="font-black text-slate-800 dark:text-slate-200 text-lg group-hover:text-primary transition-colors">{team.name}</p>
                          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tight">Registered Member</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="secondary" className="bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-none font-black text-[10px] uppercase px-3">Active</Badge>
                    </TableCell>
                    <TableCell className="text-right pr-8 space-x-1">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="rounded-xl hover:bg-white dark:hover:bg-slate-800 hover:shadow-md dark:hover:shadow-none transition-all text-slate-400 dark:text-slate-500 hover:text-primary"
                        onClick={() => {
                          setEditingTeam(team);
                          setIsEditOpen(true);
                        }}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 hover:shadow-md dark:hover:shadow-none transition-all text-slate-400 dark:text-slate-500 hover:text-destructive"
                        onClick={() => handleDeleteTeam(team.id, team.name)}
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
                      <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800/50 rounded-full flex items-center justify-center">
                        <Users className="w-10 h-10 text-slate-200 dark:text-slate-700" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-slate-400 dark:text-slate-500 font-black uppercase tracking-widest text-sm">Roster is empty</p>
                        <p className="text-slate-300 dark:text-slate-600 text-xs font-medium">Create your first team to start the tournament.</p>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => setIsAddOpen(true)} className="rounded-xl font-bold mt-2 border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800">
                        <Plus className="w-4 h-4 mr-2" /> Quick Add
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="rounded-[2rem] p-8 border-none premium-shadow bg-white dark:bg-slate-900">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black dark:text-white">Edit Team Details</DialogTitle>
          </DialogHeader>
          <div className="py-6 space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest">Update Team Name</label>
              <Input 
                value={editingTeam?.name || ""} 
                onChange={(e) => editingTeam && setEditingTeam({...editingTeam, name: e.target.value})}
                className="h-12 rounded-xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="ghost" className="font-bold text-slate-500" onClick={() => setIsEditOpen(false)}>Cancel</Button>
            <Button className="font-black px-8 rounded-xl" onClick={handleEditTeam}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
