import dotenv from "dotenv/config";
import nodemailer from "nodemailer";


// Create email transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT),
  secure: Number(process.env.EMAIL_PORT) === 465,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

transporter.verify().then(() => console.log("SMTP server ready")).catch((error) => 
  console.error("SMTP ERRORR:", error));

// Send an email
export const sendEmail = async ({ to, subject, text, html }) => {
  try {
    const result = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      text,
      html,
    });

    return result;
  } catch (error) {
    console.error("ORIGINAL EMAIL ERROR:", error);
    throw new Error(`Email delivery failed: ${error.message}`);
  }
};

// Send OTP verification email
export const sendOtpEmail = async ({ email, name, otp }) => {
  return sendEmail({
    to: email,
    subject: "ICE VAULT Account Verification",
    text: `Hello ${name}, your verification code is ${otp}.`,
    html: `
      <h2>Welcome to ICE VAULT</h2>
      <p>Hello ${name},</p>
      <p>Your verification code is:</p>
      <h1>${otp}</h1>
      <p>Please use this code to verify your account.</p>
    `,
  });
};