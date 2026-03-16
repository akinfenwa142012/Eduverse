import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { subjectsTable, lessonsTable, userLessonsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/subjects", async (req, res) => {
  const subjects = await db.select().from(subjectsTable).orderBy(subjectsTable.id);
  res.json(subjects);
});

router.get("/subjects/:subjectId", async (req, res) => {
  const subjectId = parseInt(req.params.subjectId);
  const [subject] = await db.select().from(subjectsTable).where(eq(subjectsTable.id, subjectId));
  if (!subject) return res.status(404).json({ error: "Subject not found" });
  res.json(subject);
});

router.get("/subjects/:subjectId/lessons", async (req, res) => {
  const subjectId = parseInt(req.params.subjectId);
  const userId = parseInt(req.headers["x-user-id"] as string) || 1;
  
  const lessons = await db.select().from(lessonsTable).where(eq(lessonsTable.subjectId, subjectId)).orderBy(lessonsTable.order);
  const userProgress = await db.select().from(userLessonsTable).where(eq(userLessonsTable.userId, userId));
  
  const completedSet = new Set(userProgress.filter(p => p.completed).map(p => p.lessonId));
  
  const result = lessons.map(l => ({
    id: l.id,
    subjectId: l.subjectId,
    title: l.title,
    description: l.description,
    difficulty: l.difficulty,
    duration: l.duration,
    order: l.order,
    type: l.type,
    completed: completedSet.has(l.id),
  }));
  
  res.json(result);
});

router.get("/lessons/:lessonId", async (req, res) => {
  const lessonId = parseInt(req.params.lessonId);
  const userId = parseInt(req.headers["x-user-id"] as string) || 1;
  
  const [lesson] = await db.select().from(lessonsTable).where(eq(lessonsTable.id, lessonId));
  if (!lesson) return res.status(404).json({ error: "Lesson not found" });
  
  const [progress] = await db.select().from(userLessonsTable).where(
    and(eq(userLessonsTable.userId, userId), eq(userLessonsTable.lessonId, lessonId))
  );
  
  res.json({
    ...lesson,
    keyPoints: JSON.parse(lesson.keyPoints),
    completed: progress?.completed || false,
  });
});

export default router;
