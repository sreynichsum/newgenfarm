/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { UserProfile, Product, Negotiation, Message, Review, UserRole, DealStage, PriceBound, SystemNotification } from "../../types";

// Local storage session key
const SESSION_USER_KEY = "newgenfarm_session_user";
const SESSION_TOKEN_KEY = "newgenfarm_session_token";

export interface AuthResponse {
  user: UserProfile | null;
  error: string | null;
}

export const supabaseProxy = {
  // SESSION UTILITIES
  getCurrentUser(): UserProfile | null {
    try {
      const stored = localStorage.getItem(SESSION_USER_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  },

  getCurrentToken(): string | null {
    return localStorage.getItem(SESSION_TOKEN_KEY);
  },

  logout(): void {
    localStorage.removeItem(SESSION_USER_KEY);
    localStorage.removeItem(SESSION_TOKEN_KEY);
  },

  // AUTH SYSTEMS
  async signUp(payload: {
    email: string;
    fullName: string;
    role: UserRole;
    location: string;
    farmName?: string;
  }): Promise<AuthResponse> {
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, password: "secured-auth-bypass" })
      });
      const data = await res.json();
      if (!res.ok) {
        return { user: null, error: data.error || "Onboarding failed" };
      }
      localStorage.setItem(SESSION_USER_KEY, JSON.stringify(data.user));
      localStorage.setItem(SESSION_TOKEN_KEY, data.token);
      return { user: data.user, error: null };
    } catch (e: any) {
      return { user: null, error: e.message || "Network exception with Auth service" };
    }
  },

  async signIn(email: string): Promise<AuthResponse> {
    try {
      const res = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: "secured-auth-bypass" })
      });
      const data = await res.json();
      if (!res.ok) {
        return { user: null, error: data.error || "Sign-in failed" };
      }
      localStorage.setItem(SESSION_USER_KEY, JSON.stringify(data.user));
      localStorage.setItem(SESSION_TOKEN_KEY, data.token);
      return { user: data.user, error: null };
    } catch (e: any) {
      return { user: null, error: e.message || "Network exception connecting peer Auth Matrix" };
    }
  },

  // PRODUCTS LIFE CYCLE
  async getProducts(): Promise<Product[]> {
    try {
      const res = await fetch("/api/products");
      return res.ok ? await res.json() : [];
    } catch {
      return [];
    }
  },

  async createProduct(payload: {
    farmer_id: string;
    title: string;
    description: string;
    category: string;
    price: number;
    unit: string;
    quantity: number;
    image?: string;
  }): Promise<Product | null> {
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      return res.ok ? await res.json() : null;
    } catch {
      return null;
    }
  },

  async deleteProduct(id: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      return res.ok;
    } catch {
      return false;
    }
  },

  // NEGOTIATIONS
  async getNegotiations(userId: string, role: UserRole): Promise<Negotiation[]> {
    try {
      const res = await fetch(`/api/negotiations?userId=${userId}&role=${role}`);
      return res.ok ? await res.json() : [];
    } catch {
      return [];
    }
  },

  async getNegotiation(id: string): Promise<Negotiation | null> {
    try {
      const res = await fetch(`/api/negotiations/${id}`);
      return res.ok ? await res.json() : null;
    } catch {
      return null;
    }
  },

  async startNegotiation(buyer_id: string, product_id: string, proposed_price: number): Promise<Negotiation | null> {
    try {
      const res = await fetch("/api/negotiations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ buyer_id, product_id, proposed_price })
      });
      return res.ok ? await res.json() : null;
    } catch {
      return null;
    }
  },

  async updateNegotiationPrice(id: string, agreed_price: number, sender_id: string, sender_name: string): Promise<Negotiation | null> {
    try {
      const res = await fetch(`/api/negotiations/${id}/price`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agreed_price, sender_id, sender_name })
      });
      return res.ok ? await res.json() : null;
    } catch {
      return null;
    }
  },

  async updateNegotiationStatus(id: string, status: "Agreed" | "Completed" | "Cancelled", sender_name: string): Promise<Negotiation | null> {
    try {
      const res = await fetch(`/api/negotiations/${id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, sender_name })
      });
      return res.ok ? await res.json() : null;
    } catch {
      return null;
    }
  },

  async updateNegotiationStage(id: string, dealStage: DealStage, trackingNumber?: string): Promise<Negotiation | null> {
    try {
      const res = await fetch(`/api/negotiations/${id}/stage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dealStage, trackingNumber })
      });
      return res.ok ? await res.json() : null;
    } catch {
      return null;
    }
  },

  async updateProfile(userId: string, payload: Partial<UserProfile>): Promise<UserProfile | null> {
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const updated = await res.json();
        // Update local state session
        localStorage.setItem("newgenfarm_session_user", JSON.stringify(updated));
        return updated;
      }
      return null;
    } catch {
      return null;
    }
  },

  async getPriceBounds(): Promise<PriceBound[]> {
    try {
      const res = await fetch("/api/price-bounds");
      return res.ok ? await res.json() : [];
    } catch {
      return [];
    }
  },

  async updatePriceBounds(category: string, minPrice: number, maxPrice: number, recommendedPrice?: number): Promise<boolean> {
    try {
      const res = await fetch("/api/price-bounds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, minPrice, maxPrice, recommendedPrice })
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  // MESSAGES
  async getMessages(negotiation_id: string): Promise<Message[]> {
    try {
      const res = await fetch(`/api/negotiations/${negotiation_id}/messages`);
      return res.ok ? await res.json() : [];
    } catch {
      return [];
    }
  },

  async postMessage(negotiation_id: string, sender_id: string, sender_name: string, content: string): Promise<Message | null> {
    try {
      const res = await fetch(`/api/negotiations/${negotiation_id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sender_id, sender_name, content })
      });
      return res.ok ? await res.json() : null;
    } catch {
      return null;
    }
  },

  // FEEDBACK
  async postReview(farmer_id: string, rating: number, comment: string, buyer_name: string): Promise<any> {
    try {
      const res = await fetch(`/api/farmers/${farmer_id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment, buyer_name })
      });
      return res.ok ? await res.json() : null;
    } catch {
      return null;
    }
  },

  async getReviews(farmer_id: string): Promise<Review[]> {
    try {
      const res = await fetch(`/api/farmers/${farmer_id}/reviews`);
      return res.ok ? await res.json() : [];
    } catch {
      return [];
    }
  },

  // ADMIN CONTROLS
  async getAdminUsers(): Promise<UserProfile[]> {
    try {
      const res = await fetch("/api/admin/users");
      return res.ok ? await res.json() : [];
    } catch {
      return [];
    }
  },

  async verifyFarmer(userId: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/admin/users/${userId}/verify`, { method: "POST" });
      return res.ok;
    } catch {
      return false;
    }
  },

  async assignCustomUid(userId: string, customUid: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/admin/users/${userId}/assign-uid`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customUid })
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  async approveProduct(productId: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/admin/products/${productId}/approve`, { method: "POST" });
      return res.ok;
    } catch {
      return false;
    }
  },

  async rejectProduct(productId: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/admin/products/${productId}/reject`, { method: "POST" });
      return res.ok;
    } catch {
      return false;
    }
  },

  // NOTIFICATIONS SYSTEM ENDPOINTS
  async getNotifications(userId?: string): Promise<SystemNotification[]> {
    try {
      const url = userId ? `/api/notifications?userId=${userId}` : "/api/notifications";
      const res = await fetch(url);
      return res.ok ? await res.json() : [];
    } catch {
      return [];
    }
  },

  async readNotifications(id?: string, userId?: string): Promise<boolean> {
    try {
      const res = await fetch("/api/notifications/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, userId })
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  async createNotification(payload: {
    userId?: string;
    title: string;
    message: string;
    type: 'order' | 'payment' | 'listing' | 'system' | 'delivery';
    referenceId?: string;
  }): Promise<SystemNotification | null> {
    try {
      const res = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      return res.ok ? await res.json() : null;
    } catch {
      return null;
    }
  },

  // QR & ID ECOSYSTEM ESCROW PAYMENTS
  async payEscrow(id: string, paymentReference: string, paymentMethod: 'QR' | 'Manual'): Promise<Negotiation | null> {
    try {
      const res = await fetch(`/api/negotiations/${id}/pay`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentReference, paymentMethod })
      });
      return res.ok ? await res.json() : null;
    } catch {
      return null;
    }
  },

  async verifyPayment(id: string, status: 'Confirmed' | 'Failed'): Promise<Negotiation | null> {
    try {
      const res = await fetch(`/api/admin/negotiations/${id}/payment-verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      return res.ok ? await res.json() : null;
    } catch {
      return null;
    }
  },

  async assignDelivery(id: string, delivery_id: string): Promise<Negotiation | null> {
    try {
      const res = await fetch(`/api/admin/negotiations/${id}/delivery-assign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ delivery_id })
      });
      return res.ok ? await res.json() : null;
    } catch {
      return null;
    }
  },

  async updateDeliveryStatus(
    id: string, 
    delivery_status: 'Assigned' | 'Picked Up' | 'In Transit' | 'Delivered',
    proof?: { type: 'signature' | 'otp' | 'both'; signatureData?: string; enteredOtp?: string }
  ): Promise<Negotiation | null> {
    try {
      const res = await fetch(`/api/negotiations/${id}/delivery-status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ delivery_status, proof })
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Logistics status transition rejected.");
      }
      return await res.json();
    } catch (err: any) {
      throw err;
    }
  }
};
