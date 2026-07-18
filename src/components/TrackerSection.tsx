import React, { useState, useEffect } from "react";
import { TrackerRecord, INITIAL_TRACKING_RECORDS, SavedHistoryRecord } from "../types";
import { TRANSLATIONS } from "../translations";
import { Search, Calendar, Landmark, CheckCircle2, Clock, AlertTriangle, Play, RefreshCw, PlusCircle, Trash2, Tag, ArrowRight, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface TrackerSectionProps {
  onNotify: (text: string, type: "success" | "info" | "warning") => void;
  language?: "en" | "hi" | "mr";
}

export default function TrackerSection({ onNotify, language = "en" }: TrackerSectionProps) {
  const t = TRANSLATIONS[language];

  const getLocalizedServiceName = (enName: string) => {
    if (language === "hi") {
      if (enName === "Income Certificate") return "आय प्रमाण पत्र";
      if (enName === "Birth Certificate") return "जन्म प्रमाण पत्र";
      if (enName === "Death Certificate") return "मृत्यु प्रमाण पत्र";
      if (enName === "Caste Certificate") return "जाति प्रमाण पत्र";
      if (enName === "Domicile Certificate") return "मूल निवास प्रमाण पत्र";
      if (enName === "Ration Card") return "राशन कार्ड";
      if (enName === "Old Age Pension" || enName === "Old Age Pension Card") return "वृद्धावस्था पेंशन";
      if (enName === "Scholarship") return "छात्रवृत्ति (स्कॉलरशिप)";
      if (enName === "Ayushman Bharat" || enName === "Ayushman Bharat Golden Card") return "आयुष्मान भारत";
      if (enName === "PM Kisan" || enName === "PM Kisan Samman Nidhi") return "पीएम किसान";
    }
    if (language === "mr") {
      if (enName === "Income Certificate") return "उत्पन्नाचा दाखला";
      if (enName === "Birth Certificate") return "जन्म दाखला";
      if (enName === "Death Certificate") return "मृत्यू दाखला";
      if (enName === "Caste Certificate") return "जातीचा दाखला";
      if (enName === "Domicile Certificate") return "डोमिसाइल प्रमाणपत्र";
      if (enName === "Ration Card") return "रेशन कार्ड";
      if (enName === "Old Age Pension" || enName === "Old Age Pension Card") return "वृद्धापकाळ पेन्शन";
      if (enName === "Scholarship") return "शिष्यवृत्ती (स्कॉलरशिप)";
      if (enName === "Ayushman Bharat" || enName === "Ayushman Bharat Golden Card") return "आयुष्मान भारत";
      if (enName === "PM Kisan" || enName === "PM Kisan Samman Nidhi") return "पीएम किसान";
    }
    return enName;
  };

  const getLocalizedStateName = (enState: string) => {
    if (language === "hi" || language === "mr") {
      if (enState === "Delhi") return "दिल्ली";
      if (enState === "Uttar Pradesh") return "उत्तर प्रदेश";
      if (enState === "Maharashtra") return "महाराष्ट्र";
      if (enState === "Karnataka") return "कर्नाटक";
      if (enState === "Bihar") return "बिहार";
      if (enState === "Rajasthan") return "राजस्थान";
    }
    return enState;
  };

  const getLocalizedStepTitle = (title: string) => {
    if (language === "hi") {
      const mapping: Record<string, string> = {
        "Application Submitted": "आवेदन जमा किया गया",
        "Document Verification": "दस्तावेज़ सत्यापन",
        "Local SDM Verification": "स्थानीय एसडीएम सत्यापन",
        "Certificate Approved & Issued": "प्रमाण पत्र स्वीकृत और जारी किया गया",
        "Application Received": "आवेदन प्राप्त हुआ",
        "Parents Aadhaar Verification": "माता-पिता आधार सत्यापन",
        "Municipal Registrar Check": "नगर रजिस्ट्रार जांच",
        "Certificate Dispatch": "प्रमाण पत्र प्रेषण",
        "Online Registration Completed": "ऑनलाइन पंजीकरण पूर्ण",
        "Institute Level Verification": "संस्थान स्तर का सत्यापन",
        "State Board Verification": "राज्य बोर्ड सत्यापन",
        "Fund Disbursement": "धन संवितरण"
      };
      return mapping[title] || title;
    }
    if (language === "mr") {
      const mapping: Record<string, string> = {
        "Application Submitted": "अर्ज सादर केला",
        "Document Verification": "कागदपत्र पडताळणी",
        "Local SDM Verification": "स्थानिक एसडीएम पडताळणी",
        "Certificate Approved & Issued": "प्रमाणपत्र मंजूर आणि जारी केले",
        "Application Received": "अर्ज प्राप्त झाला",
        "Parents Aadhaar Verification": "पालक आधार पडताळणी",
        "Municipal Registrar Check": "नगर नोंदणी अधिकारी तपासणी",
        "Certificate Dispatch": "प्रमाणपत्र वितरण",
        "Online Registration Completed": "ऑनलाइन नोंदणी पूर्ण",
        "Institute Level Verification": "संस्था पातळी पडताळणी",
        "State Board Verification": "राज्य मंडळ पडताळणी",
        "Fund Disbursement": "निधी वितरण"
      };
      return mapping[title] || title;
    }
    return title;
  };

  const getLocalizedStepDescription = (desc: string) => {
    if (language === "hi") {
      const mapping: Record<string, string> = {
        "Successfully registered and received at e-District portal": "ई-डिस्ट्रिक्ट पोर्टल पर सफलतापूर्वक पंजीकृत और प्राप्त हुआ",
        "Aadhaar validation and income proof crosscheck with ITR database": "आईटीआर डेटाबेस के साथ आधार सत्यापन और आय प्रमाण की जांच",
        "In-person/virtual verification conducted by local revenue officer": "स्थानीय राजस्व अधिकारी द्वारा इन-पर्सन/वर्चुअल सत्यापन",
        "Digitally signed by Sub-Divisional Magistrate (SDM)": "उप-मंडल मजिस्ट्रेट (एसडीएम) द्वारा डिजिटल रूप से हस्ताक्षरित",
        "Application with Hospital Birth Report received": "अस्पताल जन्म रिपोर्ट के साथ आवेदन प्राप्त हुआ",
        "Validation of identity proofs and permanent address details": "पहचान प्रमाणों और स्थायी पते के विवरण का सत्यापन",
        "Registrar of Births & Deaths reviewing hospital logs": "जन्म और मृत्यु रजिस्ट्रार अस्पताल के लॉग की समीक्षा कर रहे हैं",
        "Generation of PDF and dispatch of physical copy": "पीडीएफ का निर्माण और भौतिक प्रति का प्रेषण",
        "Registered on NSP Portal and generated application ID": "एनएसपी पोर्टल पर पंजीकृत और आवेदन आईडी जनरेट की गई",
        "Nodal Officer at educational institution verifying marksheets": "शैक्षणिक संस्थान में नोडल अधिकारी मार्कशीट का सत्यापन कर रहे हैं",
        "State welfare department verifying income status": "राज्य कल्याण विभाग आय की स्थिति का सत्यापन कर रहा है",
        "Direct Benefit Transfer (DBT) to student's bank account": "छात्र के बैंक खाते में प्रत्यक्ष लाभ अंतरण (DBT)",
        "In Progress": "प्रगति पर है",
        "Pending verification": "सत्यापन लंबित",
        "Pending": "लंबित",
        "Awaiting preceding step": "पिछले चरण की प्रतीक्षा है",
        "Awaiting allocation": "आवंटन की प्रतीक्षा है"
      };
      return mapping[desc] || desc;
    }
    return desc;
  };

  const getLocalizedStatus = (status: string) => {
    if (language === "hi") {
      const mapping: Record<string, string> = {
        "Submitted": "जमा किया गया",
        "Under Review": "समीक्षा के अधीन",
        "Verification": "सत्यापन के अधीन",
        "Approved": "स्वीकृत",
        "Dispatched": "प्रेषित",
        "Rejected": "अस्वीकृत"
      };
      return mapping[status] || status;
    }
    return status;
  };
  const [trackingRecords, setTrackingRecords] = useState<TrackerRecord[]>([]);
  const [searchId, setSearchId] = useState("");
  const [activeRecord, setActiveRecord] = useState<TrackerRecord | null>(null);
  
  // Registration Form State
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [newApplicant, setNewApplicant] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [newService, setNewService] = useState("Income Certificate");
  const [newState, setNewState] = useState("Delhi");

  const formatIndianPhoneNumber = (value: string): string => {
    // Remove non-digit characters
    const digits = value.replace(/\D/g, "");
    
    // If the number starts with 91, extract the last 10 digits
    let mainDigits = digits;
    if (digits.startsWith("91") && digits.length > 10) {
      mainDigits = digits.slice(2);
    }
    
    // Restrict to max 10 digits
    mainDigits = mainDigits.slice(0, 10);
    
    if (mainDigits.length === 0) {
      return "";
    }
    
    if (mainDigits.length <= 5) {
      return `+91 ${mainDigits}`;
    }
    
    return `+91 ${mainDigits.slice(0, 5)}-${mainDigits.slice(5)}`;
  };

  const handlePhoneChange = (val: string) => {
    const formatted = formatIndianPhoneNumber(val);
    setNewPhone(formatted);
    
    const digits = formatted.replace(/\D/g, "");
    const coreDigits = digits.startsWith("91") ? digits.slice(2) : digits;
    if (coreDigits.length > 0 && coreDigits.length < 10) {
      setPhoneError(language === "hi" ? "कृपया 10 अंकों का मान्य मोबाइल नंबर दर्ज करें।" : "Please enter a valid 10-digit mobile number.");
    } else {
      setPhoneError("");
    }
  };
  
  // Local Storage and Activity History Record State
  const [activityLogs, setActivityLogs] = useState<SavedHistoryRecord[]>([]);

  // Load from local storage
  useEffect(() => {
    const savedTracks = localStorage.getItem("seva_tracks");
    if (savedTracks) {
      try {
        setTrackingRecords(JSON.parse(savedTracks));
      } catch (e) {
        setTrackingRecords(INITIAL_TRACKING_RECORDS);
      }
    } else {
      setTrackingRecords(INITIAL_TRACKING_RECORDS);
      localStorage.setItem("seva_tracks", JSON.stringify(INITIAL_TRACKING_RECORDS));
    }

    // Load activity logs
    const savedLogs = localStorage.getItem("seva_activity_logs");
    if (savedLogs) {
      try {
        setActivityLogs(JSON.parse(savedLogs));
      } catch (e) {}
    } else {
      const initialLogs: SavedHistoryRecord[] = [
        {
          id: "log-1",
          type: "service",
          title: "Income Certificate Info Viewed",
          subtitle: "Read documents list and e-District steps",
          timestamp: new Date(Date.now() - 3600000 * 2).toLocaleString()
        },
        {
          id: "log-2",
          type: "chat",
          title: "Asked about PM Kisan Status",
          subtitle: "Received guide on Land Records submission",
          timestamp: new Date(Date.now() - 3600000 * 5).toLocaleString()
        }
      ];
      setActivityLogs(initialLogs);
      localStorage.setItem("seva_activity_logs", JSON.stringify(initialLogs));
    }
  }, []);

  // Set active record on load
  useEffect(() => {
    if (trackingRecords.length > 0 && !activeRecord) {
      setActiveRecord(trackingRecords[0]);
    }
  }, [trackingRecords]);

  // Save changes to localStorage
  const saveTracks = (records: TrackerRecord[]) => {
    setTrackingRecords(records);
    localStorage.setItem("seva_tracks", JSON.stringify(records));
  };

  const saveLogs = (logs: SavedHistoryRecord[]) => {
    setActivityLogs(logs);
    localStorage.setItem("seva_activity_logs", JSON.stringify(logs));
  };

  // Handle registration of simulated tracker
  const handleRegisterTracker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newApplicant.trim()) {
      onNotify(language === "hi" ? "कृपया आवेदक का नाम दर्ज करें।" : "Please enter applicant name.", "warning");
      return;
    }

    const cleanPhoneDigits = newPhone.replace(/\D/g, "");
    const corePhoneDigits = cleanPhoneDigits.startsWith("91") ? cleanPhoneDigits.slice(2) : cleanPhoneDigits;
    if (!newPhone || corePhoneDigits.length !== 10) {
      onNotify(language === "hi" ? "कृपया 10 अंकों का मान्य मोबाइल नंबर दर्ज करें।" : "Please enter a valid 10-digit mobile number.", "warning");
      return;
    }

    // Generate random reference code based on selected details
    const stateCodes: Record<string, string> = {
      "Delhi": "DL", "Uttar Pradesh": "UP", "Maharashtra": "MH", 
      "Karnataka": "KA", "Bihar": "BR", "Rajasthan": "RJ"
    };
    const code = stateCodes[newState] || "IND";
    const serviceAbbr = newService.substring(0, 3).toUpperCase();
    const randNum = Math.floor(10000 + Math.random() * 90000);
    const trackingNum = `IND-${code}-${randNum}-${serviceAbbr}`;

    const newRecord: TrackerRecord = {
      applicationNumber: trackingNum,
      serviceName: newService,
      applicantName: newApplicant,
      mobileNumber: newPhone,
      state: newState,
      submissionDate: new Date().toISOString().split("T")[0],
      status: "Submitted",
      currentStepIndex: 0,
      steps: [
        { title: "Application Registered", description: "Successfully logged in the Seva central index", date: new Date().toLocaleString(), isCompleted: true, isCurrent: true },
        { title: "Tehsildar / Officer Assessment", description: "Awaiting primary document assessment and verification checks", date: "Pending", isCompleted: false, isCurrent: false },
        { title: "Field/Local Desk Verification", description: "Awaiting local revenue or municipal officer physical validation", date: "Pending", isCompleted: false, isCurrent: false },
        { title: "Final Dispatch/Issue", description: "Digitally signed document issued to citizen e-locker", date: "Pending", isCompleted: false, isCurrent: false }
      ]
    };

    const updated = [newRecord, ...trackingRecords];
    saveTracks(updated);
    setActiveRecord(newRecord);
    setNewApplicant("");
    setNewPhone("");
    setIsRegisterOpen(false);

    // Add activity log
    const newLog: SavedHistoryRecord = {
      id: `log-${Date.now()}`,
      type: "service",
      title: `Registered Track: ${newService}`,
      subtitle: `Reference: ${trackingNum}`,
      timestamp: new Date().toLocaleString()
    };
    saveLogs([newLog, ...activityLogs]);

    onNotify(`Application registered successfully! Reference ID: ${trackingNum}`, "success");
  };

  // Simulating an update or refresh to application status (advancing progress step)
  const handleSimulateStatusUpdate = () => {
    if (!activeRecord) return;
    
    const recordIndex = trackingRecords.findIndex(r => r.applicationNumber === activeRecord.applicationNumber);
    if (recordIndex === -1) return;

    const record = { ...trackingRecords[recordIndex] };
    const currentStep = record.currentStepIndex;
    
    if (currentStep >= record.steps.length - 1) {
      onNotify("This application has already reached its final status.", "info");
      return;
    }

    const nextStep = currentStep + 1;
    const updatedSteps = record.steps.map((step, idx) => {
      if (idx < nextStep) {
        return { 
          ...step, 
          isCompleted: true, 
          isCurrent: false, 
          date: step.date === "Pending" || step.date === "Awaiting preceding step" || step.date === "In Progress"
            ? new Date().toLocaleString() 
            : step.date 
        };
      }
      if (idx === nextStep) {
        return { ...step, isCompleted: false, isCurrent: true, date: "In Progress" };
      }
      return { ...step, isCompleted: false, isCurrent: false };
    });

    const possibleStatuses: ("Submitted" | "Under Review" | "Verification" | "Approved" | "Dispatched")[] = [
      "Submitted", "Under Review", "Verification", "Approved", "Dispatched"
    ];

    record.currentStepIndex = nextStep;
    record.steps = updatedSteps;
    record.status = possibleStatuses[nextStep] || "Approved";

    const updatedRecords = [...trackingRecords];
    updatedRecords[recordIndex] = record;
    saveTracks(updatedRecords);
    setActiveRecord(record);

    // Add activity log
    const newLog: SavedHistoryRecord = {
      id: `log-${Date.now()}`,
      type: "service",
      title: "Updated Track Progress",
      subtitle: `${record.serviceName} advanced to ${record.status}`,
      timestamp: new Date().toLocaleString()
    };
    saveLogs([newLog, ...activityLogs]);

    onNotify(`Progress updated for application ${record.applicationNumber}!`, "success");
  };

  const handleDeleteTracker = (appNum: string) => {
    const updated = trackingRecords.filter(r => r.applicationNumber !== appNum);
    saveTracks(updated);
    if (activeRecord?.applicationNumber === appNum) {
      setActiveRecord(updated.length > 0 ? updated[0] : null);
    }
    onNotify("Tracking record removed.", "info");
  };

  const handleSearch = () => {
    const term = searchId.trim();
    if (!term) {
      onNotify(language === "hi" ? "कृपया संदर्भ संख्या या मोबाइल नंबर दर्ज करें।" : "Please enter a valid tracking reference or mobile number.", "warning");
      return;
    }
    
    // Clean search digits to easily compare numbers
    const cleanSearchDigits = term.replace(/\D/g, "");
    
    const found = trackingRecords.find(r => {
      const matchesId = r.applicationNumber.toLowerCase().includes(term.toLowerCase());
      const matchesPhone = r.mobileNumber && cleanSearchDigits.length >= 4 && r.mobileNumber.replace(/\D/g, "").includes(cleanSearchDigits);
      return matchesId || matchesPhone;
    });

    if (found) {
      setActiveRecord(found);
      onNotify(
        language === "hi" 
          ? `${found.applicantName} के लिए मिलान रिकॉर्ड मिला` 
          : `Found matching record for ${found.applicantName}`, 
        "success"
      );
    } else {
      onNotify(
        language === "hi"
          ? "कोई मिलान रिकॉर्ड नहीं मिला। आप नीचे एक नया पंजीकृत कर सकते हैं!"
          : "No matching reference or mobile number found. You can register a new one below!", 
        "warning"
      );
    }
  };

  const clearHistoryLog = () => {
    saveLogs([]);
    onNotify("All history activity records have been cleared.", "info");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="tracker-section-container">
      
      {/* Left panel: List & Track Search */}
      <div className="lg:col-span-5 space-y-4">
        
        {/* Search Tracker */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-xl p-4 shadow-xs">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <span className="w-1.5 h-3 bg-amber-500 rounded-full"></span>
            {t.trackTitle}
          </h3>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <input
                id="tracker-search-input"
                type="text"
                placeholder={t.trackSearchPlaceholder}
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 h-11"
              />
            </div>
            <button
              id="tracker-search-btn"
              onClick={handleSearch}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer min-h-[44px] flex items-center justify-center"
            >
              {t.trackSearchBtn}
            </button>
          </div>
        </div>

        {/* Tracked Applications List */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-xl p-4 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-1.5 h-3 bg-emerald-600 rounded-full"></span>
              {t.activeTracks}
            </h3>
            <button
              id="open-register-tracker-btn"
              onClick={() => setIsRegisterOpen(!isRegisterOpen)}
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" /> {t.registerNew}
            </button>
          </div>

          {/* Quick Registration Form */}
          <AnimatePresence>
            {isRegisterOpen && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.15 }}
                onSubmit={handleRegisterTracker}
                className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl p-3.5 mb-3 space-y-3.5 overflow-hidden text-xs"
              >
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">{t.applicantNameLabel}</label>
                  <input
                    id="new-applicant-name-input"
                    type="text"
                    required
                    placeholder={language === "hi" ? "उदा. प्रिया शर्मा" : "e.g. Priya Sharma"}
                    value={newApplicant}
                    onChange={(e) => setNewApplicant(e.target.value)}
                    className="w-full px-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-slate-100 h-11 text-xs"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">{t.mobileNumberLabel}</label>
                  <input
                    id="new-applicant-phone-input"
                    type="tel"
                    required
                    placeholder={language === "hi" ? "उदा. +91 98765-43210" : "e.g. +91 98765-43210"}
                    value={newPhone}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    className="w-full px-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-slate-100 h-11 text-xs"
                  />
                  {phoneError && (
                    <p className="text-red-500 text-[10px] mt-1 font-medium">{phoneError}</p>
                  )}
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">{t.serviceTypeLabel}</label>
                    <select
                      id="new-tracker-service-select"
                      value={newService}
                      onChange={(e) => setNewService(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-100 h-11"
                    >
                      <option value="Income Certificate">{getLocalizedServiceName("Income Certificate")}</option>
                      <option value="Birth Certificate">{getLocalizedServiceName("Birth Certificate")}</option>
                      <option value="Death Certificate">{getLocalizedServiceName("Death Certificate")}</option>
                      <option value="Caste Certificate">{getLocalizedServiceName("Caste Certificate")}</option>
                      <option value="Domicile Certificate">{getLocalizedServiceName("Domicile Certificate")}</option>
                      <option value="Ration Card">{getLocalizedServiceName("Ration Card")}</option>
                      <option value="Scholarship">{getLocalizedServiceName("Scholarship")}</option>
                      <option value="PM Kisan">{getLocalizedServiceName("PM Kisan")}</option>
                      <option value="Ayushman Bharat">{getLocalizedServiceName("Ayushman Bharat")}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">{t.stateRegionLabel}</label>
                    <select
                      id="new-tracker-state-select"
                      value={newState}
                      onChange={(e) => setNewState(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-100 h-11"
                    >
                      <option value="Delhi">{getLocalizedStateName("Delhi")}</option>
                      <option value="Uttar Pradesh">{getLocalizedStateName("Uttar Pradesh")}</option>
                      <option value="Maharashtra">{getLocalizedStateName("Maharashtra")}</option>
                      <option value="Karnataka">{getLocalizedStateName("Karnataka")}</option>
                      <option value="Bihar">{getLocalizedStateName("Bihar")}</option>
                      <option value="Rajasthan">{getLocalizedStateName("Rajasthan")}</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-1.5">
                  <button
                    id="cancel-tracker-reg-btn"
                    type="button"
                    onClick={() => setIsRegisterOpen(false)}
                    className="px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 rounded-lg text-slate-700 dark:text-slate-300 font-medium cursor-pointer min-h-[44px] flex items-center justify-center"
                  >
                    {t.cancelBtn}
                  </button>
                  <button
                    id="submit-tracker-reg-btn"
                    type="submit"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px]"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> {t.submitIndexBtn}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
            {trackingRecords.map((rec) => {
              const isActive = activeRecord?.applicationNumber === rec.applicationNumber;
              return (
                <div
                  key={rec.applicationNumber}
                  className={`p-3 rounded-xl border transition-all flex items-start justify-between gap-2 cursor-pointer ${
                    isActive
                      ? "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-500/30"
                      : "bg-slate-50 dark:bg-slate-950/40 border-slate-100 dark:border-slate-800/60 hover:bg-slate-100/50"
                  }`}
                  onClick={() => setActiveRecord(rec)}
                >
                  <div className="min-w-0">
                    <p className="font-bold text-xs text-slate-800 dark:text-slate-200 truncate">{getLocalizedServiceName(rec.serviceName)}</p>
                    <p className="text-[10px] text-slate-400 font-mono tracking-wider">{rec.applicationNumber}</p>
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 mt-1 text-[9px]">
                      <span className="bg-slate-200/60 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-600 dark:text-slate-300">
                        {getLocalizedStateName(rec.state)}
                      </span>
                      <span className="font-bold text-slate-500">
                        {language === "hi" ? `द्वारा ${rec.applicantName}` : `By ${rec.applicantName}`}
                      </span>
                      {rec.mobileNumber && (
                        <span className="text-slate-400 font-mono">
                          • {rec.mobileNumber}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1.5">
                    <span className={`text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
                      rec.status === "Approved" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400" :
                      rec.status === "Verification" ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" :
                      "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
                    }`}>
                      {getLocalizedStatus(rec.status)}
                    </span>
                    <button
                      id={`delete-tracker-${rec.applicationNumber}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteTracker(rec.applicationNumber);
                      }}
                      className="p-1 text-slate-300 hover:text-red-500 rounded-md transition-colors"
                      title={language === "hi" ? "पहरे की सूची से हटाएं" : "Remove from watchlist"}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* History Record Activity Log */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-1.5 h-3 bg-slate-500 rounded-full"></span>
              {t.historyLogsTitle}
            </h3>
            {activityLogs.length > 0 && (
              <button
                id="clear-logs-btn"
                onClick={clearHistoryLog}
                className="text-[10px] font-semibold text-slate-400 hover:text-red-500 cursor-pointer flex items-center gap-0.5"
              >
                <Trash2 className="w-3 h-3" /> {t.clearLogsBtn}
              </button>
            )}
          </div>

          <div className="space-y-2 max-h-[220px] overflow-y-auto text-xs pr-1">
            {activityLogs.length === 0 ? (
              <p className="text-slate-400 text-xs py-4 text-center">{t.noHistoryLogs}</p>
            ) : (
              activityLogs.map((log) => {
                // Translate standard logs on the fly
                let logTitle = log.title;
                let logSubtitle = log.subtitle;
                if (language === "hi") {
                  if (log.title.includes("Income Certificate Info Viewed")) {
                    logTitle = "आय प्रमाण पत्र की जानकारी देखी गई";
                    logSubtitle = "दस्तावेज़ सूची और ई-डिस्ट्रिक्ट चरणों को पढ़ा";
                  } else if (log.title.includes("Asked about PM Kisan Status")) {
                    logTitle = "पीएम किसान स्थिति के बारे में पूछा";
                    logSubtitle = "भूमि रिकॉर्ड जमा करने पर मार्गदर्शन प्राप्त किया";
                  } else if (log.title.includes("Viewed")) {
                    logTitle = `${getLocalizedServiceName(log.title.replace(" Info Viewed", ""))} जानकारी देखी गई`;
                    logSubtitle = "दस्तावेज़ आवश्यकताओं की समीक्षा की";
                  } else if (log.title.includes("Asked about")) {
                    logTitle = `${getLocalizedServiceName(log.title.replace("Asked about ", ""))} के बारे में पूछा`;
                    logSubtitle = "एआई सहायक के साथ बातचीत लॉग";
                  } else if (log.title.includes("New Tracker Indexed")) {
                    logTitle = "नया ट्रैकर अनुक्रमित किया गया";
                    logSubtitle = "आवेदन की लाइव ट्रैकिंग शुरू हुई";
                  }
                }
                return (
                  <div key={log.id} className="p-2.5 bg-slate-50 dark:bg-slate-950/30 border border-slate-100 dark:border-slate-800/50 rounded-lg flex items-start gap-2">
                    <div className={`p-1.5 rounded-md text-xs ${
                      log.type === "chat" ? "bg-amber-100 text-amber-700 dark:bg-amber-900/20" : "bg-teal-100 text-teal-700 dark:bg-teal-900/20"
                    }`}>
                      <Tag className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-slate-700 dark:text-slate-300 leading-tight">{logTitle}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">{logSubtitle}</p>
                      <span className="text-[9px] text-slate-400/80 mt-1 block font-mono">{log.timestamp}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

      {/* Right panel: Active Tracking Details */}
      <div className="lg:col-span-7">
        <AnimatePresence mode="wait">
          {activeRecord ? (
            <motion.div
              key={activeRecord.applicationNumber}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs h-full flex flex-col justify-between"
            >
              {/* Header block with status indicator */}
              <div className="bg-linear-to-r from-slate-900 via-slate-800 to-slate-900 p-4 sm:p-6 text-white relative">
                <div className="absolute top-0 right-0 p-6 pointer-events-none opacity-10">
                  <Landmark className="w-32 h-32" />
                </div>
                
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 relative z-10">
                  <div>
                    <span className="text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full">
                      {t.interactiveTrackerTag}
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-white mt-1">
                      {getLocalizedServiceName(activeRecord.serviceName)}
                    </h3>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-[10px] font-mono text-slate-400 block mb-0.5">{t.referenceNumLabel}</span>
                    <span className="inline-block text-xs font-mono font-bold tracking-widest text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20">
                      {activeRecord.applicationNumber}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-slate-700/50 mt-4 text-xs relative z-10">
                  <div>
                    <span className="text-slate-400 block mb-0.5">{t.applicantNameLabel}</span>
                    <span className="font-bold text-slate-200">{activeRecord.applicantName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">{t.stateRegionLabel}</span>
                    <span className="font-bold text-slate-200">{getLocalizedStateName(activeRecord.state)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">{language === "hi" ? "जमा करने की तिथि" : "Submission Date"}</span>
                    <span className="font-bold text-slate-200">{activeRecord.submissionDate}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">{t.mobileNumberLabel}</span>
                    <span className="font-bold text-slate-200">{activeRecord.mobileNumber || "N/A"}</span>
                  </div>
                </div>
              </div>

              {/* Status Timeline Progress */}
              <div className="p-4 sm:p-6 flex-1 space-y-6">
                <div>
                  <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-emerald-500" />
                    {t.stateVerificationSteps}
                  </h4>
                  
                  <div className="relative pl-6 space-y-5 before:absolute before:left-[11px] before:top-2.5 before:bottom-2.5 before:w-[2px] before:bg-slate-100 dark:before:bg-slate-800">
                    {activeRecord.steps.map((step, idx) => {
                      return (
                        <div key={idx} className="relative flex gap-3 text-xs">
                          {/* Dot status icon */}
                          <div className={`absolute -left-[21px] w-5 h-5 rounded-full flex items-center justify-center border-2 ${
                            step.isCompleted
                              ? "bg-emerald-600 border-emerald-600 text-white"
                              : step.isCurrent
                              ? "bg-amber-100 dark:bg-amber-950 border-amber-500 text-amber-700 dark:text-amber-400 animate-pulse"
                              : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400"
                          }`}>
                            {step.isCompleted ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : (
                              <span className="text-[9px] font-bold">{idx + 1}</span>
                            )}
                          </div>

                          {/* Step description */}
                          <div className={`flex-1 p-3 sm:p-3.5 rounded-xl border ${
                            step.isCompleted
                              ? "bg-emerald-50/20 dark:bg-emerald-950/5 border-emerald-100 dark:border-emerald-950/20"
                              : step.isCurrent
                              ? "bg-amber-50/30 dark:bg-amber-950/10 border-amber-200/50 dark:border-amber-900/30"
                              : "bg-slate-50/30 dark:bg-slate-950/10 border-slate-100 dark:border-slate-800/40 opacity-70"
                          }`}>
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-1.5">
                              <span className={`font-bold ${step.isCompleted ? "text-emerald-900 dark:text-emerald-300" : step.isCurrent ? "text-amber-900 dark:text-amber-300" : "text-slate-700 dark:text-slate-400"}`}>
                                {getLocalizedStepTitle(step.title)}
                              </span>
                              <span className="text-[10px] text-slate-400 font-mono">
                                {step.date}
                              </span>
                            </div>
                            <p className="text-slate-500 dark:text-slate-400 leading-normal">
                              {getLocalizedStepDescription(step.description)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Important notice */}
                <div className="p-4 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800/60 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
                  <div className="text-xs">
                    <strong className="font-semibold text-slate-700 dark:text-slate-300">{t.liveApiSyncTitle}</strong>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                      {t.liveApiSyncDesc}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t.currentStatusLabel} <span className="font-bold text-slate-800 dark:text-slate-200">{getLocalizedStatus(activeRecord.status)}</span>
                </div>
                <button
                  id="simulate-status-update-btn"
                  onClick={handleSimulateStatusUpdate}
                  className="w-full sm:w-auto px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs min-h-[44px]"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> {t.simulateBtn}
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800/80 rounded-xl p-12 text-center flex flex-col items-center justify-center h-full">
              <Landmark className="w-16 h-16 text-slate-300 mb-3" />
              <h4 className="text-slate-800 dark:text-slate-200 font-bold mb-1">{t.noActiveTrackerTitle}</h4>
              <p className="text-xs text-slate-400 max-w-sm">
                {t.noActiveTrackerDesc}
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
