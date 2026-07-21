import express from "express";
import {
  register,
  login,
  logout,
  getUser,
  updateProfile,
  updatePassword,
  getUserForPortfolio,
  forgotpassword,
  resetPassword,
} from "../controller/usercontroller.js";
import { isAuthenticated } from "../middlewares/auth.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/logout", isAuthenticated, logout);
router.get("/me", isAuthenticated, getUser);
router.put("/update/me", isAuthenticated, updateProfile);
router.put("/update/password", isAuthenticated, updatePassword);
router.get("/portfolio/me", getUserForPortfolio);
router.post("/password/forgot", forgotpassword);
router.put("/password/reset/:token", resetPassword);

export default router;
