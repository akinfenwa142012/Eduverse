import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { questsTable, userQuestsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/quests", async (req, res) => {
  const userId = parseInt(req.headers["x-user-id"] as string) || 1;
  
  const quests = await db.select().from(questsTable).orderBy(questsTable.id);
  const userProgress = await db.select().from(userQuestsTable).where(eq(userQuestsTable.userId, userId));
  
  const result = quests.map(q => {
    const progress = userProgress.find(p => p.questId === q.id);
    return {
      id: q.id,
      title: q.title,
      description: q.description,
      xpReward: q.xpReward,
      progress: progress?.progress || 0,
      goal: q.goal,
      completed: progress?.completed || false,
      type: q.type,
      icon: q.icon,
    };
  });
  
  res.json(result);
});

export default router;
