/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Plus, Trash2, Sprout, Tag, Scale, Package, ChevronRight, Check, Shield, Clipboard, CreditCard, Send, Star, Compass } from "lucide-react";
import { Product, UserProfile, PriceBound, Review } from "../types";
import { supabaseProxy } from "../lib/supabase/proxy";
import { Language, translations } from "../lib/translations";

interface FarmerDashboardProps {
  currentUser: UserProfile;
  products: Product[];
  onRefreshProducts: () => void;
  onViewNegotiations: () => void;
  currentLang: Language;
  priceBounds: PriceBound[];
  currentTab?: string;
}

const PRODUCE_PRESETS = [
  {
    name: "Golden Sweet Corn",
    category: "Vegetables",
    image: "https://images.unsplash.com/photo-1551754625-7fc5b94523fd?auto=format&fit=crop&q=80&w=300",
    defaultUnit: "piece"
  },
  {
    name: "Keo Romeat Crisp Mangoes",
    category: "Fruits",
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&q=80&w=300",
    defaultUnit: "kg"
  },
  {
    name: "Kampot Pepper Prime Spice",
    category: "Spices",
    image: "https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&q=80&w=300",
    defaultUnit: "kg"
  },
  {
    name: "Direct Phka Jasmine Rice Grains",
    category: "Grains",
    image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=300",
    defaultUnit: "kg"
  },
  {
    name: "Red Cherry Vine Tomatoes",
    category: "Vegetables",
    image: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&q=80&w=300",
    defaultUnit: "box"
  }
];

