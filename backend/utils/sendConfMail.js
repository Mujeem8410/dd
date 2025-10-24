const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendAppointmentEmail = async (toEmail, patientName, doctorName, date, time) => {
  const mailOptions = {
    from: `"DocMeet" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: "Appointment Confirmation - DocMeet",
    html: `
  <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: auto; border: 1px solid #e5e7eb; border-radius: 8px;">
    <h2 style="color: #22c55e;">Appointment Confirmed</h2>
    
    <p>Hi, <strong>${patientName}</strong>,</p>
    
    <p>We’re happy to let you know that your appointment with <strong>Dr. ${doctorName}</strong> has been <strong>successfully confirmed</strong>.</p>

    <div style="margin: 20px 0; padding: 15px; background-color: #f0fdf4; border-left: 4px solid #22c55e;">
      <p><strong>Date:</strong> ${date}</p>
      <p><strong>Time:</strong> ${time}</p>
    </div>

    <p>Please make sure to be available on time and carry any relevant medical documents, if needed.</p>

    <p>Thank you for choosing <strong>DocMeet</strong>! We wish you good health.</p>

    <br/>
    <p>Regards,  
    <br/><strong>DocMeet Team</strong></p>

    <hr style="margin: 30px 0;" />

    <p style="font-size: 0.85em; color: gray; text-align: center;">
      This is an automated message. Please do not reply to this email.
    </p>
  </div>
`
,
  };

  await transporter.sendMail(mailOptions);
};

const sendRejectionEmail = async (toEmail, patientName, doctorName, date, time, reason = "") => {
  const mailOptions = {
    from: `"DocMeet" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: "Appointment Update - DocMeet",
    html: `
  <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: auto; border: 1px solid #e5e7eb; border-radius: 8px;">
    <h2 style="color: #ef4444;">Appointment Cancelled</h2>
    
    <p>Hi, <strong>${patientName}</strong>,</p>
    
    <p>We regret to inform you that your appointment with <strong>Dr. ${doctorName}</strong> has been <strong>cancelled</strong>.</p>

    <div style="margin: 20px 0; padding: 15px; background-color: #fef2f2; border-left: 4px solid #ef4444;">
      <p><strong>Date:</strong> ${date}</p>
      <p><strong>Time:</strong> ${time}</p>
      ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ''}
    </div>

    <p>We understand this may be inconvenient and apologize for any disruption to your schedule.</p>

    <p>You can book another appointment with the same doctor or explore other available doctors on our platform.</p>

    <p>Thank you for your understanding.</p>

    <br/>
    <p>Regards,  
    <br/><strong>DocMeet Team</strong></p>

    <hr style="margin: 30px 0;" />

    <p style="font-size: 0.85em; color: gray; text-align: center;">
      This is an automated message. Please do not reply to this email.
    </p>
  </div>
`
  };

  await transporter.sendMail(mailOptions);
};
module.exports = { sendAppointmentEmail, sendRejectionEmail };
