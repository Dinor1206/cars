const express = require("express");
const router = express.Router();
const profileController = require("../controller/profile.controller");
const { verifyToken } = require("../middleware/auth.middleware");
const multer = require("multer");
const path = require("path");

// 📸 Rasm yuklash (profil rasmi uchun)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../uploads"));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage });

// profilni olish
router.get("/me", verifyToken, profileController.getProfile);

// profilni yangilash
router.put(
  "/update",
  verifyToken,
  upload.single("img"),
  profileController.updateProfile
);

// o‘z mashinalarini olish
router.get("/my-cars", verifyToken, profileController.getMyCars);

// o‘z kategoriyalarini olish
router.get("/my-categories", verifyToken, profileController.getMyCategories);

// parolni o‘zgartirish
router.put("/change-password", verifyToken, profileController.changePassword);

module.exports = router;
