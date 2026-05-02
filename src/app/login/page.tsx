"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  updateProfile
} from "firebase/auth";
import { useAuth } from "@/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy, ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";

export default function LoginPage() {
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [registerData, setRegisterData] = useState({ name: "", email: "", password: "" });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, loginData.email, loginData.password);
      toast({ title: "Welcome Back", description: "Authentication successful." });
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to sign in. Check your credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, registerData.email, registerData.password);
      await updateProfile(userCredential.user, { displayName: registerData.name });
      toast({ title: "Account Created", description: "Welcome to the ArenaLeader platform." });
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/5 rounded-full blur-[120px]" />

      <div className="w-full max-w-md relative z-10 space-y-8">
        <div className="text-center space-y-4">
          <Link href="/" className="inline-flex items-center gap-2 text-slate-500 hover:text-white font-bold transition-colors group mb-4">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </Link>
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-2xl shadow-primary/20">
              <Trophy className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight">Portal Access</h1>
          <p className="text-slate-400 font-medium">Official Tournament Tabulation System</p>
        </div>

        {error && (
          <div className="bg-red-900/20 border border-red-900/30 p-4 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <p className="text-sm font-bold text-red-400">{error}</p>
          </div>
        )}

        <Card className="rounded-[2.5rem] border-none bg-slate-900 shadow-2xl premium-shadow overflow-hidden">
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-slate-800/50 rounded-none p-0 h-14">
              <TabsTrigger value="login" className="data-[state=active]:bg-slate-900 data-[state=active]:text-primary font-black text-xs uppercase tracking-widest rounded-none border-b-2 border-transparent data-[state=active]:border-primary">Login</TabsTrigger>
              <TabsTrigger value="register" className="data-[state=active]:bg-slate-900 data-[state=active]:text-primary font-black text-xs uppercase tracking-widest rounded-none border-b-2 border-transparent data-[state=active]:border-primary">Register</TabsTrigger>
            </TabsList>
            
            <CardContent className="p-8">
              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Email Registry</Label>
                    <Input 
                      type="email" 
                      placeholder="admin@arena.com"
                      required
                      value={loginData.email}
                      onChange={(e) => setLoginData({...loginData, email: e.target.value})}
                      className="h-12 rounded-xl bg-slate-950 border-slate-800 text-white" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Access Token (Password)</Label>
                    <Input 
                      type="password" 
                      placeholder="••••••••"
                      required
                      value={loginData.password}
                      onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                      className="h-12 rounded-xl bg-slate-950 border-slate-800 text-white" 
                    />
                  </div>
                  <Button type="submit" className="w-full h-12 font-black rounded-xl text-md" disabled={isLoading}>
                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sign In to Arena"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="register">
                <form onSubmit={handleRegister} className="space-y-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Full Identity</Label>
                    <Input 
                      placeholder="Official Name"
                      required
                      value={registerData.name}
                      onChange={(e) => setRegisterData({...registerData, name: e.target.value})}
                      className="h-12 rounded-xl bg-slate-950 border-slate-800 text-white" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Official Email</Label>
                    <Input 
                      type="email" 
                      placeholder="email@arena.com"
                      required
                      value={registerData.email}
                      onChange={(e) => setRegisterData({...registerData, email: e.target.value})}
                      className="h-12 rounded-xl bg-slate-950 border-slate-800 text-white" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Create Access Token</Label>
                    <Input 
                      type="password" 
                      placeholder="Minimum 6 characters"
                      required
                      value={registerData.password}
                      onChange={(e) => setRegisterData({...registerData, password: e.target.value})}
                      className="h-12 rounded-xl bg-slate-950 border-slate-800 text-white" 
                    />
                  </div>
                  <Button type="submit" className="w-full h-12 font-black rounded-xl text-md" disabled={isLoading}>
                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Initialize Official Account"}
                  </Button>
                </form>
              </TabsContent>
            </CardContent>
          </Tabs>
        </Card>

        <p className="text-center text-[10px] text-slate-500 font-black uppercase tracking-[0.3em]">
          Secure End-to-End Encryption
        </p>
      </div>
    </div>
  );
}
