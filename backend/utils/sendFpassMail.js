const nodemailer = require("nodemailer");

const sendFpassMail = async (email, otp, userName) => {
  let transporter = nodemailer.createTransport({
    service: "gmail", // or use smtp like 'smtp.mailtrap.io' in production
    auth: {
      user: process.env.EMAIL_USER, // e.g. yourgmail@gmail.com
      pass: process.env.EMAIL_PASS, // App password or real one
    },
  });

  let mailOptions = {
    from: `"DocMeet" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Verification for Reset Your Password - DocMeet",
  html: `
    <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee;">
      <h2 style="color: #ef4444;">Reset Your Password</h2>
      <p>Hi ${userName || 'User'},</p>
      <p>We received a request to reset your password for your account.</p>
      <p>Please use the OTP/code below to reset your password:</p>
      <h1 style="color: #4f46e5;">${otp}</h1>
      <p>This code will expire in <strong>10 minutes</strong>.</p>
      <p>If you did not request a password reset, you can safely ignore this email.</p>
      <br/>
      <p>Thanks,<br/><strong>DocMeet Team</strong></p>
      <hr/>
      <p style="font-size: 0.85em; color: gray;">This is an automated email. Please do not reply.</p>
    </div>
  `
  };

  await transporter.sendMail(mailOptions);
};

module.exports = sendFpassMail;
