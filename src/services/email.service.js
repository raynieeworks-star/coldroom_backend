import { config } from "../config/config.js";

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

// Send an email using Brevo API
export const sendEmail = async ({ to, subject, text, html }) => {
  try {
    const apiKey = config.brevoApiKey;
    const senderEmail = config.brevoSenderEmail;
    const senderName = config.brevoSenderName;

    if (!apiKey || !senderEmail) {
      throw new Error("Brevo API credentials are missing.");
    }

    const response = await fetch(BREVO_API_URL, {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        sender: {
          name: senderName,
          email: senderEmail,
        },
        to: [
          {
            email: to,
          },
        ],
        subject,
        textContent: text,
        htmlContent: html,
      }),
    });

    const responseText = await response.text();

    let result;
    try {
      result = responseText ? JSON.parse(responseText) : {};
    } catch {
      result = { message: responseText };
    }

    if (!response.ok) {
      throw new Error(
        result.message || `Brevo API error: ${response.status}`
      );
    }

    console.log("Email sent successfully through Brevo.");

    return result;
  } catch (error) {
    console.error("BREVO EMAIL ERROR:", error);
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