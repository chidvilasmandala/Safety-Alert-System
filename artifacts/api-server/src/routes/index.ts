import { Router, type IRouter } from "express";
import healthRouter from "./health";
import profileRouter from "./profile";
import volunteersRouter from "./volunteers";
import tasksRouter from "./tasks";
import alertsRouter from "./alerts";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(profileRouter);
router.use(volunteersRouter);
router.use(tasksRouter);
router.use(alertsRouter);
router.use(statsRouter);

export default router;
