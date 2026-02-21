const nodemailer = require("nodemailer");

// Create a mock transporter for testing (actual email service can be configured)
let transporter;

const initializeMailer = () => {
  // For testing/development, we'll use ethereal email service
  // In production, configure with your actual email service
  if (process.env.NODE_ENV === "test") {
    transporter = {
      sendMail: async (mailOptions) => {
        console.log("Mock email sent:", mailOptions);
        return { messageId: "mock-id" };
      },
    };
  } else {
    transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  }
};

const sendEmail = async (to, subject, htmlContent) => {
  if (!transporter) {
    initializeMailer();
  }

  try {
    const mailOptions = {
      from: process.env.EMAIL_USER || "noreply@virtualevent.com",
      to,
      subject,
      html: htmlContent,
    };

    const result = await transporter.sendMail(mailOptions);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error("Error sending email:", error);
    return { success: false, error: error.message };
  }
};

const sendRegistrationEmail = async (email, userName) => {
  const subject = "Welcome to Virtual Event Management Platform";
  const htmlContent = `
    <h2>Welcome, ${userName}!</h2>
    <p>Thank you for registering with our Virtual Event Management Platform.</p>
    <p>Your account has been successfully created. You can now log in and start exploring events.</p>
    <p>Best regards,<br>Virtual Event Management Team</p>
  `;
  return sendEmail(email, subject, htmlContent);
};

const sendEventRegistrationEmail = async (email, userName, eventName) => {
  const subject = `Event Registration Confirmed: ${eventName}`;
  const htmlContent = `
    <h2>Registration Confirmed!</h2>
    <p>Hi ${userName},</p>
    <p>You have successfully registered for the event: <strong>${eventName}</strong></p>
    <p>We look forward to seeing you there!</p>
    <p>Best regards,<br>Virtual Event Management Team</p>
  `;
  return sendEmail(email, subject, htmlContent);
};

module.exports = {
  initializeMailer,
  sendEmail,
  sendRegistrationEmail,
  sendEventRegistrationEmail,
};
