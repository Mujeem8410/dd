const nodemailer = require("nodemailer");

const sendOTP = async (email, otp, userName) => {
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
    subject: "Verify your email for DocMeet-SignUp",
   html: `
  <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: auto; border: 1px solid #e5e7eb; border-radius: 8px;">
    <h2 style="color: #4f46e5;">Verify Your Email Address</h2>
    
    <p>Hi <strong>${userName}</strong>,</p>

    <p>Thank you for signing up on <strong>DocMeet</strong>! To complete your registration, please verify your email address using the following OTP:</p>

    <div style="text-align: center; margin: 30px 0;">
      <h1 style="font-size: 36px; color: #1d4ed8; letter-spacing: 4px;">${otp}</h1>
    </div>

    <p>This OTP is valid for <strong>10 minutes</strong>. Please <strong>do not share</strong> this code with anyone.</p>

    <p>If you did not request this, you can safely ignore this email.</p>

    <br/>
    <p>Regards,<br/>
    <strong>DocMeet Team</strong></p>

    <hr style="margin: 30px 0;" />

    <p style="font-size: 0.85em; color: gray; text-align: center;">
      This is an automated message. Please do not reply.
    </p>
  </div>
`
,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = sendOTP;
