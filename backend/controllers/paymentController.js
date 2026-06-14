const crypto = require("crypto");
const Razorpay = require('razorpay');
const Appointment = require("../models/Appointment")

const instance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

 exports.CreateOrder = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});


exports.CreateOrder = async (req, res) => {
  try {
    const { amount } = req.body;

    const options = {
      amount: amount * 100, 
      currency: "INR",
      receipt: "receipt_" + Date.now(),
    };

    const order = await instance.orders.create(options);
    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Order creation failed" });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const { appointmentId, razorpay_order_id, razorpay_payment_id, razorpay_signature, paymentType } = req.body;

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

   
    const crypto = require('crypto');
    const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET);
    hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
    const generatedSignature = hmac.digest('hex');

    if (generatedSignature === razorpay_signature) {
      
      if (paymentType === "advance") {
       
        appointment.paymentId = razorpay_payment_id;
        appointment.status = "pending"; 
        await appointment.save();
        
        res.json({ 
          message: "30% Advance payment successful! Waiting for doctor confirmation.", 
          appointment 
        });

        // Emit notification
        global.io.emit('notification', { 
          message: `Advance payment received for appointment with Dr. ${appointment.doctor.name}`, 
          type: 'success' 
        });
        
      } else if (paymentType === "balance") {
        
        appointment.paymentId = razorpay_payment_id; 
        appointment.status = "completed";
        await appointment.save();
        
        res.json({ 
          message: "70% Balance payment successful! Appointment completed.", 
          appointment 
        });

        // Emit notification
        global.io.emit('notification', { 
          message: `Balance payment received and appointment completed with Dr. ${appointment.doctor.name}`, 
          type: 'success' 
        });
      }
      
    } else {
      res.status(400).json({ message: "Payment verification failed" });
    }
  } catch (err) {
    console.error("Payment verification error:", err);
    res.status(500).json({ message: "Payment verification failed" });
  }
};