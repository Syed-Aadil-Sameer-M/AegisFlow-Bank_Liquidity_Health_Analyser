import { Router, type IRouter } from "express";
import healthRouter from "./health";
import financialDataRouter from "./financialData";
import predictionsRouter from "./predictions";
import riskRouter from "./risk";
import survivalRouter from "./survival";
import insightsRouter from "./insights";
import scenariosRouter from "./scenarios";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/financial-data", financialDataRouter);
router.use("/predictions", predictionsRouter);
router.use("/risk", riskRouter);
router.use("/survival", survivalRouter);
router.use("/insights", insightsRouter);
router.use("/panic-detection", async (req, res, next) => {
  // Delegate to insights router's panic sub-route
  req.url = "/panic" + req.url;
  insightsRouter(req as any, res, next);
});
router.use("/scenarios", scenariosRouter);
router.use("/dashboard", dashboardRouter);

export default router;
