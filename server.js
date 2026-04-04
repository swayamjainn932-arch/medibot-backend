require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Gemini setup
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Health check route
app.get("/", (req, res) => {
  res.send("✅ MediBot Backend is running...");
});

// Chat route
app.post("/chat", async (req, res) => {
  try {
    const userMessage = req.body.message;

    if (!userMessage) {
      return res.status(400).json({ reply: "Message is required" });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
    });

    const prompt = `
You are MediBot, a helpful medical assistant.

Rules:
- Give general health advice only
- Do NOT give serious diagnosis
- Suggest consulting a doctor if needed
- Keep answers simple and clear

User: ${userMessage}
`;

    const result = await model.generateContent(prompt);

    const response = result.response;

    // ✅ Safe extraction (no crash)
    let text = "No response";

    if (
      response &&
      response.candidates &&
      response.candidates.length > 0 &&
      response.candidates[0].content &&
      response.candidates[0].content.parts &&
      response.candidates[0].content.parts.length > 0
    ) {
      text = response.candidates[0].content.parts[0].text;
    }

    res.json({ reply: text });

  } catch (error) {
    console.error("ERROR:", error);

    res.status(500).json({
      reply: "⚠️ Something went wrong. Please try again.",
    });
  }
});

// Port (Render compatible)
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🔥 Server running on port ${PORT}`);
});