export interface ServiceInfo {
  id: string;
  name: string;
  purpose: string;
  documents: string[];
  steps: string[];
  processingTime?: string;
  importantNotes?: string;
  officialPortal: string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: string;
}

export interface TrackingStatusStep {
  title: string;
  description: string;
  date: string;
  isCompleted: boolean;
  isCurrent: boolean;
}

export interface TrackerRecord {
  applicationNumber: string;
  serviceName: string;
  applicantName: string;
  mobileNumber?: string;
  state: string;
  submissionDate: string;
  status: "Submitted" | "Under Review" | "Verification" | "Approved" | "Dispatched" | "Rejected";
  currentStepIndex: number;
  steps: TrackingStatusStep[];
}

export interface SavedHistoryRecord {
  id: string;
  type: "search" | "chat" | "service";
  title: string;
  subtitle: string;
  timestamp: string;
  details?: string;
}

export const INITIAL_TRACKING_RECORDS: TrackerRecord[] = [
  {
    applicationNumber: "IND-DL-83921-INC",
    serviceName: "Income Certificate",
    applicantName: "Rajesh Kumar",
    mobileNumber: "+91 98765-43210",
    state: "Delhi",
    submissionDate: "2026-07-01",
    status: "Approved",
    currentStepIndex: 3,
    steps: [
      { title: "Application Submitted", description: "Successfully registered and received at e-District portal", date: "2026-07-01 10:14 AM", isCompleted: true, isCurrent: false },
      { title: "Document Verification", description: "Aadhaar validation and income proof crosscheck with ITR database", date: "2026-07-03 04:30 PM", isCompleted: true, isCurrent: false },
      { title: "Local SDM Verification", description: "In-person/virtual verification conducted by local revenue officer", date: "2026-07-08 02:15 PM", isCompleted: true, isCurrent: false },
      { title: "Certificate Approved & Issued", description: "Digitally signed by Sub-Divisional Magistrate (SDM)", date: "2026-07-12 11:00 AM", isCompleted: true, isCurrent: true }
    ]
  },
  {
    applicationNumber: "IND-UP-49204-BRT",
    serviceName: "Birth Certificate",
    applicantName: "Sunita Devi (Mother)",
    mobileNumber: "+91 91234-56789",
    state: "Uttar Pradesh",
    submissionDate: "2026-07-10",
    status: "Verification",
    currentStepIndex: 2,
    steps: [
      { title: "Application Received", description: "Application with Hospital Birth Report received", date: "2026-07-10 09:00 AM", isCompleted: true, isCurrent: false },
      { title: "Parents Aadhaar Verification", description: "Validation of identity proofs and permanent address details", date: "2026-07-12 11:45 AM", isCompleted: true, isCurrent: false },
      { title: "Municipal Registrar Check", description: "Registrar of Births & Deaths reviewing hospital logs", date: "Pending verification", isCompleted: false, isCurrent: true },
      { title: "Certificate Dispatch", description: "Generation of PDF and dispatch of physical copy", date: "Pending", isCompleted: false, isCurrent: false }
    ]
  },
  {
    applicationNumber: "IND-MH-10294-SCH",
    serviceName: "National Scholarship",
    applicantName: "Amit Patel",
    mobileNumber: "+91 88888-77777",
    state: "Maharashtra",
    submissionDate: "2026-07-15",
    status: "Under Review",
    currentStepIndex: 1,
    steps: [
      { title: "Online Registration Completed", description: "Registered on NSP Portal and generated application ID", date: "2026-07-15 03:22 PM", isCompleted: true, isCurrent: false },
      { title: "Institute Level Verification", description: "Nodal Officer at educational institution verifying marksheets", date: "In Progress", isCompleted: false, isCurrent: true },
      { title: "State Board Verification", description: "State welfare department verifying income status", date: "Awaiting preceding step", isCompleted: false, isCurrent: false },
      { title: "Fund Disbursement", description: "Direct Benefit Transfer (DBT) to student's bank account", date: "Awaiting allocation", isCompleted: false, isCurrent: false }
    ]
  }
];

