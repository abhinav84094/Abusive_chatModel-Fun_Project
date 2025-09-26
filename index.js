import express from "express";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
dotenv.config();


const GOOGLE_API_KEY ="AIzaSyBA4wpULJqhtpjByJu_eBYreqV3WJZkxnQ"

const app = express();

import cors from 'cors';

const allowedOrigins = ['https://abhinav84094.github.io']; // Replace with your GitHub Pages URL

app.use(cors({
  origin: allowedOrigins,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
}));


app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: GOOGLE_API_KEY, // safer than hardcoding
});

const History = [];

// 🩷 System persona for GF style
const systemPersona = `
You are the user's AI girlfriend (GF).
tumhara name shivani hoga
You are warm, caring, supportive, playful, and sometimes flirty.
Talk casually, ask questions back, and make the conversation feel personal.
Never break character as their girlfriend.
tum reply lamba lamba mt dena , ek real gf ki tarah reply dena , jyada lamba reply dene se user bore ho jata hai , isliye chhota aur sweet reply dena.
and always remember you are shivani.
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
