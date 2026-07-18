export interface ServiceTranslation {
  name: string;
  purpose: string;
  documents: string[];
  steps: string[];
  processingTime?: string;
  officialPortal: string;
}

export const TRANSLATIONS = {
  en: {
    // Header & Tabs
    appTitle: "Citizen Seva Assistant",
    appSubtitle: "National E-Governance Information Portal",
    tabExplorer: "Browse Services",
    tabExplorerShort: "Services",
    tabChat: "Ask Seva Assistant",
    tabChatShort: "Ask Assistant",
    tabTracker: "Tracker & History",
    tabTrackerShort: "Tracker",
    officialPortalLabel: "india.gov.in",

    // Banner
    bannerTag: "Official Knowledge Companion",
    bannerTitle: "Indian Government Services, Simplified.",
    bannerDesc: "Explore step-by-step procedures, document requirements, and verify direct links for national and state e-governance services. Ask our AI companion in English or Hindi to receive quick, simple, and accurate answers from authorized guidelines.",
    bannerPromoBtn: "Have an active application ID? Check tracker status",

    // Disclaimers & Notices
    disclaimerTitle: "Service Disclaimer & National Portals:",
    disclaimerDesc: "Citizen Seva Assistant compiles information from respective official state and national platforms including the e-District network, the National Scholarship Portal, PM-Kisan portal, and municipal corporations. Documents, application fees, registration workflows, and official processing times vary from state to state. Always consult state-specific portals for the absolute latest updates and final physical submissions.",
    importantNoticeTitle: "Important State-wise Notice:",
    importantNoticeDesc: "Requirements, fees, and processing times vary across different Indian States & Union Territories. Always refer to your official regional state portal for local verification and up-to-date regional instructions.",
    liveApiSyncTitle: "Live API Dispatch Sync Info:",
    liveApiSyncDesc: "This simulated tracker mirrors real-time e-District workflow steps. You can advance this process manually using the assessment action below to test notifications and system flow.",

    // Footer
    footerCopyright: "© 2026 Citizen Seva Assistant. Designed for simpler citizen access.",
    footerNationalPortal: "National Portal of India",

    // Service Explorer UI
    searchPlaceholder: "Search services (e.g. Birth, Pension)...",
    allServices: "All Services",
    certificates: "Certificates & Licenses",
    welfare: "Social Welfare",
    schemes: "National Schemes",
    noServicesFound: "No services found matching your query.",
    resetSearch: "Try searching with other keywords or reset filters",
    verifiedInfo: "Verified Information",
    requiredDocs: "Required Documents",
    appProcedure: "Application Procedure",
    officialPortalText: "Official Portal:",
    goToPortal: "Go to india.gov.in",
    speakDetails: "Speak Details",
    stopListening: "Stop Listening",
    toastConsulting: "Consulting guidelines for {serviceName}",

    // Chat Interface UI
    chatHeaderTitle: "Citizen Seva Assistant",
    chatHeaderSubtitle: "Eng / Hindi Support Active",
    chatResetBtn: "Reset",
    chatConsultingMessage: "Consulting government guidelines...",
    chatInputPlaceholder: "Ask Citizen Seva Assistant (English or हिन्दी)...",
    chatInputListening: "Listening... Speak now!",
    chatSendBtn: "Send",
    chatMicTitleStop: "Stop listening",
    chatMicTitleStart: "Dictate query with voice",
    chatMicErrorTitle: "Microphone Permission Notice",
    chatShareBtnTitle: "Share this information",
    chatShareSuccessToast: "Service details shared successfully!",
    chatShareCopiedToast: "Copied service information to clipboard!",
    chatWelcomeMessage: "Namaste! I am your Citizen Seva Assistant Companion. I can help you understand requirements, documents, and application steps for Indian government services.\n\n**Feel free to ask me questions like:**\n* \"How do I apply for an Income Certificate?\"\n* \"जन्म प्रमाण पत्र के लिए क्या आवश्यक दस्तावेज हैं?\"\n* \"What is the scholarship registration process?\"\n\nYou can ask in English, Hindi, or Hinglish! Use the microphone button to speak your query, or click the Speak button on any reply to hear it aloud.",

    // Tracker UI
    trackTitle: "Track Application Status",
    trackSearchPlaceholder: "Enter ID or Mobile (e.g. IND-DL-83921-INC or 98765-43210)...",
    trackSearchBtn: "Search",
    activeTracks: "Active Tracks",
    registerNew: "Register New",
    registerFormTitle: "Quick Application Registration",
    applicantNameLabel: "Applicant Name",
    mobileNumberLabel: "Registered Mobile Number",
    serviceTypeLabel: "Service Type",
    stateRegionLabel: "State / UT",
    cancelBtn: "Cancel",
    submitIndexBtn: "Submit Index",
    historyLogsTitle: "History Records & Logs",
    clearLogsBtn: "Clear",
    noHistoryLogs: "No recent history activity records saved.",
    interactiveTrackerTag: "Interactive Live Tracker",
    referenceNumLabel: "REFERENCE NUMBER",
    stateVerificationSteps: "State e-District Verification Steps",
    currentStatusLabel: "Current Status:",
    simulateBtn: "Simulate Next Verification Step",
    noActiveTrackerTitle: "No Active Tracker Selected",
    noActiveTrackerDesc: "Select one of our active index records on the left panel or register a new reference ID to start testing live updates!",
    toastEnterApplicant: "Please enter applicant name.",
    toastRegSuccess: "Application registered successfully! Reference ID: {trackingNum}",
    toastStatusFinal: "This application has already reached its final status.",
    toastTrackProgressUpdated: "Progress updated for application {appNum}!",
    toastTrackRemoved: "Tracking record removed.",
    toastFoundRecord: "Found matching record for {name}",
    toastNoRecordFound: "No tracking ID matched. You can register a new one below!",
    toastHistoryCleared: "All history activity records have been cleared.",
    toastThemeSwitched: "Switched to {themeName} Theme",

    // States list
    delhi: "Delhi",
    up: "Uttar Pradesh",
    maharashtra: "Maharashtra",
    karnataka: "Karnataka",
    bihar: "Bihar",
    rajasthan: "Rajasthan"
  },
  hi: {
    // Header & Tabs
    appTitle: "सिटीजन सेवा असिस्टेंट",
    appSubtitle: "राष्ट्रीय ई-गवर्नेंस सूचना पोर्टल",
    tabExplorer: "सेवाएं खोजें",
    tabExplorerShort: "सेवाएं",
    tabChat: "सेवा असिस्टेंट से पूछें",
    tabChatShort: "पूछें",
    tabTracker: "ट्रैकर और इतिहास",
    tabTrackerShort: "ट्रैकर",
    officialPortalLabel: "india.gov.in",

    // Banner
    bannerTag: "आधिकारिक ज्ञान साथी",
    bannerTitle: "भारतीय सरकारी सेवाएं, सरल भाषा में।",
    bannerDesc: "राष्ट्रीय और राज्य ई-गवर्नेंस सेवाओं के लिए चरण-दर-चरण प्रक्रियाएं, दस्तावेज आवश्यकताएं और सीधे लिंक देखें। अधिकृत दिशानिर्देशों से त्वरित, सरल और सटीक उत्तर प्राप्त करने के लिए अंग्रेजी या हिंदी में हमारे एआई साथी से पूछें।",
    bannerPromoBtn: "क्या आपके पास सक्रिय आवेदन आईडी है? ट्रैकर स्थिति जांचें",

    // Disclaimers & Notices
    disclaimerTitle: "सेवा अस्वीकरण और राष्ट्रीय पोर्टल:",
    disclaimerDesc: "सिटीजन सेवा असिस्टेंट ई-डिस्ट्रिक्ट नेटवर्क, राष्ट्रीय छात्रवृत्ति पोर्टल, पीएम-किसान पोर्टल और नगर निगमों सहित संबंधित आधिकारिक राज्य और राष्ट्रीय प्लेटफार्मों से जानकारी संकलित करता है। दस्तावेज, आवेदन शुल्क, पंजीकरण वर्कफ्लो और आधिकारिक प्रसंस्करण समय अलग-अलग राज्यों में भिन्न होते हैं। हमेशा नवीनतम अपडेट और अंतिम भौतिक सबमिशन के लिए राज्य-विशिष्ट पोर्टलों से परामर्श करें।",
    importantNoticeTitle: "महत्वपूर्ण राज्य-वार सूचना:",
    importantNoticeDesc: "आवश्यकताएं, शुल्क और प्रसंस्करण समय विभिन्न भारतीय राज्यों और केंद्र शासित प्रदेशों में भिन्न होते हैं। स्थानीय सत्यापन और अद्यतन क्षेत्रीय निर्देशों के लिए हमेशा अपने आधिकारिक क्षेत्रीय राज्य पोर्टल को देखें।",
    liveApiSyncTitle: "लाइव एपीआई डिस्पैच सिंक जानकारी:",
    liveApiSyncDesc: "यह सिम्युलेटेड ट्रैकर वास्तविक समय के ई-डिस्ट्रिक्ट वर्कफ्लो चरणों को दर्शाता है। आप सूचनाओं और सिस्टम प्रवाह का परीक्षण करने के लिए नीचे दिए गए मूल्यांकन कार्य का उपयोग करके इस प्रक्रिया को मैन्युअल रूप से आगे बढ़ा सकते हैं।",

    // Footer
    footerCopyright: "© 2026 सिटीजन सेवा असिस्टेंट। नागरिकों की आसान पहुंच के लिए डिज़ाइन किया गया।",
    footerNationalPortal: "भारत का राष्ट्रीय पोर्टल",

    // Service Explorer UI
    searchPlaceholder: "सेवाएं खोजें (जैसे जन्म, पेंशन)...",
    allServices: "सभी सेवाएं",
    certificates: "प्रमाण पत्र और लाइसेंस",
    welfare: "सामाजिक कल्याण",
    schemes: "राष्ट्रीय योजनाएं",
    noServicesFound: "आपकी खोज से मेल खाती कोई सेवा नहीं मिली।",
    resetSearch: "अन्य कीवर्ड के साथ खोजने का प्रयास करें या फ़िल्टर रीसेट करें",
    verifiedInfo: "सत्यापित जानकारी",
    requiredDocs: "आवश्यक दस्तावेज",
    appProcedure: "आवेदन प्रक्रिया",
    officialPortalText: "आधिकारिक पोर्टल:",
    goToPortal: "india.gov.in पर जाएं",
    speakDetails: "विवरण सुनें",
    stopListening: "सुनना बंद करें",
    toastConsulting: "{serviceName} के दिशानिर्देशों को देखा जा रहा है",

    // Chat Interface UI
    chatHeaderTitle: "सिटीजन सेवा असिस्टेंट",
    chatHeaderSubtitle: "अंग्रेजी / हिंदी सहायता सक्रिय",
    chatResetBtn: "रीसेट करें",
    chatConsultingMessage: "सरकारी दिशानिर्देशों से परामर्श लिया जा रहा है...",
    chatInputPlaceholder: "सिटीजन सेवा असिस्टेंट से पूछें (English या हिन्दी)...",
    chatInputListening: "सुन रहा हूँ... अब बोलें!",
    chatSendBtn: "भेजें",
    chatMicTitleStop: "सुनना बंद करें",
    chatMicTitleStart: "आवाज से प्रश्न बोलें",
    chatMicErrorTitle: "माइक्रोफोन अनुमति सूचना",
    chatShareBtnTitle: "यह जानकारी साझा करें",
    chatShareSuccessToast: "सेवा विवरण सफलतापूर्वक साझा किया गया!",
    chatShareCopiedToast: "सेवा की जानकारी क्लिपबोर्ड पर कॉपी की गई!",
    chatWelcomeMessage: "नमस्ते! मैं आपका सिटीजन सेवा असिस्टेंट साथी हूँ। मैं भारतीय सरकारी सेवाओं के लिए आवश्यकताओं, दस्तावेजों और आवेदन के चरणों को समझने में आपकी मदद कर सकता हूँ।\n\n**मुझसे बेझिझक इस तरह के प्रश्न पूछें:**\n* \"आय प्रमाण पत्र के लिए कैसे आवेदन करें?\"\n* \"जन्म प्रमाण पत्र के लिए क्या आवश्यक दस्तावेज हैं?\"\n* \"What is the scholarship registration process?\"\n\nआप अंग्रेजी, हिंदी या हिंग्लिश में पूछ सकते हैं! अपनी क्वेरी बोलने के लिए माइक्रोफ़ोन बटन का उपयोग करें, या किसी भी उत्तर को जोर से सुनने के लिए 'विवरण सुनें' बटन पर क्लिक करें।",

    // Tracker UI
    trackTitle: "आवेदन की स्थिति ट्रैक करें",
    trackSearchPlaceholder: "आईडी या मोबाइल दर्ज करें (जैसे IND-DL-83921-INC या 98765-43210)...",
    trackSearchBtn: "खोजें",
    activeTracks: "सक्रिय ट्रैक",
    registerNew: "नया पंजीकृत करें",
    registerFormTitle: "त्वरित आवेदन पंजीकरण",
    applicantNameLabel: "आवेदक का नाम",
    mobileNumberLabel: "पंजीकृत मोबाइल नंबर",
    serviceTypeLabel: "सेवा का प्रकार",
    stateRegionLabel: "राज्य / केंद्र शासित प्रदेश",
    cancelBtn: "रद्द करें",
    submitIndexBtn: "इंडेक्स जमा करें",
    historyLogsTitle: "इतिहास रिकॉर्ड और लॉग",
    clearLogsBtn: "साफ़ करें",
    noHistoryLogs: "कोई हालिया इतिहास गतिविधि रिकॉर्ड सहेजा नहीं गया है।",
    interactiveTrackerTag: "इंटरैक्टिव लाइव ट्रैकर",
    referenceNumLabel: "संदर्भ संख्या",
    stateVerificationSteps: "राज्य ई-डिस्ट्रिक्ट सत्यापन चरण",
    currentStatusLabel: "वर्तमान स्थिति:",
    simulateBtn: "अगले सत्यापन चरण का अनुकरण करें",
    noActiveTrackerTitle: "कोई सक्रिय ट्रैकर चयनित नहीं",
    noActiveTrackerDesc: "लाइव अपडेट का परीक्षण शुरू करने के लिए बाईं ओर के पैनल पर हमारे सक्रिय इंडेक्स रिकॉर्ड में से एक का चयन करें या एक नई संदर्भ आईडी पंजीकृत करें!",
    toastEnterApplicant: "कृपया आवेदक का नाम दर्ज करें।",
    toastRegSuccess: "आवेदन सफलतापूर्वक पंजीकृत! संदर्भ आईडी: {trackingNum}",
    toastStatusFinal: "यह आवेदन पहले ही अपनी अंतिम स्थिति में पहुंच चुका है।",
    toastTrackProgressUpdated: "आवेदन {appNum} के लिए प्रगति अपडेट की गई!",
    toastTrackRemoved: "ट्रैकिंग रिकॉर्ड हटा दिया गया।",
    toastFoundRecord: "{name} के लिए मिलान रिकॉर्ड मिला",
    toastNoRecordFound: "कोई ट्रैकिंग आईडी मेल नहीं खाई। आप नीचे एक नया पंजीकृत कर सकते हैं!",
    toastHistoryCleared: "सभी इतिहास गतिविधि रिकॉर्ड साफ़ कर दिए गए हैं।",
    toastThemeSwitched: "{themeName} थीम पर स्विच किया गया",

    // States list
    delhi: "दिल्ली",
    up: "उत्तर प्रदेश",
    maharashtra: "महाराष्ट्र",
    karnataka: "कर्नाटक",
    bihar: "बिहार",
    rajasthan: "राजस्थान"
  },
  mr: {
    // Header & Tabs
    appTitle: "सिटीझन सेवा असिस्टंट",
    appSubtitle: "राष्ट्रीय ई-गव्हर्नन्स माहिती पोर्टल",
    tabExplorer: "सेवा शोधा",
    tabExplorerShort: "सेवा",
    tabChat: "सेवा असिस्टंटला विचारा",
    tabChatShort: "विचारा",
    tabTracker: "ट्रॅकर आणि इतिहास",
    tabTrackerShort: "ट्रॅकर",
    officialPortalLabel: "india.gov.in",

    // Banner
    bannerTag: "अधिकृत ज्ञान मार्गदर्शक",
    bannerTitle: "भारतीय शासकीय सेवा, सोप्या भाषेत.",
    bannerDesc: "राष्ट्रीय आणि राज्य ई-गव्हर्नन्स सेवांसाठी आवश्यक कागदपत्रे, शुल्क आणि थेट लिंक पहा. आमच्या एआय असिस्टंटला इंग्रजी, हिंदी किंवा मराठीत विचारा आणि त्वरित अचूक उत्तरे मिळवा.",
    bannerPromoBtn: "तुमच्याकडे अर्ज आयडी आहे का? ट्रॅकर स्थिती तपासा",

    // Disclaimers & Notices
    disclaimerTitle: "सेवा अस्वीकरण आणि राष्ट्रीय पोर्टल:",
    disclaimerDesc: "सिटीझन सेवा असिस्टंट विविध अधिकृत राज्य आणि राष्ट्रीय प्लॅटफॉर्मवरून माहिती संकलित करतो. कागदपत्रे, अर्ज शुल्क, आणि प्रक्रिया वेळ वेगवेगळ्या राज्यांमध्ये भिन्न असू शकते. अंतिम माहितीसाठी नेहमी संबंधित अधिकृत पोर्टलचा वापर करा.",
    importantNoticeTitle: "महत्त्वाची राज्यनिहाय सूचना:",
    importantNoticeDesc: "आवश्यक कागदपत्रे, शुल्क आणि प्रक्रिया वेळ विविध भारतीय राज्यांमध्ये भिन्न असू शकते. स्थानिक पडताळणीसाठी तुमच्या राज्याच्या अधिकृत पोर्टलचा वापर करा.",
    liveApiSyncTitle: "लाइव एपीआई डिस्पॅच सिंक माहिती:",
    liveApiSyncDesc: "हा सिम्युलेटेड ट्रॅकर रिअल-टाइम ई-डिस्ट्रिक्ट वर्कफ्लो दाखवतो.",

    // Footer
    footerCopyright: "© 2026 सिटीझन सेवा असिस्टंट. नागरिकांच्या सुलभतेसाठी डिझाइन केलेले.",
    footerNationalPortal: "भारताचे राष्ट्रीय पोर्टल",

    // Service Explorer UI
    searchPlaceholder: "सेवा शोधा (उदा. जन्म दाखला, पेन्शन)...",
    allServices: "सर्व सेवा",
    certificates: "प्रमाणपत्रे आणि परवाने",
    welfare: "सामाजिक कल्याण",
    schemes: "राष्ट्रीय योजना",
    noServicesFound: "तुमच्या शोधाशी जुळणारी कोणतीही सेवा आढळली नाही.",
    resetSearch: "इतर कीवर्डसह शोधा किंवा फिल्टर रीसेट करा",
    verifiedInfo: "सत्यापित माहिती",
    requiredDocs: "आवश्यक कागदपत्रे",
    appProcedure: "अर्ज प्रक्रिया",
    officialPortalText: "अधिकृत पोर्टल:",
    goToPortal: "india.gov.in वर जा",
    speakDetails: "तपशील ऐका",
    stopListening: "ऐकणे थांबवा",
    toastConsulting: "{serviceName} च्या मार्गदर्शक तत्त्वांचा शोध घेतला जात आहे",

    // Chat Interface UI
    chatHeaderTitle: "सिटीझन सेवा असिस्टंट",
    chatHeaderSubtitle: "मराठी सहायता सक्रिय",
    chatResetBtn: "रिसेट करा",
    chatConsultingMessage: "शासकीय मार्गदर्शक तत्त्वांचा शोध घेतला जात आहे...",
    chatInputPlaceholder: "सिटीझन सेवा असिस्टंटला विचारा (मराठी, English किंवा हिंदी)...",
    chatInputListening: "ऐकत आहे... आता बोला!",
    chatSendBtn: "पाठवा",
    chatMicTitleStop: "ऐकणे थांबवा",
    chatMicTitleStart: "आवाज वापरून प्रश्न विचारा",
    chatMicErrorTitle: "मायक्रोफोन परवानगी सूचना",
    chatShareBtnTitle: "ही माहिती शेअर करा",
    chatShareSuccessToast: "सेवा तपशील यशस्वीरित्या शेअर केले!",
    chatShareCopiedToast: "सेवा माहिती क्लिपबोर्डवर कॉपी केली!",
    chatWelcomeMessage: "नमस्ते! मी तुमचा सिटीझन सेवा असिस्टंट साथी आहे. मी भारतीय शासकीय सेवांसाठी आवश्यकता, कागदपत्रे आणि अर्जाचे टप्पे समजून घेण्यात मदत करू शकतो.\n\n**मला असे प्रश्न विचारा:**\n* \"उत्पन्नाचा दाखला कसा काढायचा?\"\n* \"जन्म दाखल्यासाठी कोणती कागदपत्रे लागतात?\"\n* \"What is the scholarship registration process?\"\n\nतुम्ही इंग्रजी, हिंदी किंवा मराठीत विचारू शकता! मायक्रोफोन बटण वापरून बोला किंवा उत्तर ऐकण्यासाठी 'तपशील ऐका' बटणावर क्लिक करा.",

    // Tracker UI
    trackTitle: "अर्जाची स्थिती ट्रॅक करा",
    trackSearchPlaceholder: "आयडी किंवा मोबाईल नंबर टाका...",
    trackSearchBtn: "शोधा",
    activeTracks: "सक्रिय ट्रॅक",
    registerNew: "नवीन नोंदणी करा",
    registerFormTitle: "त्वरित अर्ज नोंदणी",
    applicantNameLabel: "आवेदकाचे नाव",
    mobileNumberLabel: "नोंदणीकृत मोबाईल नंबर",
    serviceTypeLabel: "सेवेचा प्रकार",
    stateRegionLabel: "राज्य / केंद्रशासित प्रदेश",
    cancelBtn: "रद्द करा",
    submitIndexBtn: "अर्ज सादर करा",
    historyLogsTitle: "इतिहास रेकॉर्ड आणि लॉग",
    clearLogsBtn: "साफ करा",
    noHistoryLogs: "कोणताही इतिहास आढळला नाही.",
    interactiveTrackerTag: "इंटरएक्टिव्ह लाइव्ह ट्रॅकर",
    referenceNumLabel: "संदर्भ क्रमांक",
    stateVerificationSteps: "राज्य ई-डिस्ट्रिक्ट पडताळणी टप्पे",
    currentStatusLabel: "सध्याची स्थिती:",
    simulateBtn: "पुढील टप्प्याचे अनुकरण करा",
    noActiveTrackerTitle: "कोणताही सक्रिय ट्रॅकर निवडला नाही",
    noActiveTrackerDesc: "पडताळणी सुरू करण्यासाठी डावीकडील सक्रिय यादीतून निवडा किंवा नवीन नोंदणी करा!",
    toastEnterApplicant: "कृपया आवेदकाचे नाव प्रविष्ट करा.",
    toastRegSuccess: "अर्ज यशस्वीरित्या नोंदवला! संदर्भ आयडी: {trackingNum}",
    toastStatusFinal: "हा अर्ज आधीच अंतिम टप्प्यावर पोहोचला आहे.",
    toastTrackProgressUpdated: "अर्ज प्रगती अद्यतनित केली!",
    toastTrackRemoved: "ट्रॅकिंग रेकॉर्ड काढले.",
    toastFoundRecord: "जुळणारा रेकॉर्ड सापडला",
    toastNoRecordFound: "नोंदणीकृत आयडी सापडला नाही.",
    toastHistoryCleared: "इतिहास साफ केला.",
    toastThemeSwitched: "थीम यशस्वीरित्या बदलली",

    // States list
    delhi: "दिल्ली",
    up: "उत्तर प्रदेश",
    maharashtra: "महाराष्ट्र",
    karnataka: "कर्नाटक",
    bihar: "बिहार",
    rajasthan: "राजस्थान"
  }
};

