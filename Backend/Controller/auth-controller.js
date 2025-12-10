import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "../db/db.js";
import { validateUser } from "../validators/user.validator.js";

const JWT_SECRET = process.env.JWT_SECRET;


export const register = async (req, res) => {
  try {
    const { name, email, pass } = req.body;

    const errors = validateUser({ name, email, pass });
    if (Object.keys(errors).length > 0) return res.status(400).json(errors);

    const [existing] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    if (existing.length > 0) return res.status(400).json({ message: "Email already exists" });

    const hashedPass = await bcrypt.hash(pass, 10);

    const [result] = await db.query(
      "INSERT INTO users (name, email, pass) VALUES (?, ?, ?)",
      [name, email, hashedPass]
    );


    const token = jwt.sign({ id: result.insertId, role: "user" }, JWT_SECRET, { expiresIn: "7d" });

    res.status(201).json({ name, email, token });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, pass } = req.body;


    const trimmedEmail = email.trim().toLowerCase();

  
    const [rows] = await db.query(
      "SELECT * FROM users WHERE LOWER(email) = ?",
      [trimmedEmail]
    );

    const user = rows[0]; 

    if (!user) return res.status(400).json({ message: "User not found" });


    const match = await bcrypt.compare(pass, user.pass);
    if (!match) return res.status(400).json({ message: "Invalid password" });


    const token = jwt.sign(
      { id: user.id, role: user.role || "user" },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({ name: user.name, email: user.email, token });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};


export const getAllUsers = async (req, res) => {
  try {
    const [users] = await db.query(
      "SELECT id, name, email, role, created_at FROM users WHERE deleted_at IS NULL"
    );
    res.json(users);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};


export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const [user] = await db.query(
      "SELECT id, name, email, role, created_at FROM users WHERE id = ? AND deleted_at IS NULL",
      [id]
    );
    if (!user[0]) return res.status(404).json({ message: "User not found" });
    res.json(user[0]);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};


export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, pass } = req.body;

    const fields = [];
    const values = [];

    if (name) { fields.push("name = ?"); values.push(name); }
    if (email) { fields.push("email = ?"); values.push(email); }
    if (pass) {
      const hashedPass = await bcrypt.hash(pass, 10);
      fields.push("pass = ?"); values.push(hashedPass);
    }

    if (fields.length === 0) return res.status(400).json({ message: "No fields to update" });

    values.push(id);

    const query = `UPDATE users SET ${fields.join(", ")} WHERE id = ? AND deleted_at IS NULL`;
    const [result] = await db.query(query, values);

    if (result.affectedRows === 0) return res.status(404).json({ message: "User not found or deleted" });

    res.json({ message: "User updated successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "UPDATE users SET deleted_at = NOW() WHERE id = ? AND deleted_at IS NULL",
      [id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ message: "User not found or already deleted" });

    res.json({ message: "User soft-deleted successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};
