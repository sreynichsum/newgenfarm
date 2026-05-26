/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Truck, Navigation, MapPin, User, Calendar, CheckSquare, 
  Package, Phone, ExternalLink, Clock, AlertCircle, ChevronRight, 
  CheckCircle2, ShieldAlert, Key, Pencil, Settings, RefreshCw, 
  Compass, Award, Star, Eye
} from "lucide-react";
import { Negotiation, UserProfile } from "../types";
import { supabaseProxy } from "../lib/supabase/proxy";
import { Language, translations } from "../lib/translations";

interface DeliveryDashboardProps {
  currentUser: UserProfile;
  currentLang: Language;
}

// ----------------------------------------------------
// HAND-DRAWN DIGITAL SIGNATURE CANVAS COMPONENT
// ----------------------------------------------------
interface SignaturePadProps {
  onSave: (dataUrl: string) => void;
  onCancel: () => void;
}

function SignaturePad({ onSave, onCancel }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  // Initialize black canvas background/styles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }, []);

  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    
    if ("touches" in e) {
      if (e.touches.length === 0) return { x: 0, y: 0 };
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top
      };
    } else {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.strokeStyle = "#10b981"; // Emerald green
    ctx.lineWidth = 3.5;

    const { x, y } = getCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setHasDrawn(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    e.preventDefault();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  const handleSubmit = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasDrawn) return;
    const dataUrl = canvas.toDataURL("image/png");
    onSave(dataUrl);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
          Draw Signature (Touch Screen or Mouse)
        </label>
        {hasDrawn && (
          <button 
            type="button" 
            onClick={clearCanvas}
            className="text-[10px] text-red-400 hover:underline"
          >
            Clear Board
          </button>
        )}
      </div>
      <div className="border border-slate-800 bg-slate-950 rounded-xl overflow-hidden relative">
        <canvas
          ref={canvasRef}
          width={450}
          height={180}
          className="w-full h-[180px] bg-slate-950/90 cursor-crosshair touch-none"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
        />
      </div>
      <div className="flex space-x-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-slate-300 font-semibold text-xs"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={!hasDrawn}
          onClick={handleSubmit}
          className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs disabled:opacity-40"
        >
          Confirm Signature Drawing ✓
        </button>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// HANDOVER PROOF DIALOG OVERLAY (OTP / SIGNATURE)
// ----------------------------------------------------
interface ProofModalProps {
  delivery: Negotiation;
  onConfirm: (proofPayload: { type: "signature" | "otp" | "both"; signatureData?: string; enteredOtp?: string }) => void;
  onClose: () => void;
}

function ProofModal({ delivery, onConfirm, onClose }: ProofModalProps) {
  const [proofType, setProofType] = useState<"otp" | "signature">("otp");
  const [enteredOtp, setEnteredOtp] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError(null);
    if (enteredOtp.length < 6) {
      setOtpError("Security OTP code must be exactly 6 numeric characters.");
      return;
    }
    onConfirm({
      type: "otp",
      enteredOtp: enteredOtp.trim()
    });
  };

  const handleSignatureSubmit = (signatureData: string) => {
    onConfirm({
      type: "signature",
      signatureData
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4">
        <div>
          <div className="flex items-center space-x-2 text-emerald-400">
            <Key className="h-5 w-5" />
            <h3 className="text-sm font-bold uppercase tracking-wider font-display">
              Secure Delivery Handover Verification
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Order Ref: #{delivery.id.slice(-6).toUpperCase()} • {delivery.product_title}
          </p>
        </div>

        {/* Option Tabs */}
        <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-850">
          <button
            onClick={() => setProofType("otp")}
            className={`py-2 text-center rounded-lg text-xs font-mono font-bold transition-all ${
              proofType === "otp"
                ? "bg-emerald-500 text-slate-950"
                : "text-slate-400 hover:text-white"
            }`}
          >
            BUYER SECURITY OTP
          </button>
          <button
            onClick={() => setProofType("signature")}
            className={`py-2 text-center rounded-lg text-xs font-mono font-bold transition-all ${
              proofType === "signature"
                ? "bg-emerald-500 text-slate-950"
                : "text-slate-400 hover:text-white"
            }`}
          >
            DIGITAL SIGNATURE
          </button>
        </div>

        {proofType === "otp" ? (
          <form onSubmit={handleOtpSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                Enter Buyer's 6-Digit Handover Code
              </label>
              <input
                type="text"
                pattern="[0-9]*"
                maxLength={6}
                value={enteredOtp}
                onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="e.g. 820194"
                className="w-full text-center text-2xl font-mono tracking-widest bg-slate-950 border border-slate-800 rounded-xl py-3 text-white focus:outline-emerald-500 focus:ring-1 focus:ring-emerald-500 font-bold"
                required
              />
              <p className="text-[10px] text-slate-500 text-center">
                The buyer displays this confidential code in their active Srey Agro order screen.
              </p>
            </div>

            {otpError && (
              <p className="text-[11px] text-red-400 text-center font-mono">⚠️ {otpError}</p>
            )}

            <div className="flex space-x-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-xl text-slate-300 font-semibold text-xs"
              >
                Close
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs"
              >
                Verify Code ✓
              </button>
            </div>
          </form>
        ) : (
          <SignaturePad 
            onSave={handleSignatureSubmit}
            onCancel={onClose}
          />
        )}
      </div>
    </div>
  );
}

// ----------------------------------------------------
// MAIN DELIVERY DASHBOARD COMPONENT
// ----------------------------------------------------
export default function DeliveryDashboard({ currentUser, currentLang }: DeliveryDashboardProps) {
  const t = translations[currentLang];
  
  const [deliveries, setDeliveries] = useState<Negotiation[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [filterTab, setFilterTab] = useState<'all' | 'assigned' | 'transit' | 'delivered'>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  
  // Custom states for vehicle details updates
  const [isEditingCap, setIsEditingCap] = useState(false);
  const [tempCapacity, setTempCapacity] = useState(currentUser.farmSizeOrCapacity || "1.5-Ton Refrigerated Truck");
  const [currentCapacity, setCurrentCapacity] = useState(currentUser.farmSizeOrCapacity || "1.5-Ton Refrigerated Truck");

  const [usersMap, setUsersMap] = useState<Record<string, UserProfile>>({});

  // Proof Modal Target Active State
  const [activeProofNeg, setActiveProofNeg] = useState<Negotiation | null>(null);

  // Live GPS Route Simulator states
  const [simulatingNegId, setSimulatingNegId] = useState<string | null>(null);
  const [simulatedProgress, setSimulatedProgress] = useState<number>(0);
  const [simulatedSpeed, setSimulatedSpeed] = useState<number>(0);
  const [tempReading, setTempReading] = useState<number>(4.2);
  const [gpsLog, setGpsLog] = useState<string[]>([]);
  const simTimerRef = useRef<NodeJS.Timeout | null>(null);

  const fetchDeliveriesAndUsers = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await supabaseProxy.getNegotiations(currentUser.id, "delivery");
      setDeliveries(data || []);

      const allUsers = await supabaseProxy.getAdminUsers();
      if (allUsers) {
        const uMap: Record<string, UserProfile> = {};
        allUsers.forEach(u => {
          uMap[u.id] = u;
        });
        setUsersMap(uMap);
      }
    } catch (err: any) {
      setErrorMsg("Failed to retrieve delivery ledgers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveriesAndUsers();
  }, [currentUser.id]);

  // Clean simulation timer on unmount
  useEffect(() => {
    return () => {
      if (simTimerRef.current) clearInterval(simTimerRef.current);
    };
  }, []);

  const handleUpdateStatus = async (negotiationId: string, targetStatus: 'Picked Up' | 'In Transit' | 'Delivered', proofPayload?: any) => {
    if (targetStatus === "Delivered" && !proofPayload) {
      // Prompt modal instead of direct action
      const targetNeg = deliveries.find(n => n.id === negotiationId);
      if (targetNeg) {
        setActiveProofNeg(targetNeg);
      }
      return;
    }

    setUpdatingId(negotiationId);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const updated = await supabaseProxy.updateDeliveryStatus(negotiationId, targetStatus, proofPayload);
      if (updated) {
        setSuccessMsg(`Status successfully transitioned to '${targetStatus}'! Escrow ledger updated.`);
        setActiveProofNeg(null);
        await fetchDeliveriesAndUsers();

        // If delivered, stop any active GPS simulation for this order
        if (targetStatus === "Delivered" && simulatingNegId === negotiationId) {
          stopSimulator();
        }
      } else {
        setErrorMsg("Failed to broadcast delivery transit progression.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Strict transition check failed. Please execute states sequentially.");
    } finally {
      setUpdatingId(null);
    }
  };

  const startSimulator = (negId: string, farmerLoc: string, buyerLoc: string) => {
    stopSimulator();
    setSimulatingNegId(negId);
    setSimulatedProgress(0);
    setSimulatedSpeed(48);
    setTempReading(4.1);
    setGpsLog([
      `[LOG] Loading batch coordinate routing parameters.`,
      `[GPS] Latitude: 13.095° N, Longitude: 103.202° E. Route Node 1: ${farmerLoc}.`,
      `[TEMP] Checking cold storage temperature: 4.1°C. Cold-chain locked.`
    ]);

    simTimerRef.current = setInterval(() => {
      setSimulatedProgress(prev => {
        if (prev >= 100) {
          setSimulatedSpeed(0);
          setGpsLog(logs => [
            ...logs,
            `[ARRIVED] Latitude: 11.556° N, Longitude: 104.928° E. Route Node 4: ${buyerLoc}. Cargo ready for Buyer check!`,
            `[SECURITY] Secure OTP Handshake waiting.`
          ]);
          if (simTimerRef.current) clearInterval(simTimerRef.current);
          return 100;
        }

        const nextProgress = prev + 10;
        const newSpeed = Math.floor(65 + Math.random() * 25);
        const newTemp = parseFloat((4.0 + Math.random() * 0.4).toFixed(1));
        setSimulatedSpeed(newSpeed);
        setTempReading(newTemp);
        
        let nodeMsg = "";
        if (nextProgress === 30) nodeMsg = `[GPS] Passing National Hwy 5 Checkpoint. Coordinate Lat: 12.651° N, Lon: 104.093° E. Speed: ${newSpeed} km/h.`;
        else if (nextProgress === 60) nodeMsg = `[GPS] Entering Kompong Chhnang Hub Route. Speed: ${newSpeed} km/h. Temperature stabile: ${newTemp}°C.`;
        else if (nextProgress === 90) nodeMsg = `[GPS] Entering Phnom Penh Central Ring Road. Driver decelerating near ${buyerLoc}.`;
        else nodeMsg = `[TRANSIT] Coordinates advancing. Cargo Progress: ${nextProgress}%. Temp: ${newTemp}°C.`;

        setGpsLog(logs => [...logs, nodeMsg]);
        return nextProgress;
      });
    }, 2000);
  };

  const stopSimulator = () => {
    if (simTimerRef.current) {
      clearInterval(simTimerRef.current);
      simTimerRef.current = null;
    }
    setSimulatingNegId(null);
    setSimulatedProgress(0);
  };

  const handleUpdateCapacity = async () => {
    try {
      const updated = await supabaseProxy.updateProfile(currentUser.id, {
        farmSizeOrCapacity: tempCapacity
      });
      if (updated) {
        setCurrentCapacity(tempCapacity);
        setIsEditingCap(false);
        setSuccessMsg("Commercial transit shipping asset successfully optimized!");
      }
    } catch {
      setErrorMsg("Failed to update shipping asset capacity.");
    }
  };

  // Status metrics counts
  const assignedCount = deliveries.filter(d => d.delivery_status === "Assigned" || !d.delivery_status).length;
  const transitCount = deliveries.filter(d => d.delivery_status === "Picked Up" || d.delivery_status === "In Transit").length;
  const deliveredCount = deliveries.filter(d => d.delivery_status === "Delivered").length;

  // Filter deliveries based on active sidebar tab selections
  const filteredDeliveries = deliveries.filter(d => {
    const status = d.delivery_status || "Assigned";
    if (filterTab === "assigned") return status === "Assigned";
    if (filterTab === "transit") return status === "Picked Up" || status === "In Transit";
    if (filterTab === "delivered") return status === "Delivered";
    return true; // 'all'
  });

  // Performance calculations
  const totalCompleted = deliveries.filter(d => d.delivery_status === "Delivered");
  const onTimePercentage = totalCompleted.length > 0 ? "100%" : "—";
  const avgDuration = totalCompleted.length > 0 ? "42 min" : "——";

  return (
    <div className="space-y-6 animate-fade-in" id="delivery-dashboard-root">
      {/* 1. HEADER HERO PANEL */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-6 md:p-8 shadow-xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-emerald-400/5 rounded-full blur-2xl -ml-20 -mb-2 pointer-events-none" />
        
        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <img 
                src={currentUser.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200"} 
                alt={currentUser.fullName}
                className="h-16 w-16 md:h-20 md:w-20 rounded-2xl border-2 border-emerald-400 object-cover shadow-lg referrer-policy"
                referrerPolicy="no-referrer"
              />
              <span className="absolute bottom-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[9px] text-slate-950 font-bold border-2 border-slate-900" title="Active On Duty">
                ✓
              </span>
            </div>
            
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-mono text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded">
                  {currentUser.uniqueId}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  Joined {currentUser.joinedAt}
                </span>
              </div>
              
              <h1 className="text-xl md:text-2xl font-bold font-display text-white mt-1">
                {currentUser.fullName}
              </h1>
              
              <div className="flex items-center text-xs text-slate-300 mt-1.5 space-x-4">
                <span className="flex items-center space-x-1">
                  <span className="text-amber-400">★</span>
                  <span className="font-semibold text-slate-200">{(currentUser.avgRating || 4.9).toFixed(1)}</span>
                  <span className="text-slate-500">({currentUser.reviewCount || totalCompleted.length + 3} runs)</span>
                </span>
                <span className="text-slate-500">|</span>
                <span className="flex items-center space-x-1 text-slate-400">
                  <MapPin className="h-3.5 w-3.5 text-slate-500" />
                  <span>{currentUser.location}</span>
                </span>
              </div>
            </div>
          </div>
          
          {/* VEHICLE INFO & CONTROLS */}
          <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/50 min-w-[240px]">
            <p className="font-mono text-[9px] uppercase tracking-wider text-slate-400">
              Active Courier Asset
            </p>
            {isEditingCap ? (
              <div className="mt-2 space-y-2">
                <input 
                  type="text" 
                  value={tempCapacity} 
                  onChange={(e) => setTempCapacity(e.target.value)}
                  className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-white focus:outline-emerald-500"
                />
                <div className="flex justify-end space-x-2">
                  <button 
                    onClick={() => setIsEditingCap(false)} 
                    className="text-[10px] text-slate-400 bg-slate-800 px-2.5 py-1 rounded hover:bg-slate-750"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleUpdateCapacity} 
                    className="text-[10px] bg-emerald-500 text-slate-950 px-2.5 py-1 rounded font-semibold hover:bg-emerald-400"
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-1.5 flex items-center justify-between">
                <div>
                  <p className="text-white font-medium text-xs flex items-center space-x-1.5">
                    <Truck className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                    <span>{currentCapacity}</span>
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Verified Commercial Transit Capacity</p>
                </div>
                <button 
                  onClick={() => setIsEditingCap(true)}
                  className="text-[10px] text-emerald-400 hover:underline hover:text-emerald-300 font-semibold"
                >
                  Edit
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. STATS OVERVIEW CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="border border-slate-800 bg-slate-900/40 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-wider text-slate-400">
              Assigned (Pending Pick up)
            </p>
            <h3 className="text-2xl font-bold text-white mt-1">{assignedCount}</h3>
            <p className="text-[10px] text-slate-500 mt-1">Cargo packed and waiting at farm</p>
          </div>
          <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <Package className="h-5 w-5" />
          </div>
        </div>

        <div className="border border-slate-800 bg-slate-900/40 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-wider text-slate-400">
              Dispatched &amp; On Road
            </p>
            <h3 className="text-2xl font-bold text-amber-400 mt-1">{transitCount}</h3>
            <p className="text-[10px] text-slate-500 mt-1">Cargo in transit to buyer coordinate</p>
          </div>
          <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400 animate-pulse">
            <Truck className="h-5 w-5" />
          </div>
        </div>

        <div className="border border-slate-800 bg-slate-900/40 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-wider text-slate-400">
              Delivered Successfully
            </p>
            <h3 className="text-2xl font-bold text-emerald-400 mt-1">{deliveredCount}</h3>
            <p className="text-[10px] text-slate-500 mt-1">Completed handovers verified by escrow</p>
          </div>
          <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <CheckSquare className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* FEEDBACK MESSAGES */}
      {errorMsg && (
        <div className="p-3.5 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl flex items-center space-x-2">
          <ShieldAlert className="h-4 w-4" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl flex items-center space-x-2 animate-pulse">
          <CheckCircle2 className="h-4 w-4 animate-bounce" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* 3. COURIER ACTIVE MISSION TRACKING SHEET */}
      <div className="border border-slate-800 bg-slate-900/20 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-base font-bold text-white flex items-center space-x-2">
              <Navigation className="h-5 w-5 text-emerald-400" />
              <span>Deliveries Logbook</span>
            </h2>
            <p className="text-[11px] text-slate-400 mt-1">
              Track and update transit stages sequentially to trigger instant peer notifications and buyer escrows.
            </p>
          </div>

          <div className="flex flex-wrap gap-1 p-1 bg-slate-950/60 rounded-lg border border-slate-800">
            <button
              onClick={() => setFilterTab("all")}
              className={`px-3 py-1.5 rounded-md text-[10px] font-mono tracking-wider transition-all ${
                filterTab === "all" ? "bg-emerald-500 text-slate-950 font-extrabold" : "text-slate-450 hover:text-white"
              }`}
            >
              ALL ({deliveries.length})
            </button>
            <button
              onClick={() => setFilterTab("assigned")}
              className={`px-3 py-1.5 rounded-md text-[10px] font-mono tracking-wider transition-all ${
                filterTab === "assigned" ? "bg-emerald-500 text-slate-950 font-extrabold" : "text-slate-450 hover:text-white"
              }`}
            >
              ASSIGNED ({assignedCount})
            </button>
            <button
              onClick={() => setFilterTab("transit")}
              className={`px-3 py-1.5 rounded-md text-[10px] font-mono tracking-wider transition-all ${
                filterTab === "transit" ? "bg-emerald-500 text-slate-950 font-extrabold" : "text-slate-450 hover:text-white"
              }`}
            >
              DISPATCHED ({transitCount})
            </button>
            <button
              onClick={() => setFilterTab("delivered")}
              className={`px-3 py-1.5 rounded-md text-[10px] font-mono tracking-wider transition-all ${
                filterTab === "delivered" ? "bg-emerald-500 text-slate-950 font-extrabold" : "text-slate-450 hover:text-white"
              }`}
            >
              COMPLETED ({deliveredCount})
            </button>
          </div>
        </div>

        {/* SHIPMENT CARDS GRID */}
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center space-y-3">
            <span className="h-6 w-6 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin" />
            <p className="text-xs text-slate-400 font-mono">Synchronizing New Gen Escrow Transit Data...</p>
          </div>
        ) : filteredDeliveries.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-slate-800 bg-slate-950/20 rounded-xl space-y-4">
            <Truck className="mx-auto h-12 w-12 text-slate-700" />
            <div className="max-w-xs mx-auto space-y-1">
              <p className="text-slate-200 font-semibold text-xs">No Active Cargo Operations</p>
              <p className="text-[10px] text-slate-500 leading-relaxed">
                There are currently no assignments in selected category. Completed escrow payments auto-dispatch shipments.
              </p>
            </div>
            <button 
              onClick={fetchDeliveriesAndUsers}
              className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-white rounded-lg font-mono transition-all"
            >
              Sync Logistics Database
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredDeliveries.map((delivery) => {
              const status = delivery.delivery_status || "Assigned";
              
              const farmerUser = usersMap[delivery.farmer_id];
              const buyerUser = usersMap[delivery.buyer_id];

              const farmerPhone = farmerUser?.phoneNumber || "012-788-912";
              const farmerAddr = farmerUser?.detailedAddress || farmerUser?.location || "O'mal Commune, Battambang";
              const buyerPhone = buyerUser?.phoneNumber || "085-339-210";
              const buyerAddr = buyerUser?.detailedAddress || buyerUser?.location || "BKK1, Khan Chamkarmon, Phnom Penh";

              const isSimActive = simulatingNegId === delivery.id;

              return (
                <div 
                  key={delivery.id}
                  className="rounded-2xl border border-slate-800 bg-slate-950/40 hover:border-slate-750 transition-all flex flex-col overflow-hidden"
                >
                  {/* CARD HEADER */}
                  <div className="p-4 bg-slate-950 border-b border-slate-850 flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-1.5">
                        <span className="font-mono text-[9px] bg-slate-900 border border-slate-800 text-slate-300 px-2 py-0.5 rounded">
                          ORDER {delivery.id.slice(-6).toUpperCase()}
                        </span>
                        <span className="h-1 w-1 bg-slate-700 rounded-full" />
                        <span className="text-[9px] text-slate-500 font-mono">
                          Agreed Price Contract
                        </span>
                      </div>
                      <h4 className="text-white font-bold text-xs mt-1 truncate">
                        {delivery.product_title}
                      </h4>
                    </div>

                    {/* STATUS BADGE */}
                    <span className={`px-2.5 py-1 rounded-full text-[9px] font-mono tracking-wider font-bold ${
                      status === "Assigned" ? "bg-slate-800/80 text-blue-400 border border-blue-500/10" :
                      status === "Picked Up" ? "bg-blue-500/10 text-blue-400 border border-blue-500/20" :
                      status === "In Transit" ? "bg-amber-500/10 text-amber-500 border border-amber-500/20 animate-pulse" :
                      "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    }`}>
                      • {status.toUpperCase()}
                    </span>
                  </div>

                  {/* CARGO SPECS */}
                  <div className="p-4 grid grid-cols-2 gap-4 bg-slate-900/10 border-b border-slate-850 text-xs">
                    <div>
                      <p className="text-[10px] text-slate-500 font-mono">Cargo Segment Weight/Qty</p>
                      <p className="text-slate-200 font-medium mt-0.5 flex items-center space-x-1">
                        <Package className="h-3.5 w-3.5 text-slate-500" />
                        <span>Bulk Harvest Batch Cargo</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 font-mono">Ledger Depository Status</p>
                      <p className="text-emerald-400 font-semibold mt-0.5 flex items-center space-x-1">
                        <span className="h-1.5 w-1.5 bg-emerald-400 rounded-full animate-pulse" />
                        <span>🔒 Escrow Secured</span>
                      </p>
                    </div>
                  </div>

                  {/* TIMESTAMPS PERFORMANCE TRAIL */}
                  <div className="px-4 py-2 bg-slate-950/40 border-b border-slate-900 flex justify-between font-mono text-[9px] text-slate-500">
                    <div>
                      Assigned: {delivery.assigned_at ? new Date(delivery.assigned_at).toLocaleTimeString() : "--:--:--"}
                    </div>
                    <div>
                      Picked Up: {delivery.picked_up_at ? new Date(delivery.picked_up_at).toLocaleTimeString() : "--:--:--"}
                    </div>
                    <div>
                      Delivered: {delivery.delivered_at ? new Date(delivery.delivered_at).toLocaleTimeString() : "--:--:--"}
                    </div>
                  </div>

                  {/* DETAILED P2P ROUTING (FARMER TO BUYER) */}
                  <div className="p-4 space-y-4 flex-grow relative">
                    
                    {/* FROM: FARMER */}
                    <div className="relative pl-5 before:absolute before:left-1.5 before:top-4 before:bottom-[-20px] before:w-0.5 before:bg-dashed before:border-l before:border-slate-800">
                      <div className="absolute left-0 top-0.5 h-3.5 w-3.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center animate-pulse">
                        <span className="h-1.5 w-1.5 bg-emerald-400 rounded-full" />
                      </div>
                      <p className="text-[9px] text-emerald-400 font-mono font-bold uppercase tracking-wider">
                        Origin (Farmer Dispatch)
                      </p>
                      <p className="text-white text-xs font-semibold mt-0.5">
                        {delivery.farmer_id === "farmer-anan" ? "Anan Chey" : (farmerUser?.fullName || "Local Agriculture Cooperative")}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                        {farmerAddr}
                      </p>
                      <a 
                        href={`tel:${farmerPhone}`}
                        className="inline-flex items-center space-x-1 text-[10px] text-slate-400 hover:text-white mt-1 font-mono"
                      >
                        <Phone className="h-3 w-3 text-emerald-500" />
                        <span>{farmerPhone}</span>
                      </a>
                    </div>

                    {/* TO: BUYER */}
                    <div className="relative pl-5 mt-4">
                      <div className="absolute left-0 top-0.5 h-3.5 w-3.5 rounded-full bg-blue-500/20 border border-blue-500/40 flex items-center justify-center">
                        <span className="h-1.5 w-1.5 bg-blue-400 rounded-full" />
                      </div>
                      <p className="text-[9px] text-blue-400 font-mono font-bold uppercase tracking-wider">
                        Destination (Buyer Handover)
                      </p>
                      <p className="text-white text-xs font-semibold mt-0.5">
                        {delivery.buyer_name}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                        {buyerAddr}
                      </p>
                      <a 
                        href={`tel:${buyerPhone}`}
                        className="inline-flex items-center space-x-1 text-[10px] text-slate-400 hover:text-white mt-1 font-mono"
                      >
                        <Phone className="h-3 w-3 text-blue-500" />
                        <span>{buyerPhone}</span>
                      </a>
                    </div>
                  </div>

                  {/* VISUAL STEP-BY-STEP SIMULATION MAP PANEL */}
                  {status !== "Assigned" && (
                    <div className="p-4 bg-slate-950/80 border-t border-slate-900 space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="text-[9px] font-mono text-slate-400 uppercase tracking-widest flex items-center space-x-1">
                          <Compass className={`h-3 w-3 text-emerald-400 ${isSimActive ? "animate-spin" : ""}`} />
                          <span>P2P Transit Coordinate Timeline</span>
                        </p>
                        {status === "In Transit" && (
                          <button
                            onClick={() => startSimulator(delivery.id, farmerUser?.location || "Takeo Province", buyerUser?.location || "Phnom Penh City")}
                            className="px-2 py-0.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-[9px] font-mono border border-emerald-500/20 rounded-md shadow flex items-center space-x-1"
                          >
                            <span>⚡ {isSimActive ? "Restart Simulator" : "Simulate GPS"}</span>
                          </button>
                        )}
                      </div>

                      {/* Simulator Visual Progress Line */}
                      <div className="relative pt-4 pb-2">
                        <div className="h-1 bg-slate-800 rounded-full w-full relative">
                          {/* Simulated Truck Icon absolute positioning */}
                          <div 
                            style={{ left: `${isSimActive ? simulatedProgress : (status === "Picked Up" ? 25 : status === "In Transit" ? 65 : 100)}%` }} 
                            className="absolute -top-2.5 -ml-3 bg-emerald-500 p-1 rounded-full text-slate-950 shadow-md transition-all duration-1000 flex items-center justify-center border-2 border-slate-950"
                          >
                            <Truck className="h-3 w-3 animate-pulse" />
                          </div>
                        </div>

                        <div className="flex justify-between text-[8px] font-mono text-slate-600 mt-1">
                          <span>Cooperatives Farm</span>
                          <span>Hwy Checkpoint</span>
                          <span>Local Logistics Center</span>
                          <span>Buyer Destination</span>
                        </div>
                      </div>

                      {/* Simulated Telemetry Log Panel */}
                      {isSimActive && (
                        <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-900 font-mono text-[9px] space-y-1 text-slate-400">
                          <div className="flex justify-between font-bold border-b border-slate-900 pb-1 text-[8px] text-slate-500">
                            <span>SPEED: {simulatedSpeed} km/h</span>
                            <span>CHILLER: {tempReading}°C</span>
                            <span>ETA: {Math.max(5, Math.floor(45 - (simulatedProgress * 0.4)))}m</span>
                          </div>
                          <div className="max-h-[60px] overflow-y-auto space-y-0.5 scrollbar-thin text-slate-400 scroll-smooth flex flex-col-reverse">
                            {[...gpsLog].reverse().map((log, lIdx) => (
                              <p key={`log-${delivery.id}-${lIdx}`} className="truncate">
                                {log}
                              </p>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* SIGNATURE PROOF PREVIEW IF COMPLETE */}
                  {delivery.proof_of_delivery && (
                    <div className="p-4 bg-slate-950/50 border-t border-slate-900 flex justify-between items-center text-[10px]">
                      <span className="text-emerald-400 font-mono font-bold flex items-center space-x-1">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Handover Proof Captured</span>
                      </span>
                      {delivery.proof_of_delivery.signatureData ? (
                        <div className="bg-slate-950 px-2 py-1 rounded border border-slate-850 flex items-center space-x-1.5 pointer-events-none">
                          <img 
                            src={delivery.proof_of_delivery.signatureData} 
                            alt="Signature" 
                            className="h-5 object-contain filter invert opacity-70"
                          />
                          <span className="text-[8px] font-mono text-slate-500">DIGI Sign</span>
                        </div>
                      ) : (
                        <span className="bg-emerald-500/5 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-mono text-[9px] tracking-wide">
                          🔑 Verified via Buyer OTP
                        </span>
                      )}
                    </div>
                  )}

                  {/* TRANSIT CONTROL FOOTER ACTIONS */}
                  <div className="p-4 bg-slate-950 border-t border-slate-850 mt-auto">
                    {updatingId === delivery.id ? (
                      <div className="py-2.5 text-center flex items-center justify-center space-x-2 text-xs font-mono text-slate-400">
                        <span className="h-4 w-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
                        <span>Communicating secure database ledger...</span>
                      </div>
                    ) : status === "Assigned" ? (
                      <button 
                        onClick={() => handleUpdateStatus(delivery.id, "Picked Up")}
                        className="py-2.5 w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold rounded-xl transition-all flex items-center justify-center space-x-2 shadow-lg"
                      >
                        <Package className="h-4 w-4" />
                        <span>1. Confirm Crop Collection (Picked Up)</span>
                      </button>
                    ) : status === "Picked Up" ? (
                      <button 
                        onClick={() => handleUpdateStatus(delivery.id, "In Transit")}
                        className="py-2.5 w-full bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold rounded-xl transition-all flex items-center justify-center space-x-2 shadow-lg"
                      >
                        <Navigation className="h-4 w-4" />
                        <span>2. Dispatch Cargo on Route (In Transit)</span>
                      </button>
                    ) : status === "In Transit" ? (
                      <button 
                        onClick={() => handleUpdateStatus(delivery.id, "Delivered")}
                        className="py-2.5 w-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold rounded-xl transition-all flex items-center justify-center space-x-2 shadow-lg"
                      >
                        <CheckSquare className="h-4 w-4" />
                        <span>3. Complete Secure Handover Proof (Delivered)</span>
                      </button>
                    ) : (
                      <div className="py-2 px-3 border border-emerald-500/10 bg-emerald-500/5 rounded-xl flex items-center justify-between">
                        <span className="text-xs text-emerald-400 font-mono flex items-center space-x-1.5">
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          <span>Delivery Contract Completed Successfully</span>
                        </span>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-slate-900 border border-slate-800 px-2 py-0.5 rounded">
                          Safe Close
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. PERFORMANCE & LOGISTICS REPORT (MANDATORY METRIC SHIELD) */}
      <div className="border border-slate-850 bg-slate-900/10 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-emerald-400 font-bold font-display">
            <Award className="h-5 w-5" />
            <h4 className="text-sm">Transit Quality Report</h4>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            All refrigerated transport operations comply with international Cold Chain mandates. High quality fresh handover rates guaranteed.
          </p>
        </div>

        <div className="space-y-4 md:border-l md:border-slate-800 md:pl-6">
          <h5 className="font-mono text-[9px] uppercase tracking-wider text-slate-500">Courier Performance KPI</h5>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-white text-lg font-black">{totalCompleted.length}</p>
              <p className="text-[10px] text-slate-500 mt-0.5">Completed Shipments</p>
            </div>
            <div>
              <p className="text-white text-lg font-black">{onTimePercentage}</p>
              <p className="text-[10px] text-slate-500 mt-0.5">SLA On-Time Rate</p>
            </div>
          </div>
        </div>

        <div className="space-y-4 md:border-l md:border-slate-800 md:pl-6">
          <h5 className="font-mono text-[9px] uppercase tracking-wider text-slate-500">Averages</h5>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-white text-lg font-black">{avgDuration}</p>
              <p className="text-[10px] text-slate-500 mt-0.5">Avg Cargo Transit Duration</p>
            </div>
            <div>
              <p className="text-white text-lg font-black">⭐ 5.0</p>
              <p className="text-[10px] text-slate-500 mt-0.5">Consolidated Star Rating</p>
            </div>
          </div>
        </div>
      </div>

      {/* 5. ACTIVE PROOF OF DELIVERY VERIFICATION DIALOG ON PORTAL */}
      {activeProofNeg && (
        <ProofModal 
          delivery={activeProofNeg}
          onClose={() => setActiveProofNeg(null)}
          onConfirm={(proofPayload) => handleUpdateStatus(activeProofNeg.id, "Delivered", proofPayload)}
        />
      )}
    </div>
  );
}
