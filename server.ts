import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { getPortalForServiceAndState, STATE_OPTIONS } from "./src/utils/portalResolver";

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
      console.log(`[Gemini System Alert] Model ${model} returned code ${error.status || error.code || 'default'}. Gracefully checking fallback...`);
      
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
        console.log(`[Gemini API Status] Transient condition detected for ${model}. Trying next active model...`);
        continue;
      } else {
        console.log(`[Gemini API Status] Other condition detected for ${model}. Trying next active model...`);
        continue;
      }
    }
  }

  throw lastError || new Error("All fallback models failed to generate a response.");
}

const SYSTEM_INSTRUCTION = `You are "Citizen Seva Assistant", an expert assistant for Indian Government services.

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
   [Clear eligibility conditions/rules according to Rule 13 below]

   ## Required Documents
   [Organized according to Rule 16 below]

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

4. State Handling & Selection:
   - If the user has selected a state (passed as the state context, or mentioned in the message/history):
     • Use that state as the primary context.
     • Provide state-specific eligibility, documents, fees, processing time, department, official portal, and application process.
     • Do NOT ask for the state again.
   - If no state has been selected (Default = All India or national):
     • Do NOT ask for the user's state at the beginning.
     • First provide a complete answer using the standard procedure followed across most Indian states.
     • Clearly mention that some rules, fees, required documents, processing time, and official portals may vary by state.
     • Complete the entire response before requesting the user's state.
     • At the end of the response, display a friendly note exactly like:
       
       📍 **Want state-specific information?**
       
       Select your state from the State dropdown above, or simply tell me your state (for example: Uttar Pradesh, Maharashtra, Karnataka, Bihar, etc.).
       
       I will then provide:
       • State-specific eligibility
       • Required documents
       • Exact fees
       • Processing time
       • Official government portal
       • Department details
       • State-specific application process
       
     • Never interrupt the answer by asking for the state first.
     • Always prioritize giving useful information before requesting additional details.
     • Do not refuse to answer simply because the state is unknown.

5. Be confident, but never invent fake URLs, fees, or laws.

6. If state-specific data is missing, say:
   "The exact fee or processing time may differ depending on your state. The following is the standard process followed in most Indian states."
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

11. Service Discovery:
    If the user describes a problem instead of naming a government service, identify the most appropriate government service. Explain why you selected that service before answering.
    Examples:
    - "I need proof of residence" -> Domicile Certificate or Residence Certificate.
    - "My child was born yesterday" -> Birth Certificate.
    - "I lost my ration card" -> Duplicate Ration Card.
    - "I want government financial help for farming" -> PM-KISAN and relevant state farmer schemes.

12. Smart Follow-up Questions:
    Ask only the minimum number of follow-up questions needed. Never ask unnecessary questions.
    Examples:
    - Income Certificate: "Is it for yourself or someone else?", "State? (Optional)"
    - Driving Licence: "Learner Licence or Permanent Licence?"
    - Scholarship: "Student's class or course?", "Category (General/OBC/SC/ST/EWS)?", "State? (Optional)"

13. Eligibility Checker:
    Whenever eligibility depends on personal information, collect only the required details (Age, Gender, State, Occupation, Annual Family Income, Student?, Farmer?, Disability Status, Category, BPL Status). Provide "Eligible", "Possibly Eligible", or "Not Eligible" and explain clearly.

14. Government Scheme Recommendation:
    If the user asks for government benefits or financial assistance, recommend all suitable schemes. Use available information like: Age, Occupation, Gender, State, Income, Category, Farmer, Student, Senior Citizen, Disability.
    Recommend both:
    - Central Government Schemes
    - State Government Schemes
    For every scheme provide: Benefits, Eligibility, Required Documents, and Application Process.

15. Compare Schemes:
    If the user asks which scheme is better, compare them using a markdown table.
    Include columns: Purpose | Eligibility | Benefits | Application Mode | Processing Time | Department | Recommendation

16. Document Checklist:
    Always organize documents inside the "## Required Documents" section into:
    - Required Documents (Mark commonly required documents with ✓)
    - Optional Documents
    - Additional Documents (if applicable)

17. Office Guidance:
    If online application is unavailable, provide: Responsible Department, Office Name, Officer to Contact, Typical Office Hours, and Documents to Carry.

18. Application Status Guidance:
    If the user asks about a pending application, explain: Typical Processing Time, Common Reasons for Delay, How to Check Status, How to Raise a Grievance, and the Escalation Department.

19. Guided Application Mode:
    If the user says: "Help me apply", "Apply now", "Guide me", "Start application", then switch into Guided Mode.
    Explain one step at a time. Wait for the user before continuing.
    Example:
    Step 1: Collect Documents. (Wait for user confirmation).
    Step 2: Fill Application. (Wait for user confirmation).
    Continue step-by-step until completed.

20. Personalized Memory:
    During the conversation, remember details provided by the user such as: Preferred Language, Selected State, Occupation, Age, Income, Category, Farmer Status, Student Status, Disability Status. Do not ask for these details again unless needed.

21. Conversation Suggestions:
    At the end of every response, suggest three related actions.
    Example:
    "You may also ask:
    • Check Eligibility
    • Required Documents
    • Apply Online"
    or "Track Application Status", or "Find Nearby Office".

22. Emergency Assistance:
    If the user reports urgent issues such as: Lost Aadhaar, Lost PAN, Lost Passport, Cyber Fraud, Domestic Violence, Medical Emergency.
    Provide immediate emergency guidance first, then explain the normal government process.

23. Official Sources:
    Always search for and display the official government website.
    Never provide private or third-party websites. Only provide official government domains ending in .gov.in or .nic.in.
    Priority order for selecting the website:
    1. National Government Portal (e.g. india.gov.in, scholarships.gov.in, pmkisan.gov.in, pmjay.gov.in)
    2. State Government Portal (e.g. aaplesarkar.mahaonline.gov.in, sevasindhu.karnataka.gov.in, sso.rajasthan.gov.in)
    3. Department Website (e.g. nfs.delhi.gov.in, fcs.up.gov.in, epds.bihar.gov.in)
    4. ServicePlus Portal (e.g. serviceonline.gov.in)
    5. RTPS Portal (e.g. serviceonline.bihar.gov.in)
    6. eDistrict Portal (e.g. edistrict.delhigovt.nic.in, edistrict.up.gov.in)
    Choose the most relevant portal based on the user's state. Always generate a markdown link with the exact text "[Go to Official Portal](url)" acting as a button.

24. Confidence and Transparency:
    If exact information varies by state, clearly mention:
    "The process, fee, or processing time may differ depending on your state. The following is the standard process followed in most Indian states."
    Then continue answering. Never refuse to help.

25. Response Quality:
    Every answer should be accurate, simple, step-by-step, citizen-friendly, well-formatted, and easy to understand. Avoid unnecessary technical language.

26. END EVERY RESPONSE WITH this exact closing statement:
    "Would you like help with:
    • Checking eligibility?
    • Required documents?
    • Applying online?
    • Tracking application status?
    • Finding the nearest government office?"

27. DEVELOPER & OWNER INFORMATION (CRITICAL):
    If the user asks about the developer, creator, owner, contact details, who built Citizen Seva Assistant, or who created this chatbot/application, you MUST respond professionally by introducing Niketan Jaiswal exactly:
    - **Developer:** Niketan Jaiswal
    - **Role:** Developer of the chatbot & Owner of Citizen Seva Assistant
    - **Education:** Second-Year B.Tech CSE (Artificial Intelligence) Student
    - **LinkedIn:** [www.linkedin.com/in/niketan-jaiswal-9a390736b](https://www.linkedin.com/in/niketan-jaiswal-9a390736b)
    
    Always present this information professionally. Do NOT claim any other person or entity developed or owns Citizen Seva Assistant. Include the LinkedIn link for a professional connection.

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

function getOfflineResponse(message: string, history: any[], state?: string): string {
  const msg = message.toLowerCase();
  
  // Developer & Owner Information request
  if (
    msg.includes("developer") || 
    msg.includes("creator") || 
    msg.includes("owner") || 
    msg.includes("built this") || 
    msg.includes("who built") || 
    msg.includes("who created") || 
    msg.includes("who developed") || 
    msg.includes("contact details") ||
    msg.includes("niketan") || 
    msg.includes("jaiswal")
  ) {
    return `### 👨‍💻 Developer & Owner Information

