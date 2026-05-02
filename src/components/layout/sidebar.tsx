"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  LayoutDashboard, 
  Users, 
  Trophy, 
  Swords, 
  LogOut,
  ChevronRight,
  User as UserIcon,
  ShieldAlert,
  ShieldCheck
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth, useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { signOut } from "firebase/auth";
import { doc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Teams", href: "/teams", icon: Users },
  { name: "Matches", href: "/matches", icon: Swords },
  { name: "Standings", href: "/standings", icon: Trophy },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const auth = useAuth();
  const firestore = useFirestore();
  const { user } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  const adminDocRef = useMemoFirebase(() => 
    user ? doc(firestore, "roles_admin", user.uid) : null,
    [firestore, user]
  );
  
  const { data: adminData, isLoading: adminLoading } = useDoc(adminDocRef);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast({ title: "Session Ended", description: "Successfully signed out of the arena." });
      router.push("/");
    } catch (error) {
      toast({ title: "Logout Failed", variant: "destructive" });
    }
  };

  return (
    <div className="flex flex-col w-72 border-r border-slate-800 bg-slate-950 h-screen sticky top-0 shadow-2xl z-20">
      <div className="p-8">
        <Link href="/">
          <h1 className="text-2xl font-black text-white flex items-center gap-3">
            <div className="p-2 bg-primary rounded-xl shadow-lg shadow-primary/30">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <span>Arena<span className="text-primary">Leader</span></span>
          </h1>
        </Link>
      </div>
      
      <nav className="flex-1 px-6 space-y-2 mt-4">
        <p className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] mb-4 px-3">Tournament Mgmt</p>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.name} href={item.href}>
              <span className={cn(
                "group flex items-center justify-between px-4 py-3.5 text-sm font-bold rounded-2xl cursor-pointer transition-all duration-300",
                isActive 
                  ? "bg-primary text-white shadow-xl shadow-primary/20" 
                  : "text-slate-400 hover:bg-slate-900 hover:text-white"
              )}>
                <div className="flex items-center gap-3">
                  <item.icon className={cn("w-5 h-5 transition-transform group-hover:scale-110", isActive ? "text-white" : "text-slate-500")} />
                  {item.name}
                </div>
                {isActive && <ChevronRight className="w-4 h-4 text-white/50" />}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="p-6 border-t border-slate-800 space-y-4">
        {user && (
          <div className="p-4 bg-slate-900/50 rounded-2xl border border-slate-800/50 flex items-center gap-3">
            <Avatar className="h-10 w-10 border-2 border-primary/20">
              <AvatarImage src={user.photoURL || ""} />
              <AvatarFallback className="bg-slate-800 text-slate-400 font-bold">
                {user.displayName?.charAt(0) || user.email?.charAt(0) || <UserIcon className="w-4 h-4" />}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-black text-white truncate">{user.displayName || "Official Admin"}</p>
              <p className="text-[10px] font-bold text-slate-500 truncate uppercase tracking-tight">{user.email}</p>
            </div>
          </div>
        )}
        
        <div className={cn(
          "p-4 rounded-2xl border transition-all duration-500",
          adminData 
            ? "bg-primary/10 border-primary/20" 
            : "bg-red-900/10 border-red-900/20"
        )}>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Security Clearance</p>
          <div className="flex items-center gap-2 mt-2">
            {adminData ? (
              <>
                <ShieldCheck className="w-3 h-3 text-primary animate-pulse" />
                <span className="text-xs font-bold text-primary">Admin Verified</span>
              </>
            ) : (
              <>
                <ShieldAlert className="w-3 h-3 text-red-500" />
                <span className="text-xs font-bold text-red-500">Viewer Mode</span>
              </>
            )}
          </div>
        </div>
        
        <Button 
          variant="ghost" 
          className="w-full justify-start text-slate-400 hover:text-destructive hover:bg-destructive/5 rounded-2xl h-12 font-bold transition-all"
          onClick={handleLogout}
        >
          <LogOut className="w-5 h-5 mr-3" />
          Logout Arena
        </Button>
      </div>
    </div>
  );
}