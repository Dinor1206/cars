const jwt = require("jsonwebtoken");
const CustomErrorHandler = require("../error/custom-error-handler");
const Auth = require("../schema/user.schema");

// 🔐 Tokenni tekshirish middleware
const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next(CustomErrorHandler.unAuthorized("Token topilmadi"));
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await Auth.findById(decoded.id).select("-password");
    if (!user) {
      return next(CustomErrorHandler.unAuthorized("Foydalanuvchi topilmadi"));
    }

    req.user = user;
    next();
  } catch (err) {
    console.error("verifyToken error:", err.message);
    return next(CustomErrorHandler.unAuthorized("Token noto‘g‘ri yoki muddati tugagan"));
  }
};

// 🧑‍💼 Rolni tekshirish (bir nechta rol uchun ham ishlaydi)
const verifyRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Token orqali foydalanuvchi topilmadi" });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Sizda bu amalni bajarishga ruxsat yo‘q!" });
    }

    next();
  };
};

module.exports = {
  verifyToken,
  verifyRole,
};