export default function FarmerDashboard({
  currentUser,
  products,
  onRefreshProducts,
  onViewNegotiations,
  currentLang,
  priceBounds,
  currentTab
}: FarmerDashboardProps) {
  const t = translations[currentLang];

  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Vegetables");
  const [price, setPrice] = useState("");
  const [unit, setUnit] = useState("kg");
  const [quantity, setQuantity] = useState("");
  const [image, setImage] = useState(PRODUCE_PRESETS[0].image);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);

  // Filter listings and reviews by current vendor ID
  const myListings = products.filter((p) => p.farmer_id === currentUser.id);

  useEffect(() => {
    const fetchReviews = async () => {
      const data = await supabaseProxy.getReviews(currentUser.id);
      if (data) setReviews(data);
    };
    fetchReviews();
  }, [currentUser.id]);

  useEffect(() => {
    if (!currentTab) return;
    if (currentTab === "add-crop-listing-form" || currentTab === "add-batch") {
      setShowAddForm(true);
      setTimeout(() => {
        const el = document.getElementById("add-crop-listing-form");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } else if (currentTab === "my-listings-section" || currentTab === "listings") {
      setTimeout(() => {
        const el = document.getElementById("my-listings-section");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } else if (currentTab === "farmer-profile-card" || currentTab === "profile") {
      setTimeout(() => {
        const el = document.getElementById("farmer-profile-card");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } else if (currentTab === "farmer-metrics-section" || currentTab === "financials") {
      setTimeout(() => {
        const el = document.getElementById("farmer-metrics-section");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  }, [currentTab]);

  // Deriving metrics
  const activeCount = myListings.filter((p) => p.status === "Available" || p.status === "Negotiating").length;
  const soldCount = myListings.filter((p) => p.status === "Sold").length;
  const totalVolume = myListings
    .filter((p) => p.status === "Sold")
    .reduce((sum, p) => sum + p.quantity, 0);

  const applyPreset = (preset: typeof PRODUCE_PRESETS[0]) => {
    setTitle(preset.name);
    setCategory(preset.category);
    setImage(preset.image);
    setUnit(preset.defaultUnit);
  };

  const getBoundsForCategory = (cat: string) => {
    return priceBounds.find(b => b.category.toLowerCase() === cat.toLowerCase());
  };

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const priceNum = parseFloat(price);
    const qtyNum = parseInt(quantity);

    if (!title || isNaN(priceNum) || priceNum <= 0 || isNaN(qtyNum) || qtyNum <= 0) {
      setErrorMsg(currentLang === "en" ? "Please enter positive numbers for price and quantity." : "សូមបំពេញលីខសញ្ញាតម្លៃនិងបរិមាណវិជ្ជមាន។");
      return;
    }

    // Check with developer-imposed limits
    const currentCategoryLimit = getBoundsForCategory(category);
    if (currentCategoryLimit) {
      if (priceNum < currentCategoryLimit.minPrice) {
        setErrorMsg(
          currentLang === "en"
            ? `Price is below the daily lower bound regulatory guidelines of $${currentCategoryLimit.minPrice.toFixed(2)}/unit for ${category}.`
            : `តម្លៃទាបជាងកម្រិតតម្លៃទាបបំផុតប្រចាំថ្ងៃរបស់ប្រព័ន្ធ $${currentCategoryLimit.minPrice.toFixed(2)}/unit សម្រាប់ ${category}។`
        );
        return;
      }
      if (priceNum > currentCategoryLimit.maxPrice) {
        setErrorMsg(
          currentLang === "en"
            ? `Price is above the daily upper bound regulatory guidelines of $${currentCategoryLimit.maxPrice.toFixed(2)}/unit for ${category}.`
            : `តម្លៃខ្ពស់ជាងកម្រិតតម្លៃខ្ពស់បំផុតប្រចាំថ្ងៃរបស់ប្រព័ន្ធ $${currentCategoryLimit.maxPrice.toFixed(2)}/unit សម្រាប់ ${category}។`
        );
        return;
      }
    }

    setLoading(true);
    const result = await supabaseProxy.createProduct({
      farmer_id: currentUser.id,
      title,
      description,
      category,
      price: priceNum,
      unit,
      quantity: qtyNum,
      image
    });

    if (result) {
      setTitle("");
      setDescription("");
      setPrice("");
      setQuantity("");
      setShowAddForm(false);
      onRefreshProducts();
    } else {
      setErrorMsg(currentLang === "en" ? "Failed to save the crop to the market db proxy." : "មិនអាចរក្សាទុកកសិផលថ្មីទៅបញ្ជីទិន្នន័យបានទេ។");
    }
    setLoading(false);
  };

  const handleDeleteListing = async (productId: string) => {
    if (confirm(currentLang === "en" ? "Are you sure you want to withdraw this crop listing?" : "តើអ្នកពិតជាចង់ដកកសិផលលក់នេះចេញមែនទេ?")) {
      const ok = await supabaseProxy.deleteProduct(productId);
      if (ok) {
        onRefreshProducts();
      }
    }
  };

  return (
    <div className="space-y-8 animate-fade-in text-slate-200">
      {/* 1. TOP CREDENTIALS GRID PANEL */}
      <div id="farmer-profile-card" className="rounded-3xl border border-slate-800 bg-slate-950/80 p-6 shadow-xl relative overflow-hidden">
        {/* Ribbon decoration */}
        <div className="absolute top-0 right-0 h-16 w-16 bg-emerald-500/10 rounded-bl-full flex items-center justify-center border-b border-l border-emerald-500/20">
          <Shield className="h-4 w-4 text-emerald-400" />
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <img
              src={currentUser.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150"}
              alt={currentUser.fullName}
              className="h-16 w-16 rounded-2xl object-cover ring-2 ring-emerald-500/30"
              referrerPolicy="no-referrer"
            />
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-xl font-extrabold text-white font-display">
                  {currentUser.fullName}
                </h2>
                <span className="rounded bg-emerald-500/10 px-2 py-0.5 font-mono text-[9px] text-emerald-400 border border-emerald-500/20 font-bold uppercase">
                  {currentLang === "en" ? "Verified Peer" : "គណនីបានបញ្ជាក់"}
                </span>
              </div>
              <p className="font-mono text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                <span>Unique NGF Code:</span>
                <span className="text-emerald-400 font-bold tracking-wider">{currentUser.uniqueId || `NGF-F-${currentUser.id.slice(-4).toUpperCase()}`}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={onViewNegotiations}
              className="flex items-center space-x-1.5 rounded-xl border border-slate-800 bg-slate-900/40 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
            >
              <span>{t.dealDesk}</span>
              <ChevronRight className="h-3.5 w-3.5 text-emerald-400" />
            </button>
            <button
              id="register-crop-btn"
              onClick={() => setShowAddForm(!showAddForm)}
              className="flex items-center space-x-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/15"
            >
              <Plus className="h-4 w-4" />
              <span>{t.publishCrop}</span>
            </button>
          </div>
        </div>

        {/* DETAILS SUB-GRID */}
        <div className="grid gap-4 mt-6 sm:grid-cols-2 lg:grid-cols-4 p-4 rounded-2xl bg-slate-900/30 border border-slate-900">
          <div>
            <p className="font-mono text-[8px] uppercase tracking-wider text-slate-500">{currentLang === "en" ? "Enterprise Contact" : "លេខទូរស័ព្ទអាជីវកម្ម"}</p>
            <p className="text-xs font-semibold text-slate-200 mt-0.5">{currentUser.phoneNumber || "012-321-992"}</p>
          </div>
          <div>
            <p className="font-mono text-[8px] uppercase tracking-wider text-slate-500">{currentLang === "en" ? "National Reg ID / Passport" : "លេខអត្តសញ្ញាណប័ណ្ណ / ចុះបញ្ជី"}</p>
            <p className="text-xs font-semibold text-slate-200 mt-0.5 font-mono">{currentUser.nationalId || "NID-KH-4990"}</p>
          </div>
          <div>
            <p className="font-mono text-[8px] uppercase tracking-wider text-slate-500">{currentLang === "en" ? "Cooperative Region" : "តំបន់កសិករ / អាសយដ្ឋាន"}</p>
            <p className="text-xs font-semibold text-slate-200 mt-0.5 truncate">{currentUser.location}</p>
          </div>
          <div>
            <p className="font-mono text-[8px] uppercase tracking-wider text-slate-500">{currentLang === "en" ? "Telegram Communication" : "តេឡេក្រាមជំនួយ"}</p>
            <p className="text-xs font-semibold text-emerald-400 mt-0.5 flex items-center space-x-1">
              <Send className="h-3 w-3" />
              <span>{currentUser.telegram || "@sokha_morn"}</span>
            </p>
          </div>
        </div>

        {/* BANKING SETTINGS EMBED */}
        <div className="mt-4 p-3 bg-slate-950/60 rounded-xl border border-slate-900 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex items-center space-x-2.5 text-[11px]">
            <CreditCard className="h-4 w-4 text-emerald-400 shrink-0" />
            <span className="text-slate-400">{currentLang === "en" ? "ABA Central Escrow Bank Account:" : "គណនីទទួលប្រាក់ ABA សុវត្ថិភាព:"}</span>
            <span className="font-mono font-bold text-white tracking-widest">{currentUser.abaNumber || "000 892 232"}</span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono">
            {currentLang === "en" ? "HOLDER:" : "ឈ្មោះម្ចាស់:"}{" "}
            <span className="text-emerald-400 font-bold uppercase">{currentUser.abaName || "SOKHA MORN"}</span>
          </div>
        </div>
      </div>

      {/* 2. DEVELOPER PRICE CATEGORY BAR */}
      <div className="rounded-2xl border border-emerald-500/10 bg-slate-900/30 p-4">
        <h4 className="font-display text-xs font-bold text-white uppercase tracking-tight flex items-center gap-1">
          <Compass className="h-4 w-4 text-emerald-400" />
          <span>{currentLang === "en" ? "Developer Market Price bounds Guidelines (Updates daily)" : "លំនឹងតម្លៃកសិផលប្រព័ន្ធប្រចាំថ្ងៃ (សម្រាប់ការពារកសិករ)"}</span>
        </h4>
        <div className="grid gap-3 mt-3.5 grid-cols-2 sm:grid-cols-4 font-mono text-[11px] text-slate-300">
          {priceBounds.map((b) => (
            <div key={b.category} className="p-2.5 bg-slate-950/30 border border-slate-900 rounded-xl">
              <p className="text-slate-500 text-[10px] uppercase font-semibold">{b.category === "All" ? "All" : b.category}</p>
              <p className="text-emerald-400 font-bold mt-1">${b.minPrice.toFixed(2)} - ${b.maxPrice.toFixed(2)}</p>
              <p className="text-[9px] text-slate-500 mt-0.5">Recommended: ${b.recommendedPrice?.toFixed(2)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* METRICS DASHBOARD */}
      <div id="farmer-metrics-section" className="grid gap-4 sm:grid-cols-3">
        {/* STAT 1 */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 flex items-center justify-between">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-wider text-slate-500">{currentLang === "en" ? "Live listings" : "បណ្តុំដំណាំសកម្ម"}</p>
            <h3 className="mt-1 font-display text-2xl font-bold text-white">{activeCount}</h3>
          </div>
          <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/25">
            <Sprout className="h-5 w-5" />
          </div>
        </div>

        {/* STAT 2 */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 flex items-center justify-between">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-wider text-slate-500">{currentLang === "en" ? "Cleard orders" : "ផលលក់រួចរាល់"}</p>
            <h3 className="mt-1 font-display text-2xl font-bold text-emerald-400">{soldCount}</h3>
          </div>
          <div className="h-10 w-10 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center border border-teal-500/25">
            <Package className="h-5 w-5" />
          </div>
        </div>

        {/* STAT 3 */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 flex items-center justify-between">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-wider text-slate-500">{currentLang === "en" ? "Transacted volume" : "ទំហំលក់សរុប"}</p>
            <h3 className="mt-1 font-display text-2xl font-bold text-white">{totalVolume.toLocaleString()} units</h3>
          </div>
          <div className="h-10 w-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/25">
            <Scale className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* BIND INLINE PUBLISHER FRAME */}
      {showAddForm && (
        <div id="add-crop-listing-form" className="rounded-2xl border border-emerald-500/15 bg-slate-900 p-6 relative">
          <div className="absolute top-4 right-4">
            <button 
              onClick={() => setShowAddForm(false)}
              className="p-1 rounded text-slate-400 hover:text-white"
            >
              ✕
            </button>
          </div>

          <h3 className="text-base font-bold font-display text-white mb-2">
            {currentLang === "en" ? "Publish New Escrow Crop Batch" : "ដាក់លក់ដំណាំថ្មីក្នុងប្រព័ន្ធ Escrow"}
          </h3>
          <p className="text-xs text-slate-400 mb-6">
            {currentLang === "en" 
              ? "Publish verifiable crops with category, rates, stocks, and details. Buyers will negotiate inside regulatory frameworks."
              : "បំពេញព័ត៌មានកសិផលរបស់អ្នកដើម្បីកសិករផ្សេងៗនិងអ្នកទិញធំៗមើលឃើញច្បាស់លាស់។"}
          </p>

          <form onSubmit={handleCreateListing} className="space-y-6">
            {errorMsg && (
              <div className="rounded-lg border border-red-500/20 bg-red-400/5 p-3 text-xs text-red-400 font-mono">
                🛑 {errorMsg}
              </div>
            )}

            {/* HIGH FIDELITY PRESETS */}
            <div>
              <p className="font-mono text-[8px] uppercase tracking-wider text-slate-500 mb-2">{currentLang === "en" ? "Select Preset Asset Template" : "ជ្រើសរើសទម្រង់គំរូកសិផល"}</p>
              <div className="flex flex-wrap gap-2">
                {PRODUCE_PRESETS.map((preset) => {
                  const isSelected = title === preset.name;
                  return (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className={`px-3 py-1.5 rounded-xl border text-[11px] transition-all flex items-center space-x-1.5 ${
                        isSelected 
                          ? "border-emerald-400 bg-emerald-500/10 text-emerald-300 font-semibold" 
                          : "border-slate-800 bg-slate-950/40 text-slate-400 hover:border-slate-700"
                      }`}
                    >
                      <span>🌾 {preset.name}</span>
                      {isSelected && <Check className="h-3 w-3 text-emerald-400 font-bold" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[9px] uppercase text-slate-400">{currentLang === "en" ? "Crop Batch Title" : "ចំណងជើងកសិផល"}</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Jasmine Rice Premium Phka"
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-mono text-[9px] uppercase text-slate-400">Category Tag</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 text-xs text-slate-300 focus:border-emerald-500 focus:outline-none"
                >
                  <option value="Grains">🌾 Grains</option>
                  <option value="Vegetables">🌽 Vegetables</option>
                  <option value="Fruits">🍎 Fruits</option>
                  <option value="Spices">🌶️ Spices</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block font-mono text-[9px] uppercase text-slate-400">Price ($ / Unit)</label>
                <input
                  type="number"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. 1.15"
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-mono text-[9px] uppercase text-slate-400">Unit Type</label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 text-xs text-slate-300 focus:border-emerald-500 focus:outline-none"
                >
                  <option value="kg">kilogram (kg)</option>
                  <option value="piece">piece</option>
                  <option value="box">crate / box</option>
                  <option value="ton">ton</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-[9px] uppercase text-slate-400">Available qty</label>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="e.g. 2000"
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[9px] uppercase text-slate-400">Harvest Details Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Details of batch, soil status, moisture standard, packing configurations..."
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none h-20 resize-none"
              />
            </div>

            <div className="pt-2 flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-emerald-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
              >
                {loading ? "Transmitting..." : "Submit public listing"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* OWN ACTIVE LISTINGS */}
      <div id="my-listings-section">
        <h3 className="text-sm font-bold font-display text-white mb-4 flex items-center space-x-2">
          <span>🚜 {currentLang === "en" ? "Your P2P Showroom Lots" : "កសិផលកំពុងដាក់លក់របស់អ្នក"} ({myListings.length})</span>
        </h3>

        {myListings.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/10 p-12 text-center text-xs text-slate-500">
            🌾 {currentLang === "en" ? "You have no active crop listings. Click 'Publish Crop' to begin!" : "អ្នកមិនមានកសិផលកំពុងសម្រួលលក់ឡើយ។ ចុច 'ដាក់លក់ដំណាំថ្មី' ដើម្បីចាប់ផ្តើម!"}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {myListings.map((p) => {
              const bounds = getBoundsForCategory(p.category);
              return (
                <div
                  key={p.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded bg-slate-950 px-2 py-0.5 font-mono text-[9px] text-slate-400">
                        {p.category}
                      </span>
                      {p.approved === false ? (
                        <span className="rounded bg-amber-500/10 px-2 py-0.5 font-mono text-[9px] text-amber-500 border border-amber-500/20 font-bold uppercase animate-pulse">
                          Pending Approval
                        </span>
                      ) : (
                        <span 
                          className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${
                            p.status === "Available"
                              ? "bg-emerald-500/15 text-emerald-400 animate-pulse"
                              : p.status === "Negotiating"
                              ? "bg-amber-500/15 text-amber-400"
                              : "bg-teal-500/15 text-teal-400"
                          }`}
                        >
                          {p.status}
                        </span>
                      )}
                    </div>

                    <h4 className="font-semibold text-slate-100 mt-3 line-clamp-1">{p.title}</h4>
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{p.description}</p>
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-mono text-[8px] uppercase tracking-wider text-slate-500">Rate</p>
                      <p className="font-bold text-white">
                        ${p.price.toFixed(2)} <span className="text-[10px] text-slate-400">/ {p.unit}</span>
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[8px] uppercase tracking-wider text-slate-500 text-right">Volume balance</p>
                      <p className="text-xs font-semibold text-slate-200 text-right">
                        {p.quantity.toLocaleString()} {p.unit}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800/60 flex justify-end">
                    <button
                      onClick={() => handleDeleteListing(p.id)}
                      className="flex items-center space-x-1 text-[11px] text-red-400 hover:text-red-300 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>{currentLang === "en" ? "Withdraw Listing" : "ដកចេញ"}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. HISTORICAL BUYER RATING FEEDBACK LEDGER */}
      <div>
        <h3 className="text-sm font-bold font-display text-white mb-4 flex items-center space-x-2">
          <Star className="h-4 w-4 text-amber-400 fill-amber-400 animate-pulse" />
          <span>{currentLang === "en" ? "Historic Buyer Inspector Review Records" : "កំណត់ត្រាវាយតម្លៃការដឹកជញ្ជូនពីអ្នកទិញ"} ({reviews.length})</span>
        </h3>

        {reviews.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/10 p-8 text-center text-xs text-slate-500">
            📊 {currentLang === "en" ? "Zero ratings logged. Ratings occur upon direct escrow close-out inspect cycles." : "មិនទាន់មានការវាយតម្លៃឡើយ។ អ្នកទិញអាចផ្ដល់មតិវាយតម្លៃក្រោយទំនិញដល់ដៃ។"}
          </div>
        ) : (
          <div className="grid gap-3.5 sm:grid-cols-2">
            {reviews.map((r, idx) => (
              <div key={idx} className="p-4 rounded-2xl border border-slate-800 bg-slate-950/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-200">🛍️ {r.buyer_name}</span>
                  <div className="flex items-center text-amber-400">
                    {Array.from({ length: Math.round(r.rating) }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    ))}
                    <span className="text-xs font-semibold ml-1.5 font-mono">{r.rating.toFixed(1)}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-400 font-sans italic">
                  &ldquo;{r.comment}&rdquo;
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
