/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import { 
  User, Business, BrandKit, ConnectedAccount, Post, Notification, AuditLog, AnalyticsSummary, EngagementMetric, PlatformMetric 
} from './types';

interface DBStructure {
  users: User[];
  businesses: Business[];
  brandKits: BrandKit[];
  socialAccounts: ConnectedAccount[];
  posts: Post[];
  notifications: Notification[];
  auditLogs: AuditLog[];
}

const DB_FILE_PATH = path.join(process.cwd(), 'db_store.json');

// Initialize database with premium, realistic dummy data
const getInitialDB = (): DBStructure => {
  const businessId = 'workspace-acme-corp';
  
  return {
    users: [
      {
        id: 'user-super-admin',
        email: 'admin@socialai.com',
        name: 'Sarah Jenkins',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
        role: 'SUPER_ADMIN',
        credits: 99999,
        createdAt: new Date().toISOString()
      },
      {
        id: 'user-business-owner',
        email: 'sashadab06@gmail.com', // Match the logged-in user email
        name: 'Alexander Mercer',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80',
        role: 'COMPANY_OWNER',
        businessId,
        credits: 850,
        createdAt: new Date().toISOString()
      },
      {
        id: 'user-team-member',
        email: 'creator@socialai.com',
        name: 'Marcus Chen',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
        role: 'TEAM_MEMBER',
        permission: 'CREATOR',
        businessId,
        credits: 120,
        createdAt: new Date().toISOString()
      }
    ],
    businesses: [
      {
        id: businessId,
        name: 'Acme Digital Agency',
        logoUrl: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=120&h=120&q=80',
        website: 'https://acme-digital.io',
        industry: 'Marketing & Design Services',
        plan: 'BUSINESS',
        billingPeriod: 'MONTHLY',
        creditsTotal: 1000,
        creditsUsed: 150,
        createdAt: new Date().toISOString()
      }
    ],
    brandKits: [
      {
        businessId,
        logo: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=120&h=120&q=80',
        primaryColor: '#0f172a',
        secondaryColor: '#3b82f6',
        tone: 'professional',
        businessDescription: 'A modern design and tech-driven marketing agency specialized in premium SaaS growth, visual identity design, and social-first community engagement.',
        website: 'https://acme-digital.io',
        competitors: ['Buffer', 'Hootsuite', 'Later'],
        industry: 'Digital Marketing Services'
      }
    ],
    socialAccounts: [
      {
        id: 'sa-facebook',
        businessId,
        platform: 'facebook',
        username: 'AcmeDigitalBrand',
        avatarUrl: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=120&h=120&q=80',
        connectedAt: new Date().toISOString(),
        status: 'ACTIVE'
      },
      {
        id: 'sa-instagram',
        businessId,
        platform: 'instagram',
        username: 'acme.digital',
        avatarUrl: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=120&h=120&q=80',
        connectedAt: new Date().toISOString(),
        status: 'ACTIVE'
      },
      {
        id: 'sa-linkedin',
        businessId,
        platform: 'linkedin',
        username: 'acme-digital-agency',
        avatarUrl: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=120&h=120&q=80',
        connectedAt: new Date().toISOString(),
        status: 'ACTIVE'
      },
      {
        id: 'sa-twitter',
        businessId,
        platform: 'twitter',
        username: 'Acme_Digital_HQ',
        avatarUrl: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=120&h=120&q=80',
        connectedAt: new Date().toISOString(),
        status: 'ACTIVE'
      }
    ],
    posts: [
      {
        id: 'post-1',
        businessId,
        authorId: 'user-business-owner',
        authorName: 'Alexander Mercer',
        mediaUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80',
        mediaType: 'image/jpeg',
        status: 'PUBLISHED',
        platforms: ['linkedin', 'twitter'],
        captions: {
          linkedin: '🚀 Leveraging intelligent tools isn’t just a convenience—it’s the cornerstone of scaling your brand strategy in 2026. Here’s a first look at how visual analytics can change the trajectory of content creation.\n\nRead our guide at acme-digital.io/growth',
          twitter: 'Intelligent branding is changing the game. Ready to see the future of visual content automation? Let’s dive in! 🚀 #GrowthMarketing #SaaS #Design'
        },
        seoKeywords: ['social-first community', 'scale brand strategy', 'growth marketing', 'visual analytics'],
        hashtags: ['GrowthMarketing', 'SaaS', 'Branding', 'Design', 'SocialAI'],
        emojis: ['🚀', '📈', '✨', '💻'],
        callToAction: 'Read our guide at acme-digital.io/growth',
        altText: 'Dashboard charts displaying visual growth and analytics of a modern software product dashboard.',
        suggestedPostingTime: '09:30 AM (EST)',
        contentCategory: 'Educational / Tech',
        targetAudience: 'SaaS founders, tech marketers, startup owners',
        productTags: ['SocialAI Hub', 'Growth Guide'],
        imageQualityScore: 92,
        brandTone: 'professional',
        viralityScore: 78,
        publishedAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString(), // 3 days ago
        createdAt: new Date(Date.now() - 3600000 * 24 * 4).toISOString()
      },
      {
        id: 'post-2',
        businessId,
        authorId: 'user-team-member',
        authorName: 'Marcus Chen',
        mediaUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=600&q=80',
        mediaType: 'image/jpeg',
        status: 'SCHEDULED',
        platforms: ['instagram', 'facebook'],
        captions: {
          instagram: 'Great products aren’t built in silos. Dynamic team collaboration is the secret sauce behind every successful campaign launch. 💫 Meet the creators and engineers behind Acme’s next big vision!\n\n#CreativeTeam #CompanyCulture #Collaboration #SaaSLife #Workspace',
          facebook: 'Behind every successful campaign is a team that pushes structural boundaries and dreams bigger. Meet the designers and visual engineers at Acme making the magic happen. ✨'
        },
        seoKeywords: ['dynamic team collaboration', 'company culture', 'creative designers'],
        hashtags: ['CreativeTeam', 'CompanyCulture', 'Collaboration', 'SaaSLife', 'AgileOffice'],
        emojis: ['💫', '✨', '👥', '🎨'],
        callToAction: 'Check out our story highlights!',
        altText: 'Diverse group of young creative professionals collaborating around a laptop computer in a well-lit startup office.',
        suggestedPostingTime: '02:15 PM (EST)',
        contentCategory: 'Behind the Scenes',
        targetAudience: 'Clients, partners, aspiring designers',
        productTags: ['Acme Workspace', 'Team Spotlight'],
        imageQualityScore: 88,
        brandTone: 'storytelling',
        viralityScore: 65,
        scheduledTime: new Date(Date.now() + 3600000 * 24 * 2).toISOString(), // 2 days in future
        createdAt: new Date().toISOString()
      },
      {
        id: 'post-3',
        businessId,
        authorId: 'user-team-member',
        authorName: 'Marcus Chen',
        mediaUrl: 'https://images.unsplash.com/photo-1542744094-3a31f103e35f?auto=format&fit=crop&w=600&q=80',
        mediaType: 'image/jpeg',
        status: 'PENDING_APPROVAL',
        platforms: ['linkedin', 'twitter'],
        captions: {
          linkedin: 'Our upcoming campaign planner brings automation, predictability, and elegant visual design directly to your workspace workflows. Stay tuned for our beta launch.\n\n#CampaignAutomation #Productivity #MarketingStrategy',
          twitter: 'Elegant visual design meets automation. Get ready for Acme Campaign Planner Beta. ⌛️ #Productivity #BetaLaunch'
        },
        seoKeywords: ['campaign planner', 'marketing strategy', 'beta launch'],
        hashtags: ['Productivity', 'BetaLaunch', 'DesignSystem', 'SaaS'],
        emojis: ['⌛️', '🛠️', '✨'],
        callToAction: 'Join the waitlist!',
        altText: 'A detailed workflow roadmap drawn on a whiteboard with wireframes and sticky notes.',
        suggestedPostingTime: '11:00 AM (EST)',
        contentCategory: 'Product Feature Announcement',
        targetAudience: 'Product owners, agencies, designers',
        productTags: ['Acme Planner', 'Beta Session'],
        imageQualityScore: 85,
        brandTone: 'professional',
        viralityScore: 72,
        createdAt: new Date().toISOString()
      }
    ],
    notifications: [
      {
        id: 'notif-1',
        businessId,
        userId: 'user-business-owner',
        title: 'New Post Scheduled',
        message: 'Marcus scheduled a new post "Team Spotlight" for Instagram/Facebook.',
        type: 'SUCCESS',
        read: false,
        createdAt: new Date().toISOString()
      },
      {
        id: 'notif-2',
        businessId,
        userId: 'user-business-owner',
        title: 'Post Pending Approval',
        message: 'A draft post for LinkedIn/Twitter is awaiting your approval review.',
        type: 'WARNING',
        read: false,
        createdAt: new Date().toISOString()
      }
    ],
    auditLogs: [
      {
        id: 'audit-1',
        businessId,
        userId: 'user-business-owner',
        userName: 'Alexander Mercer',
        userRole: 'COMPANY_OWNER',
        action: 'OAUTH_CONNECT',
        details: 'Successfully authenticated & connected LinkedIn Account: acme-digital-agency',
        timestamp: new Date().toISOString()
      },
      {
        id: 'audit-2',
        businessId,
        userId: 'user-team-member',
        userName: 'Marcus Chen',
        userRole: 'TEAM_MEMBER',
        action: 'AI_GENERATE',
        details: 'Generated captions and hashtags for uploaded image (quality score 88%)',
        timestamp: new Date().toISOString()
      }
    ]
  };
};

