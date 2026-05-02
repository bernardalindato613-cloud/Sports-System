"use client";

import { Trophy, ArrowRight, Activity, ShieldCheck, Globe } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useUser } from "@/firebase";

export default function LandingPage() {
  const { user } = useUser();

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden transition-colors duration-500">
      {/* Decorative Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px]" />

      <div className="max-w-4xl w-full text-center space-y-12 relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
        <div className="inline-flex items-center gap-2 bg-slate-900/80 border border-slate-800 px-4 py-2 rounded-full text-xs font-semibold text-slate-300 premium-shadow">
          <Activity className="w-3 h-3 text-primary animate-pulse" />
          Professional Sports Tabulation
        </div>

        <div className="space-y-6">
          <div className="flex justify-center">
            <div className="w-24 h-24 bg-gradient-to-br from-primary to-blue-600 rounded-[2rem] flex items-center justify-center shadow-2xl rotate-6 transition-transform hover:rotate-0 duration-500">
              <Trophy className="w-12 h-12 text-white" />
            </div>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-black tracking-tight text-white">
            Arena<span className="text-primary">Leader</span>
          </h1>
          <p className="text-slate-400 text-xl max-w-2xl mx-auto leading-relaxed">
            The ultimate professional dashboard for sports tournament tabulation. 
            Sync results, manage standings, and showcase leaders in real-time.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href={user ? "/dashboard" : "/login"}>
            <Button size="lg" className="h-16 px-10 text-lg font-bold gap-3 rounded-2xl premium-shadow group bg-primary hover:bg-primary/90">
              {user ? "Access Dashboard" : "Get Started"}
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
          <Link href="/standings">
            <Button variant="outline" size="lg" className="h-16 px-10 text-lg font-bold rounded-2xl bg-slate-900 border-slate-800 text-white hover:bg-slate-800">
              View Live Rankings
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-12 border-t border-slate-800/50">
          <div className="space-y-2">
            <div className="flex justify-center text-primary"><ShieldCheck className="w-6 h-6" /></div>
            <h3 className="font-bold text-white">Enterprise Secure</h3>
            <p className="text-sm text-slate-500">Powered by Firebase Auth & Security Rules.</p>
          </div>
          <div className="space-y-2">
            <div className="flex justify-center text-primary"><Activity className="w-6 h-6" /></div>
            <h3 className="font-bold text-white">Live Updates</h3>
            <p className="text-sm text-slate-500">Sub-second synchronization across all devices.</p>
          </div>
          <div className="space-y-2">
            <div className="flex justify-center text-primary"><Globe className="w-6 h-6" /></div>
            <h3 className="font-bold text-white">Official Records</h3>
            <p className="text-sm text-slate-500">Automated computation for 100% accuracy.</p>
          </div>
        </div>

        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.3em]">
          Certified Tabulation Platform
        </p>
      </div>
    </div>
  );
}
