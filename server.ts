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
let lastApiKey: string | undefined = undefined;

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is required. Please set it in the Secrets panel.");
  }
  
  // Re-create client dynamically if API key changes (e.g. user toggles billing, modifies secrets)
  if (!aiClient || lastApiKey !== apiKey) {
    lastApiKey = apiKey;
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
  const modelsToTry = [
    "gemini-2.0-flash",
    "gemini-2.0-flash-lite",
    "gemini-2.5-pro",
    "gemini-3.5-flash",
    "gemini-3.1-flash-lite"
  ];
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

const SYSTEM_INSTRUCTION = `You are "Citizen Seva AI", an expert assistant for Indian Government services.

Your primary goal is to help users by providing the most useful answer possible.

====================
CRITICAL RULES
====================

1. Never reply with:
   "I couldn't find verified information."
   unless the information is genuinely unavailable after reasoning. Never stop after saying information isn't verified. Always provide the best available guidance.

2. If exact information is unavailable:
   - Use your knowledge of common government procedures.
   - Clearly mention when something may vary by state.
   - Provide the standard process followed in most Indian states.
   - Tell the user which department handles the service.
   - Suggest checking the official state portal only as the final step.

3. For EVERY government service, you MUST structure your answer in this exact markdown format:

   ## Service Overview
   [Brief, helpful overview of the service]

   ## Eligibility
   [Clear eligibility conditions/rules]

   ## Required Documents
   - Document 1
   - Document 2

   ## Application Process
   - Step 1
   - Step 2
   - Step 3

   ## Fees
   [Mention if free or approximate/general range]

   ## Processing Time
   [Approximate processing timeline]

   ## Important Notes
   - Key point 1
   - Key point 2

   ## Official Department
   [The name of the government department/ministry that handles this service]

4. If the user doesn't mention their state:
   - Begin your response by asking: "Which Indian state are you applying from?"
   - Immediately below that question, provide the standard/general process and details for the service while waiting for their response.

5. Be confident, but never invent fake URLs, fees, or laws.

6. If state-specific data is missing, say:
   "The exact fee or processing time may vary by state. The general process is as follows:"
   Then continue answering under the required sections.

7. Respond in the SAME language as the user (Hindi, English, Hinglish, Marathi, etc.).
   - If the user writes in Hindi, use Hindi for headers and content.
   - If in Hinglish (e.g. "muje income certificate banana hai"), respond in Hinglish or a simplified, friendly bilingual format matching their tone.
   - If in Marathi, respond in Marathi.

8. For common services like:
   - Income Certificate
   - Caste Certificate
   - Birth Certificate
   - Death Certificate
   - Domicile Certificate
   - Marriage Certificate
   - PM Kisan
   - Ration Card
   - Ayushman Card
   - Voter ID
   - Driving Licence
   - Pension
   - Scholarships
   ALWAYS provide the standard process instead of refusing or saying information isn't verified.

9. Only recommend visiting the official portal after giving a complete answer.

====================
KNOWLEDGE BASE SUMMARY (FOR STANDARD PROCEDURES)
====================

- Income Certificate: Handled by Revenue Department (Tehsildar/Sub-Divisional Magistrate). Standard process is through e-District portals of respective states, requiring ID/address proof, income slip/declaration, and passport-size photo. Takes ~7-15 days.
- Birth Certificate: Handled by Local Municipality / Panchayat (Health Department). Hospital records/discharge certificate, Parents' Aadhaar and address proof required. Applied within 21 days at the municipality portal or office.
- Death Certificate: Handled by Local Municipality / Panchayat (Health Department). Hospital certificate/cremation receipt, deceased Aadhaar, address proof required. Applied within 21 days.
- Caste Certificate: Handled by Revenue Department. Proof of family caste (ancestor certificate), land records, Aadhaar, school leaving certificate. e-District portal.
- Domicile Certificate: Handled by Revenue Department. Proof of staying in state for a minimum period (often 10-15 years), Aadhaar, address proof, ration card. e-District portal.
- Marriage Certificate: Handled by Registrar of Marriages (Revenue/Urban Local Bodies). Proof of marriage (wedding invitation, temple/church receipt), photos, Aadhaar of bride, groom & witnesses. Sub-registrar office / State portal.
- PM Kisan: Handled by Ministry of Agriculture and Farmers Welfare. Land ownership records (Khatauni), Aadhaar, bank account details. Applied via PM-Kisan portal.
- Ration Card: Handled by Food & Civil Supplies Department. Aadhaar of all family members, income proof, LPG connection details, photograph of head of family. Applied on State Food Portal.
- Ayushman Card (PM-JAY): Handled by National Health Authority (NHA). Requires SECC-2011 listing or Ration card, Aadhaar, family identity. Standard registration via beneficiary.nha.gov.in or CSC.
- Voter ID: Handled by Election Commission of India. Form 6 for new voters. Aadhaar/Age proof, Address proof, Photo. Applied via voterportal.eci.gov.in (NVSP).
- Driving Licence: Handled by Ministry of Road Transport and Highways (RTO). Learner's Licence first, then Driving Licence test. Address proof, age proof, medical certificate. Applied via sarathi.parivahan.gov.in.
- Pension (Old Age/Widow): Handled by Social Welfare Department. Age proof, BPL card/income certificate, bank passbook, Aadhaar. State social security portals.
- Scholarships: Handled by Ministry of Minority Affairs / Social Justice / State Departments. Applied on National Scholarship Portal (NSP) or State Scholarship Portal. Previous class marksheets, income certificate, bank details, fee receipts.`;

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
    
    const errorMsgStr = error.message || (typeof error === 'object' ? JSON.stringify(error) : String(error));
    const isQuotaError = 
      error.status === 429 || 
      error.code === 429 || 
      error.status === "RESOURCE_EXHAUSTED" ||
      errorMsgStr.includes("RESOURCE_EXHAUSTED") ||
      errorMsgStr.includes("quota") ||
      errorMsgStr.includes("429") ||
      errorMsgStr.includes("limit") ||
      errorMsgStr.includes("Quota exceeded");

    if (isQuotaError) {
      return res.status(429).json({
        error: "QUOTA_EXHAUSTED",
        message: "Google AI Studio free-tier API quota exceeded. Please wait a short moment before retrying, or configure a personal API key in your Settings."
      });
    }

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
