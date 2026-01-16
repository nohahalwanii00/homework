import express from "express";
import { protect } from "../middleware/auth.js";
import { getSecretData } from "../controllers/secret.controller.js";
import logger from "../logger.js";

const router = express.Router();

/**
 * @swagger
 * /api/secret:
 *   get:
 *     summary: Get protected data
 *     tags: [Protected]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successful access
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 user:
 *                   type: object
 *       401:
 *         description: Not authorized
 */
router.get("/secret", protect, getSecretData);
export default router;
