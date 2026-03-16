import { AppLayout } from "@/components/layout/AppLayout";
import { useGetSubject, useGetLessonsBySubject } from "@workspace/api-client-react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Link, useRoute } from "wouter";
import { ArrowLeft, Play, CheckCircle2, Star, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export function SubjectDetail() {
  const [, params] = useRoute("/subjects/:id");
  const subjectId = parseInt(params?.id || "0");

  const { data: subject, isLoading: loadingSubject } = useGetSubject(subjectId, { query: { enabled: !!subjectId } });
  const { data: lessons, isLoading: loadingLessons } = useGetLessonsBySubject(subjectId, { query: { enabled: !!subjectId } });

  if (loadingSubject || loadingLessons) return <AppLayout><LoadingSpinner /></AppLayout>;
  if (!subject) return <AppLayout><div className="p-8 font-bold text-center">Subject not found</div></AppLayout>;

  return (
    <AppLayout>
      <Link href="/subjects" className="inline-flex items-center gap-2 text-muted-foreground font-bold hover:text-primary mb-6 transition-colors">
        <ArrowLeft className="w-5 h-5" /> Back to Subjects
      </Link>

      <div className="gamified-card p-8 bg-card relative overflow-hidden mb-8">
        <div className="absolute top-0 right-0 w-64 h-64 opacity-10 blur-3xl rounded-full" style={{ backgroundColor: subject.color }} />
        
        <div className="flex flex-col md:flex-row gap-6 items-start md:items-center relative z-10">
          <div 
            className="w-24 h-24 rounded-3xl flex items-center justify-center text-5xl shadow-lg"
            style={{ backgroundColor: `${subject.color}20`, color: subject.color }}
          >
            {subject.icon}
          </div>
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border-2" style={{ borderColor: subject.color, color: subject.color }}>
                {subject.category}
              </span>
            </div>
            <h1 className="text-4xl font-black mb-2">{subject.name}</h1>
            <p className="text-lg text-muted-foreground font-bold max-w-2xl">{subject.description}</p>
          </div>
        </div>
      </div>

      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-black">Path to Mastery</h2>
        <span className="font-bold text-muted-foreground">{lessons?.filter(l => l.completed).length} / {lessons?.length} Completed</span>
      </div>

      <div className="space-y-4 relative before:absolute before:inset-y-0 before:left-[27px] before:w-1 before:bg-border before:z-0 ml-2">
        {lessons?.sort((a, b) => a.order - b.order).map((lesson, i) => {
          const isUnlocked = i === 0 || lessons[i - 1].completed || lesson.completed;
          
          return (
            <div key={lesson.id} className={cn("relative z-10 flex gap-6", !isUnlocked && "opacity-60 grayscale")}>
              <div className={cn(
                "w-14 h-14 rounded-full flex items-center justify-center border-4 flex-shrink-0 shadow-sm transition-all gamified-button",
                lesson.completed 
                  ? "bg-success border-success text-white" 
                  : isUnlocked 
                    ? "bg-card border-primary text-primary hover:scale-110" 
                    : "bg-muted border-border text-muted-foreground"
              )}>
                {lesson.completed ? <CheckCircle2 className="w-6 h-6" /> : <span className="font-black text-xl">{i + 1}</span>}
              </div>
              
              <Link href={isUnlocked ? `/lessons/${lesson.id}` : "#"} className="flex-1">
                <div className={cn(
                  "gamified-card p-5 bg-card",
                  isUnlocked ? "hover:border-primary cursor-pointer" : "cursor-not-allowed border-border"
                )}>
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={cn(
                          "text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md",
                          lesson.difficulty === "beginner" ? "bg-green-100 text-green-700" :
                          lesson.difficulty === "intermediate" ? "bg-orange-100 text-orange-700" :
                          "bg-red-100 text-red-700"
                        )}>
                          {lesson.difficulty}
                        </span>
                        <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-muted text-muted-foreground">
                          {lesson.type}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold">{lesson.title}</h3>
                      <p className="text-sm font-bold text-muted-foreground mt-1 line-clamp-1">{lesson.description}</p>
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm font-bold flex-shrink-0">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Clock className="w-4 h-4" /> {lesson.duration}m
                      </div>
                      {isUnlocked && !lesson.completed && (
                        <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center gamified-button shadow-sm">
                          <Play className="w-5 h-5 ml-1" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          );
        })}
      </div>
    </AppLayout>
  );
}
