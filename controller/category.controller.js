const Category = require("../schema/category.schema");
const CustomErrorHandler = require("../error/custom-error-handler");

const categoryController = {
  // 🟢 Yangi kategoriya qo‘shish (faqat admin)
  async add(req, res, next) {
    try {
      const { name, description } = req.body;

      const exist = await Category.findOne({ name });
      if (exist)
        return next(
          CustomErrorHandler.badRequest("Bunday kategoriya allaqachon mavjud")
        );

      const category = await Category.create({ name, description, createdBy: req.user.id });
      res.status(201).json({
        message: "Kategoriya muvaffaqiyatli qo‘shildi",
        category,
      });
    } catch (err) {
      next(err);
    }
  },

  // 🔵 Barcha kategoriyalarni olish
  async getAll(req, res, next) {
    try {
      const categories = await Category.find();
      res.json(categories);
    } catch (err) {
      next(err);
    }
  },

  // 🟡 Bitta kategoriya
  async getOne(req, res, next) {
    try {
      const { id } = req.params;
      const category = await Category.findById(id);
      if (!category)
        return next(CustomErrorHandler.notFound("Kategoriya topilmadi"));
      res.json(category);
    } catch (err) {
      next(err);
    }
  },

  // 🟠 Yangilash
  async update(req, res, next) {
    try {
      const { id } = req.params;
      const updated = await Category.findByIdAndUpdate(id, req.body, {
        new: true,
      });
      if (!updated)
        return next(CustomErrorHandler.notFound("Kategoriya topilmadi"));
      res.json({
        message: "Kategoriya yangilandi",
        updated,
      });
    } catch (err) {
      next(err);
    }
  },

  // 🔴 O‘chirish
  async remove(req, res, next) {
    try {
      const { id } = req.params;
      const deleted = await Category.findByIdAndDelete(id);
      if (!deleted)
        return next(CustomErrorHandler.notFound("Kategoriya topilmadi"));
      res.json({ message: "Kategoriya o‘chirildi" });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = categoryController;
