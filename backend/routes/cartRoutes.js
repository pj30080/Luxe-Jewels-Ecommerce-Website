const express = require("express");
const cartController = require("../controllers/cartController");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

router.use(authenticate);
router.get("/", cartController.getCart);
router.post("/items", cartController.addToCart);
router.post("/merge", cartController.mergeCart);
router.put("/items/:id", cartController.updateCartItem);
router.delete("/items/:id", cartController.removeCartItem);
router.delete("/", cartController.clearCart);

module.exports = router;
