const nodemailer = require("nodemailer");

const sendOTP = async (email, otp) => {
  let transporter = nodemailer.createTransport({
    service: "gmail", // or use smtp like 'smtp.mailtrap.io' in production
    auth: {
      user: process.env.EMAIL_USER, // e.g. yourgmail@gmail.com
      pass: process.env.EMAIL_PASS, // App password or real one
    },
  });

  let mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Verify your email for DocMeet",
    text: `Your OTP for email verification is: ${otp}`,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = sendOTP;
