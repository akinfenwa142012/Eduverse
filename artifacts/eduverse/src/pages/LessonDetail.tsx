import { AppLayout } from "@/components/layout/AppLayout";
import { useGetLesson, useMarkLessonComplete } from "@workspace/api-client-react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Link, useRoute, useLocation } from "wouter";
import { ArrowLeft, CheckCircle, Star, PenTool, Swords } from "lucide-react";
import confetti from "canvas-confetti";

export function LessonDetail() {
  const [, params] = useRoute("/lessons/:id");
  const [, setLocation] = useLocation();
  const lessonId = parseInt(params?.id || "0");

  const { data: lesson, isLoading, refetch } = useGetLesson(lessonId, { query: { enabled: !!lessonId } });
  
  const { mutate: markComplete, isPending } = useMarkLessonComplete({
    mutation: {
      onSuccess: () => {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#6366f1', '#f97316', '#14b8a6']
        });
        refetch();
      }
    }
  });

  if (isLoading) return <AppLayout><LoadingSpinner /></AppLayout>;
  if (!lesson) return <AppLayout><div className="p-8 font-bold text-center">Lesson not found</div></AppLayout>;

  return (
    <AppLayout>
      <Link href={`/subjects/${lesson.subjectId}`} className="inline-flex items-center gap-2 text-muted-foreground font-bold hover:text-primary mb-6 transition-colors">
        <ArrowLeft className="w-5 h-5" /> Back to Path
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* MAIN CONTENT */}
        <div className="lg:col-span-2 space-y-6">
          <div className="gamified-card p-6 md:p-10 bg-card">
            <div className="mb-6 pb-6 border-b-2 border-border border-dashed">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="text-xs font-black uppercase tracking-wider px-3 py-1 rounded-lg bg-primary/10 text-primary">
                  {lesson.type}
                </span>
                <span className="text-xs font-black uppercase tracking-wider px-3 py-1 rounded-lg bg-muted text-muted-foreground">
                  {lesson.duration} Minutes
                </span>
              </div>
              <h1 className="text-3xl md:text-5xl font-black mb-4">{lesson.title}</h1>
              <p className="text-lg text-muted-foreground font-bold">{lesson.description}</p>
            </div>

            {/* Simulating rich text content styling */}
            <div className="prose dark:prose-invert prose-lg max-w-none font-sans font-medium text-foreground/90">
              {lesson.content.split('\n\n').map((paragraph, i) => (
                <p key={i} className="mb-4 leading-relaxed">{paragraph}</p>
              ))}
              
              {/* Dummy styling to make content look rich if it's plain text */}
              <div className="p-6 bg-muted rounded-2xl border-l-4 border-primary my-8">
                <h4 className="font-bold text-lg mb-2 flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" /> Pro Tip
                </h4>
                <p className="m-0">Always take notes of the key concepts! You can use the built-in notebook to save your thoughts and export them later.</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            {!lesson.completed ? (
              <button 
                onClick={() => markComplete({ lessonId })}
                disabled={isPending}
                className="flex-1 py-4 px-6 bg-success text-white rounded-xl font-bold text-lg shadow-[0_4px_0_0_hsl(var(--success)_/_0.6)] hover:shadow-[0_6px_0_0_hsl(var(--success)_/_0.6)] hover:-translate-y-1 active:translate-y-1 active:shadow-[0_0px_0_0_hsl(var(--success)_/_0.6)] transition-all gamified-button flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-6 h-6" />
                {isPending ? "Marking..." : "I Completed This!"}
              </button>
            ) : (
              <div className="flex-1 py-4 px-6 bg-muted text-success border-2 border-success rounded-xl font-bold text-lg flex items-center justify-center gap-2 gamified-button cursor-default">
                <CheckCircle className="w-6 h-6" /> Lesson Completed
              </div>
            )}
            
            <button 
              onClick={() => setLocation(`/tests/${lessonId}`)}
              className="flex-1 py-4 px-6 bg-gradient-to-r from-primary to-accent text-white rounded-xl font-bold text-lg shadow-[0_4px_0_0_hsl(var(--primary)_/_0.6)] hover:shadow-[0_6px_0_0_hsl(var(--primary)_/_0.6)] hover:-translate-y-1 active:translate-y-1 active:shadow-[0_0px_0_0_hsl(var(--primary)_/_0.6)] transition-all gamified-button flex items-center justify-center gap-2"
            >
              <Swords className="w-6 h-6" />
              Take the Quiz
            </button>
          </div>
        </div>

        {/* SIDEBAR */}
        <div className="space-y-6">
          <div className="gamified-card p-6 bg-card border-t-4 border-t-yellow-400">
            <h3 className="font-black text-xl mb-4 flex items-center gap-2">
              <Star className="w-6 h-6 text-yellow-400 fill-yellow-400" /> Rewards
            </h3>
            <div className="flex items-center gap-4 bg-yellow-50 p-4 rounded-xl border border-yellow-200 text-yellow-800">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
                <Star className="w-6 h-6 text-yellow-500 fill-yellow-500" />
              </div>
              <div>
                <div className="font-black text-2xl">{lesson.xpReward} XP</div>
                <div className="text-xs font-bold uppercase tracking-wider">For Completion</div>
              </div>
            </div>
          </div>

          <div className="gamified-card p-6 bg-card border-t-4 border-t-primary">
            <h3 className="font-black text-xl mb-4 flex items-center gap-2">
              <PenTool className="w-5 h-5 text-primary" /> Key Takeaways
            </h3>
            <ul className="space-y-3">
              {lesson.keyPoints.length > 0 ? lesson.keyPoints.map((point, i) => (
                <li key={i} className="flex gap-3 text-sm font-bold text-muted-foreground bg-muted p-3 rounded-xl">
                  <span className="text-primary mt-0.5">•</span> {point}
                </li>
              )) : (
                <li className="text-sm font-bold text-muted-foreground p-3 bg-muted rounded-xl text-center italic">
                  Read carefully and find the key points yourself!
                </li>
              )}
            </ul>
            <Link href="/notes">
              <button className="w-full mt-4 py-3 bg-primary/10 text-primary font-bold rounded-xl hover:bg-primary hover:text-white transition-colors gamified-button text-sm">
                Take Notes
              </button>
            </Link>
          </div>
        </div>

      </div>
    </AppLayout>
  );
}
