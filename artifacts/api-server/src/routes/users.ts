import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq, desc, or } from "drizzle-orm";

const router: IRouter = Router();

const gradeFromAge = (age: number): string => {
  const grades: Record<number, string> = {
    11: "Year 7 (Grade 6)",
    12: "Year 8 (Grade 7)",
    13: "Year 9 (Grade 8)",
    14: "Year 10 (Grade 9)",
    15: "Year 11 (Grade 10)",
    16: "Year 12 (Grade 11)",
  };
  return grades[age] || `Year ${age - 4}`;
};

const getRank = async (userId: number) => {
  const allUsers = await db.select({ id: usersTable.id }).from(usersTable).orderBy(desc(usersTable.xp));
  return allUsers.findIndex(u => u.id === userId) + 1;
};

const formatUser = async (user: typeof usersTable.$inferSelect) => {
  const rank = await getRank(user.id);
  return { ...user, rank, friendsCount: 0 };
};

// POST /users/register — create a new account
router.post("/users/register", async (req, res) => {
  const { nickname, contact, contactType, age } = req.body;

  if (!nickname || !contact || !contactType || !age) {
    return res.status(400).json({ success: false, message: "All fields are required" });
  }
  if (!["email", "phone"].includes(contactType)) {
    return res.status(400).json({ success: false, message: "contactType must be email or phone" });
  }
  if (age < 11 || age > 16) {
    return res.status(400).json({ success: false, message: "Age must be between 11 and 16" });
  }

  // Check for existing account
  const existing = await db.select().from(usersTable).where(
    contactType === "email" ? eq(usersTable.email, contact) : eq(usersTable.phone, contact)
  );
  if (existing.length > 0) {
    return res.status(409).json({ success: false, message: "An account with this " + contactType + " already exists. Please sign in instead." });
  }

  // Generate a unique username from nickname
  const baseUsername = nickname.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "");
  let username = baseUsername;
  let suffix = 1;
  while (true) {
    const taken = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.username, username));
    if (taken.length === 0) break;
    username = `${baseUsername}${suffix++}`;
  }

  const [user] = await db.insert(usersTable).values({
    username,
    displayName: nickname,
    email: contactType === "email" ? contact : null,
    phone: contactType === "phone" ? contact : null,
    age,
    gradeYear: gradeFromAge(age),
    xp: 0,
    level: 1,
    streakDays: 0,
    longestStreak: 0,
    completedLessons: 0,
  }).returning();

  return res.status(201).json(await formatUser(user));
});

// POST /users/login — sign in with email or phone
router.post("/users/login", async (req, res) => {
  const { contact } = req.body;
  if (!contact) return res.status(400).json({ success: false, message: "contact is required" });

  const isEmail = contact.includes("@");

  const [user] = await db.select().from(usersTable).where(
    isEmail ? eq(usersTable.email, contact) : eq(usersTable.phone, contact)
  );

  if (!user) {
    return res.status(404).json({ success: false, message: "No account found. Please sign up first." });
  }

  return res.json(await formatUser(user));
});

router.get("/users/me", async (req, res) => {
  const userId = parseInt(req.headers["x-user-id"] as string) || 0;
  if (!userId) return res.status(401).json({ error: "Not authenticated" });

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) return res.status(404).json({ error: "User not found" });

  return res.json(await formatUser(user));
});

router.patch("/users/me", async (req, res) => {
  const userId = parseInt(req.headers["x-user-id"] as string) || 0;
  if (!userId) return res.status(401).json({ error: "Not authenticated" });

  const { displayName, avatar } = req.body;
  const [user] = await db.update(usersTable)
    .set({ displayName, avatar })
    .where(eq(usersTable.id, userId))
    .returning();

  return res.json(await formatUser(user));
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

  return res.json(result);
});

router.get("/users/:userId", async (req, res) => {
  const userId = parseInt(req.params.userId);
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) return res.status(404).json({ error: "User not found" });

  return res.json(await formatUser(user));
});

export default router;
