const axios = require("axios");

const GEMINI_MODEL = "gemini-2.5-flash";
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

const extractJsonBlock = (text) => {
  const fencedMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch?.[1]) {
    return fencedMatch[1].trim();
  }

  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return text.slice(firstBrace, lastBrace + 1).trim();
  }

  return null;
};

const extractSubjectBodyFromText = (text) => {
  let subject = "Email";
  let body = text;

  const subjectMatch = text.match(/^Subject:\s*(.+)$/im);
  if (subjectMatch?.[1]) {
    subject = subjectMatch[1].trim();
  }

  const bodyMatch = text.match(/(?:^|\n)Body:\s*([\s\S]*)$/i);
  if (bodyMatch?.[1]) {
    body = bodyMatch[1].trim();
  } else if (subjectMatch) {
    body = text.replace(subjectMatch[0], "").trim();
  }

  return { subject, body };
};

const generateEmail = async (topic, tone, extraDetails) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Gemini API key is missing. Set GEMINI_API_KEY in backend/.env.");
  }

  const detailsText = extraDetails?.trim() ? extraDetails.trim() : "None";
  const prompt = [
    "You are a professional email writer.",
    `Tone: ${tone}.`,
    `Topic: ${topic}.`,
    `Extra details: ${detailsText}.`,
    "Return ONLY valid JSON with keys 'subject' and 'body'. Do not wrap in markdown."
  ].join("\n");

  const response = await axios.post(
    GEMINI_ENDPOINT,
    {
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }]
        }
      ]
    },
    {
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      timeout: 30000
    }
  );

  const candidates = response.data?.candidates || [];
  if (candidates.length === 0) {
    throw new Error("Gemini returned no candidates.");
  }

  const text = candidates[0]?.content?.parts?.[0]?.text?.trim();
  if (!text) {
    throw new Error("Gemini response was empty.");
  }

  let subject = "Email";
  let body = text;

  try {
    const jsonCandidate = extractJsonBlock(text) || text;
    const parsed = JSON.parse(jsonCandidate);
    subject = parsed.subject || subject;
    body = parsed.body || body;
  } catch (error) {
    const fallback = extractSubjectBodyFromText(text);
    subject = fallback.subject;
    body = fallback.body;
  }

  return { subject, body };
};

module.exports = {
  generateEmail
};
