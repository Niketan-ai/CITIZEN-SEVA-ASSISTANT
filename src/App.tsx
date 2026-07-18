import { useState, useEffect } from "react";
import ServiceExplorer from "./components/ServiceExplorer";
import ChatInterface from "./components/ChatInterface";
import TrackerSection from "./components/TrackerSection";
import { Compass, MessageSquare, Landmark, Info, ExternalLink, ShieldCheck, Activity, Sun, Moon, Bell, Languages } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { TRANSLATIONS } from "./translations";

export default function App() {
  const [activeTab, setActiveTab] = useState<"explorer" | "chat" | "tracker">("chat");
  const [selectedServicePrompt, setSelectedServicePrompt] = useState<string | null>(null);
  
  // Multilingual state ("en" | "hi" | "mr")
  const [language, setLanguage] = useState<"en" | "hi" | "mr">("en");
  const t = TRANSLATIONS[language];

  // Dark Theme state
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window !== "undefined") {
      const savedTheme = localStorage.getItem("seva_theme");
      if (savedTheme === "dark" || savedTheme === "light") {
        return savedTheme;
      }
      // Detect system preference
      if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
        return "dark";
      }
    }
    return "light";
  });

  // Notification / Toast state
  const [toast, setToast] = useState<{ text: string; type: "success" | "info" | "warning" } | null>(null);

  // Apply theme to document element
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("seva_theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    
    // Localized switch notification toast
    const msg = language === "hi"
      ? `थीम बदलकर ${nextTheme === "light" ? "लाइट" : "डार्क"} कर दी गई है`
      : `Switched to ${nextTheme === "light" ? "Light" : "Dark"} Theme`;
    showNotification(msg, "info");
  };

  const showNotification = (text: string, type: "success" | "info" | "warning") => {
    setToast({ text, type });
  };

  // Auto clear toast
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleSelectServiceForChat = (serviceName: string) => {
    setSelectedServicePrompt(`How do I apply for a ${serviceName}? Please guide me.`);
    setActiveTab("chat");
    
    const msg = language === "hi"
      ? `${serviceName} के दिशानिर्देशों को देखा जा रहा है`
      : `Consulting guidelines for ${serviceName}`;
    showNotification(msg, "success");
  };

  const handleClearPrompt = () => {
    setSelectedServicePrompt(null);
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-slate-50/50 dark:bg-slate-950 flex flex-col font-sans text-slate-800 dark:text-slate-100 transition-colors duration-200 antialiased">
      
      {/* Decorative Top Tricolor Indicator */}
      <div className="h-1.5 w-full flex shrink-0">
        <div className="h-full w-1/3 bg-orange-500"></div>
        <div className="h-full w-1/3 bg-white"></div>
        <div className="h-full w-1/3 bg-emerald-600"></div>
      </div>

      {/* Main Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 shadow-3xs sticky top-0 z-50 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 md:py-0 md:h-16 flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-4">
          
          {/* Logo Brand Block & mobile controls */}
          <div className="flex items-center justify-between w-full md:w-auto gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-700 dark:bg-emerald-800 flex items-center justify-center text-white font-bold shadow-md shadow-emerald-700/10 shrink-0">
                <Landmark className="w-5.5 h-5.5 text-orange-100" />
              </div>
              <div className="min-w-0">
                <h1 id="app-title" className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-50 tracking-tight flex items-center gap-1.5 leading-tight">
                  {t.appTitle}
                </h1>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium truncate">
                  {t.appSubtitle}
                </p>
              </div>
            </div>

            {/* Right Action Widgets for Mobile only */}
            <div className="flex items-center gap-1.5 md:hidden shrink-0">
              <button
                id="language-switcher-btn-mobile"
                onClick={() => {
                  let nextLang: "en" | "hi" | "mr" = "en";
                  if (language === "en") nextLang = "hi";
                  else if (language === "hi") nextLang = "mr";
                  else nextLang = "en";
                  setLanguage(nextLang);
                  showNotification(
                    nextLang === "hi" 
                      ? "भाषा बदलकर हिंदी कर दी गई है।" 
                      : nextLang === "mr"
                      ? "भाषा बदलून मराठी करण्यात आली आहे."
                      : "Interface language switched to English.",
                    "success"
                  );
                }}
                className="flex items-center justify-center gap-1 h-11 px-2.5 text-xs font-bold border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors rounded-xl cursor-pointer"
                title={language === "en" ? "हिन्दी में बदलें" : language === "hi" ? "मराठीत बदला" : "Switch to English"}
              >
                <Languages className="w-4 h-4" />
                <span>{language === "en" ? "हिन्दी" : language === "hi" ? "मराठी" : "Eng"}</span>
              </button>

              <button
                id="theme-toggle-btn-mobile"
                onClick={toggleTheme}
                className="h-11 w-11 flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 transition-colors cursor-pointer"
                title="Toggle Light/Dark mode"
              >
                {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </button>
            </div>
          </div>



          {/* Centered Tab Navigation - Expanded to fill screen on mobile, regular on desktop */}
          <div className="w-full md:w-auto flex justify-center">
            <div className="flex bg-slate-100/85 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/50 dark:border-slate-800/80 w-full sm:w-auto">
              <button
                id="tab-chat-btn"
                onClick={() => setActiveTab("chat")}
                className={`flex-1 sm:flex-initial h-11 flex items-center justify-center gap-1.5 px-4 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === "chat"
                    ? "bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-400 shadow-xs font-bold"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span className="hidden sm:inline">{t.tabChat}</span>
                <span className="sm:hidden">{t.tabChatShort}</span>
              </button>

              <button
                id="tab-explorer-btn"
                onClick={() => setActiveTab("explorer")}
                className={`flex-1 sm:flex-initial h-11 flex items-center justify-center gap-1.5 px-4 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === "explorer"
                    ? "bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-400 shadow-xs font-bold"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                <Compass className="w-4 h-4" />
                <span className="hidden sm:inline">{t.tabExplorer}</span>
                <span className="sm:hidden">{t.tabExplorerShort}</span>
              </button>

              <button
                id="tab-tracker-btn"
                onClick={() => setActiveTab("tracker")}
                className={`flex-1 sm:flex-initial h-11 flex items-center justify-center gap-1.5 px-4 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === "tracker"
                    ? "bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-400 shadow-xs font-bold"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                <Activity className="w-4 h-4" />
                <span className="hidden sm:inline">{t.tabTracker}</span>
                <span className="sm:hidden">{t.tabTrackerShort}</span>
              </button>
            </div>
          </div>

          {/* Right Action Widgets for Desktop only */}
          <div className="hidden md:flex items-center gap-2">
            


            {/* Highly accessible multilingual switcher */}
            <button
              id="language-switcher-btn"
              onClick={() => {
                let nextLang: "en" | "hi" | "mr" = "en";
                if (language === "en") nextLang = "hi";
                else if (language === "hi") nextLang = "mr";
                else nextLang = "en";
                setLanguage(nextLang);
                showNotification(
                  nextLang === "hi" 
                    ? "भाषा बदलकर हिंदी कर दी गई है।" 
                    : nextLang === "mr"
                    ? "भाषा बदलून मराठी करण्यात आली आहे."
                    : "Interface language switched to English.",
                  "success"
                );
              }}
              className="flex items-center gap-1 px-2.5 py-2 text-xs font-bold border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors rounded-xl cursor-pointer"
              title={language === "en" ? "हिन्दी में बदलें" : language === "hi" ? "मराठीत बदला" : "Switch to English"}
            >
              <Languages className="w-3.5 h-3.5" />
              <span>{language === "en" ? "हिन्दी" : language === "hi" ? "मराठी" : "Eng"}</span>
            </button>

            {/* Theme toggle switch */}
            <button
              id="theme-toggle-btn"
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 transition-colors cursor-pointer"
              title="Toggle Light/Dark mode"
            >
              {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            <a
              href="https://www.india.gov.in"
              target="_blank"
              rel="noreferrer"
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
            >
              <span>{t.officialPortalLabel}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 flex flex-col space-y-6">
        
        {/* Banner/Intro */}
        <div className="bg-linear-to-r from-emerald-850 via-emerald-850 to-teal-800 text-white rounded-2xl p-5 sm:p-6 md:p-8 shadow-xs relative overflow-hidden">
          <div className="absolute right-0 top-0 opacity-5 pointer-events-none translate-x-12 -translate-y-12 select-none">
            <Landmark className="w-96 h-96" />
          </div>

          <div className="relative z-10 max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-emerald-200 text-[10px] font-bold tracking-wider uppercase border border-white/5">
              <ShieldCheck className="w-3.5 h-3.5" /> {t.bannerTag}
            </div>
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold tracking-tight">
              {t.bannerTitle}
            </h2>
            <p className="text-slate-200 text-xs md:text-sm leading-relaxed">
              {t.bannerDesc}
            </p>

            {/* Quick banner tracker promo */}
            <div className="pt-2">
              <button
                id="banner-track-promo-btn"
                onClick={() => setActiveTab("tracker")}
                className="inline-flex items-center justify-center gap-1 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold h-11 px-4 rounded-lg border border-white/10 transition-all cursor-pointer"
              >
                <span>{t.bannerPromoBtn}</span>
                <Activity className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic View switching based on active tab */}
        <div className="flex-1">
          {activeTab === "explorer" && (
            <ServiceExplorer onSelectService={handleSelectServiceForChat} language={language} />
          )}

          {activeTab === "chat" && (
            <div className="max-w-3xl mx-auto">
              <ChatInterface
                initialPrompt={selectedServicePrompt}
                onClearPrompt={handleClearPrompt}
                language={language}
                onNotify={showNotification}
              />
            </div>
          )}

          {activeTab === "tracker" && (
            <TrackerSection onNotify={showNotification} language={language} />
          )}
        </div>

        {/* Information Notice */}
        <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-xl p-4 flex gap-3 text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
          <Info className="h-5 w-5 text-slate-400 shrink-0 mt-0.5" />
          <div>
            <strong className="font-semibold text-slate-700 dark:text-slate-300">{t.disclaimerTitle}</strong>
            <p className="text-slate-500/90 dark:text-slate-400 mt-0.5">
              {t.disclaimerDesc}
            </p>
          </div>
        </div>
      </main>

      {/* Floating Notifications Toast alert block */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-4 left-4 right-4 sm:bottom-6 sm:right-6 sm:left-auto sm:max-w-sm z-50 shadow-lg rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-start gap-3"
          >
            <div className={`p-2 rounded-lg shrink-0 ${
              toast.type === "success" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400" :
              toast.type === "warning" ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400" :
              "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-400"
            }`}>
              <Bell className="w-4 h-4" />
            </div>
            <div className="flex-1 text-xs pr-1">
              <strong className="font-bold text-slate-900 dark:text-slate-50 capitalize">
                {language === "hi" ? "सेवा अलर्ट" : "Seva Alert"}
              </strong>
              <p className="text-slate-500 dark:text-slate-400 mt-0.5 font-medium leading-relaxed">{toast.text}</p>
            </div>
            <button
              id="close-toast-btn"
              onClick={() => setToast(null)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg font-bold h-11 w-11 flex items-center justify-center -mt-2 -mr-2 bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-xl cursor-pointer"
            >
              &times;
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-850 py-6 mt-12 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center">
          <p className="text-xs text-slate-400 dark:text-slate-500">
            {t.footerCopyright}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-400 dark:text-slate-500">
            <a href="https://www.india.gov.in" target="_blank" rel="noreferrer" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors">{t.footerNationalPortal}</a>
            <span>•</span>
            <a href="https://pmjay.gov.in" target="_blank" rel="noreferrer" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors">PMJAY</a>
            <span>•</span>
            <a href="https://pmkisan.gov.in" target="_blank" rel="noreferrer" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors">PM-Kisan</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
