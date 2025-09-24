const express = require("express");
const router = express.Router();
const verifyToken = require("../middlewares/authMiddleware");
const PaymentConroller = require('../controllers/paymentController')

router.use(verifyToken)
router.post("/create-order",PaymentConroller.CreateOrder);
router.post("/verify-payment",PaymentConroller.verifyPayment);

module.exports = router;