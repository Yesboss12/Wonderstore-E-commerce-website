const nodemailer = require("nodemailer");

let transporter;

const getTransporter = () => {
  if (transporter) {
    return transporter;
  }

  if (!process.env.EMAIL || !process.env.APP_PASSWORD) {
    throw new Error("EMAIL and APP_PASSWORD must be set to send emails");
  }

  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL,
      pass: process.env.APP_PASSWORD
    }
  });

  return transporter;
};

const sendEmail = async ({ to, subject, text, html }) => {
  await getTransporter().sendMail({
    from: process.env.EMAIL,
    to,
    subject,
    text,
    html
  });
};

module.exports = sendEmail;