export class DBService {
  private static loadDB(): DBStructure {
    try {
      if (!fs.existsSync(DB_FILE_PATH)) {
        const init = getInitialDB();
        fs.writeFileSync(DB_FILE_PATH, JSON.stringify(init, null, 2));
        return init;
      }
      const data = fs.readFileSync(DB_FILE_PATH, 'utf-8');
      return JSON.parse(data) as DBStructure;
    } catch (err) {
      console.error('Error loading DB, resetting: ', err);
      const init = getInitialDB();
      fs.writeFileSync(DB_FILE_PATH, JSON.stringify(init, null, 2));
      return init;
    }
  }

  private static saveDB(db: DBStructure) {
    try {
      fs.writeFileSync(DB_FILE_PATH, JSON.stringify(db, null, 2));
    } catch (err) {
      console.error('Error saving DB: ', err);
    }
  }

  // Users APIs
  static getUsers(): User[] {
    return this.loadDB().users;
  }

  static getUserById(id: string): User | undefined {
    return this.getUsers().find(u => u.id === id);
  }

  static updateUser(id: string, updates: Partial<User>): User {
    const db = this.loadDB();
    const idx = db.users.findIndex(u => u.id === id);
    if (idx === -1) throw new Error('User not found');
    db.users[idx] = { ...db.users[idx], ...updates };
    this.saveDB(db);
    return db.users[idx];
  }

