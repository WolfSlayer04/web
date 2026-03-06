import express from "express";
import {
  createRobot,
  getAllRobots,
  getRobotById,
  deleteRobot
} from "../controllers/robot.controller.js";
import { authMiddleware } from "../../../middleware/authMiddleware.js";

const router = express.Router();

// Todas las rutas de robots requieren autenticación
router.use(authMiddleware);

router.post("/", createRobot);
router.get("/", getAllRobots);
router.get("/:id", getRobotById);
router.delete("/:id", deleteRobot);

export default router;