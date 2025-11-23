const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendAppointmentEmail = async (toEmail, patientName, doctorName, clinicName, clinicAddress, specialization, pincode, city, phone, qualification, date, time) => {
  const mailOptions = {
    from: `"DocMeet" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: `Appointment Confirmed with Dr. ${doctorName} - DocMeet`,
    html: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; background: #ffffff; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { padding: 30px; }
        .details-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin: 20px 0; }
        .clinic-box { background: #fff7ed; border: 1px solid #fed7aa; border-radius: 8px; padding: 20px; margin: 20px 0; }
        .footer { background: #f1f5f9; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; font-size: 12px; color: #64748b; }
        .badge { background: #22c55e; color: white; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; }
        .divider { border-top: 1px solid #e2e8f0; margin: 25px 0; }
    </style>
</head>
<body>
    <div class="container">
        <!-- Header -->
        <div class="header">
            <h1 style="margin: 0; font-size: 28px;"> Appointment Confirmed</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Your healthcare journey starts here</p>
        </div>

        <!-- Content -->
        <div class="content">
            <p>Dear <strong>${patientName}</strong>,</p>
            
            <p>Great news! Your appointment has been <span class="badge">CONFIRMED</span> and we're looking forward to helping you with your healthcare needs.</p>

            <!-- Appointment Details -->
            <div class="details-box">
                <h3 style="color: #1e40af; margin-top: 0;"> Appointment Details</h3>
                <table style="width: 100%;">
                    <tr>
                        <td style="width: 120px; padding: 5px 0;"><strong>Doctor:</strong></td>
                        <td style="padding: 5px 0;">Dr. ${doctorName}</td>
                    </tr>
                    <tr>
                        <td style="padding: 5px 0;"><strong>Specialization:</strong></td>
                        <td style="padding: 5px 0;">${specialization}</td>
                    </tr>
                    <tr>
                        <td style="padding: 5px 0;"><strong>Qualification:</strong></td>
                        <td style="padding: 5px 0;">${qualification}</td>
                    </tr>
                    <tr>
                        <td style="padding: 5px 0;"><strong>Date:</strong></td>
                        <td style="padding: 5px 0;">${date}</td>
                    </tr>
                    <tr>
                        <td style="padding: 5px 0;"><strong>Time:</strong></td>
                        <td style="padding: 5px 0;">${time}</td>
                    </tr>
                </table>
            </div>

            <!-- Clinic Information -->
            <div class="clinic-box">
                <h3 style="color: #ea580c; margin-top: 0;"> Clinic Information</h3>
                <table style="width: 100%;">
                    <tr>
                        <td style="width: 120px; padding: 5px 0;"><strong>Clinic:</strong></td>
                        <td style="padding: 5px 0;">${clinicName}</td>
                    </tr>
                    <tr>
                        <td style="padding: 5px 0;"><strong>Address:</strong></td>
                        <td style="padding: 5px 0;">
                            ${clinicAddress}<br>
                            ${city} - ${pincode}
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 5px 0;"><strong>Contact:</strong></td>
                        <td style="padding: 5px 0;">${phone}</td>
                    </tr>
                </table>
            </div>

            <!-- Important Instructions -->
            <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 20px; margin: 20px 0;">
                <h3 style="color: #dc2626; margin-top: 0;"> Important Instructions</h3>
                <ul style="margin: 10px 0; padding-left: 20px;">
                    <li>Please arrive <strong>15 minutes before</strong> your scheduled time</li>
                    <li>Carry your <strong>ID proof and previous medical records</strong></li>
                    <li>Bring your <strong>insurance details</strong> if applicable</li>
                    <li>In case of cancellation, please inform at least 24 hours in advance</li>
                </ul>
            </div>

            <p>We wish you a speedy recovery and good health! </p>

            <div class="divider"></div>

            <p style="text-align: center;">
                <em>Thank you for trusting DocMeet with your healthcare needs.</em>
            </p>
        </div>

        <!-- Footer -->
        <div class="footer">
            <p style="margin: 0;">
                <strong>DocMeet Healthcare Services</strong><br>
                Connecting Patients with Trusted Doctors<br>
                
            </p>
            <p style="margin: 10px 0 0 0; font-size: 11px; color: #94a3b8;">
                This is an automated message. Please do not reply to this email.<br>
                © 2024 DocMeet. All rights reserved.
            </p>
        </div>
    </div>
</body>
</html>
    `
  };

  await transporter.sendMail(mailOptions);
};
const sendRejectionEmail = async (toEmail, patientName, doctorName, clinicName, clinicAddress, specialization, pincode, city, phone, qualification, date, time, reason="Doctor Urgent Emergency") => {
  const mailOptions = {
    from: `"DocMeet" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: `Appointment Update - Dr. ${doctorName} - DocMeet`,
    html: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; background: #ffffff; }
        .header { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { padding: 30px; }
        .cancellation-box { background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 20px; margin: 20px 0; }
        .refund-box { background: #fffbeb; border: 1px solid #fef3c7; border-radius: 8px; padding: 20px; margin: 20px 0; }
        .doctor-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin: 20px 0; }
        .footer { background: #f1f5f9; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; font-size: 12px; color: #64748b; }
        .badge { background: #ef4444; color: white; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; }
        .divider { border-top: 1px solid #e2e8f0; margin: 25px 0; }
        .cta-button { background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 10px 0; }
    </style>
</head>
<body>
    <div class="container">
        <!-- Header -->
        <div class="header">
            <h1 style="margin: 0; font-size: 28px;"> Appointment Cancelled</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">We're here to help you reschedule</p>
        </div>

        <!-- Content -->
        <div class="content">
            <p>Dear <strong>${patientName}</strong>,</p>
            
            <p>We regret to inform you that your upcoming appointment has been <span class="badge">CANCELLED</span>. We understand this may cause inconvenience and sincerely apologize.</p>

            <!-- Cancellation Details -->
            <div class="cancellation-box">
                <h3 style="color: #dc2626; margin-top: 0;"> Cancellation Details</h3>
                <table style="width: 100%;">
                    <tr>
                        <td style="width: 120px; padding: 5px 0;"><strong>Doctor:</strong></td>
                        <td style="padding: 5px 0;">Dr. ${doctorName}</td>
                    </tr>
                    <tr>
                        <td style="padding: 5px 0;"><strong>Specialization:</strong></td>
                        <td style="padding: 5px 0;">${specialization}</td>
                    </tr>
                    <tr>
                        <td style="padding: 5px 0;"><strong>Date:</strong></td>
                        <td style="padding: 5px 0;">${date}</td>
                    </tr>
                    <tr>
                        <td style="padding: 5px 0;"><strong>Time:</strong></td>
                        <td style="padding: 5px 0;">${time}</td>
                    </tr>
                    ${reason ? `
                    <tr>
                        <td style="padding: 5px 0;"><strong>Reason:</strong></td>
                        <td style="padding: 5px 0; color: #dc2626;">${reason}</td>
                    </tr>
                    ` : ''}
                </table>
            </div>

            <!-- Refund Information -->
            <div class="refund-box">
                <h3 style="color: #d97706; margin-top: 0;"> Refund Status</h3>
                <p style="margin: 0;">
                    <strong> 30% Advance Amount  will be refunded to your original payment method.</strong><br>
                    <span style="font-size: 14px; color: #64748b;">
                        Refund will be processed within 5-7 business days.
                    </span>
                </p>
            </div>

            <!-- Doctor Information -->
            <div class="doctor-box">
                <h3 style="color: #1e40af; margin-top: 0;"> Doctor Information</h3>
                <table style="width: 100%;">
                    <tr>
                        <td style="width: 120px; padding: 5px 0;"><strong>Clinic:</strong></td>
                        <td style="padding: 5px 0;">${clinicName}</td>
                    </tr>
                    <tr>
                        <td style="padding: 5px 0;"><strong>Address:</strong></td>
                        <td style="padding: 5px 0;">
                            ${clinicAddress}<br>
                            ${city} - ${pincode}
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 5px 0;"><strong>Contact:</strong></td>
                        <td style="padding: 5px 0;">${phone}</td>
                    </tr>
                    <tr>
                        <td style="padding: 5px 0;"><strong>Qualification:</strong></td>
                        <td style="padding: 5px 0;">${qualification}</td>
                    </tr>
                </table>
            </div>

           
                
                <p style="color: #64748b; font-size: 14px;">
                    Need assistance? Contact our support team at 
                    <a href="mailto:support@docmeet.com" style="color: #3b82f6;">support@docmeet.com</a>
                </p>
            </div>

            <div class="divider"></div>

            <p style="text-align: center;">
                <em>We apologize for any inconvenience caused and hope to serve you better in the future.</em>
            </p>
        </div>

        <!-- Footer -->
        <div class="footer">
            <p style="margin: 0;">
                <strong>DocMeet Healthcare Services</strong><br>
                Your Health, Our Priority<br>
            
            </p>
            <p style="margin: 10px 0 0 0; font-size: 11px; color: #94a3b8;">
                This is an automated message. Please do not reply to this email.<br>
                © 2024 DocMeet. All rights reserved.
            </p>
        </div>
    </div>
</body>
</html>
    `
  };

  await transporter.sendMail(mailOptions);
};

