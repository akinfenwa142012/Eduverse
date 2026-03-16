import { Link, useLocation } from "wouter";
import { Home, BookOpen, Trophy, UserCircle, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sidebar } from "./Sidebar";

export function MobileNav() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between p-4 bg-card border-b-2 border-border sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <h1 className="font-display font-black text-xl tracking-tight">
            Edu<span className="text-primary">Verse</span>
          </h1>
        </div>
        <button onClick={() => setIsOpen(!isOpen)} className="p-2 bg-muted rounded-lg">
          <Menu className="w-6 h-6 text-foreground" />
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-50 md:hidden"
              onClick={() => setIsOpen(false)}
            />
            <motion.div 
              initial={{ x: "-100%" }} 
              animate={{ x: 0 }} 
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 20 }}
              className="fixed inset-y-0 left-0 w-64 bg-card z-50 md:hidden flex flex-col"
            >
              <div className="h-full flex-1 overflow-hidden" onClick={() => setIsOpen(false)}>
                <div className="pointer-events-none absolute inset-0 -z-10" />
                <div className="pointer-events-auto h-full">
                   <Sidebar />
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Bar (Quick Links) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t-2 border-border p-2 z-40 flex justify-around pb-safe">
        {[
          { href: "/", icon: Home, label: "Home" },
          { href: "/subjects", icon: BookOpen, label: "Learn" },
          { href: "/leaderboard", icon: Trophy, label: "Rank" },
          { href: "/profile", icon: UserCircle, label: "Profile" },
        ].map(item => (
          <Link key={item.href} href={item.href}>
            <div className={cn(
              "flex flex-col items-center p-2 rounded-xl cursor-pointer",
              location === item.href ? "text-primary" : "text-muted-foreground"
            )}>
              <item.icon className="w-6 h-6 mb-1" />
              <span className="text-[10px] font-bold">{item.label}</span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
