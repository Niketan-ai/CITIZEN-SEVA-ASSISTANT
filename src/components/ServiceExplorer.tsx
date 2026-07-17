import { useState, useMemo, useEffect } from "react";
import { INDIAN_SERVICES, ServiceInfo } from "../types";
import { TRANSLATIONS, SERVICE_TRANSLATIONS } from "../translations";
import { Search, FileText, Calendar, Compass, ExternalLink, ShieldAlert, CheckCircle2, Volume2, VolumeX } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ServiceExplorerProps {
  onSelectService: (serviceName: string) => void;
  language?: "en" | "hi";
}

export default function ServiceExplorer({ onSelectService, language = "en" }: ServiceExplorerProps) {
  const t = TRANSLATIONS[language];
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"all" | "certificates" | "welfare" | "schemes">("all");
  const [activeServiceId, setActiveServiceId] = useState<string | null>("income-certificate");
  const [isSpeaking, setIsSpeaking] = useState(false);

  const categories = [
    { id: "all", label: t.allServices },
    { id: "certificates", label: t.certificates },
    { id: "welfare", label: t.welfare },
    { id: "schemes", label: t.schemes }
  ];

  // Stop TTS if active service shifts
  useEffect(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [activeServiceId]);

  // Clean up Speech on unmount
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Map service ID to category
  const getCategory = (id: string): "certificates" | "welfare" | "schemes" => {
    if (id.includes("certificate")) return "certificates";
    if (id === "ration-card" || id === "old-age-pension" || id === "scholarship") return "welfare";
    return "schemes";
  };

  const translatedServices = useMemo(() => {
    return INDIAN_SERVICES.map(service => {
      const trans = SERVICE_TRANSLATIONS[language]?.[service.id];
      return {
        ...service,
        name: trans?.name || service.name,
        purpose: trans?.purpose || service.purpose,
        documents: trans?.documents || service.documents,
        steps: trans?.steps || service.steps,
        processingTime: trans?.processingTime || service.processingTime,
        officialPortal: trans?.officialPortal || service.officialPortal,
      };
    });
  }, [language]);

  const filteredServices = useMemo(() => {
    return translatedServices.filter((service) => {
      const matchesSearch =
        service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        service.purpose.toLowerCase().includes(searchQuery.toLowerCase());
      
      const category = getCategory(service.id);
      const matchesCategory = selectedCategory === "all" || category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [translatedServices, searchQuery, selectedCategory]);

  const activeService = useMemo(() => {
    return translatedServices.find((s) => s.id === activeServiceId) || translatedServices[0];
  }, [translatedServices, activeServiceId]);

  // Read service rules aloud
  const handleToggleSpeak = () => {
    if (!window.speechSynthesis) {
      alert("Text-to-speech is not supported in your browser.");
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    
    // Construct friendly spoken text
    const spokenText = language === "hi"
      ? `सेवा का नाम: ${activeService.name}। उद्देश्य: ${activeService.purpose}। आवश्यक दस्तावेज़ हैं: ${activeService.documents.join(", ")}। अधिक जानकारी के लिए राज्य पोर्टल देखें।`
      : `Service Title: ${activeService.name}. ${activeService.purpose}. Required documents are: ${activeService.documents.join(", ")}. Please consult the regional portal for state-specific rules.`;
    
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = language === "hi" ? "hi-IN" : "en-IN";
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div id="service-explorer" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left List of Services */}
      <div className="lg:col-span-5 flex flex-col space-y-4">
        {/* Search and Filters */}
        <div className="bg-white dark:bg-slate-900 rounded-xl p-4 shadow-xs border border-slate-100 dark:border-slate-800/80 space-y-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
            <input
              id="search-services-input"
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-slate-800 dark:text-slate-100 placeholder:text-slate-400 h-11"
            />
          </div>

          {/* Categories Tab */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {categories.map((cat) => (
              <button
                id={`cat-btn-${cat.id}`}
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id as any)}
                className={`px-3 py-2.5 rounded-lg text-xs font-medium transition-all cursor-pointer min-h-[40px] flex items-center justify-center ${
                  selectedCategory === cat.id
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-100 dark:border-slate-800"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Service Cards list */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800/80 shadow-xs overflow-hidden flex-1 max-h-[500px] overflow-y-auto pr-1">
          {filteredServices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
              <Compass className="h-8 w-8 text-slate-300 mb-2 animate-pulse" />
              <p className="text-slate-500 text-sm font-medium">{t.noServicesFound}</p>
              <p className="text-xs text-slate-400 mt-1">{t.resetSearch}</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-850">
              {filteredServices.map((service) => {
                const isActive = activeServiceId === service.id;
                const cat = getCategory(service.id);
                const translatedCategoryLabel = cat === "certificates" ? t.certificates : cat === "welfare" ? t.welfare : t.schemes;
                return (
                  <button
                    id={`service-item-${service.id}`}
                    key={service.id}
                    onClick={() => setActiveServiceId(service.id)}
                    className={`w-full text-left p-4 transition-all duration-150 flex items-start gap-3 cursor-pointer ${
                      isActive 
                        ? "bg-emerald-50/75 dark:bg-emerald-950/20 border-l-4 border-emerald-600" 
                        : "hover:bg-slate-50/50 dark:hover:bg-slate-950/10 border-l-4 border-transparent"
                    }`}
                  >
                    <div className={`p-2 rounded-lg mt-0.5 ${
                      isActive ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400" : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                    }`}>
                      <FileText className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className={`text-sm font-semibold truncate ${isActive ? "text-emerald-900 dark:text-emerald-200" : "text-slate-800 dark:text-slate-300"}`}>
                          {service.name}
                        </h4>
                        <span className={`text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full ${
                          cat === "certificates" ? "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400" :
                          cat === "welfare" ? "bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400" : "bg-indigo-50 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400"
                        }`}>
                          {translatedCategoryLabel}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                        {service.purpose}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right Detailed Panel */}
      <div className="lg:col-span-7">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeService.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800/80 shadow-xs overflow-hidden flex flex-col h-full"
          >
            {/* Header */}
            <div className="bg-linear-to-r from-slate-900 to-slate-800 text-white p-4 sm:p-6 relative overflow-hidden">
              <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none translate-x-8 translate-y-8">
                <FileText className="w-48 h-48" />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full">
                    {t.verifiedInfo}
                  </span>
                  {activeService.processingTime && (
                    <span className="text-[10px] bg-white/10 text-slate-200 font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {activeService.processingTime}
                    </span>
                  )}
                </div>

                {/* Voice read-aloud button */}
                <button
                  type="button"
                  onClick={handleToggleSpeak}
                  className={`px-3 py-2 sm:px-2.5 sm:py-1 rounded-lg text-xs sm:text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer min-h-[40px] sm:min-h-0 ${
                    isSpeaking
                      ? "bg-red-500/35 text-red-200 border border-red-500/40 animate-pulse"
                      : "bg-white/15 text-slate-100 hover:bg-white/25 border border-white/10"
                  }`}
                  title={isSpeaking ? t.stopListening : t.speakDetails}
                >
                  {isSpeaking ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5" /> <span>{t.stopListening}</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" /> <span>{t.speakDetails}</span>
                    </>
                  )}
                </button>
              </div>

              <h3 className="text-lg sm:text-xl font-bold tracking-tight mb-2 text-white">
                {activeService.name}
              </h3>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-xl">
                {activeService.purpose}
              </p>
            </div>

            {/* Content body */}
            <div className="p-4 sm:p-6 space-y-6 flex-1">
              {/* Required Documents */}
              <div>
                <h5 className="text-xs uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500 mb-3 flex items-center gap-1.5">
                  <span className="w-1.5 h-3 bg-emerald-600 rounded-full"></span>
                  {t.requiredDocs}
                </h5>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeService.documents.map((doc, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950/45 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800/60">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Steps */}
              {activeService.steps && activeService.steps.length > 0 && (
                <div>
                  <h5 className="text-xs uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500 mb-3 flex items-center gap-1.5">
                    <span className="w-1.5 h-3 bg-emerald-600 rounded-full"></span>
                    {t.appProcedure}
                  </h5>
                  <div className="space-y-3 relative before:absolute before:left-3.5 before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-100 dark:before:bg-slate-800/60">
                    {activeService.steps.map((step, idx) => (
                      <div key={idx} className="flex gap-4 relative">
                        <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-300 shrink-0 z-10">
                          {idx + 1}
                        </div>
                        <div className="bg-slate-50/50 dark:bg-slate-950/20 p-3 rounded-lg border border-slate-100 dark:border-slate-800/40 flex-1">
                          <p className="text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                            {step}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* State Warning & Actions */}
              <div className="bg-amber-50/50 dark:bg-amber-950/10 border border-amber-200/50 dark:border-amber-900/30 rounded-xl p-4 flex gap-3 text-amber-900 dark:text-amber-400 text-xs">
                <ShieldAlert className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
                <div>
                  <strong className="font-semibold text-amber-900 dark:text-amber-300">{t.importantNoticeTitle}</strong>
                  <p className="text-amber-800/90 dark:text-amber-400 mt-0.5 leading-relaxed">
                    {t.importantNoticeDesc}
                  </p>
                </div>
              </div>
            </div>

            {/* Footer actions */}
            <div className="bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800/80 p-4 sm:px-6 sm:py-4 flex flex-col sm:flex-row gap-4 items-stretch sm:items-center sm:justify-between shrink-0">
              <div className="flex items-center justify-between sm:justify-start gap-2.5">
                <span className="text-xs font-semibold text-slate-500">{t.officialPortalText}</span>
                <span className="text-xs font-mono bg-slate-200/60 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-700 dark:text-slate-300">
                  {activeService.officialPortal}
                </span>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  id="ask-seva-assistant-btn"
                  onClick={() => onSelectService(activeService.name)}
                  className="w-full sm:w-auto px-4 py-2.5 sm:py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-all shadow-xs cursor-pointer min-h-[44px] sm:min-h-0 flex items-center justify-center"
                >
                  {language === "hi" ? "इसके बारे में एआई सहायक से पूछें" : "Ask AI Assistant About This"}
                </button>
                <a
                  href="https://www.india.gov.in"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full sm:w-auto px-4 py-2.5 sm:py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-0"
                >
                  <span>{t.goToPortal}</span> <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
