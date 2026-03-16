import { Link, useLocation } from "wouter";
import { 
  Home, BookOpen, PenTool, Trophy, Users, 
  Swords, Star, UserCircle, LogOut 
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: Home, color: "text-primary" },
  { href: "/subjects", label: "Subjects", icon: BookOpen, color: "text-blue-500" },
  { href: "/notes", label: "My Notes", icon: PenTool, color: "text-green-500" },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy, color: "text-yellow-500" },
  { href: "/friends", label: "Friends", icon: Users, color: "text-pink-500" },
  { href: "/challenges", label: "Challenges", icon: Swords, color: "text-red-500" },
  { href: "/quests", label: "Quests", icon: Star, color: "text-orange-500" },
  { href: "/profile", label: "Profile", icon: UserCircle, color: "text-indigo-500" },
];

export function Sidebar() {
  const [location] = useLocation();
  const { logout } = useAuth();

  return (
    <aside className="w-64 flex-shrink-0 bg-card border-r-2 border-border hidden md:flex flex-col h-full sticky top-0 left-0 z-40">
      <div className="p-6 flex items-center gap-3 border-b-2 border-border/50">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
          <BookOpen className="w-6 h-6 text-white" />
        </div>
        <h1 className="font-display font-black text-2xl tracking-tight text-foreground">
          Edu<span className="text-primary">Verse</span>
        </h1>
      </div>

      <nav className="flex-1 overflow-y-auto p-4 space-y-2">
        {NAV_ITEMS.map((item) => {
          const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
          const Icon = item.icon;
          
          return (
            <Link key={item.href} href={item.href} className="block">
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all duration-200 cursor-pointer gamified-button",
                  isActive 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className={cn("w-5 h-5", isActive ? "text-primary" : item.color)} />
                {item.label}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t-2 border-border/50">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-xl font-bold text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all gamified-button"
        >
          <LogOut className="w-5 h-5 text-destructive" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
