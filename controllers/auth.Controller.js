import pool from "../config/db.js";
import bcrypt from "bcrypt";
import { isValidJSON } from "../utils/validation.js";


export const register = async (req, res) => {
  if (!req.body) {
    return res.status(400).json({ error: "Request body is missing." });
  }

  if (!isValidJSON(JSON.stringify(req.body))) {
    return res.status(400).json({ error: "Invalid JSON format." });
  }

  const { name, email, password } = req.body;

  const errors = [];
  if (!name) errors.push("Username is required.");
  if (!email) errors.push("Email is required.");
  if (!password) errors.push("Password is required.");

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: "Invalid email format" });
  }
  if (password.length < 6) {
    return res
      .status(400)
      .json({ error: "Password must be at least 6 characters" });
  }
  if (name.length < 3) {
    return res
      .status(400)
      .json({ error: "Username must be at least 3 characters" });
  }

  try {
    const hash = await bcrypt.hash(password, 10);

    const sql =
      "INSERT INTO login (name, email, password) VALUES (?, ?, ?)";

    pool.query(sql, [name, email, hash], (err) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(400).json({ error: "Email already exists" });
        }
        return res.status(500).json(err);
      }
      res.status(201).json({ message: "User registered successfully" });
    });
  } catch (err) {
    res.status(500).json({ error: "Error registering user" });
  }
};


export const login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password required" });
  }

  const sql = "SELECT * FROM login WHERE email = ?";

  pool.query(sql, [email], async (err, data) => {
    if (err) return res.status(500).json(err);

    if (data.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    const user = data[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ error: "Wrong email or password" });
    }

    res.status(200).json({
      message: "Login successful",
      user: {
        id: user.Id,
        name: user.name,
        email: user.email,
      },
    });
  });
};