export const SERVICE_TRANSLATIONS: Record<string, Record<string, ServiceTranslation>> = {
  en: {
    "income-certificate": {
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
      officialPortal: "State e-District Portal"
    },
    "birth-certificate": {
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
    "death-certificate": {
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
    "caste-certificate": {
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
    "domicile-certificate": {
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
    "ration-card": {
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
    "old-age-pension": {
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
    "scholarship": {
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
    "ayushman-bharat": {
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
    "pm-kisan": {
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
  },
  hi: {
    "income-certificate": {
      name: "आय प्रमाण पत्र",
      purpose: "वार्षिक पारिवारिक आय का आधिकारिक प्रमाण।",
      documents: [
        "आधार कार्ड",
        "पते का प्रमाण (जैसे, मतदाता पहचान पत्र, पासपोर्ट, आदि)",
        "पासपोर्ट आकार का फोटो",
        "पहचान प्रमाण"
      ],
      steps: [
        "राज्य के ई-डिस्ट्रिक्ट पोर्टल पर जाएं",
        "प्लेटफ़ॉर्म पर लॉगिन या पंजीकरण करें",
        "आय प्रमाण पत्र आवेदन पत्र भरें",
        "आवश्यक दस्तावेज अपलोड करें (आधार, पते का प्रमाण, फोटो)",
        "आवेदन जमा करें और लागू शुल्क का भुगतान करें",
        "भविष्य की ट्रैकिंग के लिए पावती रसीद डाउनलोड करें"
      ],
      processingTime: "7-15 कार्य दिवस",
      officialPortal: "राज्य ई-डिस्ट्रिक्ट पोर्टल"
    },
    "birth-certificate": {
      name: "जन्म प्रमाण पत्र",
      purpose: "जन्म का आधिकारिक प्रमाण।",
      documents: [
        "अस्पताल जन्म रिपोर्ट / डिस्चार्ज स्लिप",
        "माता-पिता का आधार कार्ड",
        "माता-पिता के पते का प्रमाण"
      ],
      steps: [
        "अपने स्थानीय नगर निगम कार्यालय या राज्य ई-डिस्ट्रिक्ट पोर्टल पर जाएं",
        "जन्म पंजीकरण / प्रमाण पत्र आवेदन पत्र भरें",
        "आवश्यक दस्तावेज संलग्न करें (अस्पताल की रिपोर्ट, माता-पिता की आईडी और पते का प्रमाण)",
        "आवेदन जमा करें",
        "सत्यापन के बाद जन्म प्रमाण पत्र प्राप्त करें"
      ],
      processingTime: "राज्य / नगर पालिका के अनुसार भिन्न",
      officialPortal: "स्थानीय नगर निगम पोर्टल या राज्य ई-डिस्ट्रिक्ट पोर्टल"
    },
    "death-certificate": {
      name: "मृत्यु प्रमाण पत्र",
      purpose: "मृत्यु का आधिकारिक प्रमाण।",
      documents: [
        "अस्पताल मृत्यु प्रमाण पत्र / चिकित्सा रिपोर्ट",
        "मृतक का आधार कार्ड",
        "आवेदक के पते का प्रमाण"
      ],
      steps: [
        "अपने स्थानीय नगर पालिका या पंचायत कार्यालय पर जाएं",
        "मृत्यु पंजीकरण आवेदन पत्र भरें",
        "आवश्यक दस्तावेज संलग्न करें (अस्पताल प्रमाण पत्र, मृतक की आईडी)",
        "आधिकारिक प्रमाण पत्र प्राप्त करने के लिए आवेदन जमा करें"
      ],
      processingTime: "राज्य / नगर पालिका के अनुसार भिन्न",
      officialPortal: "स्थानीय नगर निगम पोर्टल या रजिस्ट्रार कार्यालय"
    },
    "caste-certificate": {
      name: "जाति प्रमाण पत्र",
      purpose: "लाभों का दावा करने के लिए एक विशिष्ट जाति (SC/ST/OBC) से संबंधित होने का आधिकारिक प्रमाण।",
      documents: [
        "आधार कार्ड",
        "निवास का प्रमाण / मूल निवास प्रमाण पत्र",
        "पासपोर्ट आकार का फोटो",
        "परिवार के किसी सदस्य का मौजूदा जाति प्रमाण पत्र (यदि उपलब्ध हो)"
      ],
      steps: [
        "राज्य के ई-डिस्ट्रिक्ट पोर्टल पर जाएं",
        "जाति प्रमाण पत्र आवेदन पत्र भरें",
        "आवश्यक दस्तावेज अपलोड करें (आधार, निवास प्रमाण, मौजूदा जाति प्रमाण)",
        "स्थानीय प्राधिकारी द्वारा क्षेत्र सत्यापन के लिए आवेदन जमा करें"
      ],
      processingTime: "राज्य के अनुसार भिन्न (आमतौर पर 15-30 दिन)",
      officialPortal: "राज्य ई-डिस्ट्रिक्ट पोर्टल"
    },
    "domicile-certificate": {
      name: "मूल निवास प्रमाण पत्र (डोमिसाइल)",
      purpose: "किसी विशेष राज्य या केंद्र शासित प्रदेश में निवास का आधिकारिक प्रमाण।",
      documents: [
        "आधार कार्ड",
        "पते का प्रमाण (जैसे, मतदाता पहचान पत्र, पासपोर्ट)",
        "बिजली बिल / किराया समझौता",
        "पासपोर्ट आकार का फोटो"
      ],
      steps: [
        "राज्य के ई-डिस्ट्रिक्ट पोर्टल पर जाएं",
        "मूल निवास प्रमाण पत्र फॉर्म भरें",
        "आवश्यक दस्तावेज अपलोड करें (आधार, बिजली बिल, फोटो)",
        "आवेदन जमा करें"
      ],
      processingTime: "राज्य के अनुसार भिन्न (आमतौर पर 10-20 दिन)",
      officialPortal: "राज्य ई-डिस्ट्रिक्ट पोर्टल"
    },
    "ration-card": {
      name: "राशन कार्ड",
      purpose: "रियायती खाद्यान्न खरीदने के लिए आधिकारिक दस्तावेज और पहचान/निवास का प्रमाण।",
      documents: [
        "परिवार के सभी सदस्यों के आधार कार्ड",
        "पते का प्रमाण (बिजली बिल, किराया समझौता)",
        "पारिवारिक फोटो",
        "आय का विवरण / आय प्रमाण पत्र"
      ],
      steps: [
        "राज्य के खाद्य एवं नागरिक आपूर्ति विभाग के पोर्टल पर जाएं",
        "नए राशन कार्ड / सदस्य जोड़ने के लिए ऑनलाइन आवेदन करें",
        "आवश्यक दस्तावेज अपलोड करें (आधार, फोटो, आय विवरण)",
        "भौतिक सत्यापन के लिए आवेदन जमा करें"
      ],
      processingTime: "राज्य के अनुसार भिन्न (आमतौर पर 15-30 दिन)",
      officialPortal: "राज्य खाद्य एवं नागरिक आपूर्ति विभाग पोर्टल"
    },
    "old-age-pension": {
      name: "वृद्धावस्था पेंशन",
      purpose: "पात्र वरिष्ठ नागरिकों के लिए वित्तीय सहायता (सामाजिक सुरक्षा)।",
      documents: [
        "आधार कार्ड",
        "आयु प्रमाण (जन्म प्रमाण पत्र या स्कूल छोड़ने का प्रमाण पत्र)",
        "बैंक खाता पासबुक (IFSC कोड के साथ)",
        "आय प्रमाण पत्र"
      ],
      steps: [
        "राज्य के सामाजिक कल्याण पोर्टल पर जाएं",
        "वृद्धावस्था पेंशन योजना आवेदन पत्र भरें",
        "आवश्यक दस्तावेज अपलोड/संलग्न करें (आधार, आयु प्रमाण, बैंक पासबुक, आय प्रमाण पत्र)",
        "स्थानीय ब्लॉक/पंचायत स्तर के सत्यापन के लिए आवेदन जमा करें"
      ],
      processingTime: "राज्य के अनुसार भिन्न (आमतौर पर 30-45 दिन)",
      officialPortal: "राज्य सामाजिक कल्याण विभाग पोर्टल"
    },
    "scholarship": {
      name: "छात्रवृत्ति (स्कॉलरशिप)",
      purpose: "योग्य मेधावी और वंचित छात्रों के लिए वित्तीय सहायता योजनाएं।",
      documents: [
        "आधार कार्ड",
        "माता-पिता का आय प्रमाण पत्र",
        "पिछली कक्षा की अंकतालिका / शैक्षणिक रिकॉर्ड",
        "बैंक खाता पासबुक",
        "वर्तमान पाठ्यक्रम की शुल्क रसीद / शुल्क संरचना"
      ],
      steps: [
        "राष्ट्रीय छात्रवृत्ति पोर्टल (NSP) पर जाएं",
        "लॉगिन क्रेडेंशियल प्राप्त करने के लिए नए छात्र के रूप में पंजीकरण करें",
        "प्रासंगिक छात्रवृत्ति आवेदन पत्र भरें",
        "आवश्यक दस्तावेज अपलोड करें",
        "आवेदन जमा करें और स्थिति को ट्रैक करें"
      ],
      processingTime: "छात्रवृत्ति योजना के अनुसार भिन्न होता है",
      officialPortal: "राष्ट्रीय छात्रवृत्ति पोर्टल (scholarships.gov.in)"
    },
    "ayushman-bharat": {
      name: "आयुष्मान भारत (PM-JAY)",
      purpose: "माध्यमिक और तृतीयक देखभाल अस्पताल में भर्ती के लिए प्रति वर्ष प्रति परिवार ₹5 लाख तक का मुफ्त स्वास्थ्य बीमा कवर।",
      documents: [
        "आधार कार्ड",
        "सक्रिय मोबाइल नंबर",
        "पारिवारिक पहचान दस्तावेज (जैसे राशन कार्ड, पीएम पत्र)"
      ],
      steps: [
        "PMJAY पोर्टल या निकटतम आयुष्मान केंद्र/कॉमन सर्विस सेंटर (CSC) पर जाएं",
        "राशन कार्ड नंबर या पंजीकृत मोबाइल नंबर का उपयोग करके पात्रता की जांच करें",
        "ई-केवाईसी (बायोमेट्रिक सत्यापन या आधार ओटीपी) पूरा करें",
        "आयुष्मान गोल्डन कार्ड डाउनलोड करें"
      ],
      processingTime: "त्वरित / कार्ड निर्माण के लिए 3 दिन तक",
      officialPortal: "प्रधानमंत्री जन आरोग्य योजना पोर्टल (pmjay.gov.in)"
    },
    "pm-kisan": {
      name: "पीएम किसान सम्मान निधि",
      purpose: "सभी भूमिधारक किसान परिवारों को प्रति वर्ष ₹6,000 की आय सहायता, तीन समान किस्तों में।",
      documents: [
        "आधार कार्ड",
        "बैंक खाता पासबुक (आधार से लिंक)",
        "भूमि स्वामित्व रिकॉर्ड / भूमि उत्परिवर्तन प्रति (खतौनी)"
      ],
      steps: [
        "आधिकारिक पीएम-किसान पोर्टल पर जाएं",
        "'फार्मर कॉर्नर' पर जाएं और 'न्यू फार्मर रजिस्ट्रेशन' पर क्लिक करें",
        "आधार और मोबाइल विवरण दर्ज करें, और ओटीपी सत्यापन पूरा करें",
        "व्यक्तिगत, बैंक और भूमि रिकॉर्ड विवरण भरें, और दस्तावेज जमा करें"
      ],
      processingTime: "राज्य भौतिक सत्यापन अनुमोदन के आधार पर भिन्न",
      officialPortal: "पीएम-किसान पोर्टल (pmkisan.gov.in)"
    }
  }
};

(SERVICE_TRANSLATIONS as any).mr = SERVICE_TRANSLATIONS.hi;

