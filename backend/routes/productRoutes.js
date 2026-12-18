const express = require("express");
const productController = require("../controllers/productController");
const { authenticate, requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.get("/", productController.listProducts);
router.get("/:idOrSlug", productController.getProduct);
router.post("/:id/reviews", authenticate, productController.addReview);

router.post("/", authenticate, requireAdmin, productController.createProduct);
router.put("/:id", authenticate, requireAdmin, productController.updateProduct);
router.delete("/:id", authenticate, requireAdmin, productController.deleteProduct);

module.exports = router;
