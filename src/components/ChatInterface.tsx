import React, { useState, useRef, useEffect } from "react";
import { ChatMessage, PRESET_PROMPTS } from "../types";
import { TRANSLATIONS } from "../translations";
import { Send, Sparkles, Languages, AlertCircle, RefreshCw, Landmark, CheckCircle, Info, Volume2, VolumeX, Mic, MicOff, Share2, Copy, Check, Play, Pause, Square, RotateCcw } from "lucide-react";
import { STATE_OPTIONS } from "../utils/portalResolver";

interface ChatInterfaceProps {
  initialPrompt?: string | null;
  onClearPrompt?: () => void;
  language?: "en" | "hi" | "mr";
  onNotify?: (text: string, type: "success" | "info" | "warning") => void;
}

export default function ChatInterface({ initialPrompt, onClearPrompt, language = "en", onNotify }: ChatInterfaceProps) {
  const t = TRANSLATIONS[language];
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "bot",
      text: "Namaste! 🙏 Welcome to Citizen Seva Assistant, your dedicated assistant for Indian e-governance services. \n\nI can help you understand requirements, steps, and document needs for various national services like **Income Certificates**, **Birth & Death Certificates**, **Caste Certificates**, **Ration Cards**, **Ayushman Bharat**, **PM Kisan**, and more.\n\n*Feel free to ask me questions in English or Hindi!*",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    }
  ]);

  // Translate welcome message when language toggles
  useEffect(() => {
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id === "welcome") {
          return {
            ...m,
            text: t.chatWelcomeMessage
          };
        }
        return m;
      })
    );
  }, [language]);
  const [inputText, setInputText] = useState("");
  const [selectedState, setSelectedState] = useState<string>(() => {
    return localStorage.getItem("seva_selected_state") || "national";
  });

  // Sync selected state across components
  useEffect(() => {
    const handleStorageChange = () => {
      const saved = localStorage.getItem("seva_selected_state") || "national";
      if (saved !== selectedState) {
        setSelectedState(saved);
      }
    };
    window.addEventListener("storage", handleStorageChange);
    handleStorageChange();
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [selectedState]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [lastSentText, setLastSentText] = useState<string | null>(null);

  // Voice Speech states
  const [speechState, setSpeechState] = useState<{
    msgId: string | null;
    status: "idle" | "playing" | "paused";
  }>({ msgId: null, status: "idle" });

  const [isVoiceManuallyEnabled, setIsVoiceManuallyEnabled] = useState<boolean>(() => {
    return sessionStorage.getItem("seva_voice_manually_enabled") === "true";
  });

  const [wasLastInputVoice, setWasLastInputVoice] = useState<boolean>(false);

  const [isVoiceOutputEnabled, setIsVoiceOutputEnabled] = useState<boolean>(() => {
    const saved = sessionStorage.getItem("seva_voice_output_enabled");
    return saved !== null ? saved === "true" : false;
  });

  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const lastMessageRef = useRef<HTMLDivElement>(null);

  const [isAtBottom, setIsAtBottom] = useState(true);
  const [showNewMessagesBtn, setShowNewMessagesBtn] = useState(false);
  const wasAtBottomRef = useRef(true);

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    // A small threshold of 35px is standard and robust for detection
    const atBottom = scrollHeight - scrollTop - clientHeight < 35;
    setIsAtBottom(atBottom);
    wasAtBottomRef.current = atBottom;

    if (atBottom) {
      setShowNewMessagesBtn(false);
    }
  };

  const scrollToBottom = (behavior: "smooth" | "auto" = "smooth") => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      container.scrollTo({
        top: container.scrollHeight,
        behavior
      });
    }
  };

  // Scroll logic on messages change
  useEffect(() => {
    if (messages.length === 0) return;
    const lastMsg = messages[messages.length - 1];

    if (lastMsg.sender === "user") {
      // When user sends a message, always scroll to the bottom smoothly to show their message
      const timer = setTimeout(() => {
        scrollToBottom("smooth");
      }, 50);
      return () => clearTimeout(timer);
    } else if (lastMsg.sender === "bot") {
      // When a bot response arrives:
      // Only scroll to top of the new assistant message if the user was already at the bottom.
      // This stops automated scrolling from skipping to the bottom of long responses and
      // makes the first lines of the new assistant message immediately visible.
      if (wasAtBottomRef.current) {
        const timer = setTimeout(() => {
          if (lastMessageRef.current && scrollContainerRef.current) {
            const container = scrollContainerRef.current;
            const element = lastMessageRef.current;
            const targetScrollTop = element.offsetTop - container.offsetTop - 12;
            container.scrollTo({
              top: Math.max(0, targetScrollTop),
              behavior: "smooth"
            });
          } else {
            scrollToBottom("smooth");
          }
        }, 60);
        return () => clearTimeout(timer);
      } else {
        // If they scrolled up, preserve scroll position and show the "New Messages" button
        setShowNewMessagesBtn(true);
      }
    }
  }, [messages]);

  // Scroll logic when loading status changes
  useEffect(() => {
    if (isLoading) {
      // Only scroll to bottom for typing indicator if the user was already at the bottom
      if (wasAtBottomRef.current) {
        const timer = setTimeout(() => {
          scrollToBottom("smooth");
        }, 50);
        return () => clearTimeout(timer);
      }
    }
  }, [isLoading]);

  // Handle initial prompt from ServiceExplorer
  useEffect(() => {
    if (initialPrompt) {
      handleSendMessage(initialPrompt);
      if (onClearPrompt) onClearPrompt();
    }
  }, [initialPrompt]);

  // Clean up Speech on unmount
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleToggleVoiceOutput = () => {
    const nextVal = !isVoiceOutputEnabled;
    setIsVoiceOutputEnabled(nextVal);
    setIsVoiceManuallyEnabled(nextVal);
    sessionStorage.setItem("seva_voice_output_enabled", nextVal ? "true" : "false");
    sessionStorage.setItem("seva_voice_manually_enabled", nextVal ? "true" : "false");

    if (!nextVal && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setSpeechState({ msgId: null, status: "idle" });
    }

    if (onNotify) {
      onNotify(
        language === "hi"
          ? (nextVal ? "वॉयस आउटपुट चालू किया गया" : "वॉयस आउटपुट बंद किया गया")
          : language === "mr"
          ? (nextVal ? "आवाज आउटपुट सुरू केला" : "आवाज आउटपुट बंद केला")
          : (nextVal ? "Voice output enabled" : "Voice output muted"),
        "info"
      );
    }
  };

  const prepareTextForSpeaking = (text: string): { speechText: string; summarySpeechText: string } => {
    // Clean markdown and formatting characters
    let clean = text
      .replace(/\*\*/g, "") // Bold
      .replace(/\*/g, "")   // Italic
      .replace(/__+/g, "")  // Lines
      .replace(/###?\s+/g, "") // Headings
      .replace(/`[^`]+`/g, (m) => m.replace(/`/g, "")) // Inline code blocks
      .replace(/🙏/g, "Namaste")
      .trim();

    // Adjust common abbreviations for better Indian English / Hindi / Marathi TTS pronunciation
    const pronunciationMap: { search: RegExp; replace: string }[] = [
      { search: /PM-JAY/gi, replace: "P M Jay" },
      { search: /PMJAY/gi, replace: "P M Jay" },
      { search: /PM-Kisan/gi, replace: "P M Kisan" },
      { search: /PM Kisan/gi, replace: "P M Kisan" },
      { search: /e-District/gi, replace: "e district" },
      { search: /e-KYC/gi, replace: "e K Y C" },
      { search: /IFSC/gi, replace: "I F S C" },
      { search: /SDM/gi, replace: "S D M" },
      { search: /Aadhaar/gi, replace: "Aadhaar" },
      { search: /CSC/g, replace: "C S C" },
      { search: /NSP/g, replace: "N S P" },
      { search: /OTP/g, replace: "O T P" }
    ];

    pronunciationMap.forEach((p) => {
      clean = clean.replace(p.search, p.replace);
    });

    // Formatting bullets and numbers to sound natural and conversational
    clean = clean
      .replace(/^\s*-\s+/gm, " Point. ")
      .replace(/^\s*\d+\.\s+/gm, (match) => ` Step ${match.trim()} `)
      .replace(/\n+/g, ". "); // Add natural pauses on newlines

    // Create a concise summary for speech when the response is long
    if (clean.length > 350) {
      const segments = clean.split(/[.।]/);
      const mainSummary = segments.slice(0, 2).map(s => s.trim()).filter(Boolean).join(". ");
      
      let speechSummary = "";
      if (language === "hi") {
        speechSummary = `मुख्य बिंदुओं का सारांश इस प्रकार है: ${mainSummary}। अब विस्तृत जानकारी इस प्रकार है: ${clean}`;
      } else if (language === "mr") {
        speechSummary = `मुख्य मुद्द्यांचा सारांश खालीलप्रमाणे आहे: ${mainSummary}। आता सविस्तर माहिती खालीलप्रमाणे आहे: ${clean}`;
      } else {
        speechSummary = `Here is a summary of the key points: ${mainSummary}. Now, here are the detailed points: ${clean}`;
      }
      return { speechText: clean, summarySpeechText: speechSummary };
    }

    return { speechText: clean, summarySpeechText: clean };
  };

  const handlePlaySpeech = (msgId: string, textToSpeak: string) => {
    if (!window.speechSynthesis) {
      alert("Text-to-speech is not supported in your browser.");
      return;
    }

    window.speechSynthesis.cancel();

    const { summarySpeechText } = prepareTextForSpeaking(textToSpeak);
    const utterance = new SpeechSynthesisUtterance(summarySpeechText);

    if (language === "hi") {
      utterance.lang = "hi-IN";
    } else if (language === "mr") {
      utterance.lang = "mr-IN";
    } else {
      utterance.lang = "en-IN";
    }

    // Set natural rate and pitch for Indian pronunciation accent
    utterance.rate = 0.92;
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      setSpeechState({ msgId, status: "playing" });
    };

    utterance.onend = () => {
      setSpeechState({ msgId: null, status: "idle" });
    };

    utterance.onerror = (e) => {
      if (e.error === "interrupted" || e.error === "canceled") {
        console.warn("SpeechSynthesisUtterance info:", e.error);
      } else {
        console.error("SpeechSynthesisUtterance error:", e);
      }
      setSpeechState({ msgId: null, status: "idle" });
    };

    setSpeechState({ msgId, status: "playing" });
    window.speechSynthesis.speak(utterance);
  };

  const handlePauseSpeech = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.pause();
      setSpeechState((prev) => ({ ...prev, status: "paused" }));
    }
  };

  const handleResumeSpeech = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.resume();
      setSpeechState((prev) => ({ ...prev, status: "playing" }));
    }
  };

  const handleStopSpeech = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setSpeechState({ msgId: null, status: "idle" });
  };

  const handleSendMessage = async (textToSend: string, isVoiceInput: boolean = false) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;

    // Save message for retry functionality
    setLastSentText(trimmed);

    // Cancel any active speech when a new message is sent
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setSpeechState({ msgId: null, status: "idle" });

    // Handle user's input voice vs typing mode preference
    if (isVoiceInput) {
      setWasLastInputVoice(true);
      setIsVoiceOutputEnabled(true);
      sessionStorage.setItem("seva_voice_output_enabled", "true");
    } else {
      setWasLastInputVoice(false);
      // Switch back to text-only if user types, unless they manually turned on Voice Mode
      if (!isVoiceManuallyEnabled) {
        setIsVoiceOutputEnabled(false);
        sessionStorage.setItem("seva_voice_output_enabled", "false");
      }
    }

    // Add user message
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: messages.slice(-10), // Send last 10 messages for context
          state: selectedState
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to communicate with the server.");
      }

      const data = await response.json();
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: data.text || "I could not find verified information. Please visit the official government website or contact the concerned department.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };

      setMessages((prev) => [...prev, botMsg]);

      // If voice output is enabled (either via voice input or manually), play it automatically
      const currentVoiceEnabled = isVoiceInput || isVoiceManuallyEnabled || (sessionStorage.getItem("seva_voice_output_enabled") === "true");
      if (currentVoiceEnabled) {
        setTimeout(() => {
          handlePlaySpeech(botMsg.id, botMsg.text);
        }, 300);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Something went wrong. Please check your API key / secrets and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Device Sharing & Clipboard fallback
  const handleShare = async (msgId: string, textToShare: string) => {
    // Format text beautifully for sharing (removing markdown bold/italics symbols)
    const cleanText = textToShare
      .replace(/\*\*/g, "")
      .replace(/\*/g, "")
      .trim();

    const shareData = {
      title: "Citizen Seva Assistant - Service Information",
      text: cleanText,
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        if (onNotify) {
          onNotify(t.chatShareSuccessToast, "success");
        }
      } catch (err: any) {
        if (err.name !== "AbortError") {
          fallbackCopyToClipboard(msgId, cleanText);
        }
      }
    } else {
      fallbackCopyToClipboard(msgId, cleanText);
    }
  };

  const fallbackCopyToClipboard = (msgId: string, text: string) => {
    navigator.clipboard.writeText(text).then(
      () => {
        setCopiedMsgId(msgId);
        if (onNotify) {
          onNotify(t.chatShareCopiedToast, "success");
        }
        setTimeout(() => {
          setCopiedMsgId(null);
        }, 2000);
      },
      (err) => {
        console.error("Failed to copy text: ", err);
      }
    );
  };

  // Speech to Text (Microphone Input)
  const handleToggleListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge.");
      return;
    }

    setMicError(null);

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    
    // Support the selected language for transcription
    recognition.lang = language === "hi" ? "hi-IN" : language === "mr" ? "mr-IN" : "en-IN"; 

    recognition.onstart = () => {
      setIsListening(true);
      // Cancel active speech output when user begins speaking to avoid echoing
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      setSpeechState({ msgId: null, status: "idle" });
    };

    recognition.onresult = (event: any) => {
      const speechToTextResult = event.results[0][0].transcript;
      if (speechToTextResult.trim()) {
        // Automatically submit user query as a voice query
        handleSendMessage(speechToTextResult, true);
      }
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      if (event.error === "no-speech" || event.error === "aborted") {
        console.warn("Speech Recognition Info:", event.error);
        setIsListening(false);
        return;
      }
      console.error("Speech Recognition Error:", event.error);
      if (event.error === "not-allowed") {
        setMicError("Microphone access was denied or is blocked by iframe constraints. Please click the icon in your address bar to allow microphone access, or open the application in a new tab.");
      } else {
        setMicError(`Speech Recognition Error: ${event.error}`);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(inputText, false);
  };

  const handleResetChat = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setSpeechState({ msgId: null, status: "idle" });
    setMicError(null);
    setShowNewMessagesBtn(false);
    setMessages([
      {
        id: "welcome",
        sender: "bot",
        text: "Namaste! 🙏 Welcome to Citizen Seva Assistant, your dedicated assistant for Indian e-governance services. \n\nI can help you understand requirements, steps, and document needs for various national services like **Income Certificates**, **Birth & Death Certificates**, **Caste Certificates**, **Ration Cards**, **Ayushman Bharat**, **PM Kisan**, and more.\n\n*Feel free to ask me questions in English or Hindi!*",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      }
    ]);
    setErrorMsg(null);
  };

  // Helper to format/parse simple markdown elements (bold, lists, reminders, links)
  const renderMessageContent = (text: string) => {
    const lines = text.split("\n");
    return lines.map((line, idx) => {
      let trimmed = line.trim();

      // Check for bullet points
      if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
        const content = trimmed.substring(2);
        return (
          <div key={idx} className="flex items-start gap-2 my-1 pl-4">
            <span className="text-emerald-500 font-bold shrink-0">•</span>
            <span className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{parseLinksAndFormatting(content)}</span>
          </div>
        );
      }

      // Check for numbered lists
      const numberedRegex = /^(\d+)\.\s(.*)/;
      const match = trimmed.match(numberedRegex);
      if (match) {
        const num = match[1];
        const content = match[2];
        return (
          <div key={idx} className="flex items-start gap-2.5 my-1.5 pl-4">
            <span className="text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full w-5 h-5 flex items-center justify-center shrink-0">{num}</span>
            <span className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{parseLinksAndFormatting(content)}</span>
          </div>
        );
      }

      // Check for Header sections (like Service Name, Purpose, Required Documents)
      if (trimmed.startsWith("###") || trimmed.startsWith("##") || trimmed.toUpperCase() === "SERVICE NAME" || trimmed.toUpperCase() === "PURPOSE" || trimmed.toUpperCase() === "REQUIRED DOCUMENTS" || trimmed.toUpperCase() === "APPLICATION STEPS" || trimmed.toUpperCase() === "OFFICIAL PORTAL") {
        const headerText = trimmed.replace(/^##+\s*/, "");
        return (
          <h4 key={idx} className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide mt-4 mb-2 first:mt-1 flex items-center gap-1.5">
            <span className="w-1 h-3 bg-saffron-orange rounded-full bg-amber-500"></span>
            {headerText}
          </h4>
        );
      }

      // State warning/reminder block
      if (trimmed.toLowerCase().includes("vary by state") || trimmed.toLowerCase().includes("राज्य के अनुसार भिन्न")) {
        return (
          <div key={idx} className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40 rounded-lg p-3 my-3 text-xs text-amber-900 dark:text-amber-400 flex gap-2.5">
            <Info className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed font-medium">{parseLinksAndFormatting(trimmed)}</p>
          </div>
        );
      }

      // Default paragraph
      if (trimmed === "") {
        return <div key={idx} className="h-2"></div>;
      }

      return (
        <p key={idx} className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed my-1">
          {parseLinksAndFormatting(line)}
        </p>
      );
    });
  };

  // Helper to format/parse simple markdown elements (bold, lists, reminders, and links)
  const parseLinksAndFormatting = (text: string): React.ReactNode => {
    // Regex to match markdown links: [text](url)
    const linkRegex = /\[(.*?)\]\((.*?)\)/g;
    
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match;
    
    linkRegex.lastIndex = 0;
    
    while ((match = linkRegex.exec(text)) !== null) {
      const matchIndex = match.index;
      
      if (matchIndex > lastIndex) {
        const subtext = text.substring(lastIndex, matchIndex);
        parts.push(<span key={`text-${lastIndex}`}>{parseBoldText(subtext)}</span>);
      }
      
      const label = match[1];
      const url = match[2];
      parts.push(
        <a 
          key={`link-${matchIndex}`} 
          href={url} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="text-emerald-600 dark:text-emerald-400 hover:underline font-semibold inline-flex items-center gap-0.5"
        >
          {label}
        </a>
      );
      
      lastIndex = linkRegex.lastIndex;
    }
    
    if (lastIndex < text.length) {
      const subtext = text.substring(lastIndex);
      parts.push(<span key={`text-${lastIndex}`}>{parseBoldText(subtext)}</span>);
    }
    
    if (parts.length === 0) {
      return parseBoldText(text);
    }
    
    return <>{parts}</>;
  };

  // Replace double asterisks with bold tags
  const parseBoldText = (text: string) => {
    const parts = text.split(/\*\*(.*?)\*\*/g);
    return parts.map((part, i) => {
      if (i % 2 === 1) {
        return <strong key={i} className="font-semibold text-slate-950 dark:text-white">{part}</strong>;
      }
      // Check for simple italic
      const italicParts = part.split(/\*(.*?)\*/g);
      return italicParts.map((ipart, j) => {
        if (j % 2 === 1) {
          return <em key={j} className="italic text-slate-600 dark:text-slate-400">{ipart}</em>;
        }
        return ipart;
      });
    });
  };

  return (
    <div id="seva-chat-container" className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800/80 shadow-xs flex flex-col h-[600px] max-h-[calc(100vh-180px)] md:max-h-[600px] overflow-hidden">
      {/* Header bar */}
      <div className="bg-slate-50 dark:bg-slate-950 px-4 py-3 border-b border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="h-8 w-8 rounded-full bg-linear-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white font-bold text-sm shadow-xs">
              CS
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900"></div>
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1">
              {t.chatHeaderTitle} <Sparkles className="w-3 h-3 text-amber-500" />
            </h4>
            <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
              <Languages className="w-3 h-3" /> {t.chatHeaderSubtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 ml-auto mr-2 shrink-0">
          <label htmlFor="chat-state-select" className="text-[10px] sm:text-xs font-bold text-slate-400 dark:text-slate-500 flex items-center gap-1 shrink-0">
            <span>📍</span>
            <span className="hidden xs:inline">{language === "hi" ? "राज्य:" : "Select State:"}</span>
          </label>
          <select
            id="chat-state-select"
            value={selectedState}
            onChange={(e) => {
              const val = e.target.value;
              setSelectedState(val);
              localStorage.setItem("seva_selected_state", val);
              // Dispatch storage event to sync with other mounted components
              window.dispatchEvent(new Event("storage"));
              if (onNotify) {
                const stateObj = STATE_OPTIONS.find(st => st.id === val);
                const stateName = stateObj ? (language === "hi" ? stateObj.name.hi : stateObj.name.en) : val;
                onNotify(
                  language === "hi"
                    ? `राज्य बदलकर ${stateName} कर दिया गया है`
                    : `State changed to ${stateName}`,
                  "success"
                );
              }
            }}
            className="px-2 py-1 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-emerald-500 h-8 cursor-pointer shadow-3xs max-w-[100px] xs:max-w-[130px] sm:max-w-[160px] truncate"
          >
            {STATE_OPTIONS.map((st) => (
              <option key={st.id} value={st.id}>
                {language === "hi" ? st.name.hi : st.name.en}
              </option>
            ))}
          </select>
        </div>

        {/* Manual Voice Mode toggler */}
        <button
          id="toggle-voice-btn"
          onClick={handleToggleVoiceOutput}
          className={`p-1.5 rounded-lg transition-all text-xs flex items-center gap-1 cursor-pointer font-medium min-h-[44px] px-2.5 ${
            isVoiceOutputEnabled
              ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/50"
              : "hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 border border-transparent"
          }`}
          title={isVoiceOutputEnabled ? "Mute Voice Output" : "Enable Voice Output"}
        >
          {isVoiceOutputEnabled ? (
            <>
              <Volume2 className="w-3.5 h-3.5 animate-pulse text-emerald-600 dark:text-emerald-400" />
              <span className="hidden sm:inline">{language === "hi" ? "आवाज: ऑन" : language === "mr" ? "आवाज: ऑन" : "Voice: ON"}</span>
            </>
          ) : (
            <>
              <VolumeX className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{language === "hi" ? "आवाज: ऑफ" : language === "mr" ? "आवाज: ऑफ" : "Voice: OFF"}</span>
            </>
          )}
        </button>

        <button
          id="reset-chat-btn"
          onClick={handleResetChat}
          className="p-1.5 hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-lg transition-all text-xs flex items-center gap-1 cursor-pointer font-medium min-h-[44px] px-2.5"
          title={t.chatResetBtn}
        >
          <RefreshCw className="w-3.5 h-3.5" /> <span className="hidden sm:inline">{t.chatResetBtn}</span>
        </button>
      </div>

      {/* Messages area */}
      <div className="flex-1 relative min-h-0">
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="h-full overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-slate-950/20"
        >
          {messages.map((msg, index) => {
            const isBot = msg.sender === "bot";
            const isSpeaking = speechState.msgId === msg.id;
            const isLast = index === messages.length - 1;
            return (
              <div
                key={msg.id}
                ref={isLast ? lastMessageRef : undefined}
                className={`flex gap-2.5 max-w-[92%] sm:max-w-[85%] ${isBot ? "mr-auto" : "ml-auto flex-row-reverse"}`}
              >
                {isBot && (
                  <div className="h-7 w-7 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-xs font-bold text-slate-700 dark:text-slate-300 shrink-0 select-none">
                    🇮🇳
                  </div>
                )}
                <div className="flex flex-col space-y-0.5 max-w-full">
                  <div
                    className={`p-3.5 rounded-2xl ${
                      isBot
                        ? "bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 text-slate-800 dark:text-slate-100 shadow-2xs rounded-tl-xs"
                        : "bg-emerald-600 text-white rounded-tr-xs"
                    }`}
                  >
                    {isBot ? (
                      <div className="space-y-1">{renderMessageContent(msg.text)}</div>
                    ) : (
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    )}
                  </div>
                  
                  {/* Timestamp and Voice reader action */}
                  <div className={`flex items-center gap-3 px-1.5 mt-0.5 ${isBot ? "justify-between" : "justify-end"}`}>
                    <span className="text-[9px] text-slate-400 font-mono">
                      {msg.timestamp}
                    </span>
                    {isBot && (
                      <div className="flex items-center gap-1.5">
                        {isSpeaking ? (
                          <div className="flex items-center gap-0.5 bg-emerald-50 dark:bg-slate-800 border border-emerald-100 dark:border-slate-700/80 rounded-full px-1.5 py-0.5 shadow-3xs animate-pulse shrink-0">
                            {/* Replay */}
                            <button
                              type="button"
                              onClick={() => handlePlaySpeech(msg.id, msg.text)}
                              className="p-1 hover:bg-emerald-100 dark:hover:bg-slate-700 rounded-full text-emerald-700 dark:text-emerald-400 cursor-pointer min-h-[28px] min-w-[28px] flex items-center justify-center"
                              title={language === "hi" ? "फिर से चलाएं" : language === "mr" ? "पुन्हा ऐका" : "Replay"}
                            >
                              <RotateCcw className="w-3 h-3" />
                            </button>

                            {/* Pause / Resume */}
                            {speechState.status === "playing" ? (
                              <button
                                type="button"
                                onClick={handlePauseSpeech}
                                className="p-1 hover:bg-emerald-100 dark:hover:bg-slate-700 rounded-full text-emerald-700 dark:text-emerald-400 cursor-pointer min-h-[28px] min-w-[28px] flex items-center justify-center"
                                title={language === "hi" ? "रोकें" : language === "mr" ? "थांबवा" : "Pause"}
                              >
                                <Pause className="w-3.5 h-3.5" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={handleResumeSpeech}
                                className="p-1 hover:bg-emerald-100 dark:hover:bg-slate-700 rounded-full text-emerald-700 dark:text-emerald-400 cursor-pointer min-h-[28px] min-w-[28px] flex items-center justify-center"
                                title={language === "hi" ? "जारी रखें" : language === "mr" ? "सुरू करा" : "Resume"}
                              >
                                <Play className="w-3.5 h-3.5" />
                              </button>
                            )}

                            {/* Stop */}
                            <button
                              type="button"
                              onClick={handleStopSpeech}
                              className="p-1 hover:bg-red-100 dark:hover:bg-red-950/45 rounded-full text-red-600 dark:text-red-400 cursor-pointer min-h-[28px] min-w-[28px] flex items-center justify-center"
                              title={language === "hi" ? "बंद करें" : language === "mr" ? "बंद करा" : "Stop"}
                            >
                              <Square className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handlePlaySpeech(msg.id, msg.text)}
                            className="p-2 rounded-full transition-colors cursor-pointer text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200 min-h-[44px] min-w-[44px] flex items-center justify-center"
                            title={language === "hi" ? "विवरण सुनें" : language === "mr" ? "तपशील ऐका" : "Speak text aloud"}
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleShare(msg.id, msg.text)}
                          className="p-2 rounded-full transition-colors cursor-pointer text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200 min-h-[44px] min-w-[44px] flex items-center justify-center"
                          title={t.chatShareBtnTitle}
                        >
                          {copiedMsgId === msg.id ? (
                            <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Share2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex gap-2.5 mr-auto w-[85%] max-w-[500px]">
              <div className="h-7 w-7 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-xs font-bold text-slate-700 dark:text-slate-300 shrink-0 select-none">
                🇮🇳
              </div>
              <div className="flex-1 flex flex-col space-y-2">
                <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 p-4 rounded-2xl rounded-tl-xs shadow-2xs">
                  {/* Active status indicator */}
                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex space-x-1">
                      <div className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
                      <div className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
                      <div className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
                    </div>
                    <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium font-mono">
                      {language === "hi" ? "सरकारी दिशानिर्देशों की जांच की जा रही है..." : "Consulting government guidelines..."}
                    </span>
                  </div>
                  
                  {/* Reserved space / Skeleton lines to prevent layout shift */}
                  <div className="space-y-2.5">
                    <div className="h-3.5 bg-slate-100 dark:bg-slate-800/60 rounded-sm w-11/12 animate-pulse"></div>
                    <div className="h-3.5 bg-slate-100 dark:bg-slate-800/60 rounded-sm w-full animate-pulse"></div>
                    <div className="h-3.5 bg-slate-100 dark:bg-slate-800/60 rounded-sm w-4/5 animate-pulse"></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {errorMsg && errorMsg === "QUOTA_EXHAUSTED" ? (
            <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 text-amber-800 dark:text-amber-200 p-4 rounded-xl flex flex-col sm:flex-row gap-3.5 text-xs">
              <Info className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-bold text-sm text-amber-900 dark:text-amber-300">
                  {language === "hi" ? "एआई सेवा कोटा सीमा समाप्त (Quota Exceeded)" : "AI Service Quota Limit Reached"}
                </p>
                <p className="mt-1 text-slate-700 dark:text-slate-300 leading-relaxed">
                  {language === "hi" 
                    ? "निःशुल्क श्रेणी (free-tier) की अनुरोध सीमा अस्थायी रूप से समाप्त हो गई है। यह गूगल एआई स्टूडियो की सामान्य सीमा है। कृपया कुछ पल बाद पुनः प्रयास करें या Settings में जाकर नया एपीआई कुंजी सेटअप करें।"
                    : "The free-tier API request limit of Google AI Studio has been temporarily exceeded. You can wait a short moment and try again, or add a personal billing-enabled key."}
                </p>
                {lastSentText && (
                  <button
                    type="button"
                    onClick={() => handleSendMessage(lastSentText)}
                    className="mt-3 px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    {language === "hi" ? "पुनः प्रयास करें" : "Retry Message"}
                  </button>
                )}
              </div>
            </div>
          ) : errorMsg && (
            <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 text-red-800 dark:text-red-200 p-3.5 rounded-lg flex gap-2.5 text-xs">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Verification Error</p>
                <p className="mt-0.5 text-red-700 dark:text-red-300">{errorMsg}</p>
                <p className="mt-1 text-[10px] text-red-500">Please make sure the GEMINI_API_KEY is configured in your Secrets panel.</p>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* New Messages floating button */}
        {showNewMessagesBtn && (
          <button
            type="button"
            onClick={() => {
              if (lastMessageRef.current && scrollContainerRef.current) {
                const container = scrollContainerRef.current;
                const element = lastMessageRef.current;
                const targetScrollTop = element.offsetTop - container.offsetTop - 12;
                container.scrollTo({
                  top: Math.max(0, targetScrollTop),
                  behavior: "smooth"
                });
              } else {
                scrollToBottom("smooth");
              }
              setShowNewMessagesBtn(false);
            }}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-lg flex items-center gap-1.5 transition-all animate-bounce z-20 cursor-pointer border border-emerald-500/20 active:scale-95"
          >
            <span>{language === "hi" ? "नए संदेश" : "New Messages"}</span>
            <span className="text-sm font-bold">↓</span>
          </button>
        )}
      </div>

      {/* Microphone permission or constraint warning */}
      {micError && (
        <div className="mx-4 my-2 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 text-amber-800 dark:text-amber-200 p-3 rounded-lg flex items-start gap-2.5 text-xs relative shrink-0">
          <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <div className="pr-6">
            <p className="font-semibold">Microphone Permission Notice</p>
            <p className="mt-0.5 text-amber-700 dark:text-amber-300 leading-relaxed">{micError}</p>
          </div>
          <button
            type="button"
            onClick={() => setMicError(null)}
            className="absolute top-2 right-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold px-1.5 py-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            &times;
          </button>
        </div>
      )}

      {/* Suggestion prompt chips */}
      <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800/60 overflow-x-auto flex gap-2 scrollbar-none shrink-0">
        {PRESET_PROMPTS.map((prompt, i) => (
          <button
            id={`preset-prompt-${i}`}
            key={i}
            onClick={() => handleSendMessage(prompt.text)}
            className="shrink-0 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 rounded-full text-xs text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100 transition-all shadow-2xs font-medium cursor-pointer flex items-center gap-1 min-h-[40px]"
          >
            {prompt.lang === "hi" ? "📙 " : "📘 "} {prompt.text}
          </button>
        ))}
      </div>

      {/* Input bar */}
      <form onSubmit={handleFormSubmit} className="p-3 border-t border-slate-100 dark:border-slate-800/80 flex gap-2 bg-white dark:bg-slate-900 shrink-0">
        <div className="relative flex-1">
          <input
            id="chat-message-input"
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={isListening ? t.chatInputListening : t.chatInputPlaceholder}
            disabled={isLoading}
            className={`w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl pl-4 pr-12 py-2.5 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 transition-all h-11 ${
              isListening ? "ring-2 ring-emerald-500/30 border-emerald-500 dark:border-emerald-400/40 bg-emerald-50/20 dark:bg-emerald-950/20" : ""
            }`}
          />
          <button
            id="mic-btn"
            type="button"
            onClick={handleToggleListening}
            className={`absolute right-1.5 top-1 p-2 rounded-lg transition-all cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center ${
              isListening
                ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400"
                : "text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200"
            }`}
            title={isListening ? t.chatMicTitleStop : t.chatMicTitleStart}
          >
            {isListening ? <MicOff className="w-4 h-4 text-emerald-600" /> : <Mic className="w-4 h-4" />}
          </button>
        </div>
        <button
          id="send-message-btn"
          type="submit"
          disabled={!inputText.trim() || isLoading}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-slate-800 text-white rounded-xl transition-all font-semibold text-xs flex items-center justify-center gap-1 shadow-xs cursor-pointer shrink-0 min-h-[44px]"
        >
          <span>{language === "hi" ? "भेजें" : "Send"}</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
