require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/db");
const router=require("./router/index")
const errorMiddleware = require("./middleware/errorHandler"); // error handler import qilindi

const app = express();
const PORT = process.env.PORT || 4001;

// ===== Middlewares =====
app.use(express.json());
app.use(cors());
app.use(cookieParser());

// static papkalar (masalan, rasm yuklash uchun)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ===== Routers =====
app.use("/api", router);



// ===== Error Handler (oxirida turishi kerak) =====
app.use(errorMiddleware);

// ===== Serverni ishga tushirish =====
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`✅ Server is running at port: ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ Database connection failed:", err.message);
  });
