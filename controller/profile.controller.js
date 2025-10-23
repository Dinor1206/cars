const Auth = require("../schema/user.schema");
const Car = require("../schema/car.schema");
const Category = require("../schema/category.schema");
const CustomErrorHandler = require("../error/custom-error-handler");
const bcrypt = require("bcrypt");

const profileController = {
  // 🟢 Profilni ko‘rish
  async getProfile(req, res, next) {
    try {
      const user = await Auth.findById(req.user.id).select(
        "-password -otp -otpTime"
      );
      if (!user)
        return next(CustomErrorHandler.notFound("Foydalanuvchi topilmadi"));

      res.json({
        message: "Profil ma’lumotlari",
        user,
      });
    } catch (err) {
      next(err);
    }
  },

  // 🟡 Profilni yangilash (ism, familiya, telefon, img)
  async updateProfile(req, res, next) {
    try {
      const { firstName, lastName, phoneNumber } = req.body;
      const img = req.file ? req.file.filename : null;

      const updated = await Auth.findByIdAndUpdate(
        req.user.id,
        { firstName, lastName, phoneNumber, img },
        { new: true }
      ).select("-password");

      if (!updated)
        return next(CustomErrorHandler.notFound("Foydalanuvchi topilmadi"));

      res.json({
        message: "Profil yangilandi",
        updated,
      });
    } catch (err) {
      next(err);
    }
  },

  // 🟠 Foydalanuvchining mashinalari
  async getMyCars(req, res, next) {
    try {
      const cars = await Car.find({ createdBy: req.user.id }).populate(
        "category",
        "name"
      );
      res.json({
        message: "Siz qo‘shgan mashinalar",
        cars,
      });
    } catch (err) {
      next(err);
    }
  },

  // 🔵 Foydalanuvchining kategoriyalari
  async getMyCategories(req, res, next) {
    try {
      const categories = await Category.find({ createdBy: req.user.id });
      res.json({
        message: "Siz qo‘shgan kategoriyalar",
        categories,
      });
    } catch (err) {
      next(err);
    }
  },

  // 🔴 Parolni o‘zgartirish
  async changePassword(req, res, next) {
    try {
      const { oldPassword, newPassword } = req.body;

      const user = await Auth.findById(req.user.id);
      if (!user)
        return next(CustomErrorHandler.notFound("Foydalanuvchi topilmadi"));

      const match = await bcrypt.compare(oldPassword, user.password);
      if (!match)
        return next(CustomErrorHandler.badRequest("Eski parol noto‘g‘ri"));

      // Pre-save hook orqali avtomatik hash bo'ladi
      user.password = newPassword;
      await user.save();

      res.json({ message: "Parol muvaffaqiyatli o‘zgartirildi" });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = profileController;