  // Business APIs
  static getBusinesses(): Business[] {
    return this.loadDB().businesses;
  }

  static getBusinessById(id: string): Business | undefined {
    return this.getBusinesses().find(b => b.id === id);
  }

  static updateBusiness(id: string, updates: Partial<Business>): Business {
    const db = this.loadDB();
    const idx = db.businesses.findIndex(b => b.id === id);
    if (idx === -1) throw new Error('Business not found');
    db.businesses[idx] = { ...db.businesses[idx], ...updates };
    this.saveDB(db);
    return db.businesses[idx];
  }

  // Brand Kits
  static getBrandKit(businessId: string): BrandKit {
    const db = this.loadDB();
    let bk = db.brandKits.find(k => k.businessId === businessId);
    if (!bk) {
      bk = {
        businessId,
        primaryColor: '#0f172a',
        secondaryColor: '#3b82f6',
        tone: 'professional',
        businessDescription: 'A modern design and tech-driven agency.',
        website: '',
        competitors: [],
        industry: ''
      };
      db.brandKits.push(bk);
      this.saveDB(db);
    }
    return bk;
  }

  static updateBrandKit(businessId: string, updates: Partial<BrandKit>): BrandKit {
    const db = this.loadDB();
    const idx = db.brandKits.findIndex(k => k.businessId === businessId);
    if (idx === -1) {
      const newKit: BrandKit = {
        businessId,
        primaryColor: updates.primaryColor || '#0f172a',
        secondaryColor: updates.secondaryColor || '#3b82f6',
        tone: updates.tone || 'professional',
        businessDescription: updates.businessDescription || '',
        website: updates.website || '',
        competitors: updates.competitors || [],
        industry: updates.industry || ''
      };
      db.brandKits.push(newKit);
      this.saveDB(db);
      return newKit;
    }
    db.brandKits[idx] = { ...db.brandKits[idx], ...updates };
    this.saveDB(db);
    return db.brandKits[idx];
  }

