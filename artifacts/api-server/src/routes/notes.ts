import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { notesTable, subjectsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/notes", async (req, res) => {
  const userId = parseInt(req.headers["x-user-id"] as string) || 1;
  const notes = await db.select().from(notesTable).where(eq(notesTable.userId, userId)).orderBy(desc(notesTable.updatedAt));
  
  const result = await Promise.all(notes.map(async n => {
    let subjectName: string | undefined;
    if (n.subjectId) {
      const [subject] = await db.select().from(subjectsTable).where(eq(subjectsTable.id, n.subjectId));
      subjectName = subject?.name;
    }
    return {
      ...n,
      subjectName,
      createdAt: n.createdAt.toISOString(),
      updatedAt: n.updatedAt.toISOString(),
    };
  }));
  
  res.json(result);
});

router.post("/notes", async (req, res) => {
  const userId = parseInt(req.headers["x-user-id"] as string) || 1;
  const { title, content, subjectId, lessonId } = req.body;
  
  const [note] = await db.insert(notesTable).values({
    userId,
    title,
    content: content || "",
    subjectId,
    lessonId,
  }).returning();
  
  res.status(201).json({
    ...note,
    createdAt: note.createdAt.toISOString(),
    updatedAt: note.updatedAt.toISOString(),
  });
});

router.get("/notes/:noteId", async (req, res) => {
  const userId = parseInt(req.headers["x-user-id"] as string) || 1;
  const noteId = parseInt(req.params.noteId);
  
  const [note] = await db.select().from(notesTable).where(and(eq(notesTable.id, noteId), eq(notesTable.userId, userId)));
  if (!note) return res.status(404).json({ error: "Note not found" });
  
  res.json({
    ...note,
    createdAt: note.createdAt.toISOString(),
    updatedAt: note.updatedAt.toISOString(),
  });
});

router.patch("/notes/:noteId", async (req, res) => {
  const userId = parseInt(req.headers["x-user-id"] as string) || 1;
  const noteId = parseInt(req.params.noteId);
  const { title, content } = req.body;
  
  const [note] = await db.update(notesTable).set({
    title,
    content,
    updatedAt: new Date(),
  }).where(and(eq(notesTable.id, noteId), eq(notesTable.userId, userId))).returning();
  
  if (!note) return res.status(404).json({ error: "Note not found" });
  
  res.json({
    ...note,
    createdAt: note.createdAt.toISOString(),
    updatedAt: note.updatedAt.toISOString(),
  });
});

router.delete("/notes/:noteId", async (req, res) => {
  const userId = parseInt(req.headers["x-user-id"] as string) || 1;
  const noteId = parseInt(req.params.noteId);
  
  await db.delete(notesTable).where(and(eq(notesTable.id, noteId), eq(notesTable.userId, userId)));
  res.json({ success: true, message: "Note deleted" });
});

export default router;
