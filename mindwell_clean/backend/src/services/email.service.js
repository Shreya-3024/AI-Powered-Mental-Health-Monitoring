const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

async function sendWelcomeEmail(email, name) {
  if (!process.env.EMAIL_USER) return;
  await transporter.sendMail({
    from: `"MindWell" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Welcome to MindWell 🧠',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #6366f1; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="color: white; margin: 0;">🧠 MindWell</h1>
        </div>
        <div style="padding: 30px; background: #f9fafb;">
          <h2>Welcome, ${name}! 👋</h2>
          <p>Your mental wellness journey starts today. Here's what you can do:</p>
          <ul>
            <li>📊 Log your daily mood</li>
            <li>📝 Write in your journal</li>
            <li>🤖 Chat with our AI wellness bot</li>
            <li>💡 Get personalized recommendations</li>
          </ul>
          <p style="color: #6b7280;">Remember: Your mental health matters. We're here to support you.</p>
        </div>
      </div>
    `
  });
}

async function sendPasswordResetEmail(email, name, token) {
  if (!process.env.EMAIL_USER) return;
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
  await transporter.sendMail({
    from: `"MindWell" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Password Reset Request - MindWell',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #6366f1; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="color: white; margin: 0;">🧠 MindWell</h1>
        </div>
        <div style="padding: 30px; background: #f9fafb;">
          <h2>Password Reset Request</h2>
          <p>Hi ${name}, click below to reset your password. Link expires in 1 hour.</p>
          <a href="${resetUrl}" style="background: #6366f1; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; display: inline-block; margin: 16px 0;">Reset Password</a>
          <p style="color: #6b7280; font-size: 12px;">If you didn't request this, ignore this email.</p>
        </div>
      </div>
    `
  });
}

module.exports = { sendWelcomeEmail, sendPasswordResetEmail };
