import { pool } from "../config/db.js";
import { formatDateForMySQL } from "../utils/dateUtils.js";
import dotenv from "dotenv";
dotenv.config(); 

const ADMIN_USER_IDS = process.env.ADMIN_USER_IDS ? process.env.ADMIN_USER_IDS.split(',').map(id => parseInt(id.trim(), 10)) : [1]; 

export const getUsers = async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM user");
    const usersWithoutPasswords = rows.map(({ password: _, ...user }) => user);
    res.json(usersWithoutPasswords);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const getUserById = async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM user WHERE user_id = ?", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "User not found" });
    const { password: _, ...userWithoutPassword } = rows[0];
    res.json(userWithoutPassword);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: "Missing required fields", error: "Email and password are required" });

  try {
