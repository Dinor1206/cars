const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Auth = require("../schema/user.schema");

const { generateAccessToken, generateRefreshToken } = require("../utils/token");
const CustomErrorHandler = require("../error/custom-error-handler");
const sendOtpEmail = require("../utils/send-otp");

const authController = {
  // 🟢 Register
  async register(req, res, next) {
    try {
      const { username, email, password } = req.body;

      // email bor-yo‘qligini tekshirish
      const exist = await Auth.findOne({ email });
      if (exist)
        return next(CustomErrorHandler.badRequest("Email allaqachon mavjud"));

      const user = await Auth.create({
        username,
        email,
        password,
      });

      // OTP generatsiya va emailga yuborish
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      user.otp = otp;
      user.otpTime = Date.now();
      await user.save();

      await sendOtpEmail(email, otp);

      res.status(201).json({
        message: "Ro‘yxatdan o‘tildi. Tasdiqlash kodi emailga yuborildi",
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
          isVerified: user.isVerified,
        },
      });
    } catch (err) {
      next(err);
    }
  },

  // 🟡 Login
  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      const user = await Auth.findOne({ email });
      if (!user)
        return next(CustomErrorHandler.badRequest("Email yoki parol xato"));

      const match = await bcrypt.compare(password, user.password);
      if (!match)
        return next(CustomErrorHandler.badRequest("Email yoki parol xato"));

      if (!user.isVerified) {
        return next(
          CustomErrorHandler.badRequest(
            "Email tasdiqlanmagan. Iltimos, emailga yuborilgan OTP orqali tasdiqlang"
          )
        );
      }

      const accessToken = generateAccessToken(user);
      const refreshToken = generateRefreshToken(user);

      res.json({
        message: "Tizimga kirildi",
        accessToken,
        refreshToken,
      });
    } catch (err) {
      next(err);
    }
  },

  // 🔴 Get all users (faqat admin uchun)
  async getAll(req, res, next) {
    try {
      const users = await Auth.find().select("-password");
      res.json(users);
    } catch (err) {
      next(err);
    }
  },

  // ✉️ OTP yuborish (email tasdiqlash uchun)
  async sendOtp(req, res, next) {
    try {
      const { email } = req.body;
      if (!email) return next(CustomErrorHandler.badRequest("Email majburiy"));

      const user = await Auth.findOne({ email });
      if (!user) return next(CustomErrorHandler.notFound("Foydalanuvchi topilmadi"));

      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      user.otp = otp;
      user.otpTime = Date.now();
      await user.save();

      await sendOtpEmail(email, otp);
      res.json({ message: "Tasdiqlash kodi emailga yuborildi" });
    } catch (err) {
      next(err);
    }
  },

  // ✅ OTP ni tekshirish
  async verifyOtp(req, res, next) {
    try {
      const { email, otp } = req.body;
      if (!email || !otp)
        return next(CustomErrorHandler.badRequest("Email va OTP majburiy"));

      const user = await Auth.findOne({ email });
      if (!user) return next(CustomErrorHandler.notFound("Foydalanuvchi topilmadi"));

      if (!user.otp || !user.otpTime)
        return next(CustomErrorHandler.badRequest("OTP topilmadi, qayta yuboring"));

      const isExpired = Date.now() - user.otpTime > 10 * 60 * 1000; // 10 daqiqa
      if (isExpired) return next(CustomErrorHandler.badRequest("OTP muddati tugagan"));

      if (user.otp !== otp)
        return next(CustomErrorHandler.badRequest("OTP noto‘g‘ri"));

      user.isVerified = true;
      user.otp = null;
      user.otpTime = null;
      await user.save();

      res.json({ message: "Email muvaffaqiyatli tasdiqlandi" });
    } catch (err) {
      next(err);
    }
  },

  // 🔁 Forgot Password: OTP yuborish
  async forgotSendOtp(req, res, next) {
    try {
      const { email } = req.body;
      if (!email) return next(CustomErrorHandler.badRequest("Email majburiy"));

      const user = await Auth.findOne({ email });
      if (!user) return next(CustomErrorHandler.notFound("Foydalanuvchi topilmadi"));

      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      user.otp = otp;
      user.otpTime = Date.now();
      user.isVerifiedForgotPassword = false;
      await user.save();

      await sendOtpEmail(email, otp);
      res.json({ message: "Parolni tiklash uchun OTP yuborildi" });
    } catch (err) {
      next(err);
    }
  },

  // 🔁 Forgot Password: OTP ni tekshirish
  async forgotVerifyOtp(req, res, next) {
    try {
      const { email, otp } = req.body;
      if (!email || !otp)
        return next(CustomErrorHandler.badRequest("Email va OTP majburiy"));

      const user = await Auth.findOne({ email });
      if (!user) return next(CustomErrorHandler.notFound("Foydalanuvchi topilmadi"));

      if (!user.otp || !user.otpTime)
        return next(CustomErrorHandler.badRequest("OTP topilmadi, qayta yuboring"));

      const isExpired = Date.now() - user.otpTime > 10 * 60 * 1000;
      if (isExpired) return next(CustomErrorHandler.badRequest("OTP muddati tugagan"));

      if (user.otp !== otp)
        return next(CustomErrorHandler.badRequest("OTP noto‘g‘ri"));

      user.isVerifiedForgotPassword = true;
      await user.save();

      res.json({ message: "OTP tasdiqlandi. Endi yangi parol qo'yishingiz mumkin" });
    } catch (err) {
      next(err);
    }
  },

  // 🔁 Forgot Password: Parolni tiklash
  async resetPassword(req, res, next) {
    try {
      const { email, newPassword } = req.body;
      if (!email || !newPassword)
        return next(CustomErrorHandler.badRequest("Email va yangi parol majburiy"));

      const user = await Auth.findOne({ email });
      if (!user) return next(CustomErrorHandler.notFound("Foydalanuvchi topilmadi"));

      if (!user.isVerifiedForgotPassword)
        return next(CustomErrorHandler.badRequest("Avval OTP ni tasdiqlang"));

      // pre-save hook orqali xeshlanadi
      user.password = newPassword;
      user.isVerifiedForgotPassword = false;
      user.otp = null;
      user.otpTime = null;
      await user.save();

      res.json({ message: "Parol muvaffaqiyatli yangilandi" });
    } catch (err) {
      next(err);
    }
  },

  // 🔒 Change Password (auth controller ichida)
  async changePassword(req, res, next) {
    try {
      const { oldPassword, newPassword } = req.body;
      if (!oldPassword || !newPassword)
        return next(CustomErrorHandler.badRequest("Eski va yangi parol majburiy"));

      const user = await Auth.findById(req.user.id);
      if (!user) return next(CustomErrorHandler.notFound("Foydalanuvchi topilmadi"));

      const match = await bcrypt.compare(oldPassword, user.password);
      if (!match) return next(CustomErrorHandler.badRequest("Eski parol noto‘g‘ri"));

      user.password = newPassword; // pre-save hook hash qiladi
      await user.save();
      res.json({ message: "Parol o'zgartirildi" });
    } catch (err) {
      next(err);
    }
  },
};

// 🔐 Faqat admin uchun middleware
function adminOnly(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Faqat admin uchun!" });
  }
  next();
}

module.exports = authController;
