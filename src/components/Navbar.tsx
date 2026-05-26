/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Leaf, LogOut, User, RefreshCw, Languages, Menu, Bell, CheckCircle2, Sun, Moon } from "lucide-react";
import { UserProfile, SystemNotification } from "../types";
import { Language, translations } from "../lib/translations";

interface NavbarProps {
  currentUser: UserProfile | null;
  onSwitchRole: () => void;
  onLogout: () => void;
  onOpenAuth: () => void;
  onGoHome: () => void;
  currentLang: Language;
  onToggleLang: () => void;
  onToggleMobileSidebar?: () => void;
  notifications?: SystemNotification[];
  onMarkAllAsRead?: () => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
}

export default function Navbar({
  currentUser,
  onSwitchRole,
  onLogout,
  onOpenAuth,
  onGoHome,
  currentLang,
  onToggleLang,
  onToggleMobileSidebar,
  notifications = [],
  onMarkAllAsRead,
  theme,
  onToggleTheme
}: NavbarProps) {
  const t = translations[currentLang];
  const [showDropdown, setShowDropdown] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "order": return "🌾";
      case "payment": return "💰";
      case "listing": return "📋";
      case "delivery": return "🚚";
      default: return "🛡️";
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* MOBILE HAMBURGER OR LOGO GROUP */}
        <div className="flex items-center space-x-3">
          {currentUser && onToggleMobileSidebar && (
            <button
              onClick={onToggleMobileSidebar}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/45 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors lg:hidden"
              title="Toggle Menu / បើកម៉ឺនុយ"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}

          {/* LOGO */}
          <div 
            onClick={onGoHome} 
            className="flex cursor-pointer items-center space-x-2.5 hover:opacity-90 transition-opacity"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/30">
              <Leaf className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <span className="font-display text-lg font-bold tracking-tight text-white">
                {t.appName}
              </span>
              <span className="block font-mono text-[9px] uppercase tracking-widest text-emerald-500/80">
                {t.subtitle}
              </span>
            </div>
          </div>
        </div>

        {/* CONTROLS */}
        <div className="flex items-center space-x-2 sm:space-x-4">
          
          {/* LANGUAGE SELECTOR TOGGLE */}
          <button
            onClick={onToggleLang}
            className="flex items-center space-x-1 sm:space-x-1.5 rounded-xl border border-slate-800 bg-slate-900/40 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800/60 hover:text-white transition-all duration-200"
            title="Toggle Language / ប្តូរភាសា"
          >
            <Languages className="h-3.5 w-3.5 text-emerald-400" />
            <span className="font-medium">{currentLang === "en" ? "EN" : "KH"}</span>
            <span className="hidden sm:inline text-slate-500">|</span>
            <span className="hidden sm:inline text-[10px] text-slate-400">
              {currentLang === "en" ? "ខ្មែរ" : "English"}
            </span>
          </button>

          {/* THEME TOGGLE BUTTON */}
          <button
            onClick={onToggleTheme}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/40 text-slate-300 hover:bg-slate-800/60 hover:text-white transition-all duration-200"
            title={theme === "light" ? "Switch to Dark Mode / ប្តូរទៅគំរោងងងឹត" : "Switch to Light Mode / ប្តូរទៅគំរោងភ្លឺ"}
          >
            {theme === "light" ? (
              <Moon className="h-4 w-4 text-emerald-400" />
            ) : (
              <Sun className="h-4 w-4 text-amber-400" />
            )}
          </button>

          {currentUser ? (
            <>
              {/* Notifications bell dropdown (perfect for mobile view context!) */}
              <div className="relative">
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/40 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                  title="Check Notifications Alerts"
                >
                  <Bell className="h-4.5 w-4.5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[8px] font-bold text-white ring-1 ring-slate-950">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showDropdown && (
                  <div className="absolute right-0 mt-3.5 w-72 origin-top-right rounded-2xl border border-slate-800 bg-slate-950 p-4 shadow-2xl ring-1 ring-slate-850 z-[100] animate-in fade-in duration-250">
                    <div className="flex items-center justify-between border-b border-slate-900 pb-2.5 mb-2.5">
                      <span className="font-sans font-bold text-xs text-white">Notifications</span>
                      {unreadCount > 0 && onMarkAllAsRead && (
                        <button
                          onClick={() => {
                            onMarkAllAsRead();
                            setShowDropdown(false);
                          }}
                          className="font-mono text-[9px] text-emerald-400 hover:text-emerald-300 transition-colors font-bold"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="max-h-64 overflow-y-auto space-y-2.5 custom-scrollbar">
                      {notifications.length === 0 ? (
                        <div className="py-6 text-center text-slate-550">
                          <CheckCircle2 className="h-5 w-5 text-slate-800 mx-auto mb-1.5" />
                          <p className="text-[10px] font-mono text-slate-500">Inbox is empty</p>
                        </div>
                      ) : (
                        notifications.slice(0, 5).map((notif) => (
                          <div
                            key={notif.id}
                            className={`p-2.5 rounded-xl border text-[10px] leading-relaxed relative ${
                              notif.read ? "bg-slate-950 border-slate-900/60 text-slate-450" : "bg-slate-900/60 border-slate-850 text-slate-200"
                            }`}
                          >
                            <div className="flex gap-2">
                              <span className="shrink-0 mt-0.5">{getNotificationIcon(notif.type)}</span>
                              <div>
                                <h6 className="font-bold text-white truncate max-w-[180px]">{notif.title}</h6>
                                <p className="text-slate-400 text-[9px] mt-0.5 leading-snug">{notif.message}</p>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Overview Badge */}
              <div className="hidden items-center space-x-3 rounded-full border border-slate-800 bg-slate-900/40 p-1 pr-4 md:flex">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.fullName}
                  className="h-7 w-7 rounded-full object-cover ring-1 ring-emerald-500/30"
                  referrerPolicy="no-referrer"
                />
                <div className="text-left flex-shrink-0">
                  <p className="font-sans text-xs font-semibold text-slate-200">
                    {currentUser.fullName}
                  </p>
                  <p className="font-mono text-[9px] capitalize text-emerald-400">
                    {currentUser.role === "farmer" ? `👨‍🌾 ${t.myFarm}` : currentUser.role === "admin" ? `🛠️ Admin Center` : `🛍️ ${t.marketplace}`}
                  </p>
                </div>
              </div>

              {/* Dynamic Role Switcher */}
              <button
                id="role-switcher-btn"
                onClick={onSwitchRole}
                className="group flex items-center space-x-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-2.5 py-1.5 text-xs font-medium text-emerald-400 transition-all hover:bg-emerald-500/10 hover:border-emerald-500/30 active:scale-95"
                title="Switch role mode to test as Farmer, Buyer, or Admin"
              >
                <RefreshCw className="h-3.5 w-3.5 transition-transform group-hover:rotate-180 duration-500" />
                <span className="hidden sm:inline">
                  {currentUser.role === "farmer" ? "Switch to Admin" : currentUser.role === "admin" ? "Switch to Buyer" : "Switch to Farmer"}
                </span>
                <span className="sm:hidden font-bold">
                  {currentUser.role === "farmer" ? "ADMIN" : currentUser.role === "admin" ? "BUY" : "FARM"}
                </span>
              </button>

              {/* Log Out */}
              <button
                onClick={onLogout}
                className="flex items-center space-x-1 rounded-xl border border-slate-800 bg-slate-900/60 p-2 text-slate-400 transition-colors hover:bg-red-950/20 hover:text-red-400 hover:border-red-950/40"
                title="Log Out Session"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden text-xs md:inline">{t.logout}</span>
              </button>
            </>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center space-x-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-medium text-slate-950 transition-all hover:bg-emerald-400 active:scale-95 shadow-lg shadow-emerald-500/10"
            >
              <User className="h-4 w-4" />
              <span>{t.login}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
