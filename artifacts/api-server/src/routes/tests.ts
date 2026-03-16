import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { lessonsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

const generateQuestionsForLesson = (lesson: { title: string; content: string; id: number }) => {
  const questions = [
    {
      id: 1,
      text: `What is the main topic covered in "${lesson.title}"?`,
      options: [
        lesson.title,
        "Something unrelated",
        "A different subject",
        "None of the above"
      ],
      type: "multiple_choice" as const,
    },
    {
      id: 2,
      text: "Learning new concepts helps improve understanding. True or False?",
      options: ["True", "False"],
      type: "true_false" as const,
    },
    {
      id: 3,
      text: "Which practice helps you retain what you've learned best?",
      options: [
        "Regular review and practice",
        "Reading once",
        "Ignoring the material",
        "Copying notes without understanding"
      ],
      type: "multiple_choice" as const,
    },
    {
      id: 4,
      text: `This lesson belongs to which category of learning?`,
      options: [
        "Academic study",
        "Physical activity only",
        "Entertainment",
        "Social media"
      ],
      type: "multiple_choice" as const,
    },
    {
      id: 5,
      text: "Applying concepts from lessons to real-world scenarios is important. True or False?",
      options: ["True", "False"],
      type: "true_false" as const,
    },
  ];
  return questions;
};

router.get("/tests/:lessonId", async (req, res) => {
  const lessonId = parseInt(req.params.lessonId);
  const [lesson] = await db.select().from(lessonsTable).where(eq(lessonsTable.id, lessonId));
  if (!lesson) return res.status(404).json({ error: "Lesson not found" });
  
  const questions = generateQuestionsForLesson(lesson);
  
  res.json({
    id: lesson.id,
    lessonId: lesson.id,
    title: `${lesson.title} — Quiz`,
    questions,
    timeLimit: 10,
  });
});

router.post("/tests/:lessonId/submit", async (req, res) => {
  const userId = parseInt(req.headers["x-user-id"] as string) || 1;
  const lessonId = parseInt(req.params.lessonId);
  const { answers } = req.body;
  
  const [lesson] = await db.select().from(lessonsTable).where(eq(lessonsTable.id, lessonId));
  if (!lesson) return res.status(404).json({ error: "Lesson not found" });
  
  const correctAnswers: Record<number, string> = {
    1: lesson.title,
    2: "True",
    3: "Regular review and practice",
    4: "Academic study",
    5: "True",
  };
  
  const feedback = answers.map((a: { questionId: number; answer: string }) => ({
    questionId: a.questionId,
    correct: correctAnswers[a.questionId] === a.answer,
    correctAnswer: correctAnswers[a.questionId] || "",
    explanation: correctAnswers[a.questionId] === a.answer
      ? "Great job! That's correct."
      : `The correct answer is "${correctAnswers[a.questionId]}".`,
  }));
  
  const score = feedback.filter((f: { correct: boolean }) => f.correct).length;
  const total = feedback.length;
  const percentage = Math.round((score / total) * 100);
  const passed = percentage >= 60;
  const xpEarned = passed ? Math.round(lesson.xpReward * (percentage / 100)) : Math.round(lesson.xpReward * 0.2);
  
  if (passed) {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
    if (user) {
      const newXp = user.xp + xpEarned;
      const newLevel = Math.floor(Math.sqrt(newXp / 100)) + 1;
      await db.update(usersTable).set({ xp: newXp, level: newLevel }).where(eq(usersTable.id, userId));
    }
  }
  
  res.json({ score, total, percentage, xpEarned, passed, feedback });
});

export default router;
