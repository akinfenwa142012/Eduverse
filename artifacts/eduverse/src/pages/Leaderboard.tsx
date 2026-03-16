import { AppLayout } from "@/components/layout/AppLayout";
import { useGetLeaderboard } from "@workspace/api-client-react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Trophy, Flame, Star, Medal } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

export function Leaderboard() {
  const { data: leaderboard, isLoading } = useGetLeaderboard();
  const { user } = useAuth();

  if (isLoading) return <AppLayout><LoadingSpinner /></AppLayout>;

  // Get top 3 for podium
  const top3 = leaderboard?.slice(0, 3) || [];
  const rest = leaderboard?.slice(3) || [];

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
            <Trophy className="w-10 h-10 text-yellow-500 fill-yellow-500" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black mb-4">Global Leaderboard</h1>
          <p className="text-xl text-muted-foreground font-bold">Compete with friends and climbers worldwide!</p>
        </div>

        {/* PODIUM */}
        <div className="flex items-end justify-center gap-2 md:gap-6 mb-16 h-64">
          {/* Rank 2 */}
          {top3[1] && (
            <div className="flex flex-col items-center flex-1 max-w-[120px]">
              <img src={top3[1].avatar || `${import.meta.env.BASE_URL}images/avatar-default.png`} alt="" className="w-16 h-16 rounded-full border-4 border-slate-300 mb-2 object-cover bg-muted" />
              <div className="text-sm font-bold truncate w-full text-center">{top3[1].displayName}</div>
              <div className="text-xs text-muted-foreground font-bold mb-2">{top3[1].xp} XP</div>
              <div className="w-full h-32 bg-slate-200 rounded-t-xl border-x-2 border-t-2 border-slate-300 flex justify-center pt-4 relative overflow-hidden">
                <span className="text-4xl font-black text-slate-400">2</span>
              </div>
            </div>
          )}
          
          {/* Rank 1 */}
          {top3[0] && (
            <div className="flex flex-col items-center flex-1 max-w-[140px] z-10">
              <div className="relative">
                <img src={top3[0].avatar || `${import.meta.env.BASE_URL}images/avatar-default.png`} alt="" className="w-20 h-20 rounded-full border-4 border-yellow-400 mb-2 object-cover bg-muted" />
                <div className="absolute -top-4 -right-2 bg-background rounded-full p-1"><Medal className="w-6 h-6 text-yellow-500 fill-yellow-500" /></div>
              </div>
              <div className="text-base font-black truncate w-full text-center text-primary">{top3[0].displayName}</div>
              <div className="text-sm font-bold text-yellow-600 mb-2 flex items-center gap-1"><Star className="w-3 h-3 fill-current"/> {top3[0].xp} XP</div>
              <div className="w-full h-40 bg-gradient-to-t from-yellow-300 to-yellow-100 rounded-t-xl border-x-2 border-t-2 border-yellow-400 flex justify-center pt-4 shadow-lg">
                <span className="text-6xl font-black text-yellow-600">1</span>
              </div>
            </div>
          )}
          
          {/* Rank 3 */}
          {top3[2] && (
            <div className="flex flex-col items-center flex-1 max-w-[120px]">
              <img src={top3[2].avatar || `${import.meta.env.BASE_URL}images/avatar-default.png`} alt="" className="w-16 h-16 rounded-full border-4 border-amber-600 mb-2 object-cover bg-muted" />
              <div className="text-sm font-bold truncate w-full text-center">{top3[2].displayName}</div>
              <div className="text-xs text-muted-foreground font-bold mb-2">{top3[2].xp} XP</div>
              <div className="w-full h-24 bg-amber-100 rounded-t-xl border-x-2 border-t-2 border-amber-300 flex justify-center pt-4 relative overflow-hidden">
                <span className="text-4xl font-black text-amber-700/50">3</span>
              </div>
            </div>
          )}
        </div>

        {/* LIST */}
        <div className="gamified-card bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-muted/50 text-sm uppercase tracking-wider text-muted-foreground border-b-2 border-border">
                  <th className="p-4 font-black w-16 text-center">Rank</th>
                  <th className="p-4 font-black">Student</th>
                  <th className="p-4 font-black text-center">Level</th>
                  <th className="p-4 font-black text-center">Streak</th>
                  <th className="p-4 font-black text-right">XP</th>
                </tr>
              </thead>
              <tbody>
                {rest.map((entry) => {
                  const isMe = entry.userId === user?.id;
                  return (
                    <tr 
                      key={entry.userId} 
                      className={cn(
                        "border-b border-border/50 hover:bg-muted/30 transition-colors font-bold",
                        isMe && "bg-primary/5 hover:bg-primary/10"
                      )}
                    >
                      <td className="p-4 text-center">
                        <span className="text-muted-foreground">#{entry.rank}</span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img src={entry.avatar || `${import.meta.env.BASE_URL}images/avatar-default.png`} alt="" className="w-10 h-10 rounded-xl object-cover bg-muted" />
                          <div>
                            <div className={cn("text-base", isMe && "text-primary")}>
                              {entry.displayName} {isMe && "(You)"}
                            </div>
                            <div className="text-xs text-muted-foreground font-normal">@{entry.username}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <span className="inline-block px-3 py-1 bg-muted rounded-lg text-sm">{entry.level}</span>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1 text-orange-500">
                          <Flame className="w-4 h-4 fill-current" /> {entry.streakDays}
                        </div>
                      </td>
                      <td className="p-4 text-right text-lg text-foreground">
                        {entry.xp}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
