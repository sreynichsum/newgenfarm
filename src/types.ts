/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'farmer' | 'buyer' | 'admin' | 'delivery';

export interface UserProfile {
  id: string;
  uniqueId: string; // e.g., 'NGF-F-9201', 'NGF-B-4412', or 'NGF-A-1002'
  email: string;
  role: UserRole;
  fullName: string;
  farmName?: string;
  location: string;
  avgRating: number;
  reviewCount: number;
  avatar: string;
  joinedAt: string;
  // BUSINESS VERIFICATION & SECURE ONBOARDING
  phoneNumber: string;
  nationalId: string; // Passport, National ID or BR ID
  detailedAddress: string;
  farmSizeOrCapacity: string; // e.g., hectares for farmer, buying volume for buyer
  abaNumber: string; // ABA routing
  abaName: string; // ABA account name
  telegram?: string;
  
  // NEW MANDATED FIELDS FOR AGRICULTURAL SYSTEM
  age?: number; // MANDATORY FOR BUYERS
  agriProfileType?: 'crops' | 'livestock'; // FOR FARMERS: crops cultivated OR livestock raised
  agriProfileDetails?: string; // e.g. "Jasmine Rice, Sweet Corn" or "Swine, Poultry"
  verifiedByAdmin?: boolean; // FOR FARMER APPROVAL WORKFLOW
}

export type ProductStatus = 'Available' | 'Sold' | 'Negotiating';

export interface Product {
  id: string;
  farmer_id: string;
  farmer_name: string;
  farm_name?: string;
  farmer_rating: number;
  title: string;
  description: string;
  category: string;
  price: number; // floating-point
  unit: string;  // e.g., "kg", "crate", "tons"
  quantity: number;
  status: ProductStatus;
  image: string;
  avgRating: number;
  reviewCount: number;
  createdAt: string;
  
  // CENTRAL SYSTEM APPROVAL
  approved?: boolean; // LISTING MUST BE APPROVED BY ADMIN TO PUBLISH
}

export type NegotiationStatus = 'Active' | 'Agreed' | 'Completed' | 'Cancelled';

export type DealStage = 'negotiating' | 'paying' | 'preparing' | 'delivery' | 'rating' | 'completed' | 'cancelled';

export interface Negotiation {
  id: string;
  buyer_id: string;
  buyer_name: string;
  farmer_id: string;
  product_id: string;
  product_title: string;
  product_price: number;
  agreed_price: number;
  status: NegotiationStatus;
  dealStage: DealStage;
  createdAt: string;
  trackingNumber?: string; // Standardized transit tracking number
  
  // SECURE TRANSACTION PAYMENT TRACKING
  paymentReference?: string;
  paymentStatus?: 'None' | 'Pending' | 'Confirmed' | 'Failed';
  paymentMethod?: 'QR' | 'Manual';

  // DELIVERY ENHANCEMENTS
  delivery_id?: string;
  delivery_name?: string;
  delivery_status?: 'Assigned' | 'Picked Up' | 'In Transit' | 'Delivered' | 'None';
  assigned_at?: string;
  picked_up_at?: string;
  delivered_at?: string;
  delivery_otp?: string; // Generated OTP code for Buyer confirmation
  proof_of_delivery?: {
    type: 'signature' | 'otp' | 'both';
    signatureData?: string; // Draw canvas base64 URI
    enteredOtp?: string;
    verifiedAt: string;
  };
}

export interface SystemNotification {
  id: string;
  userId: string; // Recipient user ID (or "all")
  title: string;
  message: string;
  type: 'order' | 'payment' | 'listing' | 'system' | 'delivery';
  read: boolean;
  createdAt: string;
  referenceId?: string;
}

export interface Message {
  id: string;
  negotiation_id: string;
  sender_id: string;
  sender_name: string;
  content: string;
  timestamp: string;
  system_event?: boolean; // If true, rendering formatted transaction points or escrow updates
}

export interface Review {
  id: string;
  farmer_id: string;
  rating: number;
  comment: string;
  buyer_name: string;
  timestamp: string;
}

export interface PriceBound {
  category: string;
  minPrice: number;
  maxPrice: number;
  recommendedPrice: number;
  unit: string;
}
