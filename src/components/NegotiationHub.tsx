/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  MessageSquare, 
  Send, 
  RefreshCw, 
  Lock, 
  CheckCircle2, 
  Sparkles,
  QrCode,
  Star,
  ShieldCheck,
  Truck,
  Package,
  CheckCircle,
  Clock,
  Coins,
  AlertCircle
} from "lucide-react";
import { Negotiation, Message, UserProfile, DealStage } from "../types";
import { supabaseProxy } from "../lib/supabase/proxy";
import { Language, translations } from "../lib/translations";

interface NegotiationHubProps {
  currentUser: UserProfile;
  negotiations: Negotiation[];
  selectedNegId: string | null;
  onSelectNegId: (id: string | null) => void;
  onRefreshAll: () => void;
  currentLang: Language;
}

export default function NegotiationHub({
  currentUser,
  negotiations,
  selectedNegId,
  onSelectNegId,
  onRefreshAll,
  currentLang
}: NegotiationHubProps) {
  const t = translations[currentLang];

  const [messages, setMessages] = useState<Message[]>([]);
  const [textInput, setTextInput] = useState("");
  const [proposedBid, setProposedBid] = useState("");
  const [transitTracking, setTransitTracking] = useState("");
  
  // Storage map for user information (delivery details)
  const [usersMap, setUsersMap] = useState<Record<string, UserProfile>>({});

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const allUsers = await supabaseProxy.getAdminUsers();
        if (allUsers) {
          const uMap: Record<string, UserProfile> = {};
          allUsers.forEach(u => {
            uMap[u.id] = u;
          });
          setUsersMap(uMap);
        }
      } catch (e) {
        console.error("Failed to load user maps for logistics.", e);
      }
    };
    loadUsers();
  }, []);
  
  // Rating states
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const chatBottomRef = useRef<HTMLDivElement>(null);
  const activeNeg = negotiations.find((n) => n.id === selectedNegId);

  // Poll messages dynamically
  const fetchMessages = async () => {
    if (!selectedNegId) return;
    const msgs = await supabaseProxy.getMessages(selectedNegId);
    setMessages(msgs);
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 3500); // Poll simulator
    return () => clearInterval(interval);
  }, [selectedNegId]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedNegId || !textInput.trim()) return;

    const sent = await supabaseProxy.postMessage(
      selectedNegId,
      currentUser.id,
      currentUser.fullName,
      textInput
    );

    if (sent) {
      setTextInput("");
      fetchMessages();
    }
  };

  const handleProposePrice = async () => {
    if (!activeNeg) return;
    const priceNum = parseFloat(proposedBid);
    if (isNaN(priceNum) || priceNum <= 0) return;

    setActionLoading(true);
    const updated = await supabaseProxy.updateNegotiationPrice(
      activeNeg.id,
      priceNum,
      currentUser.id,
      currentUser.fullName
    );

    if (updated) {
      setProposedBid("");
      onRefreshAll();
      fetchMessages();
    }
    setActionLoading(false);
  };

  const handleUpdateStatus = async (status: "Agreed" | "Completed" | "Cancelled") => {
    if (!activeNeg) return;
    setActionLoading(true);
    const updated = await supabaseProxy.updateNegotiationStatus(
      activeNeg.id,
      status,
      currentUser.fullName
    );

    if (updated) {
      onRefreshAll();
      fetchMessages();
    }
    setActionLoading(false);
  };

  // ADVANCED MANUAL STEP PROGESSION TRIGGERS
  const handleProgressStage = async (nextStage: DealStage, trackNum?: string) => {
    if (!activeNeg) return;
    setActionLoading(true);
    const updated = await supabaseProxy.updateNegotiationStage(
      activeNeg.id,
      nextStage,
      trackNum
    );

    if (updated) {
      onRefreshAll();
      fetchMessages();
    }
    setActionLoading(false);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeNeg) return;

    setActionLoading(true);
    const res = await supabaseProxy.postReview(
      activeNeg.farmer_id,
      reviewRating,
      reviewComment,
      currentUser.fullName
    );

    if (res) {
      setReviewSubmitted(true);
      // Automatically progress stage to "completed"
      await handleProgressStage("completed");
    }
    setActionLoading(false);
  };

  const isFarmer = currentUser.role === "farmer";

  return (
    <div className="grid gap-6 lg:grid-cols-12 h-[calc(100vh-140px)] max-h-[750px] animate-fade-in text-slate-200">
      
      {/* 1. DIRECT CHANNELS LIST */}
      <div className="lg:col-span-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-4 flex flex-col h-[650px] lg:h-full overflow-hidden">
        <div className="flex items-center justify-between mb-4 border-b border-slate-800/60 pb-3">
          <h3 className="font-display text-sm font-bold text-white flex items-center space-x-1.5">
            <MessageSquare className="h-4 w-4 text-emerald-400 animate-pulse" />
            <span>{t.directChannels}</span>
          </h3>
          <button 
            onClick={onRefreshAll}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            title="Refresh logs"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          {negotiations.length === 0 ? (
            <div className="text-center py-12 text-[11px] text-slate-500">
              💤 {currentLang === "en" ? "No active direct P2P negotiations. Browse products and click 'Start Bid & Dialogue' to open channels." : "មិនទាន់មានបន្ទប់ចរចាសកម្មនៅឡើយទេ។ សូមជ្រើសរើសដំណាំក្នុងផ្សារដើម្បីចរចា។"}
            </div>
          ) : (
            negotiations.map((n) => {
              const isSelected = n.id === selectedNegId;
              const counterpart = isFarmer ? n.buyer_name : `Farmer ${n.farmer_id.split("-").pop()?.toUpperCase()}`;

              return (
                <button
                  key={n.id}
                  onClick={() => onSelectNegId(n.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                    isSelected
                      ? "border-emerald-500 bg-emerald-500/5 shadow-inner"
                      : "border-slate-800/80 bg-slate-900/20 hover:bg-slate-900/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[9px] uppercase tracking-wider text-emerald-400 font-bold">
                      ID: {n.id.substring(4, 9).toUpperCase()}
                    </span>
                    <span 
                      className={`px-2 py-0.5 rounded text-[9px] font-mono capitalize font-bold ${
                        n.status === "Active"
                          ? "bg-amber-500/10 text-amber-400"
                          : n.status === "Agreed"
                          ? "bg-blue-500/10 text-blue-400"
                          : "bg-emerald-500/10 text-emerald-400"
                      }`}
                    >
                      {n.status === "Agreed" ? (currentLang === "en" ? "Locked Escrow" : "បានព្រមព្រៀង") : n.status}
                    </span>
                  </div>

                  <p className="font-sans text-xs font-bold text-slate-200 mt-2 line-clamp-1">
                    {n.product_title}
                  </p>

                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-900 pt-2.5">
                    <span className="truncate">👤 {counterpart}</span>
                    <span className="font-mono text-emerald-400 font-bold">
                      ${n.agreed_price.toFixed(2)}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* 2. CORE CHAT & TRANSACTION TERMINAL */}
      {activeNeg ? (
        <div className="lg:col-span-8 flex flex-col md:grid md:grid-cols-12 rounded-2xl border border-slate-800 bg-slate-900/40 h-full overflow-hidden">
          
          {/* A. DIRECT CHAT LOG ENVIRONMENT */}
          <div className="flex flex-col h-[400px] md:h-full md:col-span-7 border-r border-slate-800/80 overflow-hidden">
            <div className="p-4 border-b border-slate-800/60 bg-slate-900/30">
              <h4 className="font-semibold text-xs text-white truncate flex items-center space-x-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>{activeNeg.product_title}</span>
              </h4>
              <p className="text-[10px] text-slate-500 mt-0.5 font-mono">
                {currentLang === "en" ? "0% middleman P2P channel secured" : "ប្រព័ន្ធជម្រើសចរចាផ្ទាល់សុវត្ថិភាពខ្ពស់"}
              </p>
            </div>

            <div className="flex-grow p-4 overflow-y-auto space-y-3 bg-slate-950/20 max-h-[calc(100%-110px)]">
              {messages.map((m) => {
                const isSystem = m.system_event || m.sender_id === "system";
                const isMe = m.sender_id === currentUser.id;

                if (isSystem) {
                  return (
                    <div 
                      key={m.id}
                      className="rounded-xl border border-emerald-500/15 bg-emerald-500/5 p-3 text-[11px] text-emerald-300 flex items-start space-x-2 my-2 font-sans"
                    >
                      <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5 animate-pulse" />
                      <div className="leading-relaxed">
                        <span className="font-mono text-[9px] block text-emerald-500 font-bold tracking-widest">{currentLang === "en" ? "SYSTEM LEDGER DIRECTIVE:" : "ព្រឹត្តិការណ៍ប្រព័ន្ធ:"}</span>
                        {m.content}
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={m.id}
                    className={`flex flex-col max-w-[85%] ${isMe ? "ml-auto items-end" : "mr-auto items-start"}`}
                  >
                    <span className="font-mono text-[8px] text-slate-500 mb-0.5">
                      {isMe ? t.you : m.sender_name} • {new Date(m.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </span>
                    <div 
                      className={`rounded-2xl px-3.5 py-2 text-xs leading-normal ${
                        isMe 
                          ? "bg-emerald-500 text-slate-950 rounded-tr-none font-bold" 
                          : "bg-slate-800 text-slate-200 rounded-tl-none"
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>
                );
              })}
              <div ref={chatBottomRef} />
            </div>

            <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-800/60 flex items-center space-x-2 bg-slate-950/25">
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={currentLang === "en" ? "Enter P2P message negotiations..." : "វាយពាក្យចរចារ ឬសួរសំណួរផ្ទាល់ទៅកាន់ភាគី..."}
                className="flex-grow rounded-xl border border-slate-800 bg-slate-900/50 py-2 px-3.5 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
              <button 
                type="submit" 
                className="p-2.5 rounded-xl bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-all flex items-center justify-center cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>

          {/* B. DYNAMIC DEAL STAGE TIMELINE FLOW WIZARD (5 cols) */}
          <div className="flex-col md:col-span-5 p-4 flex h-full bg-slate-950/20 overflow-y-auto space-y-4">
            
            {/* STAGE TIMELINE TRACKER INDICATOR */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
              <span className="font-mono text-[8px] uppercase tracking-wider text-emerald-400 font-bold block">{t.processStatus}</span>
              <h5 className="font-display font-bold text-xs text-white">{currentLang === "en" ? "Agricultural Stage Ledger" : "លំហូរចរចានៅក្នុងប្រព័ន្ធ"}</h5>
              
              {/* DYNAMIC TIMELINE GRAPHICS */}
              <div className="relative pl-5 border-l border-slate-800 space-y-4 text-[11px] pt-1">
                {/* Stage 1: Negotiating */}
                <div className="relative">
                  <div className={`absolute -left-7 top-0.5 h-3.5 w-3.5 rounded-full flex items-center justify-center border ${
                    activeNeg.dealStage === "negotiating" 
                      ? "bg-emerald-500 border-transparent text-slate-950 font-bold" 
                      : (activeNeg.status === "Agreed" || activeNeg.status === "Completed") 
                      ? "bg-emerald-950 border-emerald-500 text-emerald-400" 
                      : "bg-slate-950 border-slate-800 text-slate-500"
                  }`}>
                    {activeNeg.dealStage === "negotiating" ? "●" : "✓"}
                  </div>
                  <p className={`font-semibold ${activeNeg.dealStage === "negotiating" ? "text-emerald-400" : "text-slate-300"}`}>
                    {currentLang === "en" ? "1. Price Negotiations" : "១. ការចរចាតម្លៃ"}
                  </p>
                </div>

                {/* Stage 2: Paying */}
                <div className="relative">
                  <div className={`absolute -left-7 top-0.5 h-3.5 w-3.5 rounded-full flex items-center justify-center border ${
                    activeNeg.dealStage === "paying" 
                      ? "bg-emerald-500 border-transparent text-slate-950 font-bold animate-pulse" 
                      : ["preparing", "delivery", "rating", "completed"].includes(activeNeg.dealStage as string)
                      ? "bg-emerald-950 border-emerald-500 text-emerald-400" 
                      : "bg-slate-950 border-slate-800 text-slate-500"
                  }`}>
                    {activeNeg.dealStage === "paying" ? "●" : ["preparing", "delivery", "rating", "completed"].includes(activeNeg.dealStage as string) ? "✓" : "2"}
                  </div>
                  <p className={`font-semibold ${activeNeg.dealStage === "paying" ? "text-emerald-400" : "text-slate-400"}`}>
                    {currentLang === "en" ? "2. Central Escrow Deposit" : "២. ប្រាក់បញ្ញើ Escrow"}
                  </p>
                </div>

                {/* Stage 3: Preparing */}
                <div className="relative">
                  <div className={`absolute -left-7 top-0.5 h-3.5 w-3.5 rounded-full flex items-center justify-center border ${
                    activeNeg.dealStage === "preparing" 
                      ? "bg-emerald-500 border-transparent text-slate-950 font-bold" 
                      : ["delivery", "rating", "completed"].includes(activeNeg.dealStage as string)
                      ? "bg-emerald-950 border-emerald-500 text-emerald-400" 
                      : "bg-slate-950 border-slate-800 text-slate-500"
                  }`}>
                    {activeNeg.dealStage === "preparing" ? "●" : ["delivery", "rating", "completed"].includes(activeNeg.dealStage as string) ? "✓" : "3"}
                  </div>
                  <p className={`font-semibold ${activeNeg.dealStage === "preparing" ? "text-emerald-400" : "text-slate-400"}`}>
                    {currentLang === "en" ? "3. Farm Crop Cargo Packing" : "៣. ការវេចខ្ចប់ផលដំណាំ"}
                  </p>
                </div>

                {/* Stage 4: Delivery */}
                <div className="relative">
                  <div className={`absolute -left-7 top-0.5 h-3.5 w-3.5 rounded-full flex items-center justify-center border ${
                    activeNeg.dealStage === "delivery" 
                      ? "bg-emerald-500 border-transparent text-slate-950 font-bold" 
                      : ["rating", "completed"].includes(activeNeg.dealStage as string)
                      ? "bg-emerald-950 border-emerald-500 text-emerald-400" 
                      : "bg-slate-950 border-slate-800 text-slate-500"
                  }`}>
                    {activeNeg.dealStage === "delivery" ? "●" : ["rating", "completed"].includes(activeNeg.dealStage as string) ? "✓" : "4"}
                  </div>
                  <p className={`font-semibold ${activeNeg.dealStage === "delivery" ? "text-emerald-400" : "text-slate-400"}`}>
                    {currentLang === "en" ? "4. Courier Transit Active" : "៤. កំពុងដឹកជញ្ជូន"}
                  </p>
                </div>

                {/* Stage 5: Rating & Release */}
                <div className="relative">
                  <div className={`absolute -left-7 top-0.5 h-3.5 w-3.5 rounded-full flex items-center justify-center border ${
                    activeNeg.dealStage === "rating" 
                      ? "bg-emerald-500 border-transparent text-slate-950 font-bold" 
                      : ["completed"].includes(activeNeg.dealStage as string)
                      ? "bg-emerald-950 border-emerald-500 text-emerald-400" 
                      : "bg-slate-950 border-slate-800 text-slate-500"
                  }`}>
                    {activeNeg.dealStage === "rating" ? "●" : ["completed"].includes(activeNeg.dealStage as string) ? "✓" : "5"}
                  </div>
                  <p className={`font-semibold ${activeNeg.dealStage === "rating" ? "text-emerald-400" : "text-slate-400"}`}>
                    {currentLang === "en" ? "5. QC Rating & Escrow Clear" : "៥. ការវាយតម្លៃ និងបើកប្រាក់"}
                  </p>
                </div>
              </div>
            </div>

            {/* ACTION FORMS GROUP COHERENT WITH CURRENT DEALSTAGE */}
            <div className="rounded-2xl border border-slate-800/80 bg-slate-900/10 p-4 space-y-4">
              
              {/* CURRENT TRANSACTION STATUS CARD */}
              <div className="flex justify-between items-center text-xs font-mono border-b border-slate-900 pb-2">
                <span className="text-slate-400 uppercase font-semibold">Active State:</span>
                <span className="text-emerald-400 font-bold uppercase tracking-wider">[{activeNeg.dealStage || "negotiating"}]</span>
              </div>

              {/* STAGE A: NEGOTIATING */}
              {activeNeg.dealStage === "negotiating" && (
                <div className="space-y-4">
                  <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900">
                    <p className="font-mono text-[8px] uppercase tracking-wider text-slate-500">{currentLang === "en" ? "Initial Rate vs Proposed" : "តម្លៃលក់យោង និង តម្លៃស្នើ"}</p>
                    <div className="flex justify-between items-end mt-1 font-sans">
                      <p className="text-xs text-slate-500 line-through">${activeNeg.product_price.toFixed(2)}</p>
                      <p className="text-sm font-extrabold text-emerald-400 font-display">${activeNeg.agreed_price.toFixed(2)}</p>
                    </div>
                  </div>

                  {/* PROPOSALS COUNTER */}
                  <div className="space-y-1.5">
                    <label className="block font-mono text-[8px] uppercase text-slate-500">{currentLang === "en" ? "Submit Bid Counter" : "ការស្នើតម្លៃថ្មី"}</label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        step="0.01"
                        value={proposedBid}
                        onChange={(e) => setProposedBid(e.target.value)}
                        placeholder={`e.g. ${(activeNeg.agreed_price * 0.98).toFixed(2)}`}
                        className="flex-grow rounded-xl border border-slate-800 bg-slate-950/60 p-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                      <button
                        onClick={handleProposePrice}
                        disabled={actionLoading}
                        className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3.5 py-2 text-xs font-bold text-emerald-400 hover:bg-emerald-500/10"
                      >
                        {currentLang === "en" ? "Counter" : "ស្នើ"}
                      </button>
                    </div>
                  </div>

                  {/* ACCEPTANCE DEAL RELEASE BUTTON */}
                  <div className="pt-2">
                    <button
                      onClick={() => {
                        handleUpdateStatus("Agreed");
                        handleProgressStage("paying");
                      }}
                      disabled={actionLoading}
                      className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 flex items-center justify-center space-x-1 shadow-lg shadow-emerald-500/15"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      <span>{currentLang === "en" ? "Lock Contract Terms" : "យល់ព្រមតាមការចរចា"}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* STAGE B: PAYING */}
              {activeNeg.dealStage === "paying" && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-center">
                    <QrCode className="h-28 w-28 text-white mx-auto animate-pulse" />
                    <p className="font-mono text-[9px] text-[#10b981] font-bold mt-2 uppercase">
                      [ central bank KHQR escrow ]
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1 max-w-xs mx-auto">
                      {currentLang === "en" 
                        ? `Awaiting Escrow security deposit block of $${(activeNeg.agreed_price * 5000).toLocaleString(undefined, {minimumFractionDigits: 2})} for 5 Ton bulk order.`
                        : `រង់ចាំការបង់ប្រាក់អាជីវកម្ម $${(activeNeg.agreed_price * 5000).toLocaleString()} ទៅគណនីរក្សាសុវត្ថិភាព ABA`}
                    </p>
                  </div>

                  {!isFarmer ? (
                    <button
                      onClick={() => handleProgressStage("preparing")}
                      disabled={actionLoading}
                      className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                    >
                      {currentLang === "en" ? "Verify ABA Escrow Payment" : "បញ្ជាក់ការបង់ប្រាក់ Escrow ជោគជ័យ"}
                    </button>
                  ) : (
                    <div className="rounded-xl border border-slate-800 bg-slate-950/20 p-3 text-center text-xs text-slate-400 flex items-center justify-center space-x-1.5">
                      <Clock className="h-4 w-4 text-amber-500 animate-spin" />
                      <span>{currentLang === "en" ? "Awaiting buyer escrow scan..." : "រង់ចាំអ្នកទិញស្កេនទូទាត់ Escrow..."}</span>
                    </div>
                  )}
                </div>
              )}

              {/* STAGE C: PREPARING */}
              {activeNeg.dealStage === "preparing" && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 text-center">
                    <Package className="h-8 w-8 text-teal-400 mx-auto" />
                    <p className="text-xs font-bold text-slate-200 mt-2">
                      {currentLang === "en" ? "ABA Locked & Verified!" : "ប្រាក់ Escrow ត្រូវបានករក្សាទុក!"}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      {currentLang === "en" 
                        ? "Escrow deposit locked under blockchain contract escrow #NGF-LEDGER-992. Farmer must prepare, harvest, and package crop shipment."
                        : "កសិករអាចចាប់ផ្តើមប្រមូលផល វេចខ្ចប់ និងរៀបចំបញ្ជូនតាមឡានដឹកជញ្ជូន។"}
                    </p>
                  </div>

                  {isFarmer ? (
                    <div className="space-y-3">
                      <div>
                        <label className="block font-mono text-[9px] uppercase text-slate-500">{currentLang === "en" ? "Courier Track Number / Licence" : "លេខកូដក្រុមហ៊ុនដឹកជញ្ជូន"}</label>
                        <input
                          type="text"
                          value={transitTracking}
                          onChange={(e) => setTransitTracking(e.target.value)}
                          placeholder="e.g. NGF-EXPRESS-449"
                          className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 p-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                      <button
                        onClick={() => handleProgressStage("delivery", transitTracking || `NGF-TRACK-${Date.now().toString().slice(-4)}`)}
                        disabled={actionLoading}
                        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                      >
                        🚀 {currentLang === "en" ? "Mark as Dispatched to Courier" : "បញ្ជូនទៅក្រុមហ៊ុនល្បឿនលឿន"}
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-slate-800 bg-slate-950/20 p-3 text-center text-xs text-slate-400 flex items-center justify-center space-x-1.5">
                      <Clock className="h-4 w-4 text-emerald-400 animate-pulse" />
                      <span>{currentLang === "en" ? "Awaiting farmer crop dispatch..." : "រង់ចាំកសិករវេចខ្ចប់និងបញ្ជូនទំនិញ..."}</span>
                    </div>
                  )}
                </div>
              )}

              {/* STAGE D: DELIVERY */}
              {activeNeg.dealStage === "delivery" && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 text-center">
                    <Truck className="h-8 w-8 text-amber-400 mx-auto animate-bounce" />
                    <p className="text-xs font-bold text-slate-200 mt-2">
                      {currentLang === "en" ? "Crop Cargo in Transit" : "ទំនិញកំពុងស្ថិតលើផ្លូវដឹកជញ្ជូន"}
                    </p>
                    <p className="font-mono text-[9px] text-emerald-400 mt-1 font-bold">
                      {currentLang === "en" ? "TRACKING NUMBER:" : "លេខតាមដាន:"} {activeNeg.trackingNumber || "NGF-TRANSIT-4029"}
                    </p>
                  </div>

                  {/* COURIER PROGRESS CARD OVERLAY */}
                  {activeNeg.delivery_id && (
                    <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 space-y-4 text-left">
                      {/* Courier Profile details */}
                      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                        <div className="flex items-center space-x-2.5">
                          <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
                            <Truck className="h-4 w-4" />
                          </div>
                          <div>
                            <h5 className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider font-extrabold">Assigned Logistics Partner</h5>
                            <p className="text-xs font-bold text-white mt-0.5">
                              {activeNeg.delivery_name || "Transit Courier Driver"}
                            </p>
                          </div>
                        </div>

                        {usersMap[activeNeg.delivery_id] && (
                          <a
                            href={`tel:${usersMap[activeNeg.delivery_id]?.phoneNumber}`}
                            className="text-[9px] bg-slate-900 border border-slate-800 text-slate-300 hover:text-white px-2.5 py-1 rounded-md font-mono"
                          >
                            📞 {usersMap[activeNeg.delivery_id]?.phoneNumber}
                          </a>
                        )}
                      </div>

                      {/* Transit Lifecycle Steps */}
                      <div className="space-y-2">
                        <p className="text-[9px] font-mono uppercase tracking-wider text-slate-500 text-center">
                          Shipment Dispatch Lifecycle
                        </p>
                        <div className="grid grid-cols-4 gap-2 relative py-1">
                          <div className="absolute top-[15px] left-[12%] right-[12%] h-[2px] bg-slate-800 z-0" />

                          {(() => {
                            const currentStatus = activeNeg.delivery_status || "Assigned";
                            const statesList = [
                              { key: "Assigned", label: "Assigned" },
                              { key: "Picked Up", label: "Picked Up" },
                              { key: "In Transit", label: "In Transit" },
                              { key: "Delivered", label: "Delivered" }
                            ];

                            return statesList.map((st, i) => {
                              const isActive = currentStatus === st.key;
                              const isCompleted = ["Assigned", "Picked Up", "In Transit", "Delivered"].indexOf(currentStatus) >= i;

                              return (
                                <div key={st.key} className="flex flex-col items-center">
                                  <div className={`h-4 w-4 rounded-full z-10 flex items-center justify-center text-[7px] font-mono font-bold ${
                                    isActive ? "bg-emerald-400 text-slate-950 ring-4 ring-emerald-400/20" :
                                    isCompleted ? "bg-emerald-500 text-slate-950" :
                                    "bg-slate-800 text-slate-500"
                                  }`}>
                                    {isCompleted ? "✓" : i + 1}
                                  </div>
                                  <span className={`text-[8px] font-mono mt-1 ${
                                    isActive ? "text-emerald-400 font-bold" :
                                    isCompleted ? "text-slate-300" :
                                    "text-slate-600"
                                  }`}>
                                    {st.label}
                                  </span>
                                </div>
                              );
                            });
                          })()}
                        </div>
                      </div>

                      {/* Dynamic Telemetry Metrics */}
                      <div className="grid grid-cols-2 gap-3 bg-slate-900/30 p-2.5 rounded-xl border border-slate-900 text-[10px]">
                        <div>
                          <p className="text-slate-500 font-mono">Assigned Vehicle</p>
                          <p className="text-slate-200 mt-0.5 font-medium">
                            {usersMap[activeNeg.delivery_id]?.farmSizeOrCapacity || "1.5-Ton Refrigerated Van"}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500 font-mono">Cold Chain Temp</p>
                          <p className="text-emerald-400 font-mono font-bold mt-0.5">
                            ❄️ 4.2°C Ready
                          </p>
                        </div>
                      </div>

                      {/* SECURE OTP DISPLAY FOR BUYERS */}
                      {!isFarmer && activeNeg.delivery_otp && activeNeg.delivery_status !== "Delivered" && (
                        <div className="bg-emerald-500/5 border border-emerald-500/10 p-3 rounded-xl text-center space-y-1">
                          <span className="text-[8px] font-mono text-emerald-400 uppercase tracking-widest font-extrabold block">
                            🔒 Recipient Secure Handover OTP
                          </span>
                          <span className="text-xl font-bold font-mono text-white tracking-widest block">
                            {activeNeg.delivery_otp}
                          </span>
                          <p className="text-[9px] text-slate-500 leading-tight">
                            Give this 6-digit verification code to the delivery courier on arrival to securely release the batch escrow hold.
                          </p>
                        </div>
                      )}

                      {/* SIGNATURE PROOF IF DELIVERED */}
                      {activeNeg.proof_of_delivery && activeNeg.proof_of_delivery.signatureData && (
                        <div className="bg-slate-900 border border-slate-850 p-3 rounded-xl space-y-1.5 text-center">
                          <p className="text-[9px] font-mono text-emerald-400 font-bold">
                            ✓ SECURE HANDOVER SIGN-OFF VERIFIED
                          </p>
                          <div className="bg-slate-950 p-1.5 rounded border border-slate-900 flex justify-center">
                            <img
                              src={activeNeg.proof_of_delivery.signatureData}
                              alt="Handover Signature"
                              className="h-10 object-contain filter invert opacity-75"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {!isFarmer ? (
                    <div className="space-y-2">
                      {activeNeg.delivery_status === "Delivered" && (
                        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs text-center flex items-center justify-center space-x-1.5">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>The courier reports cargo successfully delivered! Please inspect and confirm below.</span>
                        </div>
                      )}
                      <button
                        onClick={() => handleProgressStage("rating")}
                        disabled={actionLoading}
                        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-300 transition-all flex items-center justify-center space-x-1.5"
                      >
                        <span>Confirm Cargo Arrival &amp; Inspect</span>
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-slate-800 bg-slate-950/20 p-3 text-center text-xs text-slate-400">
                      🚚 {currentLang === "en" ? "Cargo is on transit route. Courier and Buyer are executing secure handover." : "ទំនិញកំពុងដឹកជញ្ជូនទៅកាន់អ្នកទិញ។"}
                    </div>
                  )}
                </div>
              )}

              {/* STAGE E: RATING */}
              {activeNeg.dealStage === "rating" && (
                <div className="space-y-4">
                  {!isFarmer ? (
                    !reviewSubmitted ? (
                      <form onSubmit={handleSubmitReview} className="space-y-4">
                        <div>
                          <h5 className="font-display font-bold text-xs text-white">
                            {currentLang === "en" ? "Consumer QC Inspections Star Rating" : "ផ្ដល់ពិន្ទុនិងការពេញចិត្តលើទំនិញ"}
                          </h5>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {currentLang === "en" ? "Rate produce freshness and farmer cooperative logistics balance." : "វាយតម្លៃលើភាពស្រស់ បរិមាណ និងភាពស្មោះត្រង់របស់កសិករ។"}
                          </p>
                        </div>

                        {/* STARS INLINE ROW */}
                        <div className="flex items-center space-x-1.5 justify-center py-2 bg-slate-950/40 rounded-xl">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setReviewRating(star)}
                              className="focus:outline-none"
                            >
                              <Star 
                                className={`h-6 w-6 ${
                                  star <= reviewRating 
                                    ? "text-amber-400 fill-amber-400" 
                                    : "text-slate-600 hover:text-amber-400"
                                }`} 
                              />
                            </button>
                          ))}
                        </div>

                        <textarea
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          placeholder="Feedback comments..."
                          className="w-full rounded-xl border border-slate-800 bg-slate-900 p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 h-16 resize-none"
                          required
                        />

                        <button
                          type="submit"
                          disabled={actionLoading}
                          className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                        >
                          {currentLang === "en" ? "Approve Cargo & Release Escrow" : "យល់ព្រមទទួលទំនិញ & បើកប្រាក់អោយកសិករ"}
                        </button>
                      </form>
                    ) : (
                      <div className="text-center text-xs text-emerald-400 p-3">
                        ✓ Rating logged. Finalizing direct transfer.
                      </div>
                    )
                  ) : (
                    <div className="rounded-xl border border-slate-800 bg-slate-950/20 p-4 text-center text-xs text-slate-400">
                      🎖️ {currentLang === "en" ? "Cargo has arrived at destination ledger. Awaiting buyer QC inspection scorecard submission." : "ទំនិញបានដល់ដៃអ្នកទិញហើយ។ រង់ចាំការប្រកាសពីការពេញចិត្តរបស់ពួកគេដើម្បីប្រព័ន្ធបើកប្រាក់។"}
                    </div>
                  )}
                </div>
              )}

              {/* STAGE F: COMPLETED */}
              {activeNeg.dealStage === "completed" && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-center">
                    <Sparkles className="h-8 w-8 text-emerald-400 mx-auto animate-bounce" />
                    <p className="text-xs font-semibold text-slate-100 mt-2">{currentLang === "en" ? "P2P Deal Cleared!" : "ការទូទាត់ជោគជ័យ ១០០%!"}</p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {currentLang === "en" 
                        ? "Transaction successfully cleared direct to Farmer's ABA account. Public rating history balances have updated automatically."
                        : "ទឹកប្រាក់ត្រូវបានដាក់ចូលគណនី ABA របស់កសិករផ្ទាល់។ កំណត់ត្រាត្រូវបានបិទដោយជោគជ័យ។"}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="lg:col-span-8 rounded-2xl border border-slate-800 bg-slate-900/15 p-16 text-center flex flex-col justify-center items-center h-full space-y-4">
          <MessageSquare className="h-12 w-12 text-slate-700 animate-bounce" />
          <div>
            <h4 className="font-display font-medium text-sm text-slate-300">P2P Escrow Deal Desk Drawer</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Please choose an active negotiation channel from the left menu to manage counter-bids, track physical carriage stages, scan Escrow deposit keys, or rate peers.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
