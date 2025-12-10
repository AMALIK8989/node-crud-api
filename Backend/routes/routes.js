import { Router } from "express";
import {
  register,
  login,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser
} from "../Controller/auth-controller.js";
import { authMiddleware } from "../middleware/auth-middleware.js"; // JWT auth middleware

const router = Router();


router.post("/register", register);
router.post("/login", login);

// All routes below are protected by JWT
router.get("/users", getAllUsers);          // Get all users
router.get("/users/:id", getUserById);       // Get user by ID
router.put("/users/:id",  updateUser);        // Update user
router.delete("/users/:id", deleteUser);     // Soft delete user

export default router;
