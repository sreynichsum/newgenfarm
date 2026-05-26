/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Sparkles, 
  Send, 
  Trash2, 
  Plus, 
  MessageSquare, 
  Sprout, 
  ShieldCheck,
  AlertCircle,
  HelpCircle,
  ChevronRight,
  User,
  Bot
} from "lucide-react";
import { UserProfile } from "../types";
import { Language } from "../lib/translations";

interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
}

interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
}

interface SreyAgroChatboardProps {
  currentUser: UserProfile | null;
  currentLang: Language;
}

const PRESET_SUGGESTIONS = {
  en: [
    { label: "Explain Escrow Rule", text: "How does the NEWGENFARM ABA Escrow Ledger protect me from high middlemen fees?" },
    { label: "Draft Rice Query", text: "I want to negotiate the price of Phka Rumduol Jasmine Rice. Can you write a mock bid message?" },
    { label: "Crop Price Review", text: "What are the recommended pricing bounds for pepper, mangoes, and sweet corn today?" },
    { label: "Verify My Farm", text: "I am a new farmer. How do I get my provincial credentials and national ID verified by the admin?" }
  ],
  kh: [
    { label: "ពន្យល់ពីប្រព័ន្ធគណនីវេរ", text: "តើគណនីវេរ ABA Escrow ជួយការពារខ្ញុំពីឈ្មួញកណ្តាលដោយរបៀបណា?" },
    { label: "សេចក្តីព្រាងការចរចាស្រូវ", text: "ខ្ញុំចង់ចរចាថ្លៃស្រូវផ្ការំដួល។ តើអាចសរសេរសារគំរូជូនខ្ញុំបានទេ?" },
    { label: "ពិនិត្យតម្លៃកសិផល", text: "តើតម្លៃគោលសម្រាប់ម្រេច ស្វាយ និងពោតផ្អែមថ្ងៃនេះមានប៉ុន្មានខ្លះ?" },
    { label: "ផ្ទៀងផ្ទាត់កសិដ្ឋានខ្ញុំ", text: "ខ្ញុំជាកសិករថ្មី។ តើធ្វើដូចម្តេចដើម្បីឱ្យរដ្ឋបាលបញ្ជាក់អត្តសញ្ញាណប័ណ្ណកម្មសិទ្ធិរបស់ខ្ញុំ?" }
  ]
};

