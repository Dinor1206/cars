const express = require("express");
const router = express.Router();


const validate = require("../middleware/validate.middleware");
const { registerValidation, loginValidation } = require("../validator/auth.validation");
const authController = require("../controller/auth.controller");
const { verifyToken, verifyRole } = require("../middleware/auth.middleware");

// 🔐 Register
router.post("/register", validate(registerValidation), authController.register);

// 🔑 Login
router.post("/login", validate(loginValidation), authController.login);

// ✉️ OTP yuborish va tekshirish
router.post("/send-otp", authController.sendOtp);
router.post("/verify-otp", authController.verifyOtp);
router.post("/verify", authController.verifyOtp); // alias

// 🔁 Forgot password flow
router.post("/forgot/send-otp", authController.forgotSendOtp);
router.post("/forgot/verify-otp", authController.forgotVerifyOtp);
router.post("/forgot/reset-password", authController.resetPassword);

// 🔒 Change password (auth)
router.put("/change-password", verifyToken, authController.changePassword);

// 👥 Foydalanuvchilar ro‘yxati (faqat admin uchun, agar kerak bo‘lsa)
router.get("/users", verifyToken, verifyRole("admin"), authController.getAll);

module.exports = router;
