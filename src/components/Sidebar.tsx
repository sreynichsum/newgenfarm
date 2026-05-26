/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  LayoutDashboard, 
  ShoppingBag, 
  ClipboardList, 
  CreditCard, 
  User, 
  Sprout, 
  PlusCircle, 
  Layers, 
  Inbox, 
  DollarSign, 
  Users, 
  UserCheck, 
  CheckSquare, 
  Truck, 
  Database, 
  ChevronLeft, 
  ChevronRight, 
  LogOut, 
  Compass,
  Sparkles,
  Award
} from "lucide-react";
import { UserProfile } from "../types";
import { Language, translations } from "../lib/translations";

interface SidebarProps {
  currentUser: UserProfile;
  currentView: "landing" | "marketplace" | "farmer-dashboard" | "delivery-dashboard" | "negotiation-hub" | "admin-dashboard" | "ai-chatboard";
  onChangeView: (view: "landing" | "marketplace" | "farmer-dashboard" | "delivery-dashboard" | "negotiation-hub" | "admin-dashboard" | "ai-chatboard", scrollTarget?: string) => void;
  negotiationsCount: number;
  currentLang: Language;
  onLogout: () => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export default function Sidebar({
  currentUser,
  currentView,
  onChangeView,
  negotiationsCount,
  currentLang,
  onLogout,
  isCollapsed,
  setIsCollapsed,
  mobileOpen,
  setMobileOpen
}: SidebarProps) {
  const t = translations[currentLang];

  // Helper to scroll smoothly to a page element id
  const triggerViewAndScroll = (
    view: "landing" | "marketplace" | "farmer-dashboard" | "delivery-dashboard" | "negotiation-hub" | "admin-dashboard" | "ai-chatboard", 
    selectorId?: string
  ) => {
    onChangeView(view, selectorId);
    // Close mobile overlay upon click
    setMobileOpen(false);

    if (selectorId) {
      setTimeout(() => {
        const el = document.getElementById(selectorId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          // Flash element class for feedback
          el.classList.add("ring-2", "ring-emerald-500", "ring-offset-2", "ring-offset-slate-950", "transition-all", "duration-1000");
          setTimeout(() => {
            el.classList.remove("ring-2", "ring-emerald-500", "ring-offset-2", "ring-offset-slate-950");
          }, 2000);
        }
      }, 300);
    }
  };

  // 1. Role-Based Navigation Items Menu Config
  const getMenuItems = () => {
    const role = currentUser.role;

    if (role === "buyer") {
      return [
        {
          id: "buyer-dashboard",
          label: currentLang === "en" ? "Buyer Dashboard" : "ផ្ទាំងទិន្នន័យអ្នកទិញ",
          icon: LayoutDashboard,
          view: "marketplace" as const,
          action: () => triggerViewAndScroll("marketplace")
        },
        {
          id: "buyer-browse",
          label: t.marketplace,
          icon: ShoppingBag,
          view: "marketplace" as const,
          action: () => triggerViewAndScroll("marketplace")
        },

        {
          id: "buyer-orders",
          label: currentLang === "en" ? "My Bids & Orders" : "ការដេញថ្លៃរបស់ខ្ញុំ",
          icon: ClipboardList,
          view: "negotiation-hub" as const,
          badge: negotiationsCount,
          action: () => triggerViewAndScroll("negotiation-hub")
        },
        {
          id: "buyer-payments",
          label: currentLang === "en" ? "Escrow Payments" : "ការទូទាត់ប្រាក់កក់",
          icon: CreditCard,
          view: "negotiation-hub" as const,
          action: () => triggerViewAndScroll("negotiation-hub", "negotiation-hub-title")
        },
        {
          id: "buyer-settings",
          label: currentLang === "en" ? "Profile & Identity" : "គណនី និងអត្តសញ្ញាណ",
          icon: User,
          view: "marketplace" as const,
          action: () => triggerViewAndScroll("marketplace")
        }
      ];
    } else if (role === "farmer") {
      return [
        {
          id: "farmer-dashboard",
          label: currentLang === "en" ? "Cooperative Dashboard" : "ផ្ទាំងគ្រប់គ្រងសហគមន៍",
          icon: LayoutDashboard,
          view: "farmer-dashboard" as const,
          action: () => triggerViewAndScroll("farmer-dashboard")
        },
        {
          id: "farmer-profile",
          label: currentLang === "en" ? "My Farm Profile" : "ព័ត៌មានកសិដ្ឋានខ្ញុំ",
          icon: Sprout,
          view: "farmer-dashboard" as const,
          action: () => triggerViewAndScroll("farmer-dashboard", "farmer-profile-card")
        },

        {
          id: "farmer-add",
          label: currentLang === "en" ? "Add Crop Batch" : "ចុះបញ្ជីដំណាំលក់",
          icon: PlusCircle,
          view: "farmer-dashboard" as const,
          action: () => triggerViewAndScroll("farmer-dashboard", "add-crop-listing-form")
        },
        {
          id: "farmer-listings",
          label: currentLang === "en" ? "My Batch Listings" : "បញ្ជីដំណាំកសិករ",
          icon: Layers,
          view: "farmer-dashboard" as const,
          action: () => triggerViewAndScroll("farmer-dashboard", "my-listings-section")
        },
        {
          id: "farmer-orders",
          label: t.dealDesk,
          icon: ClipboardList,
          view: "negotiation-hub" as const,
          badge: negotiationsCount,
          action: () => triggerViewAndScroll("negotiation-hub")
        },
        {
          id: "farmer-earnings",
          label: currentLang === "en" ? "Financial Earnings" : "ប្រាក់ចំណូលទទួលបាន",
          icon: DollarSign,
          view: "farmer-dashboard" as const,
          action: () => triggerViewAndScroll("farmer-dashboard", "farmer-metrics-section")
        }
      ];
    } else if (role === "delivery") {
      return [
        {
          id: "delivery-dashboard",
          label: currentLang === "en" ? "Logistics Dashboard" : "ផ្ទាំងដឹកជញ្ជូន",
          icon: LayoutDashboard,
          view: "delivery-dashboard" as const,
          action: () => triggerViewAndScroll("delivery-dashboard")
        },
        {
          id: "delivery-tracking",
          label: currentLang === "en" ? "My Shipments" : "ការដឹកជញ្ជូនរបស់ខ្ញុំ",
          icon: Truck,
          view: "delivery-dashboard" as const,
          action: () => triggerViewAndScroll("delivery-dashboard", "delivery-orders-ledger")
        },
        {
          id: "delivery-settings",
          label: currentLang === "en" ? "Vehicle Capacity" : "សមត្ថភាពឡាន/ម៉ូតូ",
          icon: User,
          view: "delivery-dashboard" as const,
          action: () => triggerViewAndScroll("delivery-dashboard", "delivery-capacity-profile-section")
        }
      ];
    } else {
      // ADMIN
      return [
        {
          id: "admin-dashboard",
          label: currentLang === "en" ? "Admin Oversight Desk" : "ផ្ទាំងគ្រប់គ្រងប្រព័ន្ធ",
          icon: LayoutDashboard,
          view: "admin-dashboard" as const,
          action: () => triggerViewAndScroll("admin-dashboard")
        },

        {
          id: "admin-users",
          label: currentLang === "en" ? "User Management" : "គណនីអ្នកប្រើប្រាស់",
          icon: Users,
          view: "admin-dashboard" as const,
          action: () => triggerViewAndScroll("admin-dashboard", "admin-users-ledger")
        },
        {
          id: "admin-verify",
          label: currentLang === "en" ? "Verify Farmers" : "ពិនិត្យប្រវត្តិសាស្ត្រកសិករ",
          icon: UserCheck,
          view: "admin-dashboard" as const,
          action: () => triggerViewAndScroll("admin-dashboard", "admin-users-ledger")
        },
        {
          id: "admin-listings",
          label: currentLang === "en" ? "Approve Listings" : "អនុម័តដំណាំលក់",
          icon: CheckSquare,
          view: "admin-dashboard" as const,
          action: () => triggerViewAndScroll("admin-dashboard", "admin-crops-moderation")
        },
        {
          id: "admin-flow",
          label: currentLang === "en" ? "Manage Orders Flow" : "ត្រួតពិនិត្យការដឹកជញ្ជូន",
          icon: Truck,
          view: "admin-dashboard" as const,
          action: () => triggerViewAndScroll("admin-dashboard", "admin-orders-oversight")
        },
        {
          id: "admin-logs",
          label: currentLang === "en" ? "Price Controls & Logs" : "សកម្មភាពប្រព័ន្ធ & តម្លៃ",
          icon: Database,
          view: "admin-dashboard" as const,
          action: () => triggerViewAndScroll("admin-dashboard", "admin-developer-console-panel")
        }
      ];
    }
  };

  const menuItems = getMenuItems();

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-slate-950/90 text-slate-200 border-r border-slate-900/60 backdrop-blur-xl">
      <div>
        {/* LOGO AREA */}
        <div className={`flex items-center space-x-2 px-6 py-5 border-b border-slate-900/60 ${isCollapsed ? "justify-center px-2" : ""}`}>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20">
            <Sprout className="h-5 w-5" />
          </div>
          {!isCollapsed && (
            <div className="overflow-hidden">
              <span className="block font-display text-sm font-black tracking-tight text-white leading-none">
                NGF Ecosystem
              </span>
              <span className="block font-mono text-[8px] uppercase tracking-wider text-emerald-500 mt-1">
                P2P AGRI-MARKET
              </span>
            </div>
          )}
        </div>

        {/* PROFILE CARD IN SIDEBAR (Optional and beautiful) */}
        <div className={`p-4 mx-3 my-4 rounded-xl ${isCollapsed ? "p-1 mx-1 text-center" : "bg-slate-900/30 border border-slate-800/40"}`}>
          <div className={`flex items-center ${isCollapsed ? "flex-col space-y-2 justify-center" : "space-x-3"}`}>
            <div className="relative shrink-0">
              <img
                src={currentUser.avatar}
                alt=""
                className="h-9 w-9 rounded-xl object-cover ring-2 ring-emerald-500/20"
                referrerPolicy="no-referrer"
              />
              <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-slate-950 text-[10px]">
                {currentUser.role === "admin" ? "⚙️" : currentUser.role === "farmer" ? "🌾" : "🛍️"}
              </span>
            </div>
            {!isCollapsed && (
              <div className="overflow-hidden">
                <p className="font-sans text-xs font-bold text-white truncate leading-none">
                  {currentUser.fullName}
                </p>
                <div className="flex items-center space-x-1.5 mt-1.5">
                  <span className="rounded bg-emerald-500/10 px-1.5 py-0.25 font-mono text-[8px] font-bold text-emerald-400 capitalize">
                    {currentUser.role}
                  </span>
                  <span className="font-mono text-[9px] text-slate-500">{currentUser.uniqueId}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* MENU LINK LIST */}
        <nav className="mt-2 space-y-1.5 px-3">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isItemActive = currentView === item.view;
            return (
              <button
                key={item.id}
                onClick={item.action}
                className={`w-full flex items-center rounded-xl p-2.5 text-xs font-semibold transition-all group ${
                  isCollapsed ? "justify-center" : "space-x-3"
                } ${
                  isItemActive
                    ? "bg-slate-800 text-emerald-400 font-bold border-l-2 border-emerald-500"
                    : "text-slate-400 hover:text-white hover:bg-slate-900/60"
                }`}
                title={item.label}
              >
                <IconComponent className={`h-4.5 w-4.5 shrink-0 transition-transform ${
                  isItemActive ? "text-emerald-400" : "text-slate-500 group-hover:text-emerald-400"
                }`} />

                {!isCollapsed && (
                  <span className="truncate flex-grow text-left">
                    {item.label}
                  </span>
                )}

                {!isCollapsed && item.badge ? (
                  <span className="ml-auto rounded-full bg-emerald-500 px-1.5 py-0.5 font-mono text-[9px] font-bold text-slate-950">
                    {item.badge}
                  </span>
                ) : isCollapsed && item.badge ? (
                  <span className="absolute top-1 right-1 flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                ) : null}
              </button>
            );
          })}

          {/* SREY AGRO AI CHATBOARD LINK */}
          <button
            onClick={() => triggerViewAndScroll("ai-chatboard")}
            className={`w-full flex items-center rounded-xl p-2.5 text-xs font-semibold transition-all group mt-3 ${
              isCollapsed ? "justify-center" : "space-x-3"
            } ${
              currentView === "ai-chatboard"
                ? "bg-slate-800 text-emerald-400 font-bold border-l-2 border-emerald-500"
                : "text-slate-400 hover:text-white hover:bg-slate-900/60"
            }`}
            title="Srey Agro AI Assistant"
          >
            <Sparkles className="h-4.5 w-4.5 shrink-0 text-emerald-400 animate-pulse" />
            {!isCollapsed && (
              <span className="truncate text-left flex-grow">
                {currentLang === "en" ? "Srey Agro AI" : "ជំនួយការ Srey Agro AI"}
              </span>
            )}
          </button>

          {/* VIEW SHOWCASE PORT LINK */}
          <button
            onClick={() => triggerViewAndScroll("landing")}
            className={`w-full flex items-center rounded-xl p-2.5 text-xs font-semibold transition-all group mt-3 ${
              isCollapsed ? "justify-center" : "space-x-3"
            } ${
              currentView === "landing"
                ? "bg-slate-800 text-slate-200"
                : "text-slate-500 hover:text-slate-300"
            }`}
            title="Landing Page & Demo"
          >
            <Compass className="h-4.5 w-4.5 shrink-0" />
            {!isCollapsed && (
              <span className="truncate text-left">
                {currentLang === "en" ? "Landing Showcase" : "ទំព័រព័ត៌មាន"}
              </span>
            )}
          </button>
        </nav>
      </div>

      {/* BOTTOM ACTION BUTTONS */}
      <div className="p-3 border-t border-slate-900/60 bg-slate-950/40">
        {!isCollapsed && currentUser.role !== "admin" && (
          <div className="mb-3 rounded-lg border border-teal-500/10 bg-teal-500/5 p-3 text-[10px] text-teal-400">
            <div className="flex items-center space-x-1 font-bold">
              <Award className="h-3.5 w-3.5" />
              <span>Identity Verified</span>
            </div>
            <p className="mt-1 text-slate-400 leading-normal">
              NGF cryptographic compliance ID checked securely. Direct P2P channels fully authorized.
            </p>
          </div>
        )}

        <button
          onClick={onLogout}
          className={`w-full flex items-center rounded-xl p-2.5 text-xs font-semibold text-slate-400 transition-all hover:bg-red-950/15 hover:text-red-400 border border-transparent hover:border-red-900/20 ${
            isCollapsed ? "justify-center" : "space-x-3"
          }`}
          title={t.logout}
        >
          <LogOut className="h-4.5 w-4.5 shrink-0" />
          {!isCollapsed && <span>{t.logout}</span>}
        </button>

        {/* COLLAPSE TRIGGER BUTTON (DESKTOP ONLY) */}
        <div className="hidden lg:flex justify-end mt-4">
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-800 bg-slate-900 text-slate-400 hover:text-white hover:border-slate-700 mx-auto transition-transform active:scale-95"
            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* A. MOBILE SIDEBAR DRAWER OVERLAY CONTROL PANEL */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            />

            {/* Slide-out drawer container */}
            <motion.div
              initial={{ translateX: "-100%" }}
              animate={{ translateX: 0 }}
              exit={{ translateX: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative w-72 max-w-xs flex-grow"
            >
              {sidebarContent}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* B. PERSISTENT FIXED SIDEBAR FOR DESKTOP SCREENS */}
      <div 
        className={`hidden lg:block shrink-0 h-screen sticky top-0 transition-all duration-300 z-40 ${
          isCollapsed ? "w-20" : "w-64"
        }`}
      >
        {sidebarContent}
      </div>
    </>
  );
}
