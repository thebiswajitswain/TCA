import { Router } from "express";
import authMiddleware from "../middleware/auth.middleware";
import { registerUser, loginUser, getProfile, updateProfile, deleteProfile } from "../controllers/user.controller";

const router = Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/profile", authMiddleware, getProfile);
router.put("/profile", authMiddleware, updateProfile);
router.delete("/profile", authMiddleware, deleteProfile);

export default router;