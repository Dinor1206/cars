const express = require("express");
const router = express.Router();
const categoryController = require("../controller/category.controller");
const validate = require("../middleware/validate.middleware");
const { categorySchema } = require("../validator/category.validation");
const { verifyToken, verifyRole } = require("../middleware/auth.middleware");

// faqat admin qo‘sha oladi
router.post(
  "/add",
  verifyToken,
  verifyRole("admin"),
  validate(categorySchema),
  categoryController.add
);

// hamma ko‘ra oladi
router.get("/get_all", categoryController.getAll);

// bitta kategoriya
router.get("/get_one/:id", categoryController.getOne);

// yangilash
router.put(
  "/update/:id",
  verifyToken,
  verifyRole("admin"),
  categoryController.update
);

// o‘chirish
router.delete(
  "/delete/:id",
  verifyToken,
  verifyRole("admin"),
  categoryController.remove
);

module.exports = router;
