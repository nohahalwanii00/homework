import logger from "../logger.js";
import pool from "../config/db.js";
import bcrypt from "bcrypt";
import { generateToken } from "../utils/jwt.js";
import { isValidJSON } from "../utils/validation.js";

// REGISTER USER
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      logger.warn("Register attempt with missing fields");
      return res.status(400).json({ error: "All fields are required" });
    }

    const hash = await bcrypt.hash(password, 10);
    const sql = "INSERT INTO login (name, email, password) VALUES (?, ?, ?)";

    pool.query(sql, [name, email, hash], (err) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          logger.warn(`Register failed - email exists: ${email}`);
          return res.status(400).json({ error: "Email already exists" });
        }
        logger.error(`Register DB error: ${err.message}`);
        return res.status(500).json({ error: "Server error" });
      }

      logger.info(`User registered successfully: ${email}`);
      return res.status(201).json({ message: "User registered successfully" });
    });
  } catch (err) {
    logger.error(`Register catch error: ${err.message}`);
    return res.status(500).json({ error: "Server error" });
  }
};

// LOGIN USER
export const login = (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      logger.warn("Login attempt with missing email or password");
      return res.status(400).json({ error: "Email and password required" });
    }

    const sql = "SELECT * FROM login WHERE email = ?";

    pool.query(sql, [email], async (err, data) => {
      if (err) {
        logger.error(`Login DB error: ${err.message}`);
        return res.status(500).json({ error: "Server error" });
      }

      if (data.length === 0) {
        logger.warn(`Failed login - user not found: ${email}`);
        return res.status(404).json({ error: "User not found" });
      }

      const user = data[0];
      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        logger.warn(`Failed login - wrong password: ${email}`);
        return res.status(401).json({ error: "Wrong email or password" });
      }

      const token = generateToken({ id: user.id, email: user.email });

      logger.info(`User logged in successfully: ${email}`);

      return res.status(200).json({
        message: "Login successful",
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      });
    });

  } 
  catch (err) {
    logger.error(`Login catch error: ${err.message}`);
    return res.status(500).json({ error: "Server error" });
  }
  
};
