// utils/sendEmail.js
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL,
    pass: process.env.APP_PASSWORD, // Use an app password if 2FA is enabled
  },
});

export const sendResetCodeEmail = async (to, code) => {
  const mailOptions = {
    from: `"Village Complaints" <${process.env.EMAIL_USER}>`,
    to,
    subject: 'Your Password Reset Code',
    text: `Your password reset code is: ${code}`,
  };

  return transporter.sendMail(mailOptions);
};
