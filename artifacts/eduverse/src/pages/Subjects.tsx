import { AppLayout } from "@/components/layout/AppLayout";
import { useGetSubjects } from "@workspace/api-client-react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Link } from "wouter";
import { BookOpen, Search } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";

export function Subjects() {
  const { data: subjects, isLoading } = useGetSubjects();
  const [search, setSearch] = useState("");

  if (isLoading) return <AppLayout><LoadingSpinner /></AppLayout>;

  const filtered = subjects?.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) || 
    s.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-4xl font-black flex items-center gap-3 mb-4">
          <BookOpen className="w-10 h-10 text-primary" /> Explore Subjects
        </h1>
        <p className="text-muted-foreground font-bold text-lg">Pick a path and start your journey.</p>
      </div>

      <div className="relative mb-8 max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
        <input 
          type="text"
          placeholder="Search subjects (e.g., Math, Physics)..."
          className="w-full pl-12 pr-4 py-4 bg-card border-2 border-border rounded-2xl font-bold focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/20 transition-all shadow-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filtered?.map((subject, i) => (
          <motion.div
            key={subject.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
          >
            <Link href={`/subjects/${subject.id}`}>
              <div className="gamified-card bg-card p-6 h-full flex flex-col hover:border-primary group cursor-pointer relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 opacity-10 rounded-bl-full transition-transform group-hover:scale-125" style={{ backgroundColor: subject.color }} />
                
                <div 
                  className="w-16 h-16 rounded-2xl flex items-center justify-center text-4xl mb-4 shadow-sm"
                  style={{ backgroundColor: `${subject.color}20`, color: subject.color }}
                >
                  {subject.icon}
                </div>
                
                <div className="mt-auto">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1 block">
                    {subject.category}
                  </span>
                  <h3 className="text-2xl font-black mb-2 group-hover:text-primary transition-colors">{subject.name}</h3>
                  <p className="text-sm font-bold text-muted-foreground line-clamp-2 mb-4">
                    {subject.description}
                  </p>
                  
                  <div className="flex items-center justify-between text-sm font-bold pt-4 border-t-2 border-border border-dashed">
                    <span className="text-primary">{subject.lessonCount} Lessons</span>
                    <span className="bg-primary/10 text-primary px-3 py-1 rounded-lg gamified-button">Start</span>
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
        {filtered?.length === 0 && (
          <div className="col-span-full py-12 text-center">
            <img src={`${import.meta.env.BASE_URL}images/empty-state.png`} alt="No results" className="w-48 h-48 mx-auto mb-4 opacity-80" />
            <h3 className="text-xl font-bold">No subjects found</h3>
            <p className="text-muted-foreground font-bold">Try adjusting your search.</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