export const INDIAN_SERVICES: ServiceInfo[] = [
  {
    id: "income-certificate",
    name: "Income Certificate",
    purpose: "Proof of annual family income.",
    documents: [
      "Aadhaar Card",
      "Address Proof (e.g., Voter ID, Passport, etc.)",
      "Passport-size Photo",
      "Identity Proof"
    ],
    steps: [
      "Visit State e-District Portal",
      "Login/Register on the platform",
      "Fill out the Income Certificate application form",
      "Upload the required documents (Aadhaar, address proof, photo)",
      "Submit the application and pay any applicable fees",
      "Download the acknowledgement receipt for future tracking"
    ],
    processingTime: "7-15 working days",
    officialPortal: "State e-District Portal (e.g., edistrict.delhigovt.nic.in)"
  },
  {
    id: "birth-certificate",
    name: "Birth Certificate",
    purpose: "Official proof of birth.",
    documents: [
      "Hospital Birth Report / Discharge Slip",
      "Parents' Aadhaar Card",
      "Address Proof of Parents"
    ],
    steps: [
      "Visit your local Municipal Corporation Office or State e-District Portal",
      "Fill out the Birth Registration / Certificate application form",
      "Upload/Attach the required documents (hospital report, parents' ID & address proof)",
      "Submit the application",
      "Receive the birth certificate upon verification"
    ],
    processingTime: "Varies by State / Municipality",
    officialPortal: "Local Municipal Corporation Portal or State e-District Portal"
  },
  {
    id: "death-certificate",
    name: "Death Certificate",
    purpose: "Official proof of death.",
    documents: [
      "Hospital Death Certificate / Medical Report",
      "Aadhaar Card of the Deceased",
      "Address Proof of the Applicant"
    ],
    steps: [
      "Visit your local Municipality or Panchayat Office",
      "Fill out the Death Registration application form",
      "Upload/Attach required documents (hospital certificate, deceased ID)",
      "Submit the application to get the official certificate"
    ],
    processingTime: "Varies by State / Municipality",
    officialPortal: "Local Municipal Corporation Portal or Registrar Office"
  },
  {
    id: "caste-certificate",
    name: "Caste Certificate",
    purpose: "Official proof of belonging to a specific caste (SC/ST/OBC) to claim benefits.",
    documents: [
      "Aadhaar Card",
      "Residence Proof / Domicile Certificate",
      "Passport-size Photograph",
      "Existing Caste Proof of a family member (if available)"
    ],
    steps: [
      "Visit State e-District Portal",
      "Fill out the Caste Certificate application form",
      "Upload the required documents (Aadhaar, residence proof, existing caste proof)",
      "Submit the application for field verification by the local authority"
    ],
    processingTime: "Varies by State (typically 15-30 days)",
    officialPortal: "State e-District Portal"
  },
  {
    id: "domicile-certificate",
    name: "Domicile Certificate",
    purpose: "Official proof of residence in a particular state or union territory.",
    documents: [
      "Aadhaar Card",
      "Residence Proof (e.g., Voter ID, Passport)",
      "Electricity Bill / Rent Agreement",
      "Passport-size Photograph"
    ],
    steps: [
      "Visit State e-District Portal",
      "Fill out the Domicile/Residence Certificate form",
      "Upload the required documents (Aadhaar, electricity bill, photo)",
      "Submit the application"
    ],
    processingTime: "Varies by State (typically 10-20 days)",
    officialPortal: "State e-District Portal"
  },
  {
    id: "ration-card",
    name: "Ration Card",
    purpose: "Official document to purchase subsidized foodgrains and proof of identity/residence.",
    documents: [
      "Aadhaar Cards of all family members",
      "Address Proof (Electricity Bill, Rent Agreement)",
      "Family Photograph",
      "Income Details / Certificate"
    ],
    steps: [
      "Visit State Food & Civil Supplies Department Portal",
      "Apply online for a new Ration Card / Add Member",
      "Upload the required documents (Aadhaar, photo, income details)",
      "Submit the application for physical verification"
    ],
    processingTime: "Varies by State (typically 15-30 days)",
    officialPortal: "State Food & Civil Supplies Department Portal"
  },
  {
    id: "old-age-pension",
    name: "Old Age Pension",
    purpose: "Financial assistance (social security) for eligible senior citizens.",
    documents: [
      "Aadhaar Card",
      "Age Proof (Birth Certificate or School Leaving Certificate)",
      "Bank Account Passbook (with IFSC code)",
      "Income Certificate"
    ],
    steps: [
      "Visit State Social Welfare Portal",
      "Fill out the Old Age Pension scheme application form",
      "Upload/Attach required documents (Aadhaar, age proof, bank passbook, income certificate)",
      "Submit the application for local Block/Panchayat level verification"
    ],
    processingTime: "Varies by State (typically 30-45 days)",
    officialPortal: "State Social Welfare Department Portal"
  },
  {
    id: "scholarship",
    name: "Scholarship",
    purpose: "Financial support schemes for eligible meritorious and underprivileged students.",
    documents: [
      "Aadhaar Card",
      "Income Certificate of Parents",
      "Previous Class Marksheet / Academic Records",
      "Bank Account Passbook",
      "Fee Receipt / Fee Structure of current course"
    ],
    steps: [
      "Visit the National Scholarship Portal (NSP)",
      "Register as a new student to get login credentials",
      "Fill out the relevant Scholarship application form",
      "Upload the required documents",
      "Submit the application and track the status"
    ],
    processingTime: "Varies according to the scholarship scheme",
    officialPortal: "National Scholarship Portal (scholarships.gov.in)"
  },
  {
    id: "ayushman-bharat",
    name: "Ayushman Bharat",
    purpose: "Free health insurance cover of up to ₹5 Lakh per family per year for secondary and tertiary care hospitalization.",
    documents: [
      "Aadhaar Card",
      "Active Mobile Number",
      "Family Identification Document (e.g. Ration Card, PM Letter)"
    ],
    steps: [
      "Visit PMJAY Portal or Nearest Ayushman Center/Common Service Center (CSC)",
      "Check eligibility using Ration Card number or registered mobile number",
      "Complete e-KYC (biometric verification or Aadhaar OTP)",
      "Download the Ayushman Golden Card"
    ],
    processingTime: "Instant / up to 3 days for card generation",
    officialPortal: "Pradhan Mantri Jan Arogya Yojana Portal (pmjay.gov.in)"
  },
  {
    id: "pm-kisan",
    name: "PM Kisan",
    purpose: "Income support of ₹6,000 per year in three equal installments to all landholding farmer families.",
    documents: [
      "Aadhaar Card",
      "Bank Account Passbook (linked with Aadhaar)",
      "Land Ownership Records / Land Mutation Copy (Khatauni)"
    ],
    steps: [
      "Visit the official PM-Kisan Portal",
      "Go to the 'Farmer Corner' and click 'New Farmer Registration'",
      "Enter Aadhaar and mobile details, and complete OTP verification",
      "Fill in personal, bank, and land record details, and submit documents"
    ],
    processingTime: "Varies based on state physical verification approvals",
    officialPortal: "PM-Kisan Samman Nidhi Portal (pmkisan.gov.in)"
  }
];

export const PRESET_PROMPTS = [
  { text: "Income Certificate documents list", lang: "en" },
  { text: "जन्म प्रमाण पत्र के लिए क्या चाहिए?", lang: "hi" },
  { text: "How to register on National Scholarship Portal?", lang: "en" },
  { text: "PM Kisan registration steps", lang: "en" },
  { text: "राशन कार्ड के लिए आवश्यक दस्तावेज", lang: "hi" }
];
