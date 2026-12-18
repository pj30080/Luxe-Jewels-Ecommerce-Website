const express = require("express");
const contactController = require("../controllers/contactController");

const router = express.Router();

router.post("/contact", contactController.submitContact);
router.post("/newsletter", contactController.subscribeNewsletter);

module.exports = router;
