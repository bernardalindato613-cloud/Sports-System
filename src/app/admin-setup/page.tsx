"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  createUserWithEmailAndPassword,
  updateProfile
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useAuth, useFirestore } from "@/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Loader2, AlertCircle, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";

const AUTHORIZED_ADMIN_EMAIL = "admin@Sports.com";

export default function AdminSetupPage() {
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({ 
    name: "", 
    email: "", 
    password: "",
  });

  const handleAdminRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    if (formData.email.toLowerCase() !== AUTHORIZED_ADMIN_EMAIL.toLowerCase()) {
      setError(`Access Denied: Only ${AUTHORIZED_ADMIN_EMAIL} is authorized for official setup.`);
      setIsLoading(false);
      return;
    }

    try {
      // 1. Create Auth User
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;

      // 2. Update Profile
      await updateProfile(user, { displayName: formData.name });

      // 3. Initialize Admin Role in Firestore
      await setDoc(doc(db, "roles_admin", user.uid), {
        uid: user.uid,
        email: user.email,
        displayName: formData.name,
        role: "admin",
        createdAt: new Date().toISOString()
      });

      toast({ 
        title: "Official Initialized", 
        description: "Administrative credentials created successfully." 
      });
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Administrative setup failed.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px]" />
      
      <div className="w-full max-w-md relative z-10 space-y-8">
        <div className="text-center space-y-4">
          <Button variant="ghost" asChild className="inline-flex items-center gap-2 text-slate-500 hover:text-white font-bold transition-colors group mb-4">
            <Link href="/login">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Back to Portal
            </Link>
          </Button>
          <div className="flex justify-center">
            <div className="w-20 h-20 bg-primary rounded-3xl flex items-center justify-center shadow-2xl shadow-primary/20">
              <ShieldCheck className="w-10 h-10 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight">Official<span className="text-primary">Setup</span></h1>
          <p className="text-slate-400 font-medium tracking-wide">Restricted Admin Provisioning</p>
        </div>

        {error && (
          <div className="bg-red-900/20 border border-red-900/30 p-4 rounded-2xl flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <p className="text-sm font-bold text-red-400">{error}</p>
          </div>
        )}

        <Card className="rounded-[2.5rem] border-none bg-slate-900/50 backdrop-blur-xl shadow-2xl premium-shadow border border-white/5">
          <CardContent className="p-8">
            <form onSubmit={handleAdminRegister} className="space-y-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Official Name</Label>
                <Input 
                  placeholder="e.g. Administrator"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="h-14 rounded-2xl bg-slate-950 border-slate-800 text-white" 
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Authorized Email</Label>
                <Input 
                  type="email" 
                  placeholder="admin@Sports.com"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="h-14 rounded-2xl bg-slate-950 border-slate-800 text-white" 
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Password</Label>
                <Input 
                  type="password" 
                  placeholder="Enter secure password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="h-14 rounded-2xl bg-slate-950 border-slate-800 text-white" 
                />
              </div>
              
              <div className="flex items-center gap-3 p-4 bg-primary/10 rounded-2xl border border-primary/20">
                <ShieldCheck className="w-5 h-5 text-primary" />
                <p className="text-[10px] font-bold text-primary-foreground leading-tight uppercase tracking-tighter">
                  Authorized accounts have full write access to all tabulation data.
                </p>
              </div>

              <Button type="submit" className="w-full h-14 font-black rounded-2xl text-md bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20" disabled={isLoading}>
                {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : "Provision Official Account"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-[10px] text-slate-500 font-black uppercase tracking-[0.3em]">
          Restricted Official Registry
        </p>
      </div>
    </div>
  );
}
