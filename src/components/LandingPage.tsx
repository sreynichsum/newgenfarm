/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { 
  ShieldCheck, 
  TrendingUp, 
  Handshake, 
  ChevronRight, 
  DollarSign, 
  Leaf, 
  ArrowUpRight, 
  MessageSquare,
  Users
} from "lucide-react";
import { Product } from "../types";
import { Language, translations } from "../lib/translations";

interface LandingPageProps {
  products: Product[];
  onEnterApp: (immediateRole?: "buyer" | "farmer") => void;
  currentLang: Language;
}

export default function LandingPage({ products, onEnterApp, currentLang }: LandingPageProps) {
  const t = translations[currentLang];
  const showcaseProducts = products.slice(0, 3);

  return (
    <div className="relative overflow-hidden bg-slate-950/20 py-8">
      {/* Background Decorative Rings */}
      <div className="absolute top-1/4 -left-64 h-96 w-96 rounded-full bg-emerald-500/5 blur-3xl" />
      <div className="absolute top-3/4 -right-64 h-96 w-96 rounded-full bg-emerald-500/5 blur-3xl" />

      {/* HERO SECTION */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center space-x-2 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-3.5 py-1 text-xs font-medium text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{t.middlemanFree}</span>
          </div>

          <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.15]">
            {currentLang === "en" ? "Direct Peer-to-Peer" : "ការជួញដូរ កសិផលផ្ទាល់"}
            <span className="block mt-2 text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-green-400">
              {currentLang === "en" ? "Agritech Commerce" : "រវាងកសិករ និងអ្នកទិញ"}
            </span>
          </h1>

          <p className="mt-6 text-base leading-relaxed text-slate-400 md:text-lg">
            {t.slogan} {currentLang === "en" 
              ? "NEWGENFARM empowers local farmers to list, negotiate, and sell fresh produce directly to big buyers with 0% middleman fees. Enjoy instant price transparency, escrow protection, and live crop negotiation channels."
              : "NEWGENFARM ជួយសម្រួលដល់កសិករក្នុងស្រុក ក្នុងការដាក់លក់ ដោះស្រាយ និងចរចាតម្លៃកសិផលដោយផ្ទាល់ជាមួយអ្នកទិញធំៗ ដោយមិនឆ្លងកាត់ឈ្មួញកណ្តាល ០%។ រីករាយជាមួយការទូទាត់ Escrow សុវត្ថិភាពខ្ពស់។"}
          </p>

          {/* Call To Actions */}
          <div className="mt-10 flex flex-col justify-center space-y-4 sm:flex-row sm:space-y-0 sm:space-x-4">
            <button
              onClick={() => onEnterApp("buyer")}
              className="group flex items-center justify-center space-x-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 transition-all hover:bg-emerald-400 active:scale-95 shadow-lg shadow-emerald-500/20"
            >
              <span>{currentLang === "en" ? "Browse Livestock & Crops (Buyer Mode)" : "មើលដំណាំនិងកសិផល (របៀបអ្នកទិញ)"}</span>
              <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            <button
              onClick={() => onEnterApp("farmer")}
              className="flex items-center justify-center space-x-2 rounded-xl border border-slate-800 bg-slate-900/60 px-6 py-3 text-sm font-semibold text-slate-200 transition-all hover:bg-slate-900 hover:text-white"
            >
              <span>{currentLang === "en" ? "Create Crop Listing (Farmer Mode)" : "បង្ហោះលក់កសិផល (របៀបកសិករ)"}</span>
              <ArrowUpRight className="h-4 w-4 text-emerald-400" />
            </button>
          </div>
        </div>
      </div>

      {/* STAT VALUE GRID */}
      <div className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* STAT 1 */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-400 ring-1 ring-red-500/20">
              <DollarSign className="h-6 w-6" />
            </div>
            <p className="mt-4 font-mono text-[9px] uppercase tracking-wider text-slate-500">{currentLang === "en" ? "Middleman Markups" : "កម្រៃជើងសារឈ្មួញកណ្តាល"}</p>
            <h3 className="mt-1 font-display text-2xl font-bold text-white">0% {currentLang === "en" ? "Fees Charged" : "គ្មានការកាត់កម្រៃ"}</h3>
            <p className="mt-2 text-xs text-slate-400 leading-normal">
              {currentLang === "en"
                ? "Traditional brokers pocket up to 40% of standard farm yields. Our platform cuts down middleman nodes completely, shifting that value straight into your wallet."
                : "ជាទូទៅឈ្មួញកណ្តាលកាត់យកផលចំណេញរហូតដល់ទៅ ៤០% នៃទិន្នផលពិតប្រចាំឆ្នាំរបស់កសិករ។ ប្រព័ន្ធរបស់យើងលុបបំបាត់ចោលទាំងស្រុង។"}
            </p>
          </div>

          {/* STAT 2 */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20">
              <TrendingUp className="h-6 w-6" />
            </div>
            <p className="mt-4 font-mono text-[9px] uppercase tracking-wider text-slate-500">{currentLang === "en" ? "Agrarian Premium Market" : "ការកើនឡើងប្រាក់ចំណេញកសិករ"}</p>
            <h3 className="mt-1 font-display text-2xl font-bold text-white">+15% {currentLang === "en" ? "Seller Profit" : "ចំណេញខ្ពស់ជាងមុន"}</h3>
            <p className="mt-2 text-xs text-slate-400 leading-normal">
              {currentLang === "en"
                ? "Direct connection expands local farmer metrics, allowing higher raw profit per ton, while lowering total purchase expenses for bulk retail grocers."
                : "ការជួញដូរផ្ទាល់ជួយអោយកសិករមានលទ្ធភាពរកប្រាក់ចំណេញបានខ្ពស់ជាងមុន និងកាត់បន្ថយការចំណាយមិនចាំបាច់សម្រាប់អ្នកទិញដុំធំៗ។"}
            </p>
          </div>

          {/* STAT 3 */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-500/10 text-teal-400 ring-1 ring-teal-500/20">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <p className="mt-4 font-mono text-[9px] uppercase tracking-wider text-slate-500">{currentLang === "en" ? "Ecosystem Integrity" : "សុវត្ថិភាពនិងទំនុកចិត្ត"}</p>
            <h3 className="mt-1 font-display text-2xl font-bold text-white">{currentLang === "en" ? "Trust Escrow Model" : "ប្រព័ន្ធរក្សាប្រាក់ Escrow"}</h3>
            <p className="mt-2 text-xs text-slate-400 leading-normal">
              {currentLang === "en"
                ? "Financial payloads remain locked inside transparent escrow until products are delivered and verified by the buyer. Fully traceable ledger validation."
                : "ទឹកប្រាក់ទូទាត់ត្រូវបានរក្សាសុវត្ថិភាពក្នុងប្រព័ន្ធ Escrow រហូតទាល់តែទំនិញត្រូវបានត្រួតពិនិត្យនិងទទួលបានដោយផ្ទាល់ដោយអ្នកទិញ។"}
            </p>
          </div>
        </div>
      </div>

      {/* ILLUSTRATIVE DIAGRAM */}
      <div className="mx-auto mt-28 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/30 p-8 lg:p-12">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-emerald-400 font-semibold">{currentLang === "en" ? "Decentralized P2P Model" : "គំរូពាណិជ្ជកម្ម P2P គ្មានឈ្មួញកណ្តាល"}</span>
              <h2 className="mt-3 font-display text-2xl font-bold text-white tracking-tight sm:text-3xl">
                {currentLang === "en" ? "How NEWGENFARM Simplifies P2P Trade" : "របៀបដែល NEWGENFARM សម្រួលការជួញដូរផ្ទាល់"}
              </h2>
              <p className="mt-4 text-sm text-slate-400 leading-relaxed">
                {currentLang === "en" 
                  ? "Connect and trade directly from the source. No hidden fees, no external markup, fully verified agricultural businesses only."
                  : "ភ្ជាប់ទំនាក់ទំនងនិងដោះដូរស្រូវ អង្ករ បន្លែ ផ្លែឈើ គ្រឿងទេស ត្រង់ពីប្រភពកសិករផលិតពិតប្រាកដ។"}
              </p>

              <div className="mt-8 space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                    <Leaf className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-200">{currentLang === "en" ? "1. Verify Business Credentials" : "១. បញ្ជាក់អត្តសញ្ញាណអាជីវកម្ម"}</h4>
                    <p className="mt-1 text-xs text-slate-400">{currentLang === "en" ? "Both buyer and farmer input valid business license/national ID coordinates before starting negotiations." : "ភាគីទាំងសងខាងត្រូវតែបំពេញព័ត៌មានអត្តសញ្ញាណប័ណ្ណផ្លូវការ ឬលេខចុះបញ្ជីមុនពេលជួញដូរ។"}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                    <MessageSquare className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-200">{currentLang === "en" ? "2. Interactive Bidding Desk" : "២. ការចរចាតម្លៃ និងកែប្រែសំណើ"}</h4>
                    <p className="mt-1 text-xs text-slate-400">{currentLang === "en" ? "Collaboratively adjust prices within recommended daily developer pricing ranges to secure the deal." : "ចរចាតម្លៃទិញដុំសមរម្យក្រោមដែនកំណត់តម្លៃយោងលំនឹងទីផ្សារប្រចាំថ្ងៃរបស់ប្រព័ន្ធ។"}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                    <Handshake className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-200">{currentLang === "en" ? "3. Process Tracking Escrow" : "៣. ការតាមដាននិងទូទាត់ Escrow"}</h4>
                    <p className="mt-1 text-xs text-slate-400">{currentLang === "en" ? "Simulate central bank KHQR scan, track harvest preparations, cargo transit and quality ratings on a single terminal." : "ស្កេនទូទាត់ ABA KHQR តាមដានការវេចខ្ចប់ ឡានដឹកជញ្ជូន និងផ្ដល់មតិវាយតម្លៃក្រោយទំនិញដល់ដៃ។"}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* LIVE DIAGRAM VIEW */}
            <div className="relative rounded-2xl border border-emerald-500/10 bg-slate-950/60 p-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-900 pb-4">
                <div className="flex items-center space-x-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                  <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400">Real-time P2P Escrow Demo</span>
                </div>
                <span className="rounded bg-emerald-500/10 px-2 py-0.5 font-mono text-[9px] uppercase text-emerald-400">0% MIDDLEMAN MARGINS</span>
              </div>

              <div className="mt-6 space-y-3 font-mono text-xs">
                <div className="rounded-lg bg-slate-900/80 p-3.5 border border-slate-800/80">
                  <div className="flex justify-between items-center text-slate-400 text-[9px] mb-1">
                    <span>STEP 01 — MULTIPLES LISTINGS</span>
                    <span className="text-emerald-400">AVAILABLE</span>
                  </div>
                  <p className="text-slate-200 font-semibold font-sans text-xs">Phka Rumduol Jasmine Rice (Premium)</p>
                  <div className="mt-1 flex items-center justify-between text-slate-500 text-[10px]">
                    <span>Anan Chey ({currentLang === "en" ? "Farmer ID: NGF-F-8812" : "កសិករ ID: NGF-F-8812"})</span>
                    <span>Rate: $1.25/kg</span>
                  </div>
                </div>

                <div className="flex justify-center my-1 text-emerald-500/50">
                  <span className="text-xs">⬇</span>
                </div>

                <div className="rounded-lg bg-emerald-950/20 p-3.5 border border-emerald-500/20">
                  <div className="flex justify-between items-center text-emerald-400 text-[9px] mb-1">
                    <span>STEP 02 — DISPATCH ESCROW KHQR</span>
                    <span className="text-teal-400">PRICE LOCKED</span>
                  </div>
                  <p className="text-emerald-300 font-semibold font-sans text-xs">$1.15/kg (-8% direct trade discount!)</p>
                  <p className="mt-1 text-[10px] text-emerald-500/60">{currentLang === "en" ? "Saved $500.00 on 5-Ton Order" : "ចំណេញ $500.00 ភ្លាមៗដោយគ្មានឈ្មួញកណ្តាល"}</p>
                </div>

                <div className="flex justify-center my-1 text-emerald-500/50">
                  <span className="text-xs">⬇</span>
                </div>

                <div className="rounded-lg bg-slate-900/80 p-3.5 border border-slate-800/80">
                  <div className="flex justify-between items-center text-slate-400 text-[9px] mb-1">
                    <span>STEP 03 — RATING LOOP</span>
                    <span className="text-emerald-400">SYSTEM SEALED</span>
                  </div>
                  <div className="flex items-center space-x-1.5 text-amber-400 mb-1">
                    <span>★★★★★</span>
                    <span className="text-slate-200 font-sans text-[11px]">(5.0 score logged)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CROP LEDGER PREVIEW */}
      <div className="mx-auto mt-28 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-emerald-400 font-semibold">{currentLang === "en" ? "Active Market Showroom" : "គំរូកសិផលសកម្មលើទីផ្សារ"}</span>
            <h2 className="mt-2 text-2xl font-bold font-display text-white">{currentLang === "en" ? "Featured Live Local Offerings" : "កសិផលក្នុងស្រុកបង្ហោះលក់ថ្មីៗ"}</h2>
          </div>
          <button 
            onClick={() => onEnterApp("buyer")}
            className="mt-4 md:mt-0 flex items-center space-x-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            <span>{currentLang === "en" ? `View All ${products.length} Products` : `មើលកសិផលទាំងអស់ (${products.length} មុខ)`}</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {showcaseProducts.map((p) => (
            <div 
              key={p.id}
              className="group overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50 hover:border-slate-700 transition-all flex flex-col"
            >
              <div className="relative aspect-video overflow-hidden">
                <img 
                  src={p.image} 
                  alt={p.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute top-3 left-3 rounded-full bg-emerald-500/95 px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-slate-950">
                  {p.category}
                </span>
                <span className="absolute top-3 right-3 rounded-full bg-slate-950/80 backdrop-blur-sm px-2.5 py-0.5 font-mono text-[10px] text-emerald-400 border border-emerald-500/20">
                  {p.status}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-tight line-clamp-1">{p.title}</h3>
                  <p className="mt-1 text-[11px] text-slate-400 line-clamp-2">{p.description}</p>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-800/60">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <p className="font-mono text-[8px] uppercase tracking-wider text-slate-500">{currentLang === "en" ? "Initial Rate" : "តម្លៃលក់យោង"}</p>
                      <p className="font-display text-sm font-bold text-emerald-400">${p.price.toFixed(2)}<span className="text-[10px] text-slate-400 font-sans font-normal"> / {p.unit}</span></p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-[8px] uppercase tracking-wider text-slate-500">{currentLang === "en" ? "Available Volume" : "បរិមាណដែលមាន"}</p>
                      <p className="font-sans text-xs font-semibold text-white">{p.quantity.toLocaleString()} {p.unit}</p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between bg-slate-950/40 p-2 rounded-xl text-[10px]">
                    <span className="text-slate-400 line-clamp-1">👨‍🌾 {p.farm_name || p.farmer_name}</span>
                    <span className="text-amber-400 shrink-0 font-semibold font-mono">★ {p.farmer_rating.toFixed(1)}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
