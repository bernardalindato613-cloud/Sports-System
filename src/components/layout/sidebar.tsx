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
  Sun,
  Moon
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/firebase";
import { signOut } from "firebase/auth";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { Switch } from "@/components/ui/switch";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Teams", href: "/teams", icon: Users },
  { name: "Matches", href: "/matches", icon: Swords },
  { name: "Standings", href: "/standings", icon: Trophy },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setIsDarkMode(isDark);
  }, []);

  const toggleTheme = (checked: boolean) => {
    setIsDarkMode(checked);
    if (checked) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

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
    <div className="flex flex-col w-72 border-r bg-white dark:bg-slate-950 dark:border-slate-800 h-screen sticky top-0 shadow-2xl z-20 transition-colors">
      <div className="p-8">
        <Link href="/">
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3">
            <div className="p-2 bg-primary rounded-xl shadow-lg shadow-primary/30">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <span>Arena<span className="text-primary">Leader</span></span>
          </h1>
        </Link>
      </div>
      
      <nav className="flex-1 px-6 space-y-2 mt-4">
        <p className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-[0.2em] mb-4 px-3">Tournament Mgmt</p>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.name} href={item.href}>
              <span className={cn(
                "group flex items-center justify-between px-4 py-3.5 text-sm font-bold rounded-2xl cursor-pointer transition-all duration-300",
                isActive 
                  ? "bg-primary text-white shadow-xl shadow-primary/20" 
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white"
              )}>
                <div className="flex items-center gap-3">
                  <item.icon className={cn("w-5 h-5 transition-transform group-hover:scale-110", isActive ? "text-white" : "text-slate-400 dark:text-slate-500")} />
                  {item.name}
                </div>
                {isActive && <ChevronRight className="w-4 h-4 text-white/50" />}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="p-6 border-t border-slate-50 dark:border-slate-800 space-y-4">
        <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl flex items-center justify-between transition-colors">
          <div className="flex items-center gap-3">
            {isDarkMode ? <Moon className="w-4 h-4 text-primary" /> : <Sun className="w-4 h-4 text-amber-500" />}
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Midnight mode</span>
          </div>
          <Switch checked={isDarkMode} onCheckedChange={toggleTheme} />
        </div>

        <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Admin Control</p>
          <div className="flex items-center gap-2 mt-2">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Sync Active</span>
          </div>
        </div>
        
        <Button 
          variant="ghost" 
          className="w-full justify-start text-slate-500 dark:text-slate-400 hover:text-destructive hover:bg-destructive/5 rounded-2xl h-12 font-bold transition-all"
          onClick={handleLogout}
        >
          <LogOut className="w-5 h-5 mr-3" />
          Logout Arena
        </Button>
      </div>
    </div>
  );
}