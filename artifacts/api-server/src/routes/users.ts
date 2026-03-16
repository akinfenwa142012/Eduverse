import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router: IRouter = Router();

const levelFromXp = (xp: number) => Math.floor(Math.sqrt(xp / 100)) + 1;

router.post("/users/login", async (req, res) => {
  const { username, displayName } = req.body;
  if (!username) return res.status(400).json({ error: "username required" });
  
  let [user] = await db.select().from(usersTable).where(eq(usersTable.username, username));
  
  if (!user) {
    [user] = await db.insert(usersTable).values({
      username,
      displayName: displayName || username,
      avatar: null,
      xp: 0,
      level: 1,
      streakDays: 0,
      longestStreak: 0,
      completedLessons: 0,
    }).returning();
  }
  
  const allUsers = await db.select().from(usersTable).orderBy(desc(usersTable.xp));
  const rank = allUsers.findIndex(u => u.id === user.id) + 1;
  
  res.json({ ...user, rank, friendsCount: 0 });
});

router.get("/users/me", async (req, res) => {
  const userId = parseInt(req.headers["x-user-id"] as string) || 1;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) return res.status(404).json({ error: "User not found" });
  
  const allUsers = await db.select().from(usersTable).orderBy(desc(usersTable.xp));
  const rank = allUsers.findIndex(u => u.id === user.id) + 1;
  
  res.json({ ...user, rank, friendsCount: 0 });
});

router.patch("/users/me", async (req, res) => {
  const userId = parseInt(req.headers["x-user-id"] as string) || 1;
  const { displayName, avatar } = req.body;
  
  const [user] = await db.update(usersTable).set({ displayName, avatar }).where(eq(usersTable.id, userId)).returning();
  const allUsers = await db.select().from(usersTable).orderBy(desc(usersTable.xp));
  const rank = allUsers.findIndex(u => u.id === user.id) + 1;
  
  res.json({ ...user, rank, friendsCount: 0 });
});

router.get("/users/leaderboard", async (req, res) => {
  const limit = parseInt(req.query.limit as string) || 20;
  const users = await db.select().from(usersTable).orderBy(desc(usersTable.xp)).limit(limit);
  
  const result = users.map((u, i) => ({
    rank: i + 1,
    userId: u.id,
    username: u.username,
    displayName: u.displayName,
    avatar: u.avatar,
    xp: u.xp,
    level: u.level,
    streakDays: u.streakDays,
  }));
  
  res.json(result);
});

router.get("/users/:userId", async (req, res) => {
  const userId = parseInt(req.params.userId);
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) return res.status(404).json({ error: "User not found" });
  
  const allUsers = await db.select().from(usersTable).orderBy(desc(usersTable.xp));
  const rank = allUsers.findIndex(u => u.id === user.id) + 1;
  
  res.json({ ...user, rank, friendsCount: 0 });
});

export default router;
