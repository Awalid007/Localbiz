export type LeadStatus = 'New' | 'Contacted' | 'Meeting Set' | 'Closed';

export interface HealthScore {
  mobileFriendly: boolean;
  loadingSpeed: 'Fast' | 'Average' | 'Slow';
  hasSSL: boolean;
  modernDesign: boolean;
  overallScore: number;
}

export interface SocialMedia {
  facebook?: string;
  instagram?: string;
  tiktok?: string;
}

export interface CompetitorGap {
  competitorName: string;
  advantage: string;
}

export interface BusinessLead {
  name: string;
  phone: string;
  email: string;
  website: string;
  address: string;
  rating?: number;
  reviews?: number;
  healthScore: HealthScore;
  missingFeatures: string[];
  isPayingAds: boolean;
  socialMedia: SocialMedia;
  competitorGap: CompetitorGap[];
}

export interface SavedLead extends BusinessLead {
  id: string;
  status: LeadStatus;
  savedAt: number;
  notes?: string;
}

export interface User {
  id: string;
  uid: string;
  email: string;
  role: 'admin' | 'user';
  createdAt?: string;
}

export interface Invitation {
  id: string;
  token: string;
  email: string;
  used: boolean;
  createdAt: string;
}
