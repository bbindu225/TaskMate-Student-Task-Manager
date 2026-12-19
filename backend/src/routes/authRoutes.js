import { Router } from "express";
import { signup, login, getCurrentUser } from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";
import { validateSignup, validateLogin } from "../middleware/validateAuth.js";

const router = Router();

router.post("/signup", validateSignup, signup);
router.post("/login", validateLogin, login);
router.get("/me", requireAuth, getCurrentUser);

export default router;