  // Connected Accounts
  static getAccounts(businessId: string): ConnectedAccount[] {
    return this.loadDB().socialAccounts.filter(a => a.businessId === businessId);
  }

  static connectAccount(account: Omit<ConnectedAccount, 'id' | 'connectedAt'>): ConnectedAccount {
    const db = this.loadDB();
    const newAccount: ConnectedAccount = {
      ...account,
      id: `sa-${account.platform}-${Date.now()}`,
      connectedAt: new Date().toISOString()
    };
    
    // Remove if duplicate username + platform exists
    db.socialAccounts = db.socialAccounts.filter(
      a => !(a.businessId === account.businessId && a.platform === account.platform && a.username === account.username)
    );
    
    db.socialAccounts.push(newAccount);
    this.saveDB(db);
    return newAccount;
  }

  static disconnectAccount(id: string): boolean {
    const db = this.loadDB();
    const initialLen = db.socialAccounts.length;
    db.socialAccounts = db.socialAccounts.filter(a => a.id !== id);
    this.saveDB(db);
    return db.socialAccounts.length < initialLen;
  }

  // Posts
  static getPosts(businessId: string): Post[] {
    return this.loadDB().posts.filter(p => p.businessId === businessId);
  }

  static getAllPosts(): Post[] {
    return this.loadDB().posts;
  }

  static getPostById(id: string): Post | undefined {
    return this.loadDB().posts.find(p => p.id === id);
  }

