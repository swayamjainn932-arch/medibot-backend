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
      model: "gemini-1.5-flash-latest",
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

    let text = "No response";

    try {
      // ✅ New Gemini SDK (most common)
      if (typeof result.response.text === "function") {
        text = result.response.text();
      } 
      // ✅ Fallback for older structure
      else if (
        result.response?.candidates?.[0]?.content?.parts?.[0]?.text
      ) {
        text =
          result.response.candidates[0].content.parts[0].text;
      }
    } catch (e) {
      console.log("Extraction error:", e);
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