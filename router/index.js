const { Router } = require("express");
const AuthRouter = require("./auth.routes");
const CarRouter = require("./car.routes");
const CategoryRouter = require("./category.routes");
const ProfileRouter = require("./profile.routes");

const router = Router();

router.use("/auth", AuthRouter);
router.use("/cars", CarRouter);
router.use("/categories", CategoryRouter);
router.use("/profile", ProfileRouter);

module.exports = router;
