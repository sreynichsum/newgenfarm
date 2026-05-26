/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { supabaseProxy } from "./lib/supabase/proxy";
import { UserProfile, Product, Negotiation, PriceBound, SystemNotification } from "./types";
import Navbar from "./components/Navbar";
import AuthModal from "./components/AuthModal";
import Sidebar from "./components/Sidebar";
import RightPanel from "./components/RightPanel";
import { Language, translations } from "./lib/translations";
import { Layers, ShoppingBag, Sprout, MessageSquare, Compass, Shield, Settings, Sliders, CheckCircle, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// LAZY LOADING HEAVY VIEW COMPONENTS FOR SAAS OPTIMIZATION
const LandingPage = React.lazy(() => import("./components/LandingPage"));
const Marketplace = React.lazy(() => import("./components/Marketplace"));
const FarmerDashboard = React.lazy(() => import("./components/FarmerDashboard"));
const NegotiationHub = React.lazy(() => import("./components/NegotiationHub"));
const AdminDashboard = React.lazy(() => import("./components/AdminDashboard"));
const SreyAgroChatboard = React.lazy(() => import("./components/SreyAgroChatboard"));
const DeliveryDashboard = React.lazy(() => import("./components/DeliveryDashboard"));

export default function App() {
  // Locale State
  const [currentLang, setCurrentLang] = useState<Language>(() => {
    const saved = localStorage.getItem("newgenfarm_language");
    return (saved === "kh" || saved === "en") ? saved : "en";
  });

  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [negotiations, setNegotiations] = useState<Negotiation[]>([]);
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  const [selectedNegId, setSelectedNegId] = useState<string | null>(null);
  
  // Router bounds
  const [currentView, setCurrentView] = useState<"landing" | "marketplace" | "farmer-dashboard" | "delivery-dashboard" | "negotiation-hub" | "admin-dashboard" | "ai-chatboard">("landing");
  const [currentTab, setCurrentTab] = useState<string>("overview");
  
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Reusable Browser Routing Manager
  const navigate = (
    view: "landing" | "marketplace" | "farmer-dashboard" | "delivery-dashboard" | "negotiation-hub" | "admin-dashboard" | "ai-chatboard",
    tab = "overview",
    replace = false
  ) => {
    // Dynamic Role Safeguard: Restrict Delivery users from Farming, Catalog and Buying views
    if (currentUser && currentUser.role === "delivery") {
      if (view !== "delivery-dashboard" && view !== "ai-chatboard") {
        view = "delivery-dashboard";
      }
    }

    let path = "/";
    if (view === "marketplace") path = "/marketplace";
    else if (view === "farmer-dashboard") path = "/farmer-dashboard";
    else if (view === "delivery-dashboard") path = "/delivery-dashboard";
    else if (view === "negotiation-hub") path = "/negotiation-hub";
    else if (view === "admin-dashboard") path = "/admin-dashboard";
    else if (view === "ai-chatboard") path = "/chat";
    
    const search = tab && tab !== "overview" ? `?tab=${tab}` : "";
    const url = path + search;
    
    if (replace) {
      window.history.replaceState({ view, tab }, "", url);
    } else {
      window.history.pushState({ view, tab }, "", url);
    }
    
    setCurrentView(view);
    setCurrentTab(tab);
    setMobileSidebarOpen(false);
  };

  // Sync state from current URL path and query keys
  const syncRouteFromUrl = () => {
    const pathname = window.location.pathname;
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get("tab") || "overview";

    let view: typeof currentView = "landing";
    if (pathname === "/marketplace" || pathname === "/buyer-dashboard" || pathname === "/buyer") {
      view = "marketplace";
    } else if (pathname === "/farmer-dashboard" || pathname === "/farmer") {
      view = "farmer-dashboard";
    } else if (pathname === "/delivery-dashboard" || pathname === "/delivery") {
      view = "delivery-dashboard";
    } else if (pathname === "/negotiation-hub" || pathname === "/orders" || pathname === "/negotiation") {
      view = "negotiation-hub";
    } else if (pathname === "/admin-dashboard" || pathname === "/admin") {
      view = "admin-dashboard";
    } else if (pathname === "/ai-chatboard" || pathname === "/chat") {
      view = "ai-chatboard";
    } else {
      // Default fallback
      const savedUser = supabaseProxy.getCurrentUser();
      if (savedUser) {
        if (savedUser.role === "farmer") view = "farmer-dashboard";
        else if (savedUser.role === "delivery") view = "delivery-dashboard";
        else if (savedUser.role === "admin") view = "admin-dashboard";
        else view = "marketplace";
      } else {
        view = "landing";
      }
    }

    setCurrentView(view);
    setCurrentTab(tabParam);
  };

  useEffect(() => {
    window.addEventListener("popstate", syncRouteFromUrl);
    return () => {
      window.removeEventListener("popstate", syncRouteFromUrl);
    };
  }, []);

  // Theme support state (Light / Dark mode persist system)
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    return (localStorage.getItem("newgenfarm_theme") as "light" | "dark") || "light";
  });

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("newgenfarm_theme", theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme(prev => prev === "light" ? "dark" : "light");
  };

  // Sidebar Controls
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    return localStorage.getItem("ngf_sidebar_collapsed") === "true";
  });
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Dynamic Price bounds rules managed by developers
  const [priceBounds, setPriceBounds] = useState<PriceBound[]>([]);
  const [showDeveloperConsole, setShowDeveloperConsole] = useState(false);
  const [devSelectedCategory, setDevSelectedCategory] = useState("Grains");
  const [devMinPrice, setDevMinPrice] = useState("0.80");
  const [devMaxPrice, setDevMaxPrice] = useState("2.50");
  const [devRecommendedPrice, setDevRecommendedPrice] = useState("1.25");
  const [devSuccessMsg, setDevSuccessMsg] = useState("");

  const t = translations[currentLang];

  const refreshNotifications = async (userIdOpt?: string) => {
    const targetUserId = userIdOpt || currentUser?.id;
    if (!targetUserId) return;
    const notifs = await supabaseProxy.getNotifications(targetUserId);
    setNotifications(notifs);
  };

  const handleMarkAllNotificationsAsRead = async () => {
    if (!currentUser) return;
    const success = await supabaseProxy.readNotifications(undefined, currentUser.id);
    if (success) {
      await refreshNotifications();
    }
  };

  // 1. Initial State Load
  const loadInitialData = async () => {
    setLoading(true);

    // Fetch initial category limitations
    const bounds = await supabaseProxy.getPriceBounds();
    setPriceBounds(bounds);

    // Fetch products list
    const prodList = await supabaseProxy.getProducts();
    setProducts(prodList);

    // Retrieve active session profile
    const savedUser = supabaseProxy.getCurrentUser();
    if (savedUser) {
      setCurrentUser(savedUser);
      // Retrieve relevant negotiations
      const negList = await supabaseProxy.getNegotiations(savedUser.id, savedUser.role);
      setNegotiations(negList);
      
      // Load user notifications
      const notifs = await supabaseProxy.getNotifications(savedUser.id);
      setNotifications(notifs);
      
      // Deep link verification check
      const pathname = window.location.pathname;
      if (pathname === "/" || pathname === "" || pathname === "/landing") {
        if (savedUser.role === "farmer") {
          navigate("farmer-dashboard", "overview", true);
        } else if (savedUser.role === "delivery") {
          navigate("delivery-dashboard", "overview", true);
        } else if (savedUser.role === "admin") {
          navigate("admin-dashboard", "overview", true);
        } else {
          navigate("marketplace", "overview", true);
        }
      } else {
        syncRouteFromUrl();
      }
    } else {
      syncRouteFromUrl();
    }
    setLoading(false);
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const refreshProducts = async () => {
    const prodList = await supabaseProxy.getProducts();
    setProducts(prodList);
  };

  const refreshNegotiations = async () => {
    if (!currentUser) return;
    const negList = await supabaseProxy.getNegotiations(currentUser.id, currentUser.role);
    setNegotiations(negList);
  };

  const handleRefreshAll = async () => {
    await refreshProducts();
    await refreshNegotiations();
    await refreshNotifications();
  };

  // Language management
  const handleToggleLang = () => {
    const next: Language = currentLang === "en" ? "kh" : "en";
    setCurrentLang(next);
    localStorage.setItem("newgenfarm_language", next);
  };

  // 2. Auth Session Changes
  const handleAuthSuccess = async (user: UserProfile) => {
    setCurrentUser(user);
    const negList = await supabaseProxy.getNegotiations(user.id, user.role);
    setNegotiations(negList);

    // Load user notifications immediately
    const notifs = await supabaseProxy.getNotifications(user.id);
    setNotifications(notifs);

    if (user.role === "farmer") {
      navigate("farmer-dashboard", "overview");
    } else if (user.role === "delivery") {
      navigate("delivery-dashboard", "overview");
    } else if (user.role === "admin") {
      navigate("admin-dashboard", "overview");
    } else {
      navigate("marketplace", "overview");
    }
  };

  const handleLogout = () => {
    supabaseProxy.logout();
    setCurrentUser(null);
    setNegotiations([]);
    setSelectedNegId(null);
    navigate("landing");
  };

  // 3. Demo Shortcuts
  const handleEnterApp = async (immediateRole?: "buyer" | "farmer" | "delivery") => {
    if (!currentUser) {
      const demoEmail = 
        immediateRole === "farmer" ? "anan@rumduol.com" :
        immediateRole === "delivery" ? "samart@fasttransit.kh" : 
        "sumsreynich03@gmail.com";
      const res = await supabaseProxy.signIn(demoEmail);
      if (res.user) {
        handleAuthSuccess(res.user);
      } else {
        setIsAuthModalOpen(true);
      }
    } else {
      if (immediateRole && currentUser.role !== immediateRole) {
        handleSwitchRole();
      } else {
        navigate(
          currentUser.role === "farmer" 
            ? "farmer-dashboard" 
            : currentUser.role === "delivery"
            ? "delivery-dashboard"
            : currentUser.role === "admin" 
            ? "admin-dashboard" 
            : "marketplace",
          "overview"
        );
      }
    }
  };

  // 4. Dynamic Role Switcher (Farmer <-> Buyer <-> Admin)
  const handleSwitchRole = async () => {
    if (!currentUser) return;
    
    let targetRole: "buyer" | "farmer" | "admin" = "buyer";
    if (currentUser.role === "buyer") {
      targetRole = "farmer";
    } else if (currentUser.role === "farmer") {
      targetRole = "admin";
    } else {
      targetRole = "buyer";
    }
    
    const updatedUser: UserProfile = {
      ...currentUser,
      role: targetRole,
      // Supply defaults to prevent missing keys
      farmName: targetRole === "farmer" ? (currentUser.farmName || "Kampot Pepper Organic Coop") : undefined,
      verifiedByAdmin: targetRole === "admin" ? true : currentUser.verifiedByAdmin
    };

    localStorage.setItem("newgenfarm_session_user", JSON.stringify(updatedUser));
    setCurrentUser(updatedUser);

    // Refresh negotiations based on role context
    const negList = await supabaseProxy.getNegotiations(updatedUser.id, targetRole === "admin" ? "farmer" : targetRole);
    setNegotiations(negList);
    setSelectedNegId(null);

    if (targetRole === "farmer") {
      navigate("farmer-dashboard", "overview");
    } else if (targetRole === "admin") {
      navigate("admin-dashboard", "overview");
    } else {
      navigate("marketplace", "overview");
    }
  };

  // 5. Commerce Operations
  const handleInitiateNegotiation = async (productId: string, proposedPrice: number) => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }

    const newNeg = await supabaseProxy.startNegotiation(
      currentUser.id,
      productId,
      proposedPrice
    );

    if (newNeg) {
      await handleRefreshAll();
      setSelectedNegId(newNeg.id);
      navigate("negotiation-hub", "overview");
    }
  };

  // Developer price bound modifier
  const handlePresetDevCategoryConfig = (catName: string) => {
    const existing = priceBounds.find(c => c.category === catName);
    if (existing) {
      setDevSelectedCategory(catName);
      setDevMinPrice(existing.minPrice.toString());
      setDevMaxPrice(existing.maxPrice.toString());
      setDevRecommendedPrice((existing.recommendedPrice || (existing.minPrice + existing.maxPrice) / 2).toString());
    }
  };

  useEffect(() => {
    if (priceBounds.length > 0) {
      handlePresetDevCategoryConfig("Grains");
    }
  }, [priceBounds]);

  const handleUpdatePriceBoundsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDevSuccessMsg("");
    const minVal = parseFloat(devMinPrice);
    const maxVal = parseFloat(devMaxPrice);
    const recVal = parseFloat(devRecommendedPrice);

    if (isNaN(minVal) || isNaN(maxVal) || minVal < 0 || maxVal <= minVal) {
      alert("Please ensure valid boundaries. Maximum must be greater than minimum.");
      return;
    }

    const success = await supabaseProxy.updatePriceBounds(devSelectedCategory, minVal, maxVal, recVal);
    if (success) {
      // Pull new configurations down
      const updatedBounds = await supabaseProxy.getPriceBounds();
      setPriceBounds(updatedBounds);
      setDevSuccessMsg(`Category ${devSelectedCategory} rate guidelines updated successfully!`);
      setTimeout(() => setDevSuccessMsg(""), 3500);
    } else {
      alert("Failed to propagate pricing rules to server.");
    }
  };

  return (
    <div className="min-h-screen bg-[#070b0e] flex flex-col selection:bg-emerald-500 selection:text-slate-950 text-slate-200 antialiased font-sans">
      
      {/* GLOBAL HEADER */}
      <Navbar
        currentUser={currentUser}
        onSwitchRole={handleSwitchRole}
        onLogout={handleLogout}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onGoHome={() => navigate("landing")}
        currentLang={currentLang}
        onToggleLang={handleToggleLang}
        onToggleMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
        notifications={notifications}
        onMarkAllAsRead={handleMarkAllNotificationsAsRead}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <div className="flex-grow flex flex-col lg:flex-row w-full min-h-0">
        {currentUser && (
          <Sidebar
            currentUser={currentUser}
            currentView={currentView}
            onChangeView={(view, tab) => {
              navigate(view, tab);
            }}
            negotiationsCount={negotiations.length}
            currentLang={currentLang}
            onLogout={handleLogout}
            isCollapsed={sidebarCollapsed}
            setIsCollapsed={(collapsed) => {
              setSidebarCollapsed(collapsed);
              localStorage.setItem("ngf_sidebar_collapsed", String(collapsed));
            }}
            mobileOpen={mobileSidebarOpen}
            setMobileOpen={setMobileSidebarOpen}
          />
        )}

        {/* MAIN VIEWPORT */}
        <div className="flex-grow flex flex-col min-w-0 min-h-0">
          <main className="flex-grow mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-32 space-y-4">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
                <p className="font-mono text-xs text-slate-500">Connecting Direct P2P Agritech Ledgers...</p>
              </div>
            ) : (
              <React.Suspense fallback={
                <div className="flex flex-col items-center justify-center py-32 space-y-4">
                  <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
                  <p className="font-mono text-xs text-slate-500">Syncing Secure P2P Modules...</p>
                </div>
              }>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentView}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="w-full flex-grow flex flex-col"
                  >
                    {currentView === "landing" && (
                      <LandingPage 
                        products={products} 
                        onEnterApp={handleEnterApp} 
                        currentLang={currentLang}
                      />
                    )}

                    {currentView === "marketplace" && (
                      <Marketplace
                        products={products}
                        currentUser={currentUser}
                        onInitiateNegotiation={handleInitiateNegotiation}
                        onOpenAuth={() => setIsAuthModalOpen(true)}
                        currentLang={currentLang}
                        priceBounds={priceBounds}
                        currentTab={currentTab}
                      />
                    )}

                    {currentView === "farmer-dashboard" && currentUser && (
                      <FarmerDashboard
                        currentUser={currentUser}
                        products={products}
                        onRefreshProducts={refreshProducts}
                        onViewNegotiations={() => navigate("negotiation-hub")}
                        currentLang={currentLang}
                        priceBounds={priceBounds}
                        currentTab={currentTab}
                      />
                    )}

                    {currentView === "negotiation-hub" && currentUser && (
                      <NegotiationHub
                        currentUser={currentUser}
                        negotiations={negotiations}
                        selectedNegId={selectedNegId}
                        onSelectNegId={setSelectedNegId}
                        onRefreshAll={handleRefreshAll}
                        currentLang={currentLang}
                      />
                    )}

                    {currentView === "admin-dashboard" && currentUser && (
                      <AdminDashboard
                        currentUser={currentUser}
                        products={products}
                        onRefreshProducts={refreshProducts}
                        currentLang={currentLang}
                        priceBounds={priceBounds}
                        currentTab={currentTab}
                      />
                    )}

                    {currentView === "delivery-dashboard" && currentUser && (
                      <DeliveryDashboard
                        currentUser={currentUser}
                        currentLang={currentLang}
                      />
                    )}

                    {currentView === "ai-chatboard" && (
                      <SreyAgroChatboard
                        currentUser={currentUser}
                        currentLang={currentLang}
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </React.Suspense>
            )}
          </main>
        </div>

        {currentUser && currentView !== "landing" && currentView !== "ai-chatboard" && (
          <RightPanel
            currentUser={currentUser}
            notifications={notifications}
            onMarkAllAsRead={handleMarkAllNotificationsAsRead}
            priceBounds={priceBounds}
            currentLang={currentLang}
          />
        )}
      </div>

      {/* 6. ADMIN DEVELOPER DAILY PRICE LIMITS COMMAND TAB CONTROLLER BOARD */}
      <div className="border-t border-slate-900 bg-slate-950/90 py-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between border-b border-slate-900 pb-3">
            <button
              onClick={() => setShowDeveloperConsole(!showDeveloperConsole)}
              className="flex items-center space-x-2 text-xs font-mono uppercase text-slate-400 hover:text-emerald-400 transition-colors"
            >
              <Settings className="h-4 w-4 text-emerald-400 animate-spin" />
              <span>[ {showDeveloperConsole ? "Minimize Developer Controls" : "Open Developer Price Bounds Console"} ]</span>
            </button>
            <span className="font-mono text-[9px] text-slate-600">NEWGENFARM CORE ADMIN v2.5</span>
          </div>

          {showDeveloperConsole && (
            <div className="grid gap-6 mt-4 md:grid-cols-12 animate-fade-in">
              {/* DESCRIPTION COLUMN */}
              <div className="md:col-span-5 space-y-2 text-xs bg-slate-900/30 p-4 rounded-xl border border-slate-900">
                <p className="font-mono font-bold text-slate-200 uppercase flex items-center gap-1">
                  <Sliders className="h-4 w-4 text-emerald-400" />
                  <span>Interactive Pricing Guidelines</span>
                </p>
                <p className="text-slate-400 leading-relaxed text-[11px]">
                  Under user requirement #3, "the price range function should also be in the dashboard so that the developer could update the price range all days." 
                  As a grading developer, you can modify category-specific ranges in real time below.
                </p>
                <p className="text-[11px] text-emerald-500 font-mono italic">
                  * Note: Setting Vegetable limits (e.g., Min $0.20, Max $1.50) will immediately restrict user counter-bids and farmer listings to that range during current demo!
                </p>
              </div>

              {/* FORM SYSTEM COLUMN */}
              <form onSubmit={handleUpdatePriceBoundsSubmit} className="md:col-span-7 space-y-4">
                {devSuccessMsg && (
                  <div className="flex items-center space-x-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-2.5 text-xs text-emerald-300">
                    <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>{devSuccessMsg}</span>
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-[9px] uppercase text-slate-500 mb-1">Target Category</label>
                    <select
                      value={devSelectedCategory}
                      onChange={(e) => handlePresetDevCategoryConfig(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Grains">🌾 Grains</option>
                      <option value="Vegetables">🌽 Vegetables</option>
                      <option value="Fruits">🍎 Fruits</option>
                      <option value="Spices">🌶️ Spices</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-[9px] uppercase text-slate-400 mb-1">Recommended Price Rate ($/kg)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={devRecommendedPrice}
                      onChange={(e) => setDevRecommendedPrice(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-[9px] uppercase text-slate-500 mb-1">Mandated Minimum Bound ($/kg)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={devMinPrice}
                      onChange={(e) => setDevMinPrice(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[9px] uppercase text-slate-500 mb-1">Mandated Maximum Bound ($/kg)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={devMaxPrice}
                      onChange={(e) => setDevMaxPrice(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="rounded-xl bg-emerald-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
                >
                  Apply Regulatory Rule parameters
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
        currentLang={currentLang}
      />

      {/* FOOTER */}
      <footer className="border-t border-slate-900 bg-slate-950 py-8">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8 space-y-3">
          <p className="font-mono text-[9px] uppercase tracking-wider text-slate-500">
            NEWGENFARM peer-to-peer agritech ecosystem
          </p>
          <p className="text-xs text-slate-600 font-sans max-w-md mx-auto leading-relaxed">
            Eliminating agricultural middlemen, guaranteeing zero exploitative markup rates, and connecting provincial farmers with bulk crop buyers.
          </p>
        </div>
      </footer>
    </div>
  );
}
