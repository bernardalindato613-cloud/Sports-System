
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Trophy, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F6F7F9] flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-8 animate-in fade-in zoom-in duration-500">
        <div className="flex justify-center">
          <div className="w-20 h-20 bg-primary rounded-2xl flex items-center justify-center shadow-xl rotate-3">
            <Trophy className="w-10 h-10 text-white" />
          </div>
        </div>
        
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-slate-900">
            Arena<span className="text-primary">Leader</span>
          </h1>
          <p className="text-slate-500 text-lg">
            Professional Sports Tabulation & Standings System
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 space-y-4">
          <Link href="/dashboard" className="block">
            <Button className="w-full h-14 text-lg font-bold gap-2 group">
              Open Dashboard
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Real-time Firestore Sync Active
          </div>
        </div>

        <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">
          Secured by Firebase Authentication
        </p>
      </div>
    </div>
  );
}
