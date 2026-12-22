/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// User Roles
export type UserRole = 'SUPER_ADMIN' | 'COMPANY_OWNER' | 'TEAM_MEMBER';

// Team Member permissions
export type TeamPermission = 'CREATOR' | 'DESIGNER' | 'MANAGER' | 'ANALYST' | 'APPROVER';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar: string;
  role: UserRole;
  permission?: TeamPermission;
  businessId?: string; // Connected Workspace
  credits: number; // AI credits remaining
  createdAt: string;
}

export interface Business {
  id: string;
  name: string;
  logoUrl?: string;
  website?: string;
  industry?: string;
  plan: 'FREE' | 'STARTER' | 'BUSINESS' | 'AGENCY' | 'ENTERPRISE';
  billingPeriod: 'MONTHLY' | 'YEARLY';
  creditsTotal: number;
  creditsUsed: number;
  customPricingActive?: boolean;
  priceOverride?: number;
  customPricingNotes?: string;
  createdAt: string;
}

export interface BrandKit {
  businessId: string;
  logo?: string;
  primaryColor: string;
  secondaryColor: string;
  tone: string; // e.g. "luxury", "professional", "funny", "minimal", "storytelling"
  businessDescription: string;
  website: string;
  competitors: string[];
  industry: string;
}

export interface ConnectedAccount {
  id: string;
  businessId: string;
  platform: 'facebook' | 'instagram' | 'threads' | 'linkedin' | 'pinterest' | 'tiktok' | 'twitter' | 'youtube';
  username: string;
  avatarUrl?: string;
  connectedAt: string;
  status: 'ACTIVE' | 'EXPIRED';
}

export type PostStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'SCHEDULED' | 'PUBLISHED' | 'FAILED';

export interface GeneratedCaptions {
  facebook?: string;
  instagram?: string;
  threads?: string;
  linkedin?: string;
  pinterest?: string;
  twitter?: string;
  tiktok?: string;
}

export interface Post {
  id: string;
  businessId: string;
  authorId: string;
  authorName: string;
  mediaUrl?: string; // base64 or placeholder image
  mediaType?: string;
  status: PostStatus;
  
  // Platform settings
  platforms: string[]; // e.g. ['facebook', 'instagram', 'linkedin']
  
  // Captions and metadata
  captions: GeneratedCaptions;
  seoKeywords: string[];
  hashtags: string[];
  emojis: string[];
  callToAction: string;
  altText: string;
  suggestedPostingTime: string;
  contentCategory: string;
  targetAudience: string;
  productTags: string[];
  imageQualityScore: number; // 1-100
  brandTone: string;
  viralityScore: number; // 1-100
  
  // Scheduling
  scheduledTime?: string; // ISO string
  publishedAt?: string; // ISO string
  failureReason?: string;
  feedbackComment?: string; // Edit requests / rejection feedback
  feedbackBy?: string; // Name of approver
  
  createdAt: string;
}

export interface Notification {
  id: string;
  businessId?: string;
  userId: string;
  title: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ALERT';
  read: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  businessId?: string;
  userId: string;
  userName: string;
  userRole: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface EngagementMetric {
  date: string;
  reach: number;
  likes: number;
  comments: number;
  shares: number;
  followers: number;
  engagementRate: number;
}

export interface PlatformMetric {
  platform: string;
  reach: number;
  engagement: number;
  postsCount: number;
}

export interface AnalyticsSummary {
  businessId: string;
  period: string; // e.g. "Last 30 Days"
  metricsOverTime: EngagementMetric[];
  platformMetrics: PlatformMetric[];
  totalReach: number;
  totalEngagementRate: number;
  followerGrowthPercent: number;
  bestTimeToPost: string;
}

export interface SystemHealth {
  status: 'HEALTHY' | 'DEGRADED' | 'DOWN';
  cpu: number;
  memory: number;
  dbLatencyMs: number;
  redisConnected: boolean;
  bullQueueActive: boolean;
  uptime: string;
}
