import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import logger from "./logger.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use((err, req, res, next) => {
  const isJson =
    typeof req.headers["content-type"] === "string" &&
    req.headers["content-type"].includes("application/json");
  const parseFailed =
    err instanceof SyntaxError ||
    err?.type === "entity.parse.failed" ||
    err?.status === 400;
  if (parseFailed && isJson) {
    logger.error(`Invalid JSON payload: ${err.message ?? "parse failed"}`);
    return res.status(400).json({ error: "Invalid JSON" });
  }
  next(err);
});

app.use("/api/auth", authRoutes);

export default app;
