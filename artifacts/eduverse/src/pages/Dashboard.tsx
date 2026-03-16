import { useAuth } from "@/context/AuthContext";
import { useGetSubjects, useGetQuests, useGetStreak, useGetChallenges } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Link } from "wouter";
import { Flame, Star, Trophy, ArrowRight, Target, Clock, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function Dashboard() {
  const { user } = useAuth();
  
  const { data: subjects, isLoading: loadingSubjects } = useGetSubjects();
  const { data: quests, isLoading: loadingQuests } = useGetQuests();
  const { data: streak, isLoading: loadingStreak } = useGetStreak();
  const { data: challenges, isLoading: loadingChallenges } = useGetChallenges();

  if (loadingSubjects || loadingQuests || loadingStreak || loadingChallenges || !user) {
    return <AppLayout><LoadingSpinner /></AppLayout>;
  }

  const activeQuests = quests?.filter(q => !q.completed).slice(0, 3) || [];
  const activeChallenges = challenges?.filter(c => c.joined).slice(0, 2) || [];
  const levelProgress = (user.xp % 1000) / 1000 * 100; // Assume 1000 XP per level

  return (
    <AppLayout>
      <div className="space-y-8">
        
        {/* HERO BANNER */}
        <section className="gamified-card p-6 md:p-8 bg-gradient-to-br from-primary to-accent text-white relative overflow-hidden flex flex-col md:flex-row items-center gap-6">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
          
          <img 
            src={user.avatar || `${import.meta.env.BASE_URL}images/avatar-default.png`} 
            alt="Avatar" 
            className="w-24 h-24 rounded-2xl border-4 border-white shadow-xl bg-yellow-200 object-cover z-10"
          />
          
          <div className="flex-1 z-10 text-center md:text-left">
            <h1 className="text-3xl md:text-4xl font-black mb-2">Welcome back, {user.displayName}!</h1>
            <p className="text-white/80 font-bold text-lg">Ready to conquer your goals today?</p>
            
            <div className="mt-4 flex flex-wrap items-center justify-center md:justify-start gap-4">
              <div className="bg-black/20 backdrop-blur-sm rounded-xl px-4 py-2 border border-white/20 flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-300 fill-yellow-300" />
                <span className="font-bold">Level {user.level}</span>
              </div>
              <div className="flex-1 max-w-xs h-4 bg-black/20 rounded-full overflow-hidden border border-white/20">
                <div 
                  className="h-full bg-gradient-to-r from-yellow-300 to-yellow-500 rounded-full transition-all duration-1000 relative"
                  style={{ width: `${levelProgress}%` }}
                >
                  <div className="absolute inset-0 bg-white/20 w-full h-full animate-[shimmer_2s_infinite]" />
                </div>
              </div>
              <span className="font-bold text-sm text-white/80">{user.xp} XP</span>
            </div>
          </div>

          {streak && (
            <div className="z-10 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 flex flex-col items-center min-w-[120px]">
              <Flame className={cn("w-10 h-10 mb-1", streak.currentStreak > 0 ? "text-orange-400 fill-orange-400" : "text-white/50")} />
              <div className="text-3xl font-black">{streak.currentStreak}</div>
              <div className="text-xs font-bold text-white/80 uppercase tracking-wider">Day Streak</div>
            </div>
          )}
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* MAIN CONTENT - 2 COLUMNS ON DESKTOP */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* SUBJECTS GRID */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-black flex items-center gap-2">
                  <Target className="w-6 h-6 text-primary" /> My Subjects
                </h2>
                <Link href="/subjects" className="text-primary font-bold hover:underline flex items-center gap-1">
                  View All <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {subjects?.slice(0, 4).map((subject, i) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={subject.id}
                  >
                    <Link href={`/subjects/${subject.id}`}>
                      <div className="gamified-card p-5 cursor-pointer flex items-start gap-4 hover:border-primary transition-colors h-full">
                        <div 
                          className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-sm"
                          style={{ backgroundColor: `${subject.color}20`, color: subject.color }}
                        >
                          {subject.icon}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-lg mb-1">{subject.name}</h3>
                          <p className="text-sm text-muted-foreground font-bold mb-3">{subject.lessonCount} Lessons</p>
                          <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                            <div className="h-full bg-primary rounded-full" style={{ width: `${Math.random() * 100}%` }} />
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </section>

            {/* ACTIVE CHALLENGES */}
            {activeChallenges.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <Swords className="w-6 h-6 text-red-500" />
                  <h2 className="text-2xl font-black">Active Challenges</h2>
                </div>
                <div className="space-y-4">
                  {activeChallenges.map(challenge => (
                    <div key={challenge.id} className="gamified-card p-5 border-l-4 border-l-red-500 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h3 className="font-bold text-lg flex items-center gap-2">
                          {challenge.title}
                          <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-600 text-xs uppercase tracking-wider">
                            {challenge.type}
                          </span>
                        </h3>
                        <p className="text-muted-foreground text-sm font-bold mt-1">
                          <Clock className="w-3 h-3 inline mr-1" /> 
                          Ends in 2 days
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1 font-bold text-yellow-600 bg-yellow-100 px-3 py-1.5 rounded-xl">
                          <Star className="w-4 h-4 fill-current" /> {challenge.xpReward} XP
                        </div>
                        <Link href={`/challenges`}>
                          <button className="gamified-button px-4 py-2 bg-muted text-foreground rounded-xl hover:bg-muted-foreground/10 text-sm">
                            View
                          </button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* SIDEBAR WIDGETS */}
          <div className="space-y-8">
            
            {/* DAILY QUESTS */}
            <section className="gamified-card bg-card p-5 border-t-4 border-t-orange-400">
              <h3 className="text-xl font-black mb-4 flex items-center gap-2">
                <Star className="w-5 h-5 text-orange-400 fill-orange-400" /> Daily Quests
              </h3>
              <div className="space-y-4">
                {activeQuests.length > 0 ? activeQuests.map((quest) => (
                  <div key={quest.id} className="p-3 bg-muted rounded-xl">
                    <div className="flex items-start gap-3 mb-2">
                      <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-xl shadow-sm">
                        {quest.icon}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold leading-tight">{quest.title}</h4>
                        <p className="text-xs text-muted-foreground font-bold mt-1">
                          Reward: +{quest.xpReward} XP
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <div className="flex-1 h-2 bg-background rounded-full overflow-hidden border border-border">
                        <div 
                          className="h-full bg-orange-400 rounded-full" 
                          style={{ width: `${(quest.progress / quest.goal) * 100}%` }} 
                        />
                      </div>
                      <span className="text-muted-foreground w-8 text-right">
                        {quest.progress}/{quest.goal}
                      </span>
                    </div>
                  </div>
                )) : (
                  <div className="text-center p-6">
                    <Star className="w-12 h-12 text-muted-foreground/30 mx-auto mb-2" />
                    <p className="font-bold text-muted-foreground">All caught up!</p>
                  </div>
                )}
              </div>
            </section>

            {/* LEADERBOARD SNIPPET */}
            <section className="gamified-card bg-card p-5 border-t-4 border-t-primary">
              <h3 className="text-xl font-black mb-4 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-primary" /> Top Rank
              </h3>
              <div className="flex items-center gap-4 p-4 bg-primary/5 rounded-xl border border-primary/20">
                <div className="text-4xl font-black text-primary/30 italic">#{user.rank || '?'}</div>
                <div>
                  <h4 className="font-bold">Your Current Rank</h4>
                  <p className="text-sm text-muted-foreground font-bold flex items-center gap-1">
                    <Zap className="w-3 h-3 text-yellow-500 fill-yellow-500" /> Keep learning to climb!
                  </p>
                </div>
              </div>
              <Link href="/leaderboard">
                <button className="w-full mt-4 py-3 bg-muted font-bold rounded-xl hover:bg-primary hover:text-white transition-colors gamified-button text-sm">
                  View Full Leaderboard
                </button>
              </Link>
            </section>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
