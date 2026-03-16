import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

const isToday = (date: Date | null | undefined): boolean => {
  if (!date) return false;
  const today = new Date();
  return date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate();
};

router.get("/streaks", async (req, res) => {
  const userId = parseInt(req.headers["x-user-id"] as string) || 1;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) return res.status(404).json({ error: "User not found" });
  
  res.json({
    currentStreak: user.streakDays,
    longestStreak: user.longestStreak,
    lastCheckin: user.lastCheckin?.toISOString(),
    checkinToday: isToday(user.lastCheckin),
    totalDays: user.totalDays,
  });
});

router.post("/streaks/checkin", async (req, res) => {
  const userId = parseInt(req.headers["x-user-id"] as string) || 1;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) return res.status(404).json({ error: "User not found" });
  
  if (isToday(user.lastCheckin)) {
    return res.json({
      currentStreak: user.streakDays,
      longestStreak: user.longestStreak,
      lastCheckin: user.lastCheckin?.toISOString(),
      checkinToday: true,
      totalDays: user.totalDays,
    });
  }
  
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  
  const isYesterday = user.lastCheckin && 
    user.lastCheckin.getFullYear() === yesterday.getFullYear() &&
    user.lastCheckin.getMonth() === yesterday.getMonth() &&
    user.lastCheckin.getDate() === yesterday.getDate();
  
  const newStreak = isYesterday ? user.streakDays + 1 : 1;
  const newLongest = Math.max(newStreak, user.longestStreak);
  
  const [updated] = await db.update(usersTable).set({
    streakDays: newStreak,
    longestStreak: newLongest,
    lastCheckin: new Date(),
    totalDays: user.totalDays + 1,
    xp: user.xp + 10,
  }).where(eq(usersTable.id, userId)).returning();
  
  res.json({
    currentStreak: updated.streakDays,
    longestStreak: updated.longestStreak,
    lastCheckin: updated.lastCheckin?.toISOString(),
    checkinToday: true,
    totalDays: updated.totalDays,
  });
});

export default router;
