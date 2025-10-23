const CustomErrorHandler = require("../error/custom-error-handler");

const errorHandler = (err, req, res, next) => {
  let statusCode = 500;
  let message = "Internal Server Error";

  if (err instanceof CustomErrorHandler) {
    statusCode = err.status;
    message = err.message;
  }

  // ⚠️ Bu joy — xatoni to‘liq chiqaradi
  console.error("❌ Xato:", err.message);
  console.error("📄 Stack:", err.stack);

  return res.status(statusCode).json({
    success: false,
    message,
    error: err.message, // bu ham foydali
  });
};

module.exports = errorHandler;
