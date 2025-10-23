
const CustomErrorHandler = require("../error/custom-error-handler");

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });

    if (error) {
      const messages = error.details.map((err) => err.message);
      return next(CustomErrorHandler.badRequest(messages.join(", ")));
    }

    next();
  };
};

module.exports = validate;
