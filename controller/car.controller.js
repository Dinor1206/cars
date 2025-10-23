const Car = require("../schema/car.schema");
const Category = require("../schema/category.schema");
const CustomErrorHandler = require("../error/custom-error-handler");

const carController = {
  // 🟢 Yangi mashina qo‘shish (faqat admin)
  async add(req, res, next) {
    try {
      const {
        name,
        year,
        mileage,
        transmission, // avtomat yoki mexanik
        price,
        categoryId,
        description,
      } = req.body;

      // category mavjudligini tekshirish
      const category = await Category.findById(categoryId);
      if (!category)
        return next(CustomErrorHandler.notFound("Kategoriya topilmadi"));

      // Rasm(lar) yuklash
      const images = Array.isArray(req.files) ? req.files.map((file) => file.filename) : [];

      const car = await Car.create({
        name,
        year,
        mileage,
        transmission,
        price,
        category: categoryId,
        images,
        description,
        createdBy: req.user.id,
      });

      res.status(201).json({
        message: "Mashina muvaffaqiyatli qo‘shildi",
        car,
      });
    } catch (err) {
      next(err);
    }
  },

  // 🔵 Barcha mashinalar
  async getAll(req, res, next) {
    try {
      const cars = await Car.find().populate("category", "name");
      res.json(cars);
    } catch (err) {
      next(err);
    }
  },

  // 🟡 Kategoriya bo‘yicha mashinalar
  async getByCategory(req, res, next) {
    try {
      const { categoryId } = req.params;
      const cars = await Car.find({ category: categoryId }).populate(
        "category",
        "name"
      );
      res.json(cars);
    } catch (err) {
      next(err);
    }
  },

  // 🟠 Mashinani yangilash
  async update(req, res, next) {
    try {
      const { id } = req.params;
      const updated = await Car.findByIdAndUpdate(id, req.body, { new: true });
      if (!updated)
        return next(CustomErrorHandler.notFound("Mashina topilmadi"));
      res.json({
        message: "Mashina yangilandi",
        updated,
      });
    } catch (err) {
      next(err);
    }
  },

  // 🔴 Mashinani o‘chirish
  async remove(req, res, next) {
    try {
      const { id } = req.params;
      const deleted = await Car.findByIdAndDelete(id);
      if (!deleted)
        return next(CustomErrorHandler.notFound("Mashina topilmadi"));
      res.json({ message: "Mashina o‘chirildi" });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = carController;
