import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable, lessonsTable, subjectsTable, userLessonsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/progress", async (req, res) => {
  const userId = parseInt(req.headers["x-user-id"] as string) || 1;
  
  const subjects = await db.select().from(subjectsTable).orderBy(subjectsTable.id);
  const allLessons = await db.select().from(lessonsTable);
  const userProgress = await db.select().from(userLessonsTable).where(eq(userLessonsTable.userId, userId));
  
  const completedSet = new Set(userProgress.filter(p => p.completed).map(p => p.lessonId));
  
  const result = subjects.map(subject => {
    const subjectLessons = allLessons.filter(l => l.subjectId === subject.id);
    const completedCount = subjectLessons.filter(l => completedSet.has(l.id)).length;
    const total = subjectLessons.length;
    return {
      subjectId: subject.id,
      subjectName: subject.name,
      completedLessons: completedCount,
      totalLessons: total,
      percentComplete: total > 0 ? Math.round((completedCount / total) * 100) : 0,
      xpEarned: completedCount * 50,
    };
  });
  
  res.json(result);
});

router.post("/progress/lesson/:lessonId", async (req, res) => {
  const userId = parseInt(req.headers["x-user-id"] as string) || 1;
  const lessonId = parseInt(req.params.lessonId);
  
  const [lesson] = await db.select().from(lessonsTable).where(eq(lessonsTable.id, lessonId));
  if (!lesson) return res.status(404).json({ error: "Lesson not found" });
  
  const [existing] = await db.select().from(userLessonsTable).where(
    and(eq(userLessonsTable.userId, userId), eq(userLessonsTable.lessonId, lessonId))
  );
  
  if (!existing) {
    await db.insert(userLessonsTable).values({ userId, lessonId, completed: true });
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
    if (user) {
      const newXp = user.xp + lesson.xpReward;
      const newLevel = Math.floor(Math.sqrt(newXp / 100)) + 1;
      await db.update(usersTable).set({
        xp: newXp,
        level: newLevel,
        completedLessons: user.completedLessons + 1,
      }).where(eq(usersTable.id, userId));
    }
  } else if (!existing.completed) {
    await db.update(userLessonsTable).set({ completed: true }).where(eq(userLessonsTable.id, existing.id));
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
    if (user) {
      const newXp = user.xp + lesson.xpReward;
      const newLevel = Math.floor(Math.sqrt(newXp / 100)) + 1;
      await db.update(usersTable).set({
        xp: newXp,
        level: newLevel,
        completedLessons: user.completedLessons + 1,
      }).where(eq(usersTable.id, userId));
    }
  }
  
  res.json({ success: true, message: "Lesson marked complete" });
});

export default router;