const sendPrescriptionEmail = async (toEmail, patientName, doctorName, prescriptionText, date, time) => {
  const mailOptions = {
    from: `"DocMeet" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: `Prescription Received from Dr. ${doctorName} - DocMeet`,
    html: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; background: #ffffff; }
        .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { padding: 30px; }
        .prescription-box { background: #f0fdf4; border: 1px solid #a7f3d0; border-radius: 8px; padding: 20px; margin: 20px 0; }
        .footer { background: #f1f5f9; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; font-size: 12px; color: #64748b; }
        .divider { border-top: 1px solid #e2e8f0; margin: 25px 0; }
        .pre-formatted { white-space: pre-wrap; background: #ffffff; border: 1px solid #e5e7eb; padding: 15px; border-radius: 4px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1 style="margin: 0; font-size: 28px;">Prescription Received</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Your health records are updated</p>
        </div>

        <div class="content">
            <p>Dear <strong>${patientName}</strong>,</p>
            
            <p>Your video consultation with Dr. ${doctorName} has been successfully completed. Below is the prescription:</p>

            <div class="prescription-box">
                <h3 style="color: #047857; margin-top: 0;">Prescription & Advice</h3>
                <p style="font-size: 14px; margin-bottom: 10px;">
                    <strong>Date:</strong> ${date} | <strong>Time:</strong> ${time}
                </p>
                <div class="pre-formatted">
                    ${prescriptionText}
                </div>
            </div>

            <div style="background: #fff7ed; border: 1px solid #fed7aa; border-radius: 8px; padding: 20px; margin: 20px 0;">
                <h3 style="color: #d97706; margin-top: 0;"> Important Notes</h3>
                <p>Please follow the doctor's instructions carefully. Contact a pharmacy with this digital prescription.</p>
            </div>

            <p>We wish you a speedy recovery!</p>

            <div class="divider"></div>

            <p style="text-align: center;">
                <em>Thank you for trusting DocMeet with your healthcare needs.</em>
            </p>
        </div>

        <div class="footer">
            <p style="margin: 0;">
                <strong>DocMeet Healthcare Services</strong><br>
                Connecting Patients with Trusted Doctors<br>
            </p>
            <p style="margin: 10px 0 0 0; font-size: 11px; color: #94a3b8;">
                This is an automated message. Please do not reply to this email.<br>
                © 2024 DocMeet. All rights reserved.
            </p>
        </div>
    </div>
</body>
</html>
    `
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { sendAppointmentEmail, sendRejectionEmail, sendPrescriptionEmail };
