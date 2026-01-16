import app from "./app.js";
import dotenv from "dotenv";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./swagger.js";
import authRoutes from "./routes/auth.routes.js";
import someProtectedRoutes from "./routes/someProtectedRoutes.js";
import logger from "./logger.js";   
import secretRoutes from "./routes/secret.routes.js";
import { protect } from "./middleware/auth.js";

dotenv.config();
app.use((req, res, next) => {
  if (req.path.startsWith("/api/auth")) {
    return next();
  }
  protect(req, res, next);
});
app.use("/api", secretRoutes);
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.originalUrl}`);
  next();
});

app.use("/api", someProtectedRoutes);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use("/api/auth", authRoutes);

const PORT = process.env.PORT || 5007;
 
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