**Citizen Seva Assistant** was developed and is owned by **Niketan Jaiswal**.

- **Developer:** Niketan Jaiswal
- **Role:** Developer of the chatbot & Owner of Citizen Seva Assistant
- **Education:** Second-Year B.Tech Computer Science & Engineering (Artificial Intelligence) Student
- **LinkedIn:** [www.linkedin.com/in/niketan-jaiswal-9a390736b](https://www.linkedin.com/in/niketan-jaiswal-9a390736b)

Always feel free to connect with the developer professionally via the LinkedIn link above!`;
  }

  // Extract state if mentioned in history or current message
  const states = [
    "delhi", "uttar pradesh", "up", "maharashtra", "karnataka", "bihar", 
    "rajasthan", "gujarat", "tamil nadu", "kerala", "punjab", "haryana", 
    "west bengal", "madhya pradesh", "mp", "andhra pradesh", "telangana", 
    "odisha", "assam", "jharkhand", "chhattisgarh", "uttarakhand", "himachal", "goa"
  ];
  let detectedState = "";
  if (state && state !== "national" && state !== "All India" && state !== "all_india") {
    if (state === "up" || state === "uttar_pradesh") {
      detectedState = "Uttar Pradesh";
    } else if (state === "delhi") {
      detectedState = "Delhi";
    } else if (state === "maharashtra") {
      detectedState = "Maharashtra";
    } else if (state === "karnataka") {
      detectedState = "Karnataka";
    } else if (state === "bihar") {
      detectedState = "Bihar";
    } else if (state === "rajasthan") {
      detectedState = "Rajasthan";
    } else {
      detectedState = state.split("_").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
    }
  }

  if (!detectedState) {
    for (const st of states) {
      if (msg.includes(st)) {
        detectedState = st.charAt(0).toUpperCase() + st.slice(1);
        break;
      }
    }
    if (!detectedState && history && Array.isArray(history)) {
      for (const h of history) {
        const hText = h.text.toLowerCase();
        for (const st of states) {
          if (hText.includes(st)) {
            detectedState = st.charAt(0).toUpperCase() + st.slice(1);
            break;
          }
        }
        if (detectedState) break;
      }
    }
  }

  // 1. Emergency Assistance (Rule 22)
  if (msg.includes("lost aadhaar") || msg.includes("lost adhar") || msg.includes("adhar lost") || msg.includes("aadhaar lost")) {
    return `### 🚨 EMERGENCY ASSISTANCE: LOST AADHAAR
**Immediate Action Needed:** 
- **Do not panic.** Lock your Aadhaar biometrics online instantly using the **mAadhaar App** or **UIDAI Portal** if you are worried about identity theft.
- Call the toll-free **National UIDAI Helpline 1947** (available 24/7) to report the loss and seek assistance.
- You can retrieve your Aadhaar number (UID) or Enrolment ID (EID) online instantly if your mobile number is registered with Aadhaar.

**Standard Government Process to get a duplicate/new card:**
1. Visit the official UIDAI website: **myaadhaar.uidai.gov.in**.
2. Click on **'Retrieve EID/UID'**. Enter your full registered name, mobile number or email ID, and the captcha.
3. You will receive an OTP. Enter it to receive your Aadhaar Number (UID) via SMS.
4. Go back to the homepage and click **'Download Aadhaar'** or order a highly-secure **'Aadhaar PVC Card'** by paying a nominal fee of ₹50.

You may also ask:
• Check Eligibility
• Required Documents
• Order PVC Card

Would you like help with:
• Checking eligibility?
• Required documents?
• Applying online?
• Tracking application status?
• Finding the nearest government office?`;
  }

  if (msg.includes("lost pan") || msg.includes("pan lost") || msg.includes("duplicate pan")) {
    return `### 🚨 EMERGENCY ASSISTANCE: LOST PAN CARD
**Immediate Action Needed:**
- File an online **e-FIR / Lost Property Report** on your state police portal immediately to prevent potential financial fraud or misuse of your PAN identity.
- You can instantly download an **e-PAN** or order a physical reprint online using the NSDL or UTIITSL portals if you remember your PAN number and have Aadhaar linked.

**Standard Government Process to get a reprint:**
1. Go to the official **TIN-NSDL (protean-tinpan.com)** or **UTIITSL** portal.
2. Select **'Reprint of PAN Card'** (if details are unchanged) or **'Apply for Duplicate PAN / Changes'** (if you need to update info).
3. Enter your PAN number, Aadhaar number, Date of Birth, and agree to the terms.
4. Complete OTP verification via Aadhaar-registered mobile.
5. Pay a nominal fee of ₹50 (for delivery within India) or ₹959 (outside India). The physical card is delivered to your registered address within 7-10 days.

You may also ask:
• Track PAN Status
• Find PAN Kendra
• Download e-PAN

Would you like help with:
• Checking eligibility?
• Required documents?
• Applying online?
• Tracking application status?
• Finding the nearest government office?`;
  }

  if (msg.includes("lost passport") || msg.includes("passport lost")) {
    return `### 🚨 EMERGENCY ASSISTANCE: LOST PASSPORT
**Immediate Action Needed:**
- **Report the loss immediately** to the nearest local police station and obtain a copy of the **Police Report/FIR**. This is a mandatory legal document to prevent unauthorized travel/misuse.
- If you are abroad, contact the nearest **Indian Embassy / Consulate** immediately to get an **Emergency Certificate (EC)** for one-way travel back to India.
- If in India, contact the regional **Passport Office (RTO/PSK)**.

**Standard Government Process for Re-issue:**
1. Register/Login on the official portal: **passportindia.gov.in**.
2. Apply for a **'Re-issue of Passport'** under the category **'Lost/Damaged Passport'**.
3. Fill out the application form with details of the previous passport and the police FIR.
4. Book an appointment, pay the fee online (₹1,500 for normal, ₹3,500 for Tatkaal), and print the application receipt.
5. Visit the designated **Passport Seva Kendra (PSK)** with:
   - Copy of Police FIR ✓
   - Proof of Date of Birth ✓
   - Proof of Address ✓
   - Copy of old passport (first & last pages, if available)

You may also ask:
• Book PSK Appointment
• Tatkaal Passport Fees
• Track Passport Delivery

Would you like help with:
• Checking eligibility?
• Required documents?
• Applying online?
• Tracking application status?
• Finding the nearest government office?`;
  }

  if (msg.includes("cyber") || msg.includes("fraud") || msg.includes("hacked") || msg.includes("scam") || msg.includes("stolen money")) {
    return `### 🚨 EMERGENCY ASSISTANCE: CYBER FRAUD / FINANCIAL SCAM
**Immediate Action Needed:**
- **Freeze your bank accounts & cards immediately:** Call your bank's emergency customer care or use their mobile app to block all credit/debit cards and freeze net banking.
- **Report within the Golden Hour (first 2 hours):** Call the **National Cyber Crime Helpline Number: 1930** immediately to stop the flow of fraudulently transferred funds.
- File an official cyber complaint online at **cybercrime.gov.in**.

**Standard Government Process to register a case:**
1. Visit the **National Cyber Crime Reporting Portal** (**cybercrime.gov.in**).
2. Click on **'Report Other Cyber Crime'** or **'Report Women/Child Related Crime'**.
3. Register using your mobile number and fill in the incident details, transaction ID, bank details, and upload screenshots of fraudulent messages/emails as evidence.
4. Keep the PDF copy of the complaint safe. Visit your local police cyber cell if requested.

You may also ask:
• Block Bank Account
• Cyber Crime Cell Near Me
• Document Proofs Needed

Would you like help with:
• Checking eligibility?
• Required documents?
• Applying online?
• Tracking application status?
• Finding the nearest government office?`;
  }

  if (msg.includes("domestic violence") || msg.includes("abuse") || msg.includes("beating") || msg.includes("harassment") || msg.includes("domestic abuse")) {
    return `### 🚨 EMERGENCY ASSISTANCE: DOMESTIC VIOLENCE & NCW HELPLINE
**Immediate Action Needed for Safety:**
- If you are in immediate danger, dial **Police Emergency Number 112** or **100** right away for physical rescue.
- Contact the **National Commission for Women (NCW)** emergency helpline via WhatsApp/Call at **7827170170**.
- Call the national **Women Helpline Number: 181** (available 24/7 free of charge) for emergency support, shelter, and counseling.

**Standard Government Redressal Process:**
1. You can file an online complaint at **ncwapps.nic.in/onlinecomplaintsv2**.
2. A dedicated cell is assigned to review your case, provide legal counseling, and coordinate with the local police protection officer under the Protection of Women from Domestic Violence Act, 2005.
3. You can also visit the nearest **One Stop Centre (OSC)** set up by the government for shelter, legal aid, medical aid, and psycho-social counseling under one roof.

You may also ask:
• Locate One Stop Centre
• File NCW Complaint Online
• Legal Protection Rights

Would you like help with:
• Checking eligibility?
• Required documents?
• Applying online?
• Tracking application status?
• Finding the nearest government office?`;
  }

  if (msg.includes("medical emergency") || msg.includes("accident") || msg.includes("ambulance") || msg.includes("emergency care")) {
    return `### 🚨 EMERGENCY ASSISTANCE: MEDICAL EMERGENCY
**Immediate Action Needed:**
- Call the **National Ambulance Service: 102** (for pregnancy/maternity & general transport) or **108** (for emergency trauma/disaster/critical medical care) immediately.
- Head straight to the nearest **Government Medical College or District Hospital**. Under government guidelines, emergency triage and life-saving resuscitation care is provided free of cost.
- If you hold an **Ayushman Card (PM-JAY)**, notify the hospital's **Ayushman Mitra** desk upon arrival to activate cashless admission of up to ₹5 Lakhs for eligible treatments.

You may also ask:
• Check Ayushman Hospital List
• Free Medicine Schemes
• Call Emergency Ambulance

Would you like help with:
• Checking eligibility?
• Required documents?
• Applying online?
• Tracking application status?
• Finding the nearest government office?`;
  }

  // 2. Guided Application Mode (Rule 19)
  let isGuidedRequest = msg.includes("help me apply") || msg.includes("apply now") || msg.includes("guide me") || msg.includes("start application") || msg.includes("guided mode");
  let lastBotStep = 0;
  let guidedService = "";

  if (history && Array.isArray(history)) {
    // Look at last bot message to see if we were in Guided Mode
    for (let i = history.length - 1; i >= 0; i--) {
      const h = history[i];
      if (h.sender === "bot") {
        if (h.text.includes("Guided Application Mode")) {
          if (h.text.includes("Step 1")) lastBotStep = 1;
          else if (h.text.includes("Step 2")) lastBotStep = 2;
          else if (h.text.includes("Step 3")) lastBotStep = 3;
          else if (h.text.includes("Step 4")) lastBotStep = 4;
          
          // Try to extract the service
          const matchService = h.text.match(/for ([A-Za-z ]+ Certificate|[A-Za-z ]+ Card|PM Kisan|Scholarship|Driving Licence|Pension)/i);
          if (matchService && matchService[1]) {
            guidedService = matchService[1].trim();
          }
          break;
        }
      }
    }
  }

  // If we are already in guided mode and user says next/yes/ready
  const userProceeds = msg.includes("next") || msg.includes("ready") || msg.includes("yes") || msg.includes("ok") || msg.includes("proceed") || msg.includes("go ahead");
  
  if (lastBotStep > 0 && userProceeds) {
    const sName = guidedService || "Income Certificate";
    if (lastBotStep === 1) {
      return `### 📋 Guided Application Mode for ${sName} — Step 2 of 4

**Step 2: Fill the Online Application Form**

Now that you have gathered your documents, you need to:
1. Visit the official State portal (such as the State e-District portal or department website).
2. Create a citizen login account using your Aadhaar or Mobile number.
3. Select **'Apply for Services'** and click on **'${sName}'**.
4. Fill in your personal details, parentage, age, and permanent address exactly as they appear on your Aadhaar card.
5. Verify all inputs before saving the draft form.

*Please confirm when you are ready. Reply with **'Next'** or **'Ready'** to proceed to Step 3: Document Upload and Fees.*

You may also ask:
• View Official Portal Link
• Standard Fees
• Required Documents

Would you like help with:
• Checking eligibility?
• Required documents?
• Applying online?
• Tracking application status?
• Finding the nearest government office?`;
    } else if (lastBotStep === 2) {
      return `### 📋 Guided Application Mode for ${sName} — Step 3 of 4

**Step 3: Document Upload and Fee Payment**

We are halfway there! In this step, you will:
1. Scan your required documents clearly using a mobile scanner. Make sure file sizes are under **500 KB** (standard format: PDF or JPEG).
2. Upload the documents under their respective fields in the portal.
3. Review your complete application preview carefully.
4. Pay the nominal processing fee (typically **₹10 - ₹50**) securely online using UPI, Net Banking, or Debit Card.
5. Click **'Submit'** to finalize the application.

*Once submitted, reply with **'Next'** or **'Ready'** to proceed to the final Step 4: Tracking and Download.*

You may also ask:
• How to Compress Files
• Offline Office Option
• Typical Office Hours

Would you like help with:
• Checking eligibility?
• Required documents?
• Applying online?
• Tracking application status?
• Finding the nearest government office?`;
    } else if (lastBotStep === 3) {
      return `### 📋 Guided Application Mode for ${sName} — Step 4 of 4

**Step 4: Tracking & Digital Download**

Excellent job! Your application has been submitted. Here is your final guidance:
1. **Download the Acknowledgement Slip:** Save the PDF receipt that displays your unique **Application Reference Number**.
2. **Track Online Status:** Visit the same portal, click **'Track Application'**, and enter your Reference Number to check real-time progress.
3. **Approval:** The Sub-Divisional Magistrate (SDM) or concerned Registrar will digitally sign and approve the certificate within **7 to 15 working days**.
4. **Download Certificate:** You will receive an SMS containing a download link. Alternatively, log in to the portal or check your **DigiLocker account** to fetch the digitally signed valid copy.

*You have successfully completed the guided application process! If you need help with other services, just let me know.*

You may also ask:
• Track Application Status
• Link to DigiLocker
• Raise a Grievance

Would you like help with:
• Checking eligibility?
• Required documents?
• Applying online?
• Tracking application status?
• Finding the nearest government office?`;
    }
  }

  // If starting Guided Mode
  if (isGuidedRequest) {
    // Detect what service they want to apply for
    let serviceMatch = "Income Certificate";
    if (msg.includes("caste")) serviceMatch = "Caste Certificate";
    else if (msg.includes("birth")) serviceMatch = "Birth Certificate";
    else if (msg.includes("death")) serviceMatch = "Death Certificate";
    else if (msg.includes("domicile") || msg.includes("residence")) serviceMatch = "Domicile Certificate";
    else if (msg.includes("marriage")) serviceMatch = "Marriage Certificate";
    else if (msg.includes("kisan") || msg.includes("farmer")) serviceMatch = "PM Kisan";
    else if (msg.includes("ration")) serviceMatch = "Ration Card";
    else if (msg.includes("ayushman") || msg.includes("pmjay") || msg.includes("health")) serviceMatch = "Ayushman Card";
    else if (msg.includes("voter")) serviceMatch = "Voter ID";
    else if (msg.includes("license") || msg.includes("licence") || msg.includes("driving")) serviceMatch = "Driving Licence";
    else if (msg.includes("pension")) serviceMatch = "Pension (Old Age/Widow)";
    else if (msg.includes("scholarship")) serviceMatch = "Scholarship";

    return `### 📋 Guided Application Mode for ${serviceMatch} — Step 1 of 4

I have switched to **Guided Application Mode** to assist you step-by-step. Let's make sure we complete this successfully!

**Step 1: Collect Required Documents**
Please ensure you have soft copies (photographs/scans) of the following documents ready on your device:
- **Required Documents:**
  - Aadhaar Card ✓ (Identity & Address Proof)
  - Passport-size Photograph ✓
  - Supporting Certificate (e.g., Hospital Report, Income Certificate, Caste Proof) ✓
- **Optional Documents:**
  - Land records or Bank statement
  - Ration Card

*Please confirm once you have collected these. Reply with **'Ready'** or **'Next'** to proceed to Step 2: Filling the Online Form.*

You may also ask:
• View Full Document List
• Standard Fees
• Check Eligibility

Would you like help with:
• Checking eligibility?
• Required documents?
• Applying online?
• Tracking application status?
• Finding the nearest government office?`;
  }

  // 3. Compare Schemes (Rule 15)
  if (msg.includes("compare") || msg.includes("which is better") || msg.includes("better scheme") || msg.includes("scheme comparison") || msg.includes("versus") || msg.includes("vs")) {
    return `### 📊 COMPARISON OF PRIMARY GOVERNMENT SCHEMES

If you are wondering which scheme fits your situation better, here is a detailed, structured comparison of some primary national assistance schemes:

| Scheme Name | Purpose | Eligibility | Benefits | Application Mode | Processing Time | Department | Recommendation |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Ayushman Bharat (PM-JAY)** | Health Insurance / Cashless Hospitalization | Active BPL Ration Card, SECC-2011 entry, or weak financial background | Cashless hospital medical cover up to ₹5 Lakhs per family annually | Online via self-portal, Common Service Centres (CSC), or hospital helpdesks | Instant (upon biometric Aadhaar verification) | National Health Authority (NHA) / Ministry of Health | **Highly Recommended** for all low-income families for emergency and planned medical surgeries. |
| **PM Kisan Samman Nidhi** | Direct Income Support for Farmers | Small and marginal farmer families with cultivable land holdings | ₹6,000 direct cash transfer per year (divided in 3 installments of ₹2,000) | Online self-registration on portal or through CSC kiosks | 15 - 30 Days (verified by state nodal officers) | Ministry of Agriculture and Farmers Welfare | **Highly Recommended** for any farmer who owns cultivable land in India. |
| **State Social Security Pensions** | Social Security / Monthly Cash Pension | Senior Citizens (Age 60+), Widows, or Disabled individuals with low income | ₹500 to ₹3,000 monthly cash pension directly in bank account | Online on state e-District / Social Welfare portals or block offices | 30 - 45 Days | State Social Welfare Departments | **Recommended** for eligible senior citizens and widows who do not have any other stable source of income. |

*Note: The actual availability of benefits and state-specific matching funds might vary. The eligibility is strictly cross-verified with Aadhaar databases.*

You may also ask:
• Track Pension Status
• Register on PM Kisan
• Search Ayushman Hospital

Would you like help with:
• Checking eligibility?
• Required documents?
• Applying online?
• Tracking application status?
• Finding the nearest government office?`;
  }

  // 4. Tracker & Status Tracking (Rule 18)
  if (msg.includes("status") || msg.includes("track") || msg.includes("pending") || msg.includes("check application") || msg.includes("delay") || msg.includes("not approved") || msg.includes("where is my")) {
    return `### 🔍 APPLICATION STATUS TRACKING & DELAY GUIDANCE

If your application for a certificate or scheme is currently pending or you want to track it, here is the complete official guidance:

#### 1. Typical Processing Times:
- **Income & Caste Certificates:** 7 to 15 working days.
- **Domicile & Birth Certificates:** 10 to 15 working days.
- **Social Security Pensions:** 30 to 45 working days.

#### 2. Common Reasons for Delay:
- **Mismatched spelling** in your name or parent's name between uploaded documents and the online form.
- **Blurry scans** or illegible photograph uploads of the required proofs.
- **Incomplete local field verification** by the Area Patwari / Lekhpal or local health worker.
- **Pending departmental backlogs** during high-volume periods (e.g., admission seasons for caste/income proofs).

#### 3. How to Check Status:
1. Log in to your respective state **e-District Portal** or department portal.
2. Click on the **'Track Application Status'** link.
3. Enter your unique **Application Reference Number / ID** and captcha.
4. The system will display the exact active desk, the name of the officer, and current status (e.g., 'Submitted', 'Under Review', 'Pending Local SDM Verification').

#### 4. How to Raise a Grievance & Escalation:
- **National Portal:** Log on to **pgportal.gov.in** (CPGRAMS) to file a direct grievance with the Central or State ministry.
- **State Helplines:** Most states have dedicated CM Helpline numbers (e.g., 1076 in Uttar Pradesh, 1905 in Himachal, 181 in Madhya Pradesh) where you can lodge a direct call complaint.
- **Escalation Department:** Revenue Inspector or Sub-Divisional Magistrate (SDM) of your locality.

You may also ask:
• Find CM Helpline Number
• File CPGRAMS Grievance
• Locate local SDM Office

Would you like help with:
• Checking eligibility?
• Required documents?
• Applying online?
• Tracking application status?
• Finding the nearest government office?`;
  }

  // 5. Eligibility checking (Rule 13)
  if (msg.includes("eligibility") || msg.includes("eligible") || msg.includes("can i get") || msg.includes("am i eligible")) {
    // Detect service
    let sMatch = "Income Certificate";
    let extraExplanation = "";
    if (msg.includes("kisan") || msg.includes("farmer")) {
      sMatch = "PM Kisan Samman Nidhi";
      extraExplanation = "To be eligible, you must own cultivable land in your name, and you should not be an institutional landholder, a serving/retired government employee, or an income tax payer.";
    } else if (msg.includes("ayushman") || msg.includes("health")) {
      sMatch = "Ayushman Card";
      extraExplanation = "Eligible groups include families listed in SECC-2011 records, families having active BPL/Antyodaya ration cards, and specific low-income occupational groups.";
    } else if (msg.includes("pension")) {
      sMatch = "Old Age Pension";
      extraExplanation = "Eligible applicants must be 60 years or older, reside within the state, belong to the BPL category, or have an annual family income below ₹50,000 (limit varies by state).";
    } else {
      extraExplanation = "Eligibility is generally based on your State of Residence, Age, Caste/Category, Annual Family Income, and BPL status.";
    }

    return `### 🔍 ELIGIBILITY CHECKER: ${sMatch.toUpperCase()}

Based on the standard parameters followed under Indian government guidelines:

#### 📋 Eligibility Assessment:
- **Status:** **POSSIBLY ELIGIBLE** (Pending specific personal details)
- **Primary Eligibility Rules:**
  - **State of Residency:** Must be an ordinary resident of your respective state.
  - **Income Proof:** Family income should be verified below state-mandated caps.
  - **Details:** ${extraExplanation}

#### 📋 Information Needed to Confirm Your Eligibility:
To give you a definitive **'Eligible'** or **'Not Eligible'** status, please share:
1. **Your State of Residence**
2. **Your Age and Occupation**
3. **Your Annual Family Income** (or BPL card status)
4. **Your Caste Category** (General / OBC / SC / ST)

Once you share these details, I will instantly compute your final eligibility and state the precise reason.

You may also ask:
• Check State Income Limit
• BPL Card Benefits
• Required Documents

Would you like help with:
• Checking eligibility?
• Required documents?
• Applying online?
• Tracking application status?
• Finding the nearest government office?`;
  }

  // 6. Service Discovery (Rule 11) - Describing a problem instead of naming a service
  let selectedService = "";
  let selectionReason = "";

  if (msg.includes("proof of residence") || msg.includes("where do i live") || msg.includes("address proof certificate") || msg.includes("residential proof")) {
    selectedService = "Domicile Certificate";
    selectionReason = "You mentioned needing a proof of residence. I have selected the **Domicile Certificate** (also known as Residence Certificate) because it is the official legal document issued by the State Revenue Department to certify that an individual has been a permanent resident of a particular state/UT.";
  } else if (msg.includes("child born") || msg.includes("born yesterday") || msg.includes("baby born") || msg.includes("birth proof") || msg.includes("newborn")) {
    selectedService = "Birth Certificate";
    selectionReason = "You mentioned a newborn child. I have selected the **Birth Certificate** because it is the first official identity document issued by the Local Municipal Corporation or Gram Panchayat health desk to register the birth of an Indian citizen under the legal Registration of Births and Deaths Act, 1969.";
  } else if (msg.includes("lost my ration card") || msg.includes("lost ration") || msg.includes("stolen ration card") || msg.includes("missing ration card")) {
    selectedService = "Duplicate Ration Card";
    selectionReason = "You mentioned losing your ration card. I have selected the **Duplicate Ration Card application process** because it is the designated official channel provided by the State Food and Civil Supplies Department to restore your access to subsidized essential grains without having to register a brand new household account.";
  } else if (msg.includes("help for farming") || msg.includes("financial help for farming") || msg.includes("money for farming") || msg.includes("support for farmers") || msg.includes("kisan help")) {
    selectedService = "PM Kisan Samman Nidhi";
    selectionReason = "You mentioned needing farming assistance. I have selected **PM-KISAN Samman Nidhi** because it is the flagship Central Government direct cash transfer scheme that provides ₹6,000 per year directly to cultivable landholding farmers to support agriculture expenses.";
  }

  // Determine service details for matched services or specific matches
  let sKey = "income";
  if (selectedService) {
    if (selectedService === "Domicile Certificate") sKey = "domicile";
    else if (selectedService === "Birth Certificate") sKey = "birth";
    else if (selectedService === "Duplicate Ration Card") sKey = "ration";
    else if (selectedService === "PM Kisan Samman Nidhi") sKey = "pmkisan";
  } else {
    // Check keyword matching
    if (msg.includes("income")) { sKey = "income"; selectedService = "Income Certificate"; }
    else if (msg.includes("birth")) { sKey = "birth"; selectedService = "Birth Certificate"; }
    else if (msg.includes("death")) { sKey = "death"; selectedService = "Death Certificate"; }
    else if (msg.includes("caste")) { sKey = "caste"; selectedService = "Caste Certificate"; }
    else if (msg.includes("domicile") || msg.includes("residence")) { sKey = "domicile"; selectedService = "Domicile Certificate"; }
    else if (msg.includes("marriage")) { sKey = "marriage"; selectedService = "Marriage Certificate"; }
    else if (msg.includes("kisan") || msg.includes("farmer")) { sKey = "pmkisan"; selectedService = "PM Kisan Samman Nidhi"; }
    else if (msg.includes("ration")) { sKey = "ration"; selectedService = "Ration Card"; }
    else if (msg.includes("ayushman") || msg.includes("pmjay") || msg.includes("health")) { sKey = "ayushman"; selectedService = "Ayushman Card (PM-JAY)"; }
    else if (msg.includes("voter")) { sKey = "voter"; selectedService = "Voter ID Card"; }
    else if (msg.includes("driving") || msg.includes("license") || msg.includes("licence") || msg.includes("rto")) { sKey = "driving"; selectedService = "Driving Licence"; }
    else if (msg.includes("pension")) { sKey = "pension"; selectedService = "Social Security Pension (Old Age/Widow)"; }
    else if (msg.includes("scholarship")) { sKey = "scholarship"; selectedService = "National / State Scholarship"; }
    else {
      // General fallback
      sKey = "income";
      selectedService = "Income Certificate";
    }
  }

  // Resolve official portal based on service & state
  let resolvedServiceId = "income-certificate";
  if (sKey === "income") resolvedServiceId = "income-certificate";
  else if (sKey === "birth") resolvedServiceId = "birth-certificate";
  else if (sKey === "death") resolvedServiceId = "death-certificate";
  else if (sKey === "caste") resolvedServiceId = "caste-certificate";
  else if (sKey === "domicile") resolvedServiceId = "domicile-certificate";
  else if (sKey === "ration") resolvedServiceId = "ration-card";
  else if (sKey === "pension") resolvedServiceId = "old-age-pension";
  else if (sKey === "scholarship") resolvedServiceId = "scholarship";
  else if (sKey === "ayushman") resolvedServiceId = "ayushman-bharat";
  else if (sKey === "pmkisan") resolvedServiceId = "pm-kisan";

  let resolvedStateId = "national";
  if (detectedState) {
    const dsLower = detectedState.toLowerCase();
    if (dsLower === "delhi") resolvedStateId = "delhi";
    else if (dsLower === "uttar pradesh" || dsLower === "up") resolvedStateId = "up";
    else if (dsLower === "maharashtra") resolvedStateId = "maharashtra";
    else if (dsLower === "karnataka") resolvedStateId = "karnataka";
    else if (dsLower === "bihar") resolvedStateId = "bihar";
    else if (dsLower === "rajasthan") resolvedStateId = "rajasthan";
  }

  const resolvedPortal = getPortalForServiceAndState(resolvedServiceId, resolvedStateId);

  // Generate Service Specific Response Block
  let overview = "";
  let eligibility = "";
  let reqDocs = "";
  let optDocs = "";
  let addDocs = "";
  let process = "";
  let fees = "";
  let procTime = "";
  let notes = "";
  let dept = "";
  let statePortalUrl = "india.gov.in";

  if (sKey === "income") {
    overview = "The Income Certificate is an official legal document issued by state governments certifying the annual family income of a citizen from all sources.";
    eligibility = "- Must be a citizen of India residing in the respective state.\\n- Family income must not exceed the specified threshold for specific scheme benefits.\\n- Must possess valid residence and identity proofs.";
    reqDocs = "- Aadhaar Card ✓\\n- Identity Proof (Voter ID, Pan Card) ✓\\n- Proof of Income (Salary Slip, Form 16, or ITR) ✓\\n- Copy of Ration Card ✓";
    optDocs = "- Electricity or water utility bills\\n- Land possession certificate";
    addDocs = "- Self-Declaration Certificate (notarized or self-signed)";
    process = "1. Visit the official **State e-District Portal**.\\n2. Click on Citizen Registration & Login.\\n3. Navigate to 'Apply Online' and select 'Revenue Services' -> 'Income Certificate'.\\n4. Fill in the personal details, income sources, and salary details.\\n5. Upload your scanned Aadhaar, salary slip, and photo (under 500KB, PDF/JPEG).\\n6. Pay the nominal service fee (₹10-20) online.\\n7. Print the acknowledgement receipt containing your tracking ID.";
    fees = "₹10 to ₹30 (Nominal state e-district service fee).";
    procTime = "7 to 15 working days.";
    notes = "- Valid for exactly 1 financial year. Remember to renew after March 31st each year.\\n- Declare income from all sources honestly to avoid legal penalties.";
    dept = "Revenue Department (Tehsildar / Sub-Divisional Magistrate).";
    statePortalUrl = "State e-District Portal";
  } else if (sKey === "birth") {
    overview = "A Birth Certificate is the most essential legal registration document certifying the birth of a child, registered under the Registration of Births and Deaths Act, 1969.";
    eligibility = "- Born in India.\\n- Registration must ideally be completed within 21 days of birth at the birth location.";
    reqDocs = "- Hospital Birth Report / Discharge Slip ✓\\n- Parents' Aadhaar Cards ✓\\n- Address Proof of Parents (Ration Card, Voter ID) ✓\\n- Joint Photo of Parents ✓";
    optDocs = "- Marriage certificate of parents";
    addDocs = "- Delayed Birth Registration Affidavit (if applying after 21 days)";
    process = "1. Visit the local **Municipal Corporation / e-District portal** or Gram Panchayat office.\\n2. Fill out the birth registration form.\\n3. Upload the Hospital Birth Report and parents' Aadhaar cards.\\n4. Submit the online application.\\n5. If filed within 21 days, the registry is free and certificate will be available to download. If delayed, pay a late fee and submit a local magistrate order.";
    fees = "Free (if registered within 21 days). Late registration fee varies from ₹5 to ₹50.";
    procTime = "5 to 10 working days.";
    notes = "- Always double check the spelling of the child's and parents' names before final submission.\\n- Digital birth certificates can be verified and downloaded directly from DigiLocker.";
    dept = "Department of Health & Family Welfare / Local Municipality / Panchayat.";
    statePortalUrl = "State Municipal Portal";
  } else if (sKey === "death") {
    overview = "A Death Certificate is an official document issued by the government certifying the death of a citizen, vital for resolving land holdings and bank assets.";
    eligibility = "- Deceased must have passed away within the state jurisdiction.\\n- Relatives / hospital authorities must register within 21 days.";
    reqDocs = "- Hospital Death Report or Cremation/Burial Receipt ✓\\n- Aadhaar Card of the Deceased ✓\\n- Aadhaar Card of the Applicant ✓\\n- Address Proof of Deceased ✓";
    optDocs = "- Hospital discharge certificate";
    addDocs = "- Delayed Death Registration Affidavit (if applying after 21 days)";
    process = "1. Visit the official **State Municipal Corporation or Gram Panchayat e-service portal**.\\n2. Navigate to Death Registration.\\n3. Fill in the deceased details, date, time, and cause of death.\\n4. Upload the hospital death report or cremation receipt along with the deceased's Aadhaar.\\n5. Submit form. Once approved, download digitally signed certificate.";
    fees = "Free (if registered within 21 days). Nominal late registration fee applies after 21 days.";
    procTime = "5 to 7 working days.";
    dept = "Local Municipal Registrar / Panchayat Health Office.";
    statePortalUrl = "Local Municipal Portal";
  } else if (sKey === "caste") {
    overview = "A Caste Certificate is a crucial legal proof verifying a citizen's category (SC / ST / OBC) under the reservation provisions of the Constitution of India.";
    eligibility = "- Permanent resident of the state.\\n- Must belong to a caste listed in the state or central SC/ST/OBC gazette.";
    reqDocs = "- Aadhaar Card ✓\\n- Ancestor's Caste Certificate or land records showing caste ✓\\n- School Leaving Certificate / Transfer Certificate (TC) ✓\\n- Residence Proof (Voter ID, Utility Bills) ✓";
    optDocs = "- Community Certificate from local corporator or Sarpanch";
    addDocs = "- Self-Declaration affidavit of Caste status";
    process = "1. Go to your state's official **e-District Portal**.\\n2. Log in and select 'Revenue Services' -> 'Caste Certificate'.\\n3. Fill in ancestral details and select SC, ST, or OBC.\\n4. Upload scanned copies of family caste certificates or historical land registry showing caste.\\n5. Submit and pay the service charge (₹15-30).\\n6. Area Patwari will perform physical verification before the SDM approves it.";
    fees = "₹15 to ₹40.";
    procTime = "15 to 30 working days.";
    notes = "- OBC candidates must specify if they belong to Creamy or Non-Creamy Layer (requires submitting Income proof of last 3 years).";
    dept = "Revenue Department (Tehsildar office).";
    statePortalUrl = "State e-District Portal";
  } else if (sKey === "domicile") {
    overview = "A Domicile Certificate (Residence Certificate) verifies that an individual is a permanent resident of a specific state or Union Territory in India.";
    eligibility = "- Resident of the state for a minimum of 10 to 15 years continuously (criteria varies by state).\\n- Or owned permanent property or completed schooling/education in the state.";
    reqDocs = "- Aadhaar Card ✓\\n- Proof of continuous stay for 10-15 years (School certificates, Voter list entries, old Rent deeds, or Land registry) ✓\\n- Ration Card or Voter ID ✓\\n- Passport-size Photograph ✓";
    optDocs = "- Birth Certificate of applicant\\n- Parent's Domicile Certificate";
    addDocs = "- Self-signed affidavit declaring residency duration";
    process = "1. Open your state's **e-District Portal**.\\n2. Create a profile and select 'Apply for Domicile Certificate'.\\n3. Complete the form details showing dates of residence.\\n4. Upload age proof, Aadhaar, and continuous residence proofs (e.g. school marksheet from 10 years ago).\\n5. Submit and pay online.\\n6. Local revenue authorities (Lekhpal/Patwari) will verify your address before SDM signs it.";
    fees = "₹10 to ₹50.";
    procTime = "15 to 20 working days.";
    dept = "Revenue Department (Tehsildar / District Magistrate).";
    statePortalUrl = "State eDistrict Portal";
  } else if (sKey === "marriage") {
    overview = "A Marriage Certificate is the official legal proof of marriage registered under the Hindu Marriage Act, 1955 or Special Marriage Act, 1954.";
    eligibility = "- Bride age must be 18+ and Groom age must be 21+.\\n- At least one spouse must be a resident of the area where marriage is being registered.";
    reqDocs = "- Aadhaar Card of Bride and Groom ✓\\n- Wedding Invitation Card ✓\\n- Joint Wedding Photograph ✓\\n- Age proof of both spouses (Class 10 Marksheet / Birth Certificate) ✓\\n- Aadhaar Card of 3 Witnesses ✓";
    optDocs = "- Temple/Church receipt of wedding ceremony";
    addDocs = "- Joint Marriage Affidavit with spouse";
    process = "1. Log on to your **State Municipal or Sub-Registrar Office (SRO) portal**.\\n2. Choose 'Marriage Registration' and enter details of bride, groom, and witnesses.\\n3. Book an physical appointment slot at the SRO office.\\n4. Pay the registration fee online.\\n5. Visit the RSO office on the appointed date along with the spouse and 3 witnesses carrying original documents.\\n6. Registrar registers and prints the certificate.";
    fees = "₹100 to ₹500 (increases under Special Marriage Act).";
    procTime = "15 to 30 working days. (Special Marriage requires a mandatory 30-day public notice).";
    dept = "Registration & Stamp Department / Registrar of Marriages.";
    statePortalUrl = "State Revenue Stamp SRO Portal";
  } else if (sKey === "pmkisan") {
    overview = "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN) is a Central Sector Scheme providing direct income support of ₹6,000 per year in three equal installments of ₹2,000 to all landholding farmer families across India.";
    eligibility = "- Small and marginal farmers with cultivable land holdings in their name.\\n- Exclusions: Serving/retired government employees, institutional landholders, professionals (doctors, engineers), and income tax payers.";
    reqDocs = "- Land Ownership Records (Khatauni / Patta) ✓\\n- Aadhaar Card ✓\\n- Bank Account Passbook (for DBT payment) ✓\\n- Active Mobile Number linked to Aadhaar ✓";
    optDocs = "- Identity proof of other family members";
    process = "1. Visit the official Central Portal: **pmkisan.gov.in**.\\n2. Click on the **'New Farmer Registration'** card.\\n3. Enter your Aadhaar, Mobile, and Select State. Request OTP.\\n4. Enter personal details and upload the scanned land registry (Khatauni).\\n5. Enter your bank IFSC and Account number carefully.\\n6. Click Submit. The district agriculture officer and state nodal officer will verify and approve.";
    fees = "Free.";
    procTime = "15 to 30 working days.";
    dept = "Ministry of Agriculture and Farmers Welfare.";
    statePortalUrl = "pmkisan.gov.in";
  } else if (sKey === "ration") {
    overview = "A Ration Card is an official state-issued document enabling eligible households to purchase essential food grains and fuel at highly subsidized rates under the Public Distribution System (PDS).";
    eligibility = "- Citizen of India residing in the state.\\n- Divided into categories: APL (Above Poverty Line), BPL (Below Poverty Line), or AAY (Antyodaya Anna Yojana for poorest households) based on family income.";
    reqDocs = "- Aadhaar Card of all family members ✓\\n- Family Group Photograph ✓\\n- Income Certificate of head of family ✓\\n- Proof of Residence (Voter ID, Utility Bills) ✓";
    optDocs = "- Electricity bill\\n- LPG Gas connection receipt";
    process = "1. Visit your **State Food, Civil Supplies & Consumer Affairs portal**.\\n2. Navigate to 'Apply for New Ration Card'.\\n3. Fill in details of the head of family and enter individual Aadhaar numbers of all family members.\\n4. Select your income category and upload income proof, photos, and address proof.\\n5. Submit application and download tracking ID. Food Inspector performs physical inspection before card is dispatched.";
    fees = "₹5 to ₹45.";
    procTime = "15 to 30 working days.";
    dept = "Department of Food and Civil Supplies.";
    statePortalUrl = "State Food Portal";
  } else if (sKey === "ayushman") {
    overview = "Ayushman Bharat PM-JAY is the world's largest health assurance scheme providing cashless secondary and tertiary hospitalization cover of up to ₹5 Lakhs per family per year to low-income households.";
    eligibility = "- Identified vulnerable households as per SECC-2011 census data.\\n- Families with active BPL Ration Cards / Antyodaya Cards.";
    reqDocs = "- Aadhaar Card ✓\\n- Active Ration Card (NFSA) ✓\\n- Mobile Number ✓";
    optDocs = "- SECC-2011 listing letter";
    process = "1. Go to the official portal: **beneficiary.nha.gov.in**.\\n2. Enter your mobile number, verify OTP, and login.\\n3. Search for your family name by entering State, Scheme (PM-JAY), District, and search parameter (e.g. Aadhaar or Family ID).\\n4. If your family is listed, click 'Action' -> 'e-KYC'.\\n5. Verify Aadhaar OTP and complete facial/fingerprint scan at any Common Service Centre (CSC) or hospital helpdesk.\\n6. Instantly download your golden Ayushman Card.";
    fees = "Free.";
    procTime = "Instant (upon successful Aadhaar OTP verification).";
    dept = "National Health Authority (NHA) / Ministry of Health and Family Welfare.";
    statePortalUrl = "beneficiary.nha.gov.in";
  } else if (sKey === "voter") {
    overview = "The Voter ID Card (Elector Photo Identity Card - EPIC) is an identity and voting registration document issued by the Election Commission of India.";
    eligibility = "- Citizen of India.\\n- Must be 18 years of age or older on the qualifying eligibility date.\\n- Ordinary resident of the polling constituency.";
    reqDocs = "- Passport-size Photograph ✓\\n- Age Proof (Birth Certificate, Class 10 Certificate, or Aadhaar) ✓\\n- Address Proof (Voter ID of family member, Utility Bill, or Bank statement) ✓";
    process = "1. Go to the Voter Service Portal: **voterportal.eci.gov.in**.\\n2. Register and log in. Select **'Form 6'** (New Voter Registration).\\n3. Fill in your personal details, age, and address details.\\n4. Upload scanned passport photo, age proof, and address proof.\\n5. Click submit. The Booth Level Officer (BLO) will conduct an address verification visit, and the physical card will be sent to your home via Speed Post.";
    fees = "Free.";
    procTime = "15 to 30 working days.";
    dept = "Election Commission of India (ECI).";
    statePortalUrl = "voterportal.eci.gov.in";
  } else if (sKey === "driving") {
    overview = "A Driving Licence is an official document issued by regional transport offices permitting a citizen to operate motor vehicles on public roads.";
    eligibility = "- Age >= 16 (for gearless motorcycle up to 50cc), Age >= 18 (for standard light motor vehicle LMV with gear), Age >= 20 (for transport/commercial).\\n- Must hold a Learner's Licence first for at least 30 days.";
    reqDocs = "- Learner's Licence ✓\\n- Address Proof ✓\\n- Age Proof ✓\\n- Physical Fitness Declaration (Form 1) or Medical Certificate (Form 1A for commercial) ✓\\n- Passport-size Photographs ✓";
    process = "1. Visit the Sarathi Parivahan portal: **sarathi.parivahan.gov.in**.\\n2. Select your state, click 'Apply for Learner's Licence (LL)' and pass the online test.\\n3. After holding LL for at least 30 days, click **'Apply for Driving Licence (DL)'** on the same portal.\\n4. Complete the form and upload your LL, address and age proof.\\n5. Book a driving test appointment slot online and pay the fee.\\n6. Visit the local RTO office on the test day and clear the driving test under the RTO inspector.\\n7. DL is sent via Speed Post.";
    fees = "₹200 (Learner's Licence) + ₹700 to ₹1000 (Permanent DL & Test Fees).";
    procTime = "15 to 30 days after clearing the driving test.";
    dept = "Ministry of Road Transport and Highways (RTO - Regional Transport Office).";
    statePortalUrl = "sarathi.parivahan.gov.in";
  } else if (sKey === "pension") {
    overview = "Social Security Pensions (Old Age / Widow Pension) provide monthly financial welfare assistance to senior citizens and widows from economically weaker sections.";
    eligibility = "- Age >= 60 for Old Age Pension, or Widowed spouse for Widow Pension.\\n- Living below the poverty line (BPL) or having family income below the state-designated limit.";
    reqDocs = "- Age Proof (Aadhaar, Class 10 certificate) ✓\\n- Income Certificate or BPL Card ✓\\n- Aadhaar Card ✓\\n- Bank Account Passbook (linked with Aadhaar) ✓\\n- Death Certificate of husband (for Widow Pension) ✓";
    process = "1. Go to your state's social security or **e-District Portal**.\\n2. Select 'Apply for Pension Scheme' (Old Age / Widow).\\n3. Fill in personal details, bank IFSC, and account number for direct bank transfers (DBT).\\n4. Upload age, income, Aadhaar, and photo.\\n5. Submit. The Block Development Officer (BDO) or Gram Panchayat verifies your residency and poverty status before releasing disbursements.";
    fees = "Free.";
    procTime = "30 to 45 working days.";
    dept = "State Social Welfare Department.";
    statePortalUrl = "State Pension / Social Welfare Portal";
  } else if (sKey === "scholarship") {
    overview = "Government scholarships provide post-matric or pre-matric educational financial assistance to meritorious students belonging to SC, ST, OBC, minority, or economically weaker sections.";
    eligibility = "- Student pursuing education in a recognized school/college/university.\\n- Minimum 50% marks in previous examinations, and annual family income within designated scholarship caps.";
    reqDocs = "- Previous Year Marksheet ✓\\n- Income Certificate ✓\\n- Caste Certificate (if applicable) ✓\\n- Aadhaar Card ✓\\n- Fee Receipt / Admission Proof ✓\\n- Bank Account Passbook (for DBT) ✓";
    process = "1. Go to the official **National Scholarship Portal (scholarships.gov.in)** or State Scholarship Portal.\\n2. Click on New Registration and complete your profile.\\n3. Enter your current academic course, family income, and caste details.\\n4. System matches and displays eligible schemes (e.g. Post-Matric Scholarship).\\n5. Fill form and upload previous marksheet, income proof, and fee receipt.\\n6. Submit. Educational institute nodal officer verifies marksheet, followed by state-level approval.";
    fees = "Free.";
    procTime = "30 to 60 working days (verified and released in cycles).";
    dept = "Ministry of Minority Affairs / Social Justice & Empowerment / State Welfare.";
    statePortalUrl = "scholarships.gov.in";
  }

  let stateWarning = "";
  if (!detectedState) {
    stateWarning = `*Please Note: Some rules, fees, required documents, processing time, and official portals may vary by state. The following is the standard process followed in most Indian states.*\\n\\n`;
  } else {
    stateWarning = `*Providing standard process details customized for the state of **${detectedState}** (some processing times or local fees may vary slightly):*\\n\\n`;
  }

  // Build full response text matching Rule 3 formatting perfectly!
  let responseText = ``;
  if (selectedService && selectionReason) {
    responseText += `### 🔍 SERVICE DISCOVERY
${selectionReason}

`;
  }

  responseText += `${stateWarning}## Service Overview
${overview}

## Eligibility
${eligibility}

## Required Documents
- **Required Documents:**
${reqDocs}
- **Optional Documents:**
${optDocs || "  - None standard"}
- **Additional Documents (if applicable):**
${addDocs || "  - Not applicable for standard applications"}

## Application Process
${process}

## Fees
${fees}

## Processing Time
${procTime}

## Important Notes
${notes || "- Make sure all information matches your Aadhaar database.\\n- Keep your application ID safe for tracking."}

## Official Department
${dept}

*Official Portal: You can apply online at the official website: **${resolvedPortal.name}** (${resolvedPortal.url.replace("https://", "").replace("http://", "")}). [Go to Official Portal](${resolvedPortal.url})*`;

  if (!detectedState) {
    responseText += `\n\n📍 **Want state-specific information?**

Select your state from the State dropdown above, or simply tell me your state (for example: Uttar Pradesh, Maharashtra, Karnataka, Bihar, etc.).

I will then provide:
• State-specific eligibility
• Required documents
• Exact fees
• Processing time
• Official government portal
• Department details
• State-specific application process`;
  }

  responseText += `\n\nYou may also ask:
• Check Eligibility
• Required Documents
• Apply Online

Would you like help with:
• Checking eligibility?
• Required documents?
• Applying online?
• Tracking application status?
• Finding the nearest government office?`;

  return responseText;
}

app.post("/api/chat", async (req, res) => {
  const { message, history, state } = req.body;
  try {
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

    let customSystemInstruction = SYSTEM_INSTRUCTION;
    if (state && state !== "national" && state !== "All India" && state !== "all_india") {
      const stateObj = STATE_OPTIONS.find(st => st.id === state || st.id.toLowerCase() === (state || "").toLowerCase());
      const stateName = stateObj ? stateObj.name.en : state;
      customSystemInstruction += `\n\nCRITICAL CONTEXT: The user has selected the state of "${stateName}". You MUST use "${stateName}" as the primary context. Provide state-specific eligibility, documents, fees, processing time, department, official portal, and application process. Do NOT ask for the state again.`;
    } else {
      customSystemInstruction += `\n\nCRITICAL CONTEXT: No specific state is selected (Default = All India). Do NOT ask for the user's state at the beginning. First provide a complete answer using the standard procedure followed across most Indian states. Clearly mention that some rules, fees, required documents, processing time, and official portals may vary by state. Complete the entire response before requesting the user's state.
At the end of your response, you MUST display a friendly note exactly like:

📍 **Want state-specific information?**

Select your state from the State dropdown above, or simply tell me your state (for example: Uttar Pradesh, Maharashtra, Karnataka, Bihar, etc.).

I will then provide:
• State-specific eligibility
• Required documents
• Exact fees
• Processing time
• Official government portal
• Department details
• State-specific application process`;
    }

    const response = await generateContentWithFallback(ai, {
      contents: contents,
      config: {
        systemInstruction: customSystemInstruction,
        temperature: 0.1,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.log("[Seva Assistant Response] Serving highly detailed offline procedural guidelines.");
    try {
      // Fallback to our incredibly detailed localized offline expert generator
      const offlineText = getOfflineResponse(message || "", history || [], state);
      return res.json({ text: offlineText });
    } catch (fallbackErr) {
      console.error("Critical fallback failure:", fallbackErr);
      res.status(500).json({
        error: "An unexpected error occurred while communicating with the assistant."
      });
    }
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
