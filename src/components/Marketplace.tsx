/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Search, MapPin, Star, ChevronRight, MessageSquare, ShieldCheck, AlertCircle, Info } from "lucide-react";
import { Product, UserProfile, PriceBound } from "../types";
import { Language, translations } from "../lib/translations";

interface MarketplaceProps {
  products: Product[];
  currentUser: UserProfile | null;
  onInitiateNegotiation: (productId: string, proposedPrice: number) => void;
  onOpenAuth: () => void;
  currentLang: Language;
  priceBounds: PriceBound[];
}

export default function Marketplace({
  products,
  currentUser,
  onInitiateNegotiation,
  onOpenAuth,
  currentLang,
  priceBounds
}: MarketplaceProps) {
  const t = translations[currentLang];

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [proposedBid, setProposedBid] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Filters including direct farmer unique NGF identifier matches!
  const displayedProducts = products.filter((p) => {
    const term = searchTerm.toLowerCase();
    const farmerIdClean = p.farmer_id ? p.farmer_id.toLowerCase() : "";
    
    const matchesSearch = p.title.toLowerCase().includes(term) ||
                          p.farmer_name.toLowerCase().includes(term) ||
                          (p.farm_name && p.farm_name.toLowerCase().includes(term)) ||
                          farmerIdClean.includes(term); // Allows finding them easily by unique ID!
                          
    const matchesCategory = selectedCategory === "All" || p.category === selectedCategory;
    return matchesSearch && matchesCategory && p.approved !== false;
  });

  const categories = ["All", "Grains", "Vegetables", "Fruits", "Spices"];

  // Real-time price bound warning detector
  const getBoundsForCategory = (cat: string) => {
    return priceBounds.find(b => b.category.toLowerCase() === cat.toLowerCase());
  };

  const handleStartNegotiation = async () => {
    if (!currentUser) {
      onOpenAuth();
      return;
    }
    if (!selectedProduct) return;

    setSubmitting(true);
    setValidationError(null);

    const bidVal = proposedBid === "" ? selectedProduct.price : parseFloat(proposedBid);

    // Validate price boundaries setup by developers
    const categoryBounds = getBoundsForCategory(selectedProduct.category);
    if (categoryBounds) {
      if (bidVal < categoryBounds.minPrice) {
        setValidationError(
          currentLang === "en" 
            ? `⚠️ Bid cannot be below the developer-mandated lower limit of $${categoryBounds.minPrice.toFixed(2)}/kg for ${selectedProduct.category}.`
            : `⚠️ កម្រិតតម្លៃស្នើមិនអាចទាបជាងតម្លៃកំណត់ដោយប្រព័ន្ធ $${categoryBounds.minPrice.toFixed(2)}/kg សម្រាប់ ${selectedProduct.category} ឡើយ។`
        );
        setSubmitting(false);
        return;
      }
      if (bidVal > categoryBounds.maxPrice) {
        setValidationError(
          currentLang === "en" 
            ? `⚠️ Bid cannot exceed the developer-mandated upper limit of $${categoryBounds.maxPrice.toFixed(2)}/kg for ${selectedProduct.category}.`
            : `⚠️ កម្រិតតម្លៃស្នើមិនអាចខ្ពស់ជាងតម្លៃកំណត់ដោយប្រព័ន្ធ $${categoryBounds.maxPrice.toFixed(2)}/kg សម្រាប់ ${selectedProduct.category} ឡើយ។`
        );
        setSubmitting(false);
        return;
      }
    }

    onInitiateNegotiation(selectedProduct.id, bidVal);
    
    // Reset states
    setSelectedProduct(null);
    setProposedBid("");
    setValidationError(null);
    setSubmitting(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* DAILY PRICE RECULATOR BAR Display */}
      <div className="rounded-2xl border border-emerald-500/10 bg-emerald-500/5 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-emerald-500/25 text-emerald-300 rounded-xl">
            <Info className="h-4 w-4" />
          </div>
          <div>
            <h4 className="font-display text-xs font-bold text-white uppercase tracking-tight">
              {currentLang === "en" ? "Developer Daily Price Guidelines" : "ដែនកំណត់លំនឹងតម្លៃទីផ្សារប្រចាំថ្ងៃ (ដោយអ្នកអភិវឌ្ឍន៍)"}
            </h4>
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-[11px] text-slate-400 font-mono">
              {priceBounds.map((b) => (
                <span key={b.category}>
                  {b.category}: <span className="text-emerald-400">${b.minPrice.toFixed(1)} - ${b.maxPrice.toFixed(1)}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="text-[10px] text-slate-400 max-w-xs md:text-right">
          {currentLang === "en" 
            ? "Bids violating these developer boundaries are auto-rejected by the smart transaction layer."
            : "រាល់ការដេញថ្លៃដែលខុសពីដែនកំណត់ទាំងនេះ នឹងត្រូវបដិសេធដោយស្វ័យប្រវត្តិ។"}
        </div>
      </div>

      {/* INTRO AND FILTERS */}
      <div className="flex flex-col md:flex-row md:items-end justify-between pb-6 border-b border-slate-800/80 gap-4">
        <div>
          <h1 className="font-display text-xl font-bold text-white tracking-tight flex items-center space-x-2">
            <span>🌾</span>
            <span>{t.marketTitle}</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {t.marketSubtitle}
          </p>
        </div>

        {/* SEARCH & FILTERS DOCK */}
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          {/* Text Input search */}
          <div className="relative flex-1 sm:w-60">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={currentLang === "en" ? "Search ID, Grains, Farmers..." : "ស្វែងរក ID ដំណាំ ឈ្មោះកសិករ..."}
              className="w-full rounded-xl border border-slate-800 bg-slate-900/60 py-2.5 pl-10 pr-4 text-xs text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {/* Category Scroller */}
          <div className="flex items-center space-x-1 overflow-x-auto py-0.5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold shrink-0 transition-all ${
                  selectedCategory === cat
                    ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/10"
                    : "border border-slate-800 bg-slate-900/40 text-slate-400 hover:text-white"
                }`}
              >
                {cat === "All" ? (currentLang === "en" ? "All Crops" : "ទាំងអស់") : cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* PRODUCTS GRID */}
      {displayedProducts.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/10 p-16 text-center text-xs text-slate-500">
          🌾 {currentLang === "en" ? "No available crop listings found. Try adjusting your query filters." : "រកមិនឃើញកសិផលដែលត្រូវគ្នានឹងការស្វែងរករបស់អ្នកទេ។"}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {displayedProducts.map((p) => {
            const isSold = p.status === "Sold";
            const categoryBounds = getBoundsForCategory(p.category);

            return (
              <div
                key={p.id}
                onClick={() => !isSold && setSelectedProduct(p)}
                className={`group cursor-pointer overflow-hidden rounded-2xl border transition-all flex flex-col ${
                  isSold 
                    ? "border-slate-900 bg-slate-950/40 opacity-60 cursor-not-allowed" 
                    : "border-slate-800 bg-slate-900/55 hover:border-slate-700 hover:shadow-xl hover:shadow-emerald-500/2"
                }`}
              >
                {/* Image panel */}
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-950">
                  <img
                    src={p.image}
                    alt={p.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <span className="absolute top-3 left-3 rounded-xl bg-emerald-500/90 px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-slate-950">
                    {p.category}
                  </span>
                  
                  <span 
                    className={`absolute top-3 right-3 rounded-full border px-2.5 py-0.5 font-mono text-[9px] ${
                      p.status === "Available" 
                        ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" 
                        : p.status === "Negotiating"
                        ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
                        : "bg-slate-950/80 text-teal-400 border-transparent"
                    }`}
                  >
                    ● {p.status}
                  </span>
                </div>

                {/* Text Content */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-sm font-bold text-slate-100 group-hover:text-emerald-400 transition-colors line-clamp-1">
                      {p.title}
                    </h3>
                    <p className="mt-1 text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                      {p.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-800/60">
                    <div className="flex items-center justify-between text-xs">
                      <div>
                        <p className="font-mono text-[8px] uppercase tracking-wider text-slate-500">{t.initialPrice}</p>
                        <p className="font-display text-base font-extrabold text-emerald-400">
                          ${p.price.toFixed(2)}
                          <span className="text-[10px] text-slate-400 font-sans font-normal"> / {p.unit}</span>
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-[8px] uppercase tracking-wider text-slate-500">{currentLang === "en" ? "Volume" : "បរិមាណ"}</p>
                        <p className="font-sans text-xs font-semibold text-slate-200">
                          {p.quantity.toLocaleString()} {p.unit}
                        </p>
                      </div>
                    </div>

                    {/* Faming Family Tag */}
                    <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-950/50 p-2.5 border border-slate-800/40 text-[10px]">
                      <div className="flex flex-col min-w-0">
                        <span className="text-slate-300 truncate font-semibold font-sans">
                          👨‍🌾 {p.farm_name || p.farmer_name}
                        </span>
                        <span className="text-[9px] text-slate-500 font-mono mt-0.5">
                          ID: {p.farmer_id || "NGF-F-001"}
                        </span>
                      </div>
                      <div className="flex items-center space-x-1 shrink-0">
                        <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                        <span className="text-amber-400 font-mono font-bold">
                          {p.farmer_rating.toFixed(1)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* DETAIL MODAL DESK */}
      {selectedProduct && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header image cover */}
            <div className="relative aspect-video w-full bg-slate-950">
              <img
                src={selectedProduct.image}
                alt={selectedProduct.title}
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/80 text-white hover:bg-slate-900"
              >
                ✕
              </button>
              <div className="absolute bottom-4 left-4 rounded-full bg-emerald-500/95 px-3 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-slate-950">
                {selectedProduct.category}
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              {/* Product Header */}
              <div>
                <h2 className="font-display text-lg font-bold text-white tracking-tight">
                  {selectedProduct.title}
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[9px] text-emerald-400 border border-emerald-500/10">
                    NGF Seed Lot ID: {selectedProduct.id}
                  </span>
                  <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[9px] text-slate-400">
                    Volume Batch: {selectedProduct.quantity.toLocaleString()} {selectedProduct.unit}
                  </span>
                </div>
              </div>

              {/* SPEC SHEET GRID */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-3.5">
                  <p className="font-mono text-[8px] uppercase tracking-wider text-slate-500">{t.initialPrice}</p>
                  <p className="mt-1 font-display text-xl font-extrabold text-emerald-400">
                    ${selectedProduct.price.toFixed(2)}
                    <span className="text-xs font-sans text-slate-400 font-normal"> / {selectedProduct.unit}</span>
                  </p>
                  {getBoundsForCategory(selectedProduct.category) && (
                    <p className="text-[9px] text-slate-500 mt-1 font-mono">
                      {currentLang === "en" ? "Boundary Guidelines:" : "ដែនតម្លៃប្រព័ន្ធ:"}{" "}
                      ${getBoundsForCategory(selectedProduct.category)?.minPrice.toFixed(2)} - ${getBoundsForCategory(selectedProduct.category)?.maxPrice.toFixed(2)}
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-900 p-3 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="font-mono text-[8px] uppercase tracking-wider text-slate-500">{t.myFarm}</p>
                    <p className="mt-1 font-display text-xs font-semibold text-white truncate">
                      {selectedProduct.farmer_name}
                    </p>
                    <p className="text-[9px] text-emerald-400 font-mono truncate">
                      ID: {selectedProduct.farmer_id || "NGF-F-001"}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-[8px] uppercase tracking-wider text-slate-500">{currentLang === "en" ? "Farmer rating" : "ពិន្ទុកសិករ"}</p>
                    <div className="mt-1 flex items-center justify-end space-x-1">
                      <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                      <span className="font-mono text-xs font-bold text-amber-400">
                        {selectedProduct.farmer_rating.toFixed(1)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Harvest Description */}
              <div>
                <p className="font-mono text-[9px] uppercase tracking-wider text-slate-500">{currentLang === "en" ? "Farmer Description & Harvest Parameters" : "ការពិពណ៌នាអំពីការប្រមូលផលកសិករ"}</p>
                <p className="mt-1 text-xs text-slate-300 leading-relaxed font-sans">
                  {selectedProduct.description}
                </p>
              </div>

              {/* ACTION: INITIATE NEGOTIATION */}
              <div className="pt-4 border-t border-slate-800/80">
                <label className="block font-mono text-[9px] uppercase text-slate-400 mb-2">
                  {currentLang === "en" ? `Propose Contract Bid ($ / ${selectedProduct.unit})` : `ស្នើតម្លៃចរចារផ្ទាល់ ($ / ${selectedProduct.unit})`}
                </label>
                
                {validationError && (
                  <div className="mb-3 rounded-lg border border-red-500/20 bg-red-500/5 p-2.5 text-[11px] text-red-400">
                    {validationError}
                  </div>
                )}

                <div className="flex space-x-3">
                  <div className="relative flex-1">
                    <span className="absolute left-3.5 top-2.5 text-xs text-slate-400">$</span>
                    <input
                      type="number"
                      step="0.01"
                      value={proposedBid}
                      onChange={(e) => {
                        setProposedBid(e.target.value);
                        setValidationError(null);
                      }}
                      placeholder={`e.g. ${(selectedProduct.price * 0.95).toFixed(2)}`}
                      className="w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 pl-7 pr-4 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <button
                    onClick={handleStartNegotiation}
                    disabled={submitting}
                    className="flex items-center space-x-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 shadow-md shadow-emerald-500/10 transition-all active:scale-95 disabled:opacity-50"
                  >
                    <MessageSquare className="h-4 w-4" />
                    <span>{currentUser ? (currentLang === "en" ? "Start Bid & Dialogue" : "ដោះដូរចរចាឥឡូវនេះ") : t.login}</span>
                  </button>
                </div>
                <p className="mt-2 text-[10px] text-slate-500 font-mono">
                  {currentLang === "en" 
                    ? `Leaving blank defaults to the farmer's default price rate of $${selectedProduct.price.toFixed(2)}.`
                    : `ការទុកចោល នឹងយករត្រាតម្លៃដើមរបស់កសិករគឺ $${selectedProduct.price.toFixed(2)}។`}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
