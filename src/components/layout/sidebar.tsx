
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
  ShieldCheck,
  UserCheck
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth, useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { signOut } from "firebase/auth";
import { doc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, adminOnly: false },
  { name: "Teams", href: "/teams", icon: Users, adminOnly: true },
  { name: "Matches", href: "/matches", icon: Swords, adminOnly: true },
  { name: "Standings", href: "/standings", icon: Trophy, adminOnly: false },
  { name: "Officials", href: "/officials", icon: UserCheck, adminOnly: true },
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
  
  const { data: adminData } = useDoc(adminDocRef);
  const isAdmin = !!adminData;

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast({ title: "Session Ended", description: "Successfully signed out." });
      router.push("/");
    } catch (error) {
      toast({ title: "Logout Failed", variant: "destructive" });
    }
  };

  const filteredNavItems = navItems.filter(item => !item.adminOnly || isAdmin);

  return (
    <div className="flex flex-col w-72 border-r border-slate-800 bg-slate-950 h-screen sticky top-0 shadow-2xl z-20">
      <div className="p-8">
        <Link href="/">
          <h1 className="text-2xl font-black text-white flex items-center gap-3 group">
            <div className="p-2 bg-primary rounded-xl shadow-lg shadow-primary/30 group-hover:scale-110 transition-transform">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <span>Arena<span className="text-primary">Leader</span></span>
          </h1>
        </Link>
      </div>
      
      <nav className="flex-1 px-6 space-y-1.5 mt-4">
        <p className="text-[10px] font-black uppercase text-slate-600 tracking-[0.2em] mb-4 px-3">
          {isAdmin ? "Admin Console" : "Viewer Portal"}
        </p>
        {filteredNavItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.name} href={item.href}>
              <span className={cn(
                "group flex items-center justify-between px-4 py-3 text-sm font-bold rounded-xl cursor-pointer transition-all duration-200",
                isActive 
                  ? "bg-primary text-white shadow-lg shadow-primary/20" 
                  : "text-slate-400 hover:bg-slate-900 hover:text-white"
              )}>
                <div className="flex items-center gap-3">
                  <item.icon className={cn("w-4.5 h-4.5 transition-transform group-hover:scale-110", isActive ? "text-white" : "text-slate-500")} />
                  {item.name}
                </div>
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-white/50" />}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="p-6 border-t border-slate-800 space-y-4">
        {user && (
          <div className="p-4 bg-slate-900/40 rounded-2xl border border-slate-800/50 flex items-center gap-3">
            <Avatar className="h-10 w-10 border-2 border-primary/20">
              <AvatarImage src={user.photoURL || ""} />
              <AvatarFallback className="bg-slate-800 text-slate-400 font-bold uppercase">
                {user.displayName?.charAt(0) || user.email?.charAt(0) || <UserIcon className="w-4 h-4" />}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-black text-white truncate">{user.displayName || "User"}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                {isAdmin ? (
                  <div className="flex items-center gap-1">
                    <ShieldCheck className="w-2.5 h-2.5 text-primary" />
                    <span className="text-[9px] font-black text-primary uppercase tracking-tighter">Verified Official</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1">
                    <ShieldAlert className="w-2.5 h-2.5 text-slate-500" />
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-tighter">Viewer Mode</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        
        <Button 
          variant="ghost" 
          className="w-full justify-start text-slate-500 hover:text-destructive hover:bg-destructive/10 rounded-xl h-12 font-bold transition-all"
          onClick={handleLogout}
        >
          <LogOut className="w-5 h-5 mr-3" />
          Logout Arena
        </Button>
      </div>
    </div>
  );
}
