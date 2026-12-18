const express = require("express");
const adminController = require("../controllers/adminController");
const { authenticate, requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.use(authenticate, requireAdmin);
router.get("/stats", adminController.getDashboardStats);
router.get("/customers", adminController.listCustomers);
router.get("/orders", adminController.listAllOrders);
router.put("/orders/:id/status", adminController.updateOrderStatus);
router.get("/messages", adminController.listContactMessages);
router.put("/messages/:id/status", adminController.updateContactMessageStatus);

module.exports = router;
