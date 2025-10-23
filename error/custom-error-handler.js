
class CustomErrorHandler extends Error {
  constructor(status, message) {
    super();
    this.status = status;
    this.message = message;
  }

  static alreadyExist(message) {
    return new CustomErrorHandler(409, message);
  }

  static notFound(message) {
    return new CustomErrorHandler(404, message);
  }

  static unAuthorized(message) {
    return new CustomErrorHandler(401, message);
  }

  static badRequest(message) {
    return new CustomErrorHandler(400, message); // 👈 BU YANGI QO‘SHILDI
  }

  static serverError(message = "Server error") {
    return new CustomErrorHandler(500, message);
  }
}

module.exports = CustomErrorHandler;
