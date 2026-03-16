import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable, friendRequestsTable, challengesTable, challengeParticipantsTable, subjectsTable } from "@workspace/db";
import { eq, and, or, desc } from "drizzle-orm";

const router: IRouter = Router();

// Friends
router.get("/friends", async (req, res) => {
  const userId = parseInt(req.headers["x-user-id"] as string) || 1;
  
  const accepted = await db.select().from(friendRequestsTable).where(
    and(
      or(eq(friendRequestsTable.fromUserId, userId), eq(friendRequestsTable.toUserId, userId)),
      eq(friendRequestsTable.status, "accepted")
    )
  );
  
  const friendIds = accepted.map(r => r.fromUserId === userId ? r.toUserId : r.fromUserId);
  
  if (friendIds.length === 0) return res.json([]);
  
  const friends = await Promise.all(friendIds.map(id => 
    db.select().from(usersTable).where(eq(usersTable.id, id)).then(r => r[0])
  ));
  
  res.json(friends.filter(Boolean).map(u => ({ ...u, friendsCount: 0, rank: 0 })));
});

router.get("/friends/requests", async (req, res) => {
  const userId = parseInt(req.headers["x-user-id"] as string) || 1;
  
  const requests = await db.select().from(friendRequestsTable).where(
    and(eq(friendRequestsTable.toUserId, userId), eq(friendRequestsTable.status, "pending"))
  );
  
  const result = await Promise.all(requests.map(async r => {
    const [fromUser] = await db.select().from(usersTable).where(eq(usersTable.id, r.fromUserId));
    return {
      ...r,
      createdAt: r.createdAt.toISOString(),
      fromUser: fromUser ? { ...fromUser, friendsCount: 0, rank: 0 } : null,
    };
  }));
  
  res.json(result);
});

router.post("/friends/add", async (req, res) => {
  const userId = parseInt(req.headers["x-user-id"] as string) || 1;
  const { toUsername } = req.body;
  
  const [toUser] = await db.select().from(usersTable).where(eq(usersTable.username, toUsername));
  if (!toUser) return res.status(404).json({ error: "User not found" });
  if (toUser.id === userId) return res.status(400).json({ error: "Cannot add yourself" });
  
  const [existing] = await db.select().from(friendRequestsTable).where(
    or(
      and(eq(friendRequestsTable.fromUserId, userId), eq(friendRequestsTable.toUserId, toUser.id)),
      and(eq(friendRequestsTable.fromUserId, toUser.id), eq(friendRequestsTable.toUserId, userId))
    )
  );
  
  if (existing) return res.status(400).json({ error: "Friend request already exists" });
  
  const [request] = await db.insert(friendRequestsTable).values({
    fromUserId: userId,
    toUserId: toUser.id,
    status: "pending",
  }).returning();
  
  const [fromUser] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  
  res.json({
    ...request,
    createdAt: request.createdAt.toISOString(),
    fromUser: fromUser ? { ...fromUser, friendsCount: 0, rank: 0 } : null,
  });
});

router.post("/friends/accept/:requestId", async (req, res) => {
  const requestId = parseInt(req.params.requestId);
  await db.update(friendRequestsTable).set({ status: "accepted" }).where(eq(friendRequestsTable.id, requestId));
  res.json({ success: true, message: "Friend request accepted" });
});

// Challenges
router.get("/challenges", async (req, res) => {
  const userId = parseInt(req.headers["x-user-id"] as string) || 1;
  
  const challenges = await db.select().from(challengesTable).orderBy(desc(challengesTable.createdAt));
  const participants = await db.select().from(challengeParticipantsTable);
  
  const result = await Promise.all(challenges.map(async c => {
    const count = participants.filter(p => p.challengeId === c.id).length;
    const joined = participants.some(p => p.challengeId === c.id && p.userId === userId);
    const [creator] = await db.select().from(usersTable).where(eq(usersTable.id, c.createdByUserId));
    
    let subjectName: string | undefined;
    if (c.subjectId) {
      const [subject] = await db.select().from(subjectsTable).where(eq(subjectsTable.id, c.subjectId));
      subjectName = subject?.name;
    }
    
    return {
      id: c.id,
      title: c.title,
      description: c.description,
      subjectId: c.subjectId,
      subjectName,
      difficulty: c.difficulty,
      xpReward: c.xpReward,
      deadline: c.deadline?.toISOString(),
      participantCount: count,
      joined,
      createdBy: creator?.displayName || "Unknown",
      type: c.type,
    };
  }));
  
  res.json(result);
});

router.post("/challenges", async (req, res) => {
  const userId = parseInt(req.headers["x-user-id"] as string) || 1;
  const { title, description, subjectId, difficulty, xpReward, deadline, type } = req.body;
  
  const [challenge] = await db.insert(challengesTable).values({
    title,
    description,
    subjectId,
    difficulty: difficulty || "medium",
    xpReward: xpReward || 100,
    deadline: deadline ? new Date(deadline) : undefined,
    type: type || "solo",
    createdByUserId: userId,
  }).returning();
  
  res.status(201).json({
    ...challenge,
    deadline: challenge.deadline?.toISOString(),
    participantCount: 0,
    joined: false,
    createdBy: "You",
  });
});

router.post("/challenges/:challengeId/join", async (req, res) => {
  const userId = parseInt(req.headers["x-user-id"] as string) || 1;
  const challengeId = parseInt(req.params.challengeId);
  
  const [existing] = await db.select().from(challengeParticipantsTable).where(
    and(eq(challengeParticipantsTable.challengeId, challengeId), eq(challengeParticipantsTable.userId, userId))
  );
  
  if (!existing) {
    await db.insert(challengeParticipantsTable).values({ challengeId, userId });
  }
  
  res.json({ success: true, message: "Joined challenge" });
});

export default router;
