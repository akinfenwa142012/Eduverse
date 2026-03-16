import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useGetTest, useSubmitTest, type Answer } from "@workspace/api-client-react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useRoute, Link } from "wouter";
import { ArrowLeft, Target, Award, CheckCircle, XCircle } from "lucide-react";
import confetti from "canvas-confetti";
import { cn } from "@/lib/utils";

export function TestView() {
  const [, params] = useRoute("/tests/:id");
  const lessonId = parseInt(params?.id || "0");

  const { data: test, isLoading } = useGetTest(lessonId, { query: { enabled: !!lessonId, refetchOnWindowFocus: false } });
  
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [resultData, setResultData] = useState<any>(null);

  const { mutate: submitMutation, isPending } = useSubmitTest({
    mutation: {
      onSuccess: (data) => {
        setResultData(data);
        setSubmitted(true);
        if (data.passed) {
          confetti({ particleCount: 150, spread: 80, origin: { y: 0.5 } });
        }
      }
    }
  });

  if (isLoading) return <AppLayout><LoadingSpinner /></AppLayout>;
  if (!test) return <AppLayout><div className="p-8 text-center font-bold">Test not available.</div></AppLayout>;

  const question = test.questions[currentQ];
  const progress = ((currentQ) / test.questions.length) * 100;
  
  const handleSelect = (answer: string) => {
    setAnswers(prev => ({ ...prev, [question.id]: answer }));
  };

  const handleNext = () => {
    if (currentQ < test.questions.length - 1) {
      setCurrentQ(prev => prev + 1);
    } else {
      const formattedAnswers: Answer[] = Object.entries(answers).map(([qId, ans]) => ({
        questionId: parseInt(qId),
        answer: ans
      }));
      submitMutation({ lessonId, data: { answers: formattedAnswers } });
    }
  };

  if (submitted && resultData) {
    return (
      <AppLayout>
        <div className="max-w-2xl mx-auto mt-8">
          <div className="gamified-card p-8 bg-card text-center relative overflow-hidden">
            {resultData.passed ? (
              <div className="w-24 h-24 bg-success/20 text-success rounded-full flex items-center justify-center mx-auto mb-6">
                <Award className="w-12 h-12" />
              </div>
            ) : (
              <div className="w-24 h-24 bg-destructive/20 text-destructive rounded-full flex items-center justify-center mx-auto mb-6">
                <Target className="w-12 h-12" />
              </div>
            )}
            
            <h1 className="text-4xl font-black mb-2">
              {resultData.passed ? "Outstanding!" : "Good Effort!"}
            </h1>
            <p className="text-xl font-bold text-muted-foreground mb-8">
              You scored {resultData.percentage}%
            </p>

            <div className="flex justify-center gap-6 mb-8">
              <div className="bg-muted p-4 rounded-2xl min-w-[120px]">
                <div className="text-sm font-bold text-muted-foreground uppercase">Correct</div>
                <div className="text-3xl font-black text-foreground">{resultData.score}/{resultData.total}</div>
              </div>
              <div className="bg-yellow-50 p-4 rounded-2xl min-w-[120px] border border-yellow-200">
                <div className="text-sm font-bold text-yellow-800 uppercase">XP Earned</div>
                <div className="text-3xl font-black text-yellow-600">+{resultData.xpEarned}</div>
              </div>
            </div>

            <div className="text-left space-y-4 mb-8">
              <h3 className="font-black text-xl">Feedback</h3>
              {resultData.feedback.map((fb: any, i: number) => {
                const q = test.questions.find(q => q.id === fb.questionId);
                return (
                  <div key={i} className={cn("p-4 rounded-xl border-2", fb.correct ? "bg-success/5 border-success/20" : "bg-destructive/5 border-destructive/20")}>
                    <p className="font-bold mb-2">{q?.text}</p>
                    <div className="flex items-start gap-2 text-sm font-bold">
                      {fb.correct ? (
                        <CheckCircle className="w-5 h-5 text-success shrink-0" />
                      ) : (
                        <XCircle className="w-5 h-5 text-destructive shrink-0" />
                      )}
                      <div>
                        <span className={fb.correct ? "text-success" : "text-destructive"}>
                          {fb.correct ? "Correct!" : "Incorrect."}
                        </span>
                        {!fb.correct && fb.correctAnswer && (
                          <div className="text-muted-foreground mt-1">Correct answer: {fb.correctAnswer}</div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <Link href={`/lessons/${lessonId}`}>
              <button className="w-full py-4 bg-primary text-white rounded-xl font-bold text-lg gamified-button shadow-[0_4px_0_0_hsl(var(--primary)_/_0.6)] hover:-translate-y-1">
                Back to Lesson
              </button>
            </Link>
          </div>
        </div>
      </AppLayout>
    );
  }

  const hasAnsweredCurrent = !!answers[question.id];

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto pt-4 md:pt-8">
        <Link href={`/lessons/${lessonId}`} className="inline-flex items-center gap-2 text-muted-foreground font-bold hover:text-primary mb-8 transition-colors">
          <ArrowLeft className="w-5 h-5" /> Quit Test
        </Link>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm font-bold text-muted-foreground mb-2">
            <span>Question {currentQ + 1} of {test.questions.length}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-3 w-full bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary transition-all duration-300 rounded-full" 
              style={{ width: `${progress}%` }} 
            />
          </div>
        </div>

        <div className="gamified-card p-6 md:p-10 bg-card min-h-[400px] flex flex-col">
          <h2 className="text-2xl md:text-3xl font-black mb-8 leading-tight">
            {question.text}
          </h2>

          <div className="space-y-4 mb-8 flex-1">
            {question.options?.map((opt, i) => (
              <button
                key={i}
                onClick={() => handleSelect(opt)}
                className={cn(
                  "w-full text-left p-5 rounded-xl border-2 transition-all font-bold text-lg gamified-button no-default-hover-elevate",
                  answers[question.id] === opt 
                    ? "border-primary bg-primary/10 text-primary shadow-[0_4px_0_0_hsl(var(--primary)_/_0.3)]" 
                    : "border-border bg-card text-foreground hover:border-primary/50 hover:bg-muted"
                )}
              >
                <span className="inline-block w-8 h-8 rounded-lg bg-background text-center leading-8 mr-3 shadow-sm border border-border">
                  {String.fromCharCode(65 + i)}
                </span>
                {opt}
              </button>
            ))}
          </div>

          <button
            onClick={handleNext}
            disabled={!hasAnsweredCurrent || isPending}
            className="w-full py-4 bg-primary text-white rounded-xl font-bold text-lg gamified-button disabled:opacity-50 shadow-[0_4px_0_0_hsl(var(--primary)_/_0.6)] hover:-translate-y-1 active:translate-y-0"
          >
            {isPending ? "Submitting..." : currentQ < test.questions.length - 1 ? "Continue" : "Submit Test"}
          </button>
        </div>
      </div>
    </AppLayout>
  );
}
