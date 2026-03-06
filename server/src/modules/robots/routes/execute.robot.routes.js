

import express from "express";
import {
  createRobot,
  getAllRobots,
  getRobotById,
  deleteRobot
} from "../controllers/robot.controller.js";

import { executeRobotController } from "../controllers/execute.controller.js";
import { authMiddleware } from "../../../middleware/authMiddleware.js";

const router = express.Router();

// Todas las rutas requieren auth
router.use(authMiddleware);

// 🚀 CRUD Robots
router.post("/robots", createRobot);
router.get("/robots", getAllRobots);
router.get("/robots/:id", getRobotById);
router.delete("/robots/:id", deleteRobot);

// 🖥 Ejecutar robot (Playwright scraping)
router.get("/:id/execute", executeRobotController);
export default router;
