import { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { MobileNav } from "./MobileNav";
import { motion } from "framer-motion";

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      <Sidebar />
      <MobileNav />
      <main className="flex-1 w-full max-w-[100vw] overflow-x-hidden md:max-w-none relative pb-20 md:pb-0">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="container mx-auto p-4 sm:p-6 lg:p-8 max-w-7xl"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
