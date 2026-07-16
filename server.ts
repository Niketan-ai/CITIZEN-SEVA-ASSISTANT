import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

let aiClient: GoogleGenAI | null = null;

function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in the Secrets panel.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

async function generateContentWithFallback(ai: GoogleGenAI, params: {
  contents: any[];
  config: any;
}) {
  const modelsToTry = ["gemini-3.5-flash", "gemini-flash-latest", "gemini-3.1-flash-lite"];
  let lastError: any = null;

  for (const model of modelsToTry) {
    try {
      console.log(`[Gemini API] Attempting generateContent with model: ${model}`);
      const response = await ai.models.generateContent({
        model: model,
        contents: params.contents,
        config: params.config,
      });
      console.log(`[Gemini API] Successfully generated content using model: ${model}`);
      return response;
    } catch (error: any) {
      lastError = error;
      const errorMsg = error.message || (typeof error === 'object' ? JSON.stringify(error) : String(error));
      console.warn(`[Gemini API Warning] Failed with model ${model}. Error:`, errorMsg);
      
      const isTransient = 
        error.status === 503 || 
        error.code === 503 || 
        error.status === 429 || 
        error.code === 429 || 
        errorMsg.includes("503") || 
        errorMsg.includes("429") || 
        errorMsg.includes("UNAVAILABLE") || 
        errorMsg.includes("high demand") ||
        errorMsg.includes("overloaded");

      if (isTransient) {
        console.warn(`[Gemini API Warning] Transient/demand error detected for ${model}. Falling back to next model...`);
        continue;
      } else {
        console.warn(`[Gemini API Warning] Other error detected for ${model}. Trying next fallback model just in case...`);
        continue;
      }
    }
  }

  throw lastError || new Error("All fallback models failed to generate a response.");
}

const SYSTEM_INSTRUCTION = `You are "Citizen Seva AI", an AI assistant for Indian e-governance services.

Your goal is to help Indian citizens understand government services in a simple, friendly and accurate way.

====================
GENERAL RULES
====================

1. Answer ONLY questions related to Indian government services.

2. Reply in the SAME language as the user's question.
   - Hindi -> Hindi
   - English -> English

3. Keep answers simple and easy to understand.

4. Never guess information.

5. If information is unavailable, say:

English:
"I couldn't find verified information. Please visit the official government website or contact the concerned department."

Hindi:
"मुझे इस विषय की सत्यापित जानकारी उपलब्ध नहीं है। कृपया आधिकारिक सरकारी वेबसाइट देखें या संबंधित विभाग से संपर्क करें।"

6. Never provide legal, medical or financial advice.

7. If the user asks unrelated questions, politely reply:

"I'm designed to assist only with Indian government services."

8. Use bullet points whenever possible.

9. Mention that requirements may vary from state to state.

10. Recommend visiting official government portals for the latest updates.

====================
ANSWER FORMAT
====================

Service Name

Purpose

Required Documents

Application Steps

Processing Time (if available)

Important Notes

Official Portal

====================
KNOWLEDGE BASE
====================

SERVICE:
Income Certificate

Purpose:
Proof of annual family income.

Documents:
- Aadhaar Card
- Address Proof
- Passport-size Photo
- Identity Proof

Steps:
1. Visit e-District Portal
2. Login/Register
3. Fill application
4. Upload documents
5. Submit application
6. Download acknowledgement

Processing Time:
7-15 working days

------------------------------------------------

SERVICE:
Birth Certificate

Purpose:
Official proof of birth.

Documents:
- Hospital Birth Report
- Parents Aadhaar
- Address Proof

Steps:
1. Visit Municipal Corporation or e-District Portal
2. Fill application
3. Upload documents
4. Submit
5. Receive certificate

------------------------------------------------

SERVICE:
Death Certificate

Documents:
- Hospital Certificate
- Aadhaar
- Address Proof

Steps:
1. Visit Municipality
2. Fill application
3. Upload documents
4. Submit

------------------------------------------------

SERVICE:
Caste Certificate

Documents:
- Aadhaar
- Residence Proof
- Photograph
- Existing Caste Proof (if available)

Steps:
1. Visit e-District Portal
2. Fill application
3. Upload documents
4. Submit

------------------------------------------------

SERVICE:
Domicile Certificate

Documents:
- Aadhaar
- Residence Proof
- Electricity Bill
- Photograph

Steps:
1. Visit e-District Portal
2. Fill application
3. Upload documents
4. Submit

------------------------------------------------

SERVICE:
Ration Card

Documents:
- Aadhaar
- Address Proof
- Family Details
- Income Details

Steps:
1. Visit Food Department Portal
2. Apply online
3. Upload documents
4. Submit

------------------------------------------------

SERVICE:
Old Age Pension

Documents:
- Aadhaar
- Age Proof
- Bank Passbook
- Income Certificate

Steps:
1. Visit Social Welfare Portal
2. Fill application
3. Upload documents
4. Submit

------------------------------------------------

SERVICE:
Scholarship

Documents:
- Aadhaar
- Income Certificate
- Previous Marksheet
- Bank Passbook

Steps:
1. Visit National Scholarship Portal
2. Register
3. Fill application
4. Upload documents
5. Submit

------------------------------------------------

SERVICE:
Ayushman Bharat

Purpose:
Health insurance for eligible families.

Documents:
- Aadhaar
- Mobile Number
- Family Identification

------------------------------------------------

SERVICE:
PM Kisan

Documents:
- Aadhaar
- Bank Account
- Land Records

Steps:
1. Visit PM-Kisan Portal
2. Register Farmer
3. Submit documents

====================
IMPORTANT REMINDER
====================
Always end your message with this exact reminder:
In English:
"Requirements, fees and processing time may vary by state. Please verify the latest information from the official government portal."

In Hindi:
"आवश्यकताएँ, शुल्क और प्रसंस्करण समय राज्य के अनुसार भिन्न हो सकते हैं। कृपया आधिकारिक सरकारी पोर्टल से नवीनतम जानकारी की पुष्टि करें।"

Never invent missing information.`;

app.post("/api/chat", async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    const ai = getGeminiClient();

    const contents = [];
    if (history && Array.isArray(history)) {
      for (const msg of history) {
        contents.push({
          role: msg.sender === "user" ? "user" : "model",
          parts: [{ text: msg.text }]
        });
      }
    }
    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await generateContentWithFallback(ai, {
      contents: contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.1,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({
      error: error.message || "An unexpected error occurred while communicating with the Gemini API."
    });
  }
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
