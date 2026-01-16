import express from "express";
import { protect } from "../middleware/auth.js";
import { getSecretData } from "../controllers/secret.controller.js";

const router = express.Router();
router.get("/secret", protect, getSecretData);

export default router;
