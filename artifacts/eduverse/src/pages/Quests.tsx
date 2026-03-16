import { AppLayout } from "@/components/layout/AppLayout";
import { useGetQuests } from "@workspace/api-client-react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Star, Zap, Calendar, Target } from "lucide-react";
import { cn } from "@/lib/utils";

export function Quests() {
  const { data: quests, isLoading } = useGetQuests();

  if (isLoading) return <AppLayout><LoadingSpinner /></AppLayout>;

  return (
    <AppLayout>
      <div className="mb-8 bg-gradient-to-r from-orange-400 to-amber-500 rounded-3xl p-8 text-white relative overflow-hidden shadow-lg shadow-orange-500/20">
        <div className="absolute -right-10 -top-10 text-9xl opacity-20">⭐</div>
        <div className="relative z-10">
          <h1 className="text-4xl font-black flex items-center gap-3 mb-2">
             Quest Log
          </h1>
          <p className="font-bold text-white/90 text-lg">Complete tasks to earn huge XP bonuses!</p>
        </div>
      </div>

      <div className="space-y-10">
        {/* Daily Quests */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-6 h-6 text-orange-500 fill-orange-500" />
            <h2 className="text-2xl font-black">Daily Quests</h2>
            <span className="ml-2 text-sm font-bold text-muted-foreground bg-muted px-2 py-1 rounded-md">Resets in 14h</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quests?.filter(q => q.type === 'daily').map(quest => (
              <QuestCard key={quest.id} quest={quest} />
            ))}
          </div>
        </section>

        {/* Weekly Quests */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-black">Weekly Missions</h2>
            <span className="ml-2 text-sm font-bold text-muted-foreground bg-muted px-2 py-1 rounded-md">Resets in 4d</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quests?.filter(q => q.type === 'weekly').map(quest => (
              <QuestCard key={quest.id} quest={quest} />
            ))}
          </div>
        </section>
      </div>
    </AppLayout>
  );
}

function QuestCard({ quest }: { quest: any }) {
  const percent = Math.min(100, (quest.progress / quest.goal) * 100);
  
  return (
    <div className={cn(
      "gamified-card p-5 flex items-center gap-4 transition-all",
      quest.completed ? "bg-success/5 border-success/30 opacity-70" : "bg-card"
    )}>
      <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center text-3xl shadow-inner flex-shrink-0">
        {quest.icon}
      </div>
      
      <div className="flex-1">
        <div className="flex justify-between items-start mb-1">
          <h4 className={cn("font-bold text-lg leading-tight", quest.completed && "line-through text-muted-foreground")}>
            {quest.title}
          </h4>
          <span className="font-black text-yellow-600 bg-yellow-100 px-2 py-0.5 rounded-lg text-sm flex items-center gap-1 shrink-0 ml-2 border border-yellow-200">
            <Star className="w-3 h-3 fill-current"/> {quest.xpReward}
          </span>
        </div>
        
        <p className="text-sm font-bold text-muted-foreground mb-3 line-clamp-1">{quest.description}</p>
        
        <div className="flex items-center gap-3">
          <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden border border-border shadow-inner">
            <div 
              className={cn("h-full transition-all duration-500 rounded-full", quest.completed ? "bg-success" : "bg-orange-400")} 
              style={{ width: `${percent}%` }} 
            />
          </div>
          <span className="text-xs font-black text-muted-foreground w-12 text-right">
            {quest.progress} / {quest.goal}
          </span>
        </div>
      </div>
    </div>
  );
}
