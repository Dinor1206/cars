const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const { Schema, model } = mongoose;

const UserSchema = new Schema({
  username: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: {
      values: ["user", "admin", "superadmin"],
      message: `{VALUE} bunday rol mavjud emas`
    },
    default: "user"
  },
  otp: {
    type: String,
    default: null
  },
  otpTime: {
    type: Number,
    default: null
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  isVerifiedForgotPassword: {
    type: Boolean,
    default: false
  },
  firstName: {
    type: String,
    default: null
  },
  lastName: {
    type: String,
    default: null
  },
  phoneNumber: {
    type: String,
    default: null
  },
  img: {
    type: String,
    default: null
  },
  refreshToken: {
    type: String,
    default: null
  }
}, {
  timestamps: true,
  versionKey: false
});


// 🔐 Parolni saqlashdan oldin avtomatik hashlash
UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// 🔑 Parolni tekshirish uchun method
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = model("User", UserSchema);
