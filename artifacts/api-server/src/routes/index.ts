import { Router, type IRouter } from "express";
import healthRouter from "./health";
import subjectsRouter from "./subjects";
import usersRouter from "./users";
import progressRouter from "./progress";
import streaksRouter from "./streaks";
import socialRouter from "./social";
import notesRouter from "./notes";
import questsRouter from "./quests";
import testsRouter from "./tests";

const router: IRouter = Router();

router.use(healthRouter);
router.use(subjectsRouter);
router.use(usersRouter);
router.use(progressRouter);
router.use(streaksRouter);
router.use(socialRouter);
router.use(notesRouter);
router.use(questsRouter);
router.use(testsRouter);

export default router;
