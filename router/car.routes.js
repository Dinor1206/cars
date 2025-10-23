const express = require("express");
const router = express.Router();
const carController = require("../controller/car.controller");
const validate = require("../middleware/validate.middleware");
const { carSchema } = require("../validator/car.validation");
const { verifyToken, verifyRole } = require("../middleware/auth.middleware");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// 📁 uploads papkasini tekshirish yoki yaratish
const uploadPath = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

// 📸 Rasm yuklash uchun multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadPath),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// 🔒 Faqat admin mashina qo‘sha oladi
router.post(
  "/add",
  verifyToken,
  verifyRole("admin"),
  upload.array("images", 3),
  validate(carSchema),
  carController.add
);

// 🚗 Mashinalar
router.get("/get_all", carController.getAll);
router.get("/category/:categoryId", carController.getByCategory);
router.put("/update/:id", verifyToken, verifyRole("admin"), carController.update);
router.delete("/delete/:id", verifyToken, verifyRole("admin"), carController.remove);

module.exports = router;
