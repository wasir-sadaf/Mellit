const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_TONES = new Set(["formal", "casual", "persuasive"]);

const validateGeneratePayload = (payload) => {
  const errors = [];

  if (!payload?.topic || payload.topic.trim() === "") {
    errors.push("topic is required.");
  }

  if (!payload?.tone || payload.tone.trim() === "") {
    errors.push("tone is required.");
  } else if (!ALLOWED_TONES.has(payload.tone)) {
    errors.push("tone must be formal, casual, or persuasive.");
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

const validateSendPayload = (payload) => {
  const errors = [];
  const requiredFields = [
    "userEmail",
    "userAppPassword",
    "toEmail",
    "subject",
    "body"
  ];

  requiredFields.forEach((field) => {
    if (!payload?.[field] || payload[field].trim() === "") {
      errors.push(`${field} is required.`);
    }
  });

  if (payload?.userEmail && !EMAIL_RE.test(payload.userEmail)) {
    errors.push("userEmail must be a valid email address.");
  }

  if (payload?.toEmail && !EMAIL_RE.test(payload.toEmail)) {
    errors.push("toEmail must be a valid email address.");
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

module.exports = {
  validateGeneratePayload,
  validateSendPayload
};
