const express = require("express");
const categoryController = require("../controllers/categoryController");
const { authenticate, requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.get("/", categoryController.listCategories);
router.post("/", authenticate, requireAdmin, categoryController.createCategory);
router.delete("/:id", authenticate, requireAdmin, categoryController.deleteCategory);

module.exports = router;
