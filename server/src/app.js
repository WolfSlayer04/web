import express from "express";
import cors from "cors"; // <-- importar cors
import robotRoutes from "../src/modules/robots/routes/robot.routes.js";
import executeRobotsRoutes from "../src/modules/robots/routes/execute.robot.routes.js";
import previewRoutes from "../src/modules/preview/preview.routes.js";

const app = express();

// Configurar CORS
app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
}));


app.use(express.json());

app.use("/api/robots", robotRoutes);
app.use("/api/execute/robots", executeRobotsRoutes);
app.use("/api/preview", previewRoutes);

export default app;