const express = require("express");
const orderController = require("../controllers/orderController");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

router.use(authenticate);
router.post("/", orderController.createOrder);
router.get("/my", orderController.getMyOrders);
router.get("/:id", orderController.getOrderById);

module.exports = router;