export default function SreyAgroChatboard({ currentUser, currentLang }: SreyAgroChatboardProps) {
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    try {
      const saved = localStorage.getItem("newgenfarm_ai_conversations");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error("Local storage lookup failed:", e);
    }

    // Default starting conversation
    const defaultId = "welcome-session";
    return [
      {
        id: defaultId,
        title: currentLang === "en" ? "Introduction with Srey Agro" : "ការណែនាំជាមួយ Srey Agro",
        messages: [
          {
            id: "msg-welcome-ai",
            role: "model",
            content: currentLang === "en" 
              ? `Choum Reap Sur! 🌾 I am **Srey Agro**, your virtual NEWGENFARM agricultural advisor. 
              
I am certified in Cambodian provincial crop guidelines. I can help you with:
1. ** ABA Escrow Ledger**: Learn how payments are held safely until bulk shipping cargo is checked.
2. **Pricing Bounds**: View official pricing criteria for Battambang Rice, Kampot Pepper, and Kandal Golden Corn.
3. **P2P Negotiation Bids**: Let's draft smart, respectful counter-proposals to secure high profits!

How can I help you today?`
              : `ជម្រាបសួរ! 🌾 ខ្ញុំគឺ **Srey Agro** ជាអ្នកប្រឹក្សាកសិកម្មសិប្បនិម្មិតរបស់ NEWGENFARM។
              
ខ្ញុំមានជំនាញផ្នែកគោលការណ៍កសិកម្មក្នុងប្រទេសកម្ពុជា។ ខ្ញុំអាចជួយលោកអ្នកអំពី៖
1. **គណនីវេរ ABA Escrow**៖ ស្វែងយល់ពីរបៀបរក្សារប្រាក់កក់ដោយសុវត្ថិភាព រហូតដល់ទំនិញត្រូវបានត្រួតពិនិត្យ។
2. **តម្លៃគោលកសិផល**៖ ពិនិត្យដែនកំណត់តម្លៃសម្រាប់ ស្រូវផ្ការំដួលបាត់ដំបង ម្រេចកំពត និងពោតផ្អែមខេត្តកណ្តាល។
3. **ការចរចាផ្ទាល់ខ្លួន (P2P)**៖ ជួយព្រាងសារដេញថ្លៃយ៉ាងឆ្លាតវៃ ដើម្បីទទួលបានប្រាក់ចំណេញខ្ពស់!

តើខ្ញុំអាចបម្រើលោកអ្នកដោយរបៀបណាថ្ងៃនេះ?`,
            timestamp: new Date().toISOString()
          }
        ],
        createdAt: new Date().toISOString()
      }
    ];
  });

  const [activeId, setActiveId] = useState<string>(() => {
    return localStorage.getItem("newgenfarm_ai_active_id") || "welcome-session";
  });

  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem("newgenfarm_ai_conversations", JSON.stringify(conversations));
  }, [conversations]);

  useEffect(() => {
    localStorage.setItem("newgenfarm_ai_active_id", activeId);
  }, [activeId]);

  // Scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversations, activeId, isLoading]);

  const activeConversation = conversations.find(c => c.id === activeId) || conversations[0];

  // Start a new conversation
  const handleNewConversation = () => {
    const newId = `session-${Date.now()}`;
    const newSession: Conversation = {
      id: newId,
      title: currentLang === "en" ? `Agri Discussion #${conversations.length + 1}` : `កិច្ចពិភាក្សាកសិកម្ម #${conversations.length + 1}`,
      messages: [
        {
          id: `msg-${Date.now()}-welcome`,
          role: "model",
          content: currentLang === "en" 
            ? "Arun Suosdei! New discussion ledger established. What agritech inquiries or trading guidelines shall we analyze next?"
            : "អរុណសួស្តី! លិខិតភាក្សាថ្មីត្រូវបានបង្កើតឡើង។ តើអ្នកចង់សិក្សាស្វែងយល់បន្ថែមអំពីអ្វីខ្លះ?",
          timestamp: new Date().toISOString()
        }
      ],
      createdAt: new Date().toISOString()
    };

    setConversations(prev => [newSession, ...prev]);
    setActiveId(newId);
    setErrorText(null);
  };

  // Delete session
  const handleDeleteConversation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (conversations.length <= 1) {
      alert("You must keep at least one conversation session active in your ledger!");
      return;
    }

    const filtered = conversations.filter(c => c.id !== id);
    setConversations(filtered);
    if (activeId === id) {
      setActiveId(filtered[0].id);
    }
  };

  // Send message
  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || inputMessage;
    if (!textToSend.trim() || isLoading) return;

    setErrorText(null);
    setInputMessage("");
    setIsLoading(true);

    const userMsgId = `user-msg-${Date.now()}`;
    const newUserMsg: ChatMessage = {
      id: userMsgId,
      role: "user",
      content: textToSend,
      timestamp: new Date().toISOString()
    };

    // Append user message
    let updatedMsgs = [...activeConversation.messages, newUserMsg];
    
    // Auto title update if first message
    let currentTitle = activeConversation.title;
    if (activeConversation.messages.length === 1 && activeConversation.id !== "welcome-session") {
      currentTitle = textToSend.slice(0, 24) + (textToSend.length > 24 ? "..." : "");
    }

    setConversations(prev => prev.map(c => {
      if (c.id === activeConversation.id) {
        return {
          ...c,
          title: currentTitle,
          messages: updatedMsgs
        };
      }
      return c;
    }));

    try {
      // Map helper formats to server structure: { role: 'user' | 'model', content }
      const requestPayload = {
        userId: currentUser?.id || null,
        messages: updatedMsgs.map(m => ({
          role: m.role,
          content: m.content
        }))
      };

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestPayload)
      });

      if (!response.ok) {
        throw new Error(`Server returned error rate status ${response.status}`);
      }

      const responseData = await response.json();
      
      const aiReplyId = `ai-msg-${Date.now()}`;
      const newAiMsg: ChatMessage = {
        id: aiReplyId,
        role: "model",
        content: responseData.text || "I was unable to compile an agricultural advice payload. Please check raw inputs.",
        timestamp: new Date().toISOString()
      };

      setConversations(prev => prev.map(c => {
        if (c.id === activeConversation.id) {
          return {
            ...c,
            messages: [...updatedMsgs, newAiMsg]
          };
        }
        return c;
      }));

    } catch (err: any) {
      console.error("AI Communication error:", err);
      setErrorText(currentLang === "en" 
        ? "Network connection to Srey Agro’s cognitive core is congested. Please try again." 
        : "ការតភ្ជាប់ទៅកាន់ម៉ាស៊ីន Srey Agro AI មិនអាចដំណើរការបានទេ។ សូមព្យាយាមម្តងទៀត។"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const suggestions = currentLang === "en" ? PRESET_SUGGESTIONS.en : PRESET_SUGGESTIONS.kh;

  return (
    <div className="flex h-[calc(100vh-140px)] min-h-[500px] flex-col md:flex-row rounded-3xl border border-slate-900 bg-slate-950/40 overflow-hidden shadow-xl animate-fade-in">
      
      {/* LEFT COLUMN: CONVERSATION LIST & METRICS */}
      <div className="w-full md:w-80 border-r border-slate-900 bg-slate-950/60 p-4 shrink-0 flex flex-col justify-between">
        <div className="space-y-4 flex-grow overflow-hidden flex flex-col">
          
          {/* New Session Button */}
          <button
            onClick={handleNewConversation}
            className="w-full flex items-center justify-center space-x-2 rounded-xl bg-emerald-500 py-3 text-xs font-bold text-slate-950 hover:bg-emerald-400 active:scale-95 transition-all cursor-pointer shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>{currentLang === "en" ? "New Discussion" : "បង្កើតកិច្ចការថ្មី"}</span>
          </button>

          {/* Sessions List Scrollbox */}
          <div className="flex-grow overflow-y-auto space-y-2 pr-1 custom-scrollbar">
            <h3 className="font-mono text-[9px] uppercase tracking-wider text-slate-500 px-1 mb-2">
              {currentLang === "en" ? "Ledger Threads" : "ប្រវត្តិនៃការសន្ទនា"}
            </h3>

            {conversations.map((conv) => {
              const isSelected = conv.id === activeId;
              return (
                <div
                  key={conv.id}
                  onClick={() => {
                    setActiveId(conv.id);
                    setErrorText(null);
                  }}
                  className={`group relative flex items-center justify-between rounded-xl p-3 text-xs font-semibold cursor-pointer transition-all ${
                    isSelected 
                      ? "bg-slate-900 text-emerald-400 border border-slate-800" 
                      : "text-slate-400 hover:text-white hover:bg-slate-900/40 border border-transparent"
                  }`}
                >
                  <div className="flex items-center space-x-2.5 truncate max-w-[80%]">
                    <MessageSquare className={`h-4 w-4 shrink-0 ${isSelected ? "text-emerald-400" : "text-slate-500"}`} />
                    <span className="truncate">{conv.title}</span>
                  </div>

                  <button
                    onClick={(e) => handleDeleteConversation(conv.id, e)}
                    className="opacity-0 group-hover:opacity-150 group-hover:text-red-400 hover:text-red-300 p-1 rounded transition-opacity"
                    title="Delete discussion"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* METRICS INFO BOARD */}
        <div className="mt-4 pt-4 border-t border-slate-900/60 text-[10px] space-y-2.5 bg-slate-950/20 p-3 rounded-2xl">
          <div className="flex items-center space-x-1.5 font-bold text-emerald-400">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>{currentLang === "en" ? "Certified Srey Agro AI" : "បញ្ជាក់កម្រិត AI ផ្លូវការ"}</span>
          </div>
          <p className="text-slate-400 leading-relaxed font-sans">
            {currentLang === "en" 
              ? "Your trading profile has been mapped dynamically to Srey Agro's context window. Responses are role-specific."
              : "ប្រវត្តិពាណិជ្ជកម្មរបស់អ្នកត្រូវបានចងភ្ជាប់ទៅនឹង AI ដោយស្វ័យប្រវត្ត។"}
          </p>
          <div className="flex items-center justify-between font-mono text-[9px] text-slate-500 pt-1">
            <span>Server Proxy:</span>
            <span className="text-emerald-500">models/gemini-3.5-flash</span>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: MAIN PANEL - CHAT THREAD */}
      <div className="flex-grow flex flex-col bg-slate-950/25 justify-between overflow-hidden">
        
        {/* ASSISTANT ACCENT HEADER */}
        <div className="border-b border-slate-900 p-4 px-6 flex items-center justify-between bg-slate-950/40 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20">
              <Bot className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <h2 className="font-display font-black text-sm text-white">Srey Agro</h2>
              <div className="flex items-center space-x-1.5 mt-0.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                <span className="font-mono text-[8px] uppercase tracking-wider text-emerald-400 font-bold">
                  {currentLang === "en" ? "Ledger Expert Live" : "អ្នកឯកទេសពាណិជ្ជកម្ម"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-1.5 text-slate-400 text-xs px-2.5 py-1 bg-slate-900/40 border border-slate-800 rounded-full">
            <HelpCircle className="h-3.5 w-3.5 text-emerald-400" />
            <span className="font-mono text-[10px]">{currentLang === "en" ? "P2P Cooperator" : "អ្នកជួយសម្រួល"}</span>
          </div>
        </div>

        {/* CHAT LOG STREAM */}
        <div className="flex-grow overflow-y-auto p-4 md:p-6 space-y-6 custom-scrollbar">
          {activeConversation.messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-[85%] ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
              >
                {/* Avatar */}
                <div className={`h-8 w-8 rounded-lg shrink-0 flex items-center justify-center border text-[10px] ${
                  isUser 
                    ? "bg-slate-900 border-slate-800 text-slate-300" 
                    : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                }`}>
                  {isUser ? <User className="h-4.5 w-4.5" /> : <Bot className="h-4.5 w-4.5" />}
                </div>

                {/* Bubble */}
                <div className="space-y-1">
                  <div className={`p-4 rounded-3xl text-xs leading-relaxed font-sans chat-bubble-user ${
                    isUser 
                      ? "bg-slate-900 border border-slate-800 text-slate-200 rounded-tr-none" 
                      : "bg-slate-950/60 border border-slate-900 text-slate-200 rounded-tl-none leading-relaxed prose prose-invert max-w-none chat-bubble-ai"
                  }`}>
                    {/* Render helper handles line breaks cleanly */}
                    <div className="whitespace-pre-line space-y-2">
                      {msg.content}
                    </div>
                  </div>
                  
                  {/* Timestamp */}
                  <p className={`font-mono text-[8px] text-slate-550 ${isUser ? "text-right" : "text-left"}`}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            );
          })}

          {/* Loader typing status */}
          {isLoading && (
            <div className="flex gap-3 max-w-[80%] mr-auto mr-auto">
              <div className="h-8 w-8 rounded-lg shrink-0 flex items-center justify-center bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                <Bot className="h-4.5 w-4.5 animate-bounce" />
              </div>

              <div className="p-4 rounded-3xl bg-slate-950/60 border border-slate-900 text-slate-400 rounded-tl-none flex items-center space-x-2 chat-bubble-ai">
                <span className="flex space-x-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                </span>
                <span className="font-mono text-[10px] text-slate-500">
                  {currentLang === "en" ? "Srey Agro is writing..." : "Srey Agro កំពុងគិត..."}
                </span>
              </div>
            </div>
          )}

          {/* Network Error alert banner */}
          {errorText && (
            <div className="rounded-2xl bg-red-950/20 border border-red-500/10 p-3.5 text-xs text-red-400 flex items-start space-x-2">
              <AlertCircle className="h-4.5 w-4.5 shrink-0 text-red-500 mt-0.5" />
              <span>{errorText}</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* INPUT TRAY PANEL */}
        <div className="p-4 md:p-6 border-t border-slate-900 bg-slate-950/40 shrink-0 space-y-4">
          
          {/* Preset Prompts Suggestions Group (Desktop only or horizontal overflow mobile) */}
          {activeConversation.messages.length <= 1 && (
            <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
              {suggestions.map((sug, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(sug.text)}
                  className="flex items-center space-x-1 shrink-0 rounded-full border border-slate-800 bg-slate-950 px-3.5 py-1.5 text-xs font-semibold text-slate-350 hover:bg-slate-900 hover:text-emerald-400 hover:border-emerald-500/20 active:scale-95 transition-all text-left whitespace-nowrap"
                >
                  <Sparkles className="h-3 w-3 shrink-0 text-emerald-400" />
                  <span>{sug.label}</span>
                  <ChevronRight className="h-3 w-3 text-slate-600 group-hover:text-emerald-400" />
                </button>
              ))}
            </div>
          )}

          {/* Input Box Row */}
          <div className="flex items-center space-x-3 relative">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
              placeholder={
                currentLang === "en" 
                  ? "Scribble down your query for Srey Agro... (Press Enter)" 
                  : "សរសេរសំណួររបស់អ្នកនៅទីនេះ... (ចុច Enter)"
              }
              disabled={isLoading}
              className="flex-grow w-full rounded-2xl border border-slate-900 bg-slate-950 px-4 py-3.5 pr-14 text-xs font-semibold text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500 select-none"
              id="ai-chatboard-input-box"
            />

            <button
              onClick={() => handleSendMessage()}
              disabled={!inputMessage.trim() || isLoading}
              className={`absolute right-2 px-3 py-2 rounded-xl transition-all flex items-center justify-center cursor-pointer ${
                inputMessage.trim() && !isLoading
                  ? "bg-emerald-500 text-slate-950 hover:bg-emerald-400 active:scale-95"
                  : "bg-slate-900 border border-slate-850 text-slate-500 cursor-not-allowed"
              }`}
            >
              <Send className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
