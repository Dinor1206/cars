const Joi = require("joi");

const carSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  year: Joi.number().integer().min(1900).max(new Date().getFullYear()).required(),
  mileage: Joi.number().integer().min(0).required(),
  transmission: Joi.string().valid("avtomat", "mexanik").required(),
  price: Joi.number().min(0).required(),
  categoryId: Joi.string().required(),
  description: Joi.string().allow("", null),
});

module.exports = { carSchema };
