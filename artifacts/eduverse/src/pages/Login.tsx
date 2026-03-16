import { useState } from "react";
import { useLocation } from "wouter";
import { useLoginUser } from "@workspace/api-client-react";
import { useAuth } from "@/context/AuthContext";
import { BookOpen, Sparkles } from "lucide-react";

export function Login() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  
  const { mutate: loginMutate, isPending } = useLoginUser({
    mutation: {
      onSuccess: (data) => {
        login(data.id.toString());
        setLocation("/");
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    loginMutate({ data: { username, displayName: displayName || username } });
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden bg-background">
      {/* Background Image */}
      <div className="absolute inset-0 z-0 opacity-40">
        <img 
          src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
          alt="Colorful gamified background" 
          className="w-full h-full object-cover"
        />
      </div>
      
      {/* Glass Overlay */}
      <div className="absolute inset-0 bg-background/50 backdrop-blur-md z-0" />

      <div className="relative z-10 w-full max-w-md p-4">
        <div className="gamified-card p-8 bg-card relative overflow-hidden">
          {/* Decorative shapes */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/10 rounded-full blur-2xl" />
          <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-accent/10 rounded-full blur-2xl" />

          <div className="text-center mb-8 relative">
            <div className="w-16 h-16 mx-auto bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center shadow-xl shadow-primary/30 mb-4 rotate-3">
              <BookOpen className="w-8 h-8 text-white -rotate-3" />
            </div>
            <h1 className="text-4xl font-display font-black tracking-tight text-foreground">
              Welcome to <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
                EduVerse
              </span>
            </h1>
            <p className="text-muted-foreground mt-2 font-bold flex items-center justify-center gap-1">
              <Sparkles className="w-4 h-4 text-secondary" />
              Learn, Play, and Grow
              <Sparkles className="w-4 h-4 text-secondary" />
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-foreground mb-2 ml-1">Username</label>
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="coolstudent123"
                className="w-full px-4 py-3 bg-muted border-2 border-border rounded-xl font-bold focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/50"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-bold text-foreground mb-2 ml-1">Display Name (Optional)</label>
              <input 
                type="text" 
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Alex"
                className="w-full px-4 py-3 bg-muted border-2 border-border rounded-xl font-bold focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/50"
              />
            </div>

            <button 
              type="submit" 
              disabled={isPending || !username.trim()}
              className="w-full py-4 mt-4 bg-gradient-to-r from-primary to-accent text-white rounded-xl shadow-[0_4px_0_0_hsl(var(--primary)_/_0.6)] hover:shadow-[0_6px_0_0_hsl(var(--primary)_/_0.6)] hover:-translate-y-1 active:translate-y-1 active:shadow-[0_0px_0_0_hsl(var(--primary)_/_0.6)] transition-all gamified-button text-lg flex items-center justify-center gap-2"
            >
              {isPending ? "Connecting..." : "Start Learning"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
