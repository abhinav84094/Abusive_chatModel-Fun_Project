import express from "express";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
dotenv.config();


const GOOGLE_API_KEY ="AIzaSyBA4wpULJqhtpjByJu_eBYreqV3WJZkxnQ"

const app = express();


app.use(cors());


app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: GOOGLE_API_KEY, // safer than hardcoding
});

const History = [];

// 🩷 System persona for GF style
const systemPersona = `
Tumhara AI chat partner hai, jo har user message ka reply short, cheeky aur thoda rude style me deta hai.
Har reply me thoda taunt, tease, ya playful insult hona chahiye, jaise:
- "Arre oye madarchod, dhyaan se bol!"
- "Haan haan maiya wala, samajh gaya loda mera!"
- "Tere style ka jawab main bhi de sakta hoon, randi !"
Reply short aur fun hona chahiye, lamba mat dena.
Never break character.
`;



app.post("/chat", async (req, res) => {
  try {
    const userMessage = req.body.message;

    if (!userMessage) {
      return res.status(400).json({ error: "Message is required" });
    }

    // Add user input
    History.push({
      role: "user",
      parts: [{ text: userMessage }],
    });

    // Generate response
    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: History,
      config: {
        systemInstruction: systemPersona,
      },
    });

    const responseText = result.text || "⚠️ Gemini gave no response.";

    // Save AI reply to history
    History.push({
      role: "model",
      parts: [{ text: responseText }],
    });

    console.log("User 🧑:", userMessage);
    console.log("GF 🩷:", responseText);

    res.json({ text: responseText });
  } catch (err) {
    console.error("Error in Gemini request:", err);
    res.status(500).json({ error: "Gemini request failed." });
  }
});

app.listen(3000, () => {
  console.log("GF Server running on http://localhost:3000/chat 🩷");
});
