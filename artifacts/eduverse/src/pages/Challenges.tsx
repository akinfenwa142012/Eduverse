import { AppLayout } from "@/components/layout/AppLayout";
import { useGetChallenges, useJoinChallenge } from "@workspace/api-client-react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Swords, Users, Star, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export function Challenges() {
  const { data: challenges, isLoading, refetch } = useGetChallenges();
  const { mutate: joinChallenge, isPending } = useJoinChallenge({ onSuccess: () => refetch() });

  if (isLoading) return <AppLayout><LoadingSpinner /></AppLayout>;

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-4xl font-black flex items-center gap-3 mb-4">
          <Swords className="w-10 h-10 text-red-500" /> Active Challenges
        </h1>
        <p className="text-muted-foreground font-bold text-lg">Push your limits and earn massive XP!</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {challenges?.map(challenge => (
          <div key={challenge.id} className="gamified-card bg-card p-6 flex flex-col relative overflow-hidden group hover:border-red-500 transition-colors">
            
            {challenge.joined && (
              <div className="absolute top-4 right-4 bg-success/10 text-success px-3 py-1 rounded-lg font-black text-xs uppercase tracking-wider border border-success/20">
                Joined
              </div>
            )}

            <div className="flex items-start gap-4 mb-4">
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center shadow-inner flex-shrink-0 group-hover:scale-110 transition-transform">
                <Swords className="w-8 h-8" />
              </div>
              <div className="pr-16">
                <div className="flex gap-2 mb-1">
                  <span className={cn(
                    "text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border",
                    challenge.difficulty === "easy" ? "bg-green-50 text-green-700 border-green-200" :
                    challenge.difficulty === "medium" ? "bg-orange-50 text-orange-700 border-orange-200" :
                    "bg-red-50 text-red-700 border-red-200"
                  )}>
                    {challenge.difficulty}
                  </span>
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-muted border border-border text-muted-foreground">
                    {challenge.type}
                  </span>
                </div>
                <h3 className="text-2xl font-black leading-tight mb-2">{challenge.title}</h3>
                <p className="text-sm text-muted-foreground font-bold line-clamp-2">{challenge.description}</p>
              </div>
            </div>

            <div className="mt-auto grid grid-cols-3 gap-2 py-4 border-t-2 border-border border-dashed mb-4">
              <div className="text-center">
                <div className="text-xs text-muted-foreground font-bold uppercase mb-1 flex items-center justify-center gap-1"><Star className="w-3 h-3"/> Reward</div>
                <div className="font-black text-yellow-600">{challenge.xpReward} XP</div>
              </div>
              <div className="text-center border-l-2 border-border">
                <div className="text-xs text-muted-foreground font-bold uppercase mb-1 flex items-center justify-center gap-1"><Users className="w-3 h-3"/> Playing</div>
                <div className="font-black">{challenge.participantCount}</div>
              </div>
              <div className="text-center border-l-2 border-border">
                <div className="text-xs text-muted-foreground font-bold uppercase mb-1 flex items-center justify-center gap-1"><Clock className="w-3 h-3"/> Ends</div>
                <div className="font-black text-sm leading-6">2 Days</div>
              </div>
            </div>

            {!challenge.joined && (
              <button 
                onClick={() => joinChallenge({ challengeId: challenge.id })}
                disabled={isPending}
                className="w-full py-4 bg-red-500 text-white rounded-xl font-bold text-lg gamified-button shadow-[0_4px_0_0_hsl(var(--destructive)_/_0.6)] hover:-translate-y-1 active:translate-y-0"
              >
                Accept Challenge
              </button>
            )}
            {challenge.joined && (
              <div className="w-full py-4 bg-muted text-muted-foreground text-center rounded-xl font-bold border-2 border-border border-dashed">
                Keep going! Check Subjects for qualifying lessons.
              </div>
            )}
          </div>
        ))}
        {challenges?.length === 0 && (
          <div className="col-span-full py-12 text-center">
            <h3 className="text-xl font-bold">No active challenges</h3>
            <p className="text-muted-foreground font-bold">Check back later!</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
