const mongoose = require("mongoose");
const { Schema, model } = mongoose;

const carSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  year: {
    type: Number,
    required: true,
    min: 1900,
    max: new Date().getFullYear()
  },
  mileage: {
    type: Number,
    required: true
  },
  transmission: {
    type: String,
    enum: {
      values: ["avtomat", "mexanik"],
      message: `{VALUE} noto'g'ri transmission turi`
    },
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",
    required: true
  },
  images: {
    type: [String],
    default: []
  },
  description: {
    type: String,
    default: null
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  }
}, {
  timestamps: true,
  versionKey: false
});

module.exports = model("Car", carSchema);