  static createPost(post: Omit<Post, 'id' | 'createdAt'>): Post {
    const db = this.loadDB();
    const newPost: Post = {
      ...post,
      id: `post-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    db.posts.push(newPost);
    this.saveDB(db);
    return newPost;
  }

  static updatePost(id: string, updates: Partial<Post>): Post {
    const db = this.loadDB();
    const idx = db.posts.findIndex(p => p.id === id);
    if (idx === -1) throw new Error('Post not found');
    db.posts[idx] = { ...db.posts[idx], ...updates };
    this.saveDB(db);
    return db.posts[idx];
  }

  static deletePost(id: string): boolean {
    const db = this.loadDB();
    const initialLen = db.posts.length;
    db.posts = db.posts.filter(p => p.id !== id);
    this.saveDB(db);
    return db.posts.length < initialLen;
  }

  // Audit Logs
  static getAuditLogs(businessId?: string): AuditLog[] {
    const logs = this.loadDB().auditLogs;
    if (businessId) {
      return logs.filter(l => l.businessId === businessId);
    }
    return logs;
  }

  static addAuditLog(log: Omit<AuditLog, 'id' | 'timestamp'>): AuditLog {
    const db = this.loadDB();
    const newLog: AuditLog = {
      ...log,
      id: `audit-${Date.now()}`,
      timestamp: new Date().toISOString()
    };
    db.auditLogs.unshift(newLog); // Put latest at top
    this.saveDB(db);
    return newLog;
  }

  // Notifications
  static getNotifications(userId: string): Notification[] {
    return this.loadDB().notifications.filter(n => n.userId === userId);
  }

  static addNotification(notif: Omit<Notification, 'id' | 'createdAt' | 'read'>): Notification {
    const db = this.loadDB();
    const newNotif: Notification = {
      ...notif,
      id: `notif-${Date.now()}`,
      read: false,
      createdAt: new Date().toISOString()
    };
    db.notifications.unshift(newNotif);
    this.saveDB(db);
    return newNotif;
  }

  static markNotificationsRead(userId: string) {
    const db = this.loadDB();
    db.notifications.forEach(n => {
      if (n.userId === userId) {
        n.read = true;
      }
    });
    this.saveDB(db);
  }

  // Analytics helper - returns realistic calculated or mock analytics
  static getAnalytics(businessId: string): AnalyticsSummary {
    const posts = this.getPosts(businessId);
    const publishedPosts = posts.filter(p => p.status === 'PUBLISHED');
    
    // Sum scores or fall back to high quality base metrics
    let totalScore = 0;
    publishedPosts.forEach(p => totalScore += p.viralityScore || 70);
    const avgVirality = publishedPosts.length ? Math.round(totalScore / publishedPosts.length) : 74;

    // Build timeline for the last 7 days
    const metricsOverTime: EngagementMetric[] = [];
    const baseFollowers = 15200;
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      
      const multiplier = 1 + (Math.sin(i * 1.2) * 0.15) + (i === 1 ? 0.35 : 0); // Spikes on dynamic days
      metricsOverTime.push({
        date: dateStr,
        reach: Math.round(4500 * multiplier),
        likes: Math.round(380 * multiplier),
        comments: Math.round(42 * multiplier),
        shares: Math.round(28 * multiplier),
        followers: Math.round(baseFollowers + (120 * (6 - i) * multiplier)),
        engagementRate: parseFloat((5.4 * multiplier).toFixed(1))
      });
    }

    const platformMetrics: PlatformMetric[] = [
      { platform: 'facebook', reach: 8900, engagement: 420, postsCount: posts.filter(p => p.platforms.includes('facebook')).length },
      { platform: 'instagram', reach: 18500, engagement: 1480, postsCount: posts.filter(p => p.platforms.includes('instagram')).length },
      { platform: 'threads', reach: 2100, engagement: 180, postsCount: posts.filter(p => p.platforms.includes('threads')).length },
      { platform: 'linkedin', reach: 14200, engagement: 950, postsCount: posts.filter(p => p.platforms.includes('linkedin')).length },
      { platform: 'pinterest', reach: 3500, engagement: 110, postsCount: posts.filter(p => p.platforms.includes('pinterest')).length },
      { platform: 'twitter', reach: 9800, engagement: 610, postsCount: posts.filter(p => p.platforms.includes('twitter')).length },
    ];

    return {
      businessId,
      period: 'Last 7 Days',
      metricsOverTime,
      platformMetrics,
      totalReach: metricsOverTime.reduce((acc, m) => acc + m.reach, 0),
      totalEngagementRate: parseFloat((metricsOverTime.reduce((acc, m) => acc + m.engagementRate, 0) / metricsOverTime.length).toFixed(1)),
      followerGrowthPercent: 4.8,
      bestTimeToPost: 'Tuesday & Thursday at 10:15 AM (EST)'
    };
  }
}
