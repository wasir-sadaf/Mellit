const { generateEmail } = require("../helpers/geminiClient");
const { sendEmail } = require("../helpers/mailer");
const { validateGeneratePayload, validateSendPayload } = require("../helpers/validators");

const generateEmailHandler = async (req, res) => {
  const payload = req.body || {};
  const { isValid, errors } = validateGeneratePayload(payload);

  if (!isValid) {
    return res.status(400).json({ message: errors.join(" ") });
  }

  try {
    const { subject, body } = await generateEmail(
      payload.topic.trim(),
      payload.tone.trim(),
      payload.extraDetails || ""
    );

    return res.json({
      status: "success",
      message: "Draft ready.",
      subject,
      body
    });
  } catch (error) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Unexpected server error."
    });
  }
};

const sendEmailHandler = async (req, res) => {
  const payload = req.body || {};
  const { isValid, errors } = validateSendPayload(payload);

  if (!isValid) {
    return res.status(400).json({ message: errors.join(" ") });
  }

  try {
    await sendEmail(
      payload.userEmail.trim(),
      payload.userAppPassword.trim(),
      payload.toEmail.trim(),
      payload.subject.trim(),
      payload.body.trim()
    );

    return res.json({
      status: "success",
      message: "Email sent successfully."
    });
  } catch (error) {
    return res.status(500).json({
      status: "error",
      message: error.message || "Unexpected server error."
    });
  }
};

module.exports = {
  generateEmailHandler,
  sendEmailHandler
};
