import jwt from "jsonwebtoken";
import logger from "../logger.js";

export const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    logger.warn(`Access denied - no token - IP: ${req.ip}`);
    return res.status(401).json({ message: "Not authorized" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // store user info in request
   logger.info(`Protected route accessed by user: ${decoded.email} - ${req.originalUrl}`);
    next(); // allow access
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
};
export const blockIfAuthenticated = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    try {
      jwt.verify(token, process.env.JWT_SECRET);
      logger.warn(`Attempt to access register while authorized - IP: ${req.ip}`);
      return res.status(403).json({ message: "Already authorized" });
    } catch {
      next();
    }
  } else {
    next();
  }
};
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    logger.warn(`Unauthorized access from IP: ${req.ip}`);
    return res.status(401).json({ message: "Unauthorized" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const token = authHeader.split(" ")[1];
    jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    logger.warn(`Invalid token from IP: ${req.ip}`);
    res.status(403).json({ message: "Invalid token" });
  }
};

export default authMiddleware;
