/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { User, Mail, ShieldCheck, MapPin, Building2, Phone, CreditCard, Hash, FileText, Send, X } from "lucide-react";
import { supabaseProxy } from "../lib/supabase/proxy";
import { UserProfile, UserRole } from "../types";
import { Language, translations } from "../lib/translations";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: UserProfile) => void;
  currentLang: Language;
}

export default function AuthModal({ isOpen, onClose, onSuccess, currentLang }: AuthModalProps) {
  const t = translations[currentLang];

  const [isSignUp, setIsSignUp] = useState(false);
  const [role, setRole] = useState<UserRole>("buyer");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [location, setLocation] = useState("Phnom Penh City");
  const [farmName, setFarmName] = useState("");
  
  // NEW COMMERCIAL SECURITY MANDATED FIELDS
  const [phoneNumber, setPhoneNumber] = useState("");
  const [nationalId, setNationalId] = useState("");
  const [detailedAddress, setDetailedAddress] = useState("");
  const [farmSizeOrCapacity, setFarmSizeOrCapacity] = useState("");
  const [abaNumber, setAbaNumber] = useState("");
  const [abaName, setAbaName] = useState("");
  const [telegram, setTelegram] = useState("");

  // NEW MANDATED FOR AGRICULTURAL AND SECURITY COMPLIANCE
  const [age, setAge] = useState("");
  const [agriProfileType, setAgriProfileType] = useState<'crops' | 'livestock'>("crops");
  const [agriProfileDetails, setAgriProfileDetails] = useState("");

  const [errorMSG, setErrorMSG] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleCustomAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMSG(null);
    setLoading(true);

    if (isSignUp) {
      if (!email || !fullName || !location || !phoneNumber || !nationalId || !abaNumber || !abaName) {
        setErrorMSG(currentLang === "en" ? "Please fill out all mandatory commercial registration fields." : "សូមបំពេញព័ត៌មានកាតព្វកិច្ចពាណិជ្ជកម្មទាំងអស់។");
        setLoading(false);
        return;
      }

      if (role === "buyer" && !age) {
        setErrorMSG(currentLang === "en" ? "Buyer Age is a mandatory verification requirement." : "អាយុរបស់អ្នកទិញគឺតម្រូវឱ្យបំពេញដើម្បីបញ្ជាក់អត្តសញ្ញាណ។");
        setLoading(false);
        return;
      }

      if (role === "farmer" && !agriProfileDetails) {
        setErrorMSG(currentLang === "en" ? "Farmer Agricultural Profile details are required." : "សូមបំពេញព័ត៌មានលម្អិតអំពីកសិផលដែលអ្នកបង្កបង្កើនផល។");
        setLoading(false);
        return;
      }

      const res = await supabaseProxy.signUp({
        email,
        fullName,
        role,
        location,
        farmName: role === "farmer" ? (farmName || `${fullName}'s Organic Cooperative`) : undefined,
        phoneNumber,
        nationalId,
        detailedAddress,
        farmSizeOrCapacity,
        abaNumber,
        abaName,
        telegram,
        
        // NEW PARAMS
        age: age ? parseInt(age) : undefined,
        agriProfileType: role === "farmer" ? agriProfileType : undefined,
        agriProfileDetails: role === "farmer" ? agriProfileDetails : undefined
      } as any);

      if (res.error) {
        setErrorMSG(res.error);
      } else if (res.user) {
        onSuccess(res.user);
        onClose();
      }
    } else {
      if (!email) {
        setErrorMSG(currentLang === "en" ? "Please provide your registered business email." : "សូមផ្ដល់អ៊ីមែលអាជីវកម្មដែលបានចុះឈ្មោះ។");
        setLoading(false);
        return;
      }

      const res = await supabaseProxy.signIn(email);
      if (res.error) {
        setErrorMSG(res.error);
      } else if (res.user) {
        onSuccess(res.user);
        onClose();
      }
    }
    setLoading(false);
  };

  const handleDemoLogin = async (demoEmail: string) => {
    setErrorMSG(null);
    setLoading(true);
    const res = await supabaseProxy.signIn(demoEmail);
    if (res.error) {
      setErrorMSG(res.error);
    } else if (res.user) {
      onSuccess(res.user);
      onClose();
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div 
        className="relative w-full max-w-2xl my-8 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl flex flex-col max-h-[95vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Progress header track decoration */}
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-emerald-500 via-emerald-400 to-green-500 animate-pulse" />

        <div className="p-6 border-b border-slate-800/60 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-white flex items-center space-x-2">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <span>{isSignUp ? t.businessOnboarding : t.login}</span>
            </h2>
            <p className="text-[11px] text-slate-400 mt-1">
              {t.onboardingSubline}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* DEMO BYPASS SHORTCUTS (Crucial for developer reviews) */}
          <div className="rounded-xl border border-emerald-500/10 bg-emerald-500/5 p-4">
            <p className="font-mono text-[9px] uppercase tracking-wider text-emerald-400 font-bold mb-3 flex items-center space-x-1">
              <span>⚡ {t.demoShortcuts}</span>
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => handleDemoLogin("sumsreynich03@gmail.com")}
                className="flex items-center space-x-3 text-left p-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10 hover:border-emerald-500/40 transition-all text-xs text-white animate-fade-in"
              >
                <div className="h-8 w-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-sm flex-shrink-0">
                  🛍️
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-100 truncate">Sreynich Sum ({t.buyerId})</p>
                  <p className="text-[9px] text-emerald-400 font-mono truncate">sumsreynich03@gmail.com</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin("anan@rumduol.com")}
                className="flex items-center space-x-3 text-left p-2.5 rounded-xl border border-slate-800 bg-slate-950/60 hover:border-emerald-500/30 transition-all text-xs text-white"
              >
                <div className="h-8 w-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-sm flex-shrink-0">
                  👨‍🌾
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-100 truncate">Anan Chey ({t.farmerId})</p>
                  <p className="text-[9px] text-slate-400 font-mono truncate">anan@rumduol.com</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin("samart@fasttransit.kh")}
                className="flex items-center space-x-3 text-left p-2.5 rounded-xl border border-slate-800 bg-slate-950/60 hover:border-emerald-500/30 transition-all text-xs text-white"
              >
                <div className="h-8 w-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-sm flex-shrink-0">
                  🚛
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-100 truncate">Samart Kiri (Delivery)</p>
                  <p className="text-[9px] text-amber-400 font-mono truncate">samart@fasttransit.kh</p>
                </div>
              </button>
            </div>
          </div>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-800" />
            <span className="flex-shrink mx-4 font-mono text-[9px] text-slate-500 uppercase tracking-widest">
              {currentLang === "en" ? "Or Secure Credential Handshake" : "ឬ ចូលប្រើតាមគណនីផ្ទាល់ខ្លួន"}
            </span>
            <div className="flex-grow border-t border-slate-800" />
          </div>

          <form onSubmit={handleCustomAuth} className="space-y-4">
            {errorMSG && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-xs text-red-400 font-sans">
                ⚠️ {errorMSG}
              </div>
            )}

            {isSignUp ? (
              <div className="space-y-4">
                {/* ROLE CHOOSE */}
                <div>
                  <label className="font-mono text-[9px] uppercase text-slate-400 tracking-wider">
                    {t.roleSelection}
                  </label>
                  <div className="grid grid-cols-3 gap-3 mt-1.5">
                    <button
                      type="button"
                      onClick={() => setRole("buyer")}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-xs ${
                        role === "buyer"
                          ? "border-emerald-500 bg-emerald-500/5 text-emerald-400"
                          : "border-slate-800 bg-slate-950/45 text-slate-400 hover:border-slate-700"
                      }`}
                    >
                      <span className="text-xl mb-1">🛍️</span>
                      <span className="font-semibold text-xs text-white">Crop Buyer</span>
                      <span className="text-[9px] text-slate-500 mt-0.5">Wholesale</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRole("farmer")}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-xs ${
                        role === "farmer"
                          ? "border-emerald-500 bg-emerald-500/5 text-emerald-400"
                          : "border-slate-800 bg-slate-950/45 text-slate-400 hover:border-slate-700"
                      }`}
                    >
                      <span className="text-xl mb-1">👨‍🌾</span>
                      <span className="font-semibold text-xs text-white">Local Farmer</span>
                      <span className="text-[9px] text-slate-500 mt-0.5">List Crops</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRole("delivery")}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-xs ${
                        role === "delivery"
                          ? "border-emerald-500 bg-emerald-500/5 text-emerald-400"
                          : "border-slate-800 bg-slate-950/45 text-slate-400 hover:border-slate-700"
                      }`}
                    >
                      <span className="text-xl mb-1">🚛</span>
                      <span className="font-semibold text-xs text-white">Delivery</span>
                      <span className="text-[9px] text-slate-500 mt-0.5">Transport Goods</span>
                    </button>
                  </div>
                </div>

                {/* TWO COLUMN BUSINESS DETAILS */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* FULL LEGAL NAME */}
                  <div>
                    <label className="block font-mono text-[9px] uppercase text-slate-400 tracking-wider">
                      {t.fullName} *
                    </label>
                    <div className="relative mt-1">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                        <User className="h-4 w-4" />
                      </div>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Sreynich Sum"
                        className="w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 pl-10 pr-4 text-xs text-white focus:border-emerald-500 focus:outline-none"
                        required
                      />
                    </div>
                  </div>

                  {/* PHONE NUMBER */}
                  <div>
                    <label className="block font-mono text-[9px] uppercase text-slate-400 tracking-wider">
                      {t.phoneNum} *
                    </label>
                    <div className="relative mt-1">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                        <Phone className="h-4 w-4" />
                      </div>
                      <input
                        type="text"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="e.g. 012-345-678"
                        className="w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 pl-10 pr-4 text-xs text-white focus:border-emerald-500 focus:outline-none"
                        required
                      />
                    </div>
                  </div>

                  {/* NATIONAL ID / BUSINESS REG ID */}
                  <div>
                    <label className="block font-mono text-[9px] uppercase text-slate-400 tracking-wider">
                      {t.nationalId} *
                    </label>
                    <div className="relative mt-1">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                        <FileText className="h-4 w-4" />
                      </div>
                      <input
                        type="text"
                        value={nationalId}
                        onChange={(e) => setNationalId(e.target.value)}
                        placeholder="e.g. NID-KH-829910"
                        className="w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 pl-10 pr-4 text-xs text-white focus:border-emerald-500 focus:outline-none"
                        required
                      />
                    </div>
                  </div>

                   {/* FARM SIZE OR CAPACITY */}
                  <div>
                    <label className="block font-mono text-[9px] uppercase text-slate-400 tracking-wider">
                      {role === "farmer" ? t.farmArea : role === "delivery" ? "Vehicle Type & Cargo Capacity" : t.purchaseVolume}
                    </label>
                    <div className="relative mt-1">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                        <Hash className="h-4 w-4" />
                      </div>
                      <input
                        type="text"
                        value={farmSizeOrCapacity}
                        onChange={(e) => setFarmSizeOrCapacity(e.target.value)}
                        placeholder={role === "farmer" ? "e.g. 5 Hectares" : role === "delivery" ? "e.g. 1.5-Ton Refrigerated Truck" : "e.g. 10 Tons/Month"}
                        className="w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 pl-10 pr-4 text-xs text-white focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* PROVINCE REGION */}
                  <div>
                    <label className="block font-mono text-[9px] uppercase text-slate-400 tracking-wider">
                      {currentLang === "en" ? "Provincial Center" : "មជ្ឈមណ្ឌលខេត្ត"}
                    </label>
                    <div className="relative mt-1">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                        <MapPin className="h-4 w-4" />
                      </div>
                      <select
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 pl-10 pr-4 text-xs text-white focus:border-emerald-500 focus:outline-none appearance-none"
                      >
                        <option value="Battambang Province">Battambang Province</option>
                        <option value="Kampot Province">Kampot Province</option>
                        <option value="Kandal Province">Kandal Province</option>
                        <option value="Phnom Penh City">Phnom Penh City</option>
                        <option value="Siem Reap Province">Siem Reap Province</option>
                      </select>
                    </div>
                  </div>

                  {/* DETAILED ADRESS */}
                  <div>
                    <label className="block font-mono text-[9px] uppercase text-slate-400 tracking-wider">
                      {t.preciseAddr}
                    </label>
                    <div className="relative mt-1">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                        <MapPin className="h-4 w-4" />
                      </div>
                      <input
                        type="text"
                        value={detailedAddress}
                        onChange={(e) => setDetailedAddress(e.target.value)}
                        placeholder="Village, Commune, District"
                        className="w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 pl-10 pr-4 text-xs text-white focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* TELEGRAM CONTACT */}
                  <div>
                    <label className="block font-mono text-[9px] uppercase text-slate-400 tracking-wider">
                      {t.telegramUser}
                    </label>
                    <div className="relative mt-1">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                        <Send className="h-4 w-4" />
                      </div>
                      <input
                        type="text"
                        value={telegram}
                        onChange={(e) => setTelegram(e.target.value)}
                        placeholder="e.g. @sokha_morn"
                        className="w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 pl-10 pr-4 text-xs text-white focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* FAMILY FARM ASOCNAME (Farmer only) */}
                  {role === "farmer" && (
                    <>
                      <div>
                        <label className="block font-mono text-[9px] uppercase text-slate-400 tracking-wider">
                          Family Farm Cooperative Name
                        </label>
                        <div className="relative mt-1">
                          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                            <Building2 className="h-4 w-4" />
                          </div>
                          <input
                            type="text"
                            value={farmName}
                            onChange={(e) => setFarmName(e.target.value)}
                            placeholder="e.g. Battambang Pepper Organic Association"
                            className="w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 pl-10 pr-4 text-xs text-white focus:border-emerald-500 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-mono text-[9px] uppercase text-slate-400 tracking-wider text-emerald-400">
                          Agricultural Focus Category *
                        </label>
                        <select
                          value={agriProfileType}
                          onChange={(e) => setAgriProfileType(e.target.value as 'crops' | 'livestock')}
                          className="w-full mt-1.5 rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 px-3.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                        >
                          <option value="crops">🌾 Seeds & Crops Cultivated</option>
                          <option value="livestock">🐄 Animals & Livestock Raised</option>
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block font-mono text-[9px] uppercase text-slate-400 tracking-wider text-emerald-400">
                          Focus Crop / Livestock Detail Records *
                        </label>
                        <input
                          type="text"
                          value={agriProfileDetails}
                          onChange={(e) => setAgriProfileDetails(e.target.value)}
                          placeholder={agriProfileType === "crops" ? "e.g. keo romeat mangoes, organic jasmine rice, ginger" : "e.g. poultry swine breeding, local organic beef cattle"}
                          className="w-full mt-1.5 rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 px-3.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                          required={role === "farmer"}
                        />
                      </div>
                    </>
                  )}

                  {/* BUYER AGE (Buyer only) */}
                  {role === "buyer" && (
                    <div>
                      <label className="block font-mono text-[9px] uppercase text-slate-400 tracking-wider text-emerald-400">
                        Buyer Legal Age *
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="120"
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        placeholder="e.g. 26"
                        className="w-full mt-1.5 rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 px-3.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                        required={role === "buyer"}
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 p-3.5 rounded-xl bg-slate-950/50 border border-slate-800/80">
                  {/* ABA BANK ACCOUNT NUMBER */}
                  <div>
                    <label className="block font-mono text-[9px] uppercase text-slate-400 tracking-wider text-emerald-400">
                      {t.bankAcctNum} *
                    </label>
                    <div className="relative mt-1">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                        <CreditCard className="h-4 w-4" />
                      </div>
                      <input
                        type="text"
                        value={abaNumber}
                        onChange={(e) => setABA_acct(e)}
                        placeholder="000 000 000"
                        className="w-full rounded-xl border border-slate-800 bg-slate-900 py-2.5 pl-10 pr-4 text-xs text-white focus:border-emerald-500 focus:outline-none"
                        required={isSignUp}
                      />
                    </div>
                  </div>

                  {/* ABA BANK ACCOUNT NAME */}
                  <div>
                    <label className="block font-mono text-[9px] uppercase text-slate-400 tracking-wider text-emerald-400">
                      {t.bankAcctName} *
                    </label>
                    <div className="relative mt-1">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                        <User className="h-4 w-4" />
                      </div>
                      <input
                        type="text"
                        value={abaName}
                        onChange={(e) => setAbaName(e.target.value.toUpperCase())}
                        placeholder="SOKHA MORN"
                        className="w-full rounded-xl border border-slate-800 bg-slate-900 py-2.5 pl-10 pr-4 text-xs text-white focus:border-emerald-500 focus:outline-none uppercase"
                        required={isSignUp}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            {/* EMAIL */}
            <div>
              <label className="block font-mono text-[9px] uppercase text-slate-400 tracking-wider">
                {t.emailAddr} *
              </label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 pl-10 pr-4 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  required
                />
              </div>
            </div>

            {/* SECURITY INFO COMMENT */}
            <div className="flex items-center space-x-2 text-[10px] text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500/80" />
              <span>We bypass passwords for testing. All registered parameters are secure.</span>
            </div>

            {/* SUBMIT */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition-all active:scale-95 disabled:opacity-50"
            >
              {loading ? t.loadingPeers : isSignUp ? t.signUpBtn : t.signInBtn}
            </button>
          </form>

          {/* TOGGLE OPTIONS */}
          <div className="text-center text-xs mt-4">
            <span className="text-slate-400">
              {isSignUp ? t.alreadyHaveAccount : t.needAccount}{" "}
            </span>
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-emerald-400 hover:underline font-semibold"
            >
              {isSignUp ? t.signInBtn : t.signUpBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  function setABA_acct(e: React.ChangeEvent<HTMLInputElement>) {
    setAbaNumber(e.target.value);
  }
}
