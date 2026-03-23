const express = require("express");
const {
  generateEmailHandler,
  sendEmailHandler
} = require("../controllers/emailController");

const router = express.Router();

router.post("/generate", generateEmailHandler);
router.post("/send", sendEmailHandler);

module.exports = router;
