/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Search, 
  TrendingUp, 
  Zap, 
  Briefcase, 
  ArrowUpRight,
  ShieldCheck,
  CheckCircle,
  Clock,
  Coins
} from "lucide-react";
import { UserProfile, SystemNotification, PriceBound } from "../types";
import { Language, translations } from "../lib/translations";

interface RightPanelProps {
  currentUser: UserProfile;
  notifications: SystemNotification[];
  onMarkAllAsRead: () => void;
  priceBounds: PriceBound[];
  currentLang: Language;
}

export default function RightPanel({
  currentUser,
  notifications,
  onMarkAllAsRead,
  priceBounds,
  currentLang
}: RightPanelProps) {
  const t = translations[currentLang];
  const [localSearch, setLocalSearch] = useState("");

  const unreadCount = notifications.filter(n => !n.read).length;
  const isFarmer = currentUser.role === "farmer";

  // Dynamic system metrics based on user context
  const activeBidsCount = notifications.filter(n => n.type === "order" && !n.read).length || 3;
  const totalVolumeLocked = isFarmer ? "$4,850.00" : "$12,400.00";
  const verifiedIndex = isFarmer ? "98%" : "100%";

  return (
    <aside className="hidden lg:flex w-80 shrink-0 flex-col space-y-6 border-l border-slate-200 bg-white p-5 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto z-10">
      
      {/* 1. TOP SEARCH BAR DOCK */}
      <div className="relative">
        <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
        <input
          type="text"
          placeholder={currentLang === "en" ? "Search guidelines, transactions..." : "ស្វែងរកការណែនាំ..."}
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 focus:bg-white transition-all"
        />
      </div>

      {/* 2. STATISTIC WIDGETS STACK */}
      <div className="grid grid-cols-2 gap-3">
        {/* STAT 1: ACTIVE BIDS */}
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex flex-col justify-between hover:scale-[1.02] transition-transform">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-slate-400 tracking-wider font-semibold">Active Trades</span>
            <span className="p-1 bg-emerald-50 text-emerald-600 rounded-lg">
              <Clock className="h-3 w-3" />
            </span>
          </div>
          <div className="mt-3">
            <h4 className="text-2xl font-bold font-display text-slate-950 font-black">{activeBidsCount}</h4>
            <p className="text-[9px] text-slate-405 font-medium mt-0.5">Live negotiation runs</p>
          </div>
        </div>

        {/* STAT 2: FUNDS PROTECTED */}
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex flex-col justify-between hover:scale-[1.02] transition-transform">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-slate-400 tracking-wider font-semibold">Protected Escrow</span>
            <span className="p-1 bg-emerald-50 text-emerald-600 rounded-lg">
              <Coins className="h-3 w-3" />
            </span>
          </div>
          <div className="mt-3">
            <h4 className="text-basex font-bold font-display text-slate-950 font-black truncate">{totalVolumeLocked}</h4>
            <p className="text-[9px] text-slate-405 font-medium mt-0.5">Middleman-free cash</p>
          </div>
        </div>
      </div>

      {/* 3. PRICE TRACKER SLK LINE CHART (CURVED SVG) */}
      <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1.5">
            <TrendingUp className="h-3.5 w-3.5 text-slate-800" />
            <h4 className="text-xs font-bold font-display text-slate-900">
              {currentLang === "en" ? "Market Pricing Bounds" : "ដែនកំណត់តម្លៃទីផ្សារ"}
            </h4>
          </div>
          <span className="text-[9px] text-emerald-600 font-mono font-bold bg-emerald-50 px-1.5 py-0.5 rounded-full">
            +3.4% Weekly
          </span>
        </div>

        {/* Beautiful curved SVG Line Chart representation */}
        <div className="relative h-24 bg-white rounded-xl border border-slate-100 p-2 overflow-hidden">
          <svg className="w-full h-full" viewBox="0 0 100 40" preserveAspectRatio="none">
            <defs>
              <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0.00" />
              </linearGradient>
            </defs>
            {/* Chart Grid Lines */}
            <line x1="0" y1="10" x2="100" y2="10" stroke="#F4F4F5" strokeWidth="0.5" strokeDasharray="2,2" />
            <line x1="0" y1="20" x2="100" y2="20" stroke="#F4F4F5" strokeWidth="0.5" strokeDasharray="2,2" />
            <line x1="0" y1="30" x2="100" y2="30" stroke="#F4F4F5" strokeWidth="0.5" strokeDasharray="2,2" />
            
            {/* Fill Area */}
            <path
              d="M 0 35 C 20 28, 40 12, 60 18 C 80 24, 90 6, 100 8 L 100 40 L 0 40 Z"
              fill="url(#chartGrad)"
            />
            
            {/* Beautiful smooth curved line */}
            <path
              d="M 0 35 C 20 28, 40 12, 60 18 C 80 24, 90 6, 100 8"
              fill="none"
              stroke="#10B981"
              strokeWidth="2"
              strokeLinecap="round"
            />
            
            {/* Blinking Node Indicator */}
            <circle cx="100" cy="8" r="2" fill="#10B981" className="animate-pulse" />
          </svg>
          <div className="absolute bottom-1 right-2 font-mono text-[7px] text-slate-400">
            Grain &amp; Spices Trends
          </div>
        </div>

        {/* Benchmark prices listed cleanly */}
        <div className="space-y-1.5 pt-1">
          {priceBounds.slice(0, 3).map((bound) => (
            <div key={bound.category} className="flex justify-between items-center text-[10px] bg-white border border-slate-100 p-2 rounded-xl">
              <div>
                <span className="block font-bold text-slate-800">{bound.category}</span>
                <span className="block text-[8px] text-slate-400 uppercase font-mono">{bound.unit} benchmark</span>
              </div>
              <div className="text-right">
                <span className="block font-mono text-slate-900 font-bold">
                  Recommended: ${bound.recommendedPrice.toFixed(2)}
                </span>
                <span className="block text-[8px] font-mono text-slate-400">
                  Daily guidelines: ${bound.minPrice.toFixed(2)} - ${bound.maxPrice.toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. PROMOTIONAL/PREMIUM CARD AT BOTTOM */}
      <div className="rounded-2xl border border-slate-950 bg-slate-950 p-5 text-white relative overflow-hidden flex-grow flex flex-col justify-between">
        {/* Background ambient radial circles */}
        <div className="absolute -top-10 -right-10 h-32 w-32 bg-emerald-500/10 rounded-full blur-2xl" />
        <div className="space-y-4">
          <div className="inline-flex rounded-xl bg-white/10 px-2.5 py-1 text-[8.5px] font-mono font-bold tracking-wider uppercase text-emerald-400 border border-white/5">
            <Zap className="h-3 w-3 mr-1" />
            Cooperative Premium Pro
          </div>
          
          <div>
            <h4 className="font-display text-sm font-bold text-white tracking-tight leading-snug">
              Unlock National Scale Shipping &amp; Logistics Hub
            </h4>
            <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed">
              Become a certified NGF member. Gain access to bulk temperature-controlled storage, export tax certification desks, and direct truck routing telemetry.
            </p>
          </div>
        </div>

        <button 
          onClick={() => alert("Premium Agri-Cooperative request lodged! Our compliance team will review your local farmer license coordinates.")}
          className="mt-6 w-full inline-flex items-center justify-center space-x-2 rounded-xl bg-white text-slate-950 px-4 py-2.5 text-xs font-semibold hover:bg-slate-100 active:scale-95 transition-all shadow-md shadow-emerald-500/10"
        >
          <span>Request Membership</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>

    </aside>
  );
}

