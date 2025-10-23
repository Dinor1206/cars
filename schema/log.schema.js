const mongoose = require("mongoose");
const { Schema, model } = mongoose;

const LogSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User", // foydalanuvchi modeli nomi
      required: false,
    },
    action: {
      type: String,
      required: true, // masalan: "CREATE_CAR", "DELETE_CATEGORY", "LOGIN"
    },
    endpoint: {
      type: String,
      required: false, // qaysi API ishlatilgani, masalan: /api/cars/add
    },
    method: {
      type: String,
      enum: ["GET", "POST", "PUT", "DELETE"],
      required: false,
    },
    statusCode: {
      type: Number,
      required: false,
      default: 200,
    },
    message: {
      type: String,
      required: false,
    },
    ipAddress: {
      type: String,
      required: false,
    },
  },
  {
    versionKey: false,
    timestamps: true, // createdAt va updatedAt qo‘shiladi
  }
);

module.exports = model("Log", LogSchema);
