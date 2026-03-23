const nodemailer = require("nodemailer");

const sendEmail = async (userEmail, userAppPassword, toEmail, subject, body) => {
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    requireTLS: true,
    auth: {
      user: userEmail,
      pass: userAppPassword
    }
  });

  await transporter.sendMail({
    from: `Mellit <${userEmail}>`,
    to: toEmail,
    subject,
    text: body
  });
};

module.exports = {
  sendEmail
};
