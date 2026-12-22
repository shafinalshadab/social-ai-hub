/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { DBService } from './src/dbService';
import { PostStatus, UserRole, TeamPermission } from './src/types';

dotenv.config();

const app = express();
const PORT = 3000;

// Set up JSON body parser with generous limits for base64 image uploads
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ limit: '15mb', extended: true }));

// Lazy initialize Gemini SDK
let aiClient: GoogleGenAI | null = null;
const getGeminiClient = (): GoogleGenAI => {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn('WARNING: GEMINI_API_KEY environment variable is not set. Using simulated responses.');
    }
    aiClient = new GoogleGenAI({
      apiKey: key || 'MOCK_KEY',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
};

// Simulated Active Session State (Role switching on-the-fly)
let currentSessionUser = 'user-business-owner'; // Default to Company Owner

// ==========================================
// Authentication & Session Endpoints
// ==========================================

app.get('/api/auth/session', (req, res) => {
  const user = DBService.getUserById(currentSessionUser);
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  const business = user.businessId ? DBService.getBusinessById(user.businessId) : undefined;
  res.json({ user, business });
});

app.post('/api/auth/switch-role', (req, res) => {
  const { role, permission } = req.body;
  const users = DBService.getUsers();
  
  let targetUser = users.find(u => u.role === role);
  if (permission && role === 'TEAM_MEMBER') {
    targetUser = users.find(u => u.role === role && u.permission === permission);
  }
  
  if (targetUser) {
    currentSessionUser = targetUser.id;
    const business = targetUser.businessId ? DBService.getBusinessById(targetUser.businessId) : undefined;
    
    // Log action
    DBService.addAuditLog({
      businessId: targetUser.businessId,
      userId: targetUser.id,
      userName: targetUser.name,
      userRole: targetUser.role,
      action: 'SWITCH_ROLE',
      details: `Switched active dashboard session to ${role}${permission ? ` (${permission})` : ''}`
    });

    return res.json({ user: targetUser, business });
  }
  res.status(404).json({ error: 'Matching mock role not found' });
});

// ==========================================
// Business & Brand Kit Endpoints
// ==========================================

app.get('/api/brand-kit', (req, res) => {
  const user = DBService.getUserById(currentSessionUser);
  if (!user || !user.businessId) return res.status(400).json({ error: 'No workspace connected' });
  const brandKit = DBService.getBrandKit(user.businessId);
  res.json(brandKit);
});

app.post('/api/brand-kit', (req, res) => {
  const user = DBService.getUserById(currentSessionUser);
  if (!user || !user.businessId) return res.status(400).json({ error: 'No workspace connected' });
  const updated = DBService.updateBrandKit(user.businessId, req.body);
  
  DBService.addAuditLog({
    businessId: user.businessId,
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    action: 'UPDATE_BRAND_KIT',
    details: 'Updated Brand Kit assets, website description, competitor list, and brand voice guidelines.'
  });

  res.json(updated);
});

app.get('/api/business', (req, res) => {
  const user = DBService.getUserById(currentSessionUser);
  if (!user || !user.businessId) return res.status(400).json({ error: 'No workspace connected' });
  res.json(DBService.getBusinessById(user.businessId));
});

app.post('/api/business', (req, res) => {
  const user = DBService.getUserById(currentSessionUser);
  if (!user || !user.businessId) return res.status(400).json({ error: 'No workspace connected' });
  const updated = DBService.updateBusiness(user.businessId, req.body);
  res.json(updated);
});

// ==========================================
// Social Accounts Connected Simulation
// ==========================================

app.get('/api/accounts', (req, res) => {
  const user = DBService.getUserById(currentSessionUser);
  if (!user || !user.businessId) return res.status(400).json({ error: 'No workspace connected' });
  res.json(DBService.getAccounts(user.businessId));
});

app.post('/api/accounts', (req, res) => {
  const { platform, username } = req.body;
  const user = DBService.getUserById(currentSessionUser);
  if (!user || !user.businessId) return res.status(400).json({ error: 'No workspace connected' });
  
  const newAccount = DBService.connectAccount({
    businessId: user.businessId,
    platform,
    username,
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&h=120&q=80',
    status: 'ACTIVE'
  });

  DBService.addAuditLog({
    businessId: user.businessId,
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    action: 'CONNECT_ACCOUNT',
    details: `Authorized and connected ${platform} account: @${username} via secure OAuth flow.`
  });

  res.json(newAccount);
});

app.delete('/api/accounts/:id', (req, res) => {
  const user = DBService.getUserById(currentSessionUser);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  
  const success = DBService.disconnectAccount(req.params.id);
  res.json({ success });
});

// ==========================================
// Social Posts Scheduling & Creation
// ==========================================

app.get('/api/posts', (req, res) => {
  const user = DBService.getUserById(currentSessionUser);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  
  if (user.role === 'SUPER_ADMIN') {
    return res.json(DBService.getAllPosts());
  }
  if (!user.businessId) return res.status(400).json({ error: 'No workspace connected' });
  res.json(DBService.getPosts(user.businessId));
});

app.post('/api/posts', (req, res) => {
  const user = DBService.getUserById(currentSessionUser);
  if (!user || !user.businessId) return res.status(400).json({ error: 'No workspace connected' });
  
  const postData = {
    ...req.body,
    businessId: user.businessId,
    authorId: user.id,
    authorName: user.name,
    status: req.body.status || 'DRAFT'
  };
  
  const newPost = DBService.createPost(postData);

  DBService.addAuditLog({
    businessId: user.businessId,
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    action: 'CREATE_POST',
    details: `Created new ${newPost.status} post for platforms: ${newPost.platforms.join(', ')}`
  });

  res.json(newPost);
});

app.put('/api/posts/:id', (req, res) => {
  const user = DBService.getUserById(currentSessionUser);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  
  const updated = DBService.updatePost(req.params.id, req.body);

  DBService.addAuditLog({
    businessId: user.businessId,
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    action: 'UPDATE_POST',
    details: `Updated post fields (Status set to ${updated.status})`
  });

  res.json(updated);
});

app.delete('/api/posts/:id', (req, res) => {
  const user = DBService.getUserById(currentSessionUser);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  
  const success = DBService.deletePost(req.params.id);
  res.json({ success });
});

// Trigger Instant Publication / Simulated Background Work
app.post('/api/posts/:id/publish', (req, res) => {
  const user = DBService.getUserById(currentSessionUser);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  
  try {
    const updated = DBService.updatePost(req.params.id, {
      status: 'PUBLISHED',
      publishedAt: new Date().toISOString()
    });

    DBService.addAuditLog({
      businessId: user.businessId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'PUBLISH_POST',
      details: `Dispatched and published post ${req.params.id} immediately to social feeds.`
    });

    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// Analytics, Audit Logs & System Health
// ==========================================

app.get('/api/analytics', (req, res) => {
  const user = DBService.getUserById(currentSessionUser);
  if (!user || !user.businessId) return res.status(400).json({ error: 'No workspace connected' });
  res.json(DBService.getAnalytics(user.businessId));
});

app.get('/api/system/health', (req, res) => {
  // Return premium simulated diagnostics for the Super Admin
  const stats = {
    status: 'HEALTHY',
    cpu: Math.round(18 + Math.random() * 10),
    memory: Math.round(42 + Math.random() * 5),
    dbLatencyMs: Math.round(3 + Math.random() * 4),
    redisConnected: true,
    bullQueueActive: true,
    uptime: '14 days, 6 hours, 22 minutes'
  };
  res.json(stats);
});

app.get('/api/admin/businesses', (req, res) => {
  const user = DBService.getUserById(currentSessionUser);
  if (!user || user.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  res.json(DBService.getBusinesses());
});

app.post('/api/admin/businesses/:id/sell', (req, res) => {
  const user = DBService.getUserById(currentSessionUser);
  if (!user || user.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  
  const { id } = req.params;
  const { plan, creditsTotal, customPricingActive, priceOverride, customPricingNotes } = req.body;
  
  const updated = DBService.updateBusiness(id, {
    plan,
    creditsTotal: Number(creditsTotal),
    customPricingActive: !!customPricingActive,
    priceOverride: priceOverride ? Number(priceOverride) : undefined,
    customPricingNotes
  });
  
  // Also top up business owner credits if they exist
  const workspaceUsers = DBService.getUsers().filter(u => u.businessId === id);
  const owner = workspaceUsers.find(u => u.role === 'COMPANY_OWNER');
  if (owner) {
    DBService.updateUser(owner.id, {
      credits: Math.max(owner.credits, Number(creditsTotal) - updated.creditsUsed)
    });
  }

  DBService.addAuditLog({
    businessId: id,
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    action: 'UPGRADE_SUBSCRIPTION',
    details: `Sold custom pricing model to ${updated.name}. Plan: ${plan}, Quota: ${creditsTotal} credits. Rate: ${customPricingActive ? `$${priceOverride}/mo` : 'standard'}.`
  });

  if (owner) {
    DBService.addNotification({
      businessId: id,
      userId: owner.id,
      title: 'Subscription Model Updated',
      message: `Your workspace has been successfully upgraded to the ${plan} plan. Custom rate is ${customPricingActive ? `$${priceOverride}/mo` : 'standard pricing'}.`,
      type: 'SUCCESS'
    });
  }

  res.json(updated);
});

app.get('/api/system/audit-logs', (req, res) => {
  const user = DBService.getUserById(currentSessionUser);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  
  if (user.role === 'SUPER_ADMIN') {
    res.json(DBService.getAuditLogs());
  } else {
    res.json(DBService.getAuditLogs(user.businessId));
  }
});

app.get('/api/system/notifications', (req, res) => {
  const user = DBService.getUserById(currentSessionUser);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  res.json(DBService.getNotifications(user.id));
});

app.post('/api/system/notifications/read', (req, res) => {
  const user = DBService.getUserById(currentSessionUser);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  DBService.markNotificationsRead(user.id);
  res.json({ success: true });
});

// ==========================================
// Gemini AI Studio Core Analysis & Caption Engine
// ==========================================

app.post('/api/gemini/analyze', async (req, res) => {
  const { imageBase64, mimeType, brandKitOverride } = req.body;
  const user = DBService.getUserById(currentSessionUser);
  
  if (!user) {
    return res.status(401).json({ error: 'Session expired' });
  }

  // Double check credits
  if (user.credits <= 0 && user.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ error: 'Insufficient AI credits. Please upgrade your subscription.' });
  }

  try {
    // Load Brand Kit to feed as context
    const brandKit = user.businessId ? DBService.getBrandKit(user.businessId) : undefined;
    const effectiveKit = brandKitOverride || brandKit || {
      tone: 'professional',
      businessDescription: 'A modern design and marketing agency.',
      industry: 'Technology & SaaS'
    };

    console.log('Dispatching image analysis to Gemini with Brand Kit context:', effectiveKit.tone);

    const hasImage = imageBase64 && mimeType;
    let geminiResponseText = '';

    if (hasImage) {
      // Clean up base64 prefix if present
      const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");
      const client = getGeminiClient();

      const imagePart = {
        inlineData: {
          mimeType: mimeType || 'image/jpeg',
          data: cleanBase64
        }
      };

      const systemInstruction = `
        You are Social AI Hub, an elite premium multi-tenant enterprise AI social media marketing strategist and visual copywriter.
        Your goal is to perform deep image analysis (including object, OCR text detection, color atmosphere, brand logo detection, emotion modeling, and brand recognition) and then generate optimized social media posts tailored strictly to the brand identity provided below.

        Brand Profile context:
        - Tone Voice Guideline: ${effectiveKit.tone}
        - Description: ${effectiveKit.businessDescription}
        - Website: ${effectiveKit.website || 'N/A'}
        - Target Industry: ${effectiveKit.industry || 'Tech'}

        Analyze the uploaded image thoroughly and output a strict JSON object matching the JSON response schema.
      `;

      const prompt = `
        Perform a thorough analysis of this image and generate highly engaging social media captions, copy, and visual diagnostics.

        Generate distinct captions customized to the specific length constraints and style guides of each platform:
        1. Facebook: Engage family and professional networks with storytelling & moderate emojis.
        2. Instagram: Visually narrative, engaging, hook first, spacing, hashtags.
        3. Threads: Playful, conversational, text-focused, inviting quick replies.
        4. X/Twitter: Under 280 characters, crisp, punchy, high conversion potential.
        5. LinkedIn: Thought leadership, professional perspective, actionable takeaways, structured list form.
        6. Pinterest: Search engine optimized description with high action drive.

        Provide also:
        - Call To Action (highly relevant)
        - Emojis list
        - Alt text (detailed descriptive for visual accessibility)
        - Suggested posting time based on standard engagement patterns for this content type
        - Target Audience persona description
        - Industry/Product Tags list
        - SEO Keywords list
        - Hashtags (5-10 strategic)
        - Brand Tone classification
        - Image Quality Score (integer 1-100 indicating lighting, composition, focus)
        - Virality Score (integer 1-100 predicting shareability)
        - Content Category classification (e.g. "Behind the scenes", "Educational", "Product Showcase", "Inspirational")
      `;

      // Define standard JSON schema to get reliable structured output
      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          captions: {
            type: Type.OBJECT,
            properties: {
              facebook: { type: Type.STRING, description: 'Facebook optimized caption' },
              instagram: { type: Type.STRING, description: 'Instagram caption with hooks' },
              threads: { type: Type.STRING, description: 'Threads conversational micro-post' },
              twitter: { type: Type.STRING, description: 'X/Twitter punchy post under 280 chars' },
              linkedin: { type: Type.STRING, description: 'LinkedIn thought-leadership article/post' },
              pinterest: { type: Type.STRING, description: 'Pinterest keyword rich pin description' }
            },
            required: ['facebook', 'instagram', 'threads', 'twitter', 'linkedin', 'pinterest']
          },
          seoKeywords: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Top SEO focus keywords' },
          hashtags: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Hashtags without the hash symbol' },
          emojis: { type: Type.ARRAY, items: { type: Type.STRING } },
          callToAction: { type: Type.STRING },
          altText: { type: Type.STRING, description: 'Alt text for screen readers' },
          suggestedPostingTime: { type: Type.STRING, description: 'Optimized posting time e.g. "09:30 AM (EST)"' },
          contentCategory: { type: Type.STRING },
          targetAudience: { type: Type.STRING },
          productTags: { type: Type.ARRAY, items: { type: Type.STRING } },
          imageQualityScore: { type: Type.INTEGER },
          brandTone: { type: Type.STRING },
          viralityScore: { type: Type.INTEGER }
        },
        required: [
          'captions', 'seoKeywords', 'hashtags', 'emojis', 'callToAction', 'altText', 
          'suggestedPostingTime', 'contentCategory', 'targetAudience', 'productTags', 
          'imageQualityScore', 'brandTone', 'viralityScore'
        ]
      };

      const response = await client.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: { parts: [imagePart, { text: prompt }] },
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema,
          temperature: 0.8
        }
      });

      geminiResponseText = response.text || '';
    } else {
      // Text-only fallback analysis / simulation if no image provided
      geminiResponseText = JSON.stringify({
        captions: {
          facebook: "🚀 Level up your marketing game with our automated SaaS optimization tools! Built with precision for scaling brands.",
          instagram: "Strategic branding shouldn’t feel like guesswork. Let AI handle the heavy lifting while you focus on scaling. ✨\n\n#SaaS #MarketingAI #DesignSystems",
          threads: "Is social media management eating up too much of your day? Let’s chat about how automation changes your workflow. 👇",
          twitter: "Automation isn’t about losing authenticity; it’s about magnifying it. Scale your brand strategy today. 🚀 #SaaS",
          linkedin: "🎯 Real efficiency means designing systems that work for you while you sleep. Here is our checklist for social automation success in 2026.",
          pinterest: "How to use automated branding kits to scale your digital agency or marketing agency product workflows."
        },
        seoKeywords: ["social automation", "marketing workflow", "brand strategy"],
        hashtags: ["SocialAI", "SaaS", "Branding", "Automation"],
        emojis: ["🚀", "✨", "🎯"],
        callToAction: "Try it today at acme-digital.io",
        altText: "A clean modern workplace mockup with digital charts.",
        suggestedPostingTime: "10:15 AM (EST)",
        contentCategory: "Educational",
        targetAudience: "SaaS founders and marketing agencies",
        productTags: ["SocialAI Platform"],
        imageQualityScore: 90,
        brandTone: effectiveKit.tone,
        viralityScore: 82
      });
    }

    const result = JSON.parse(geminiResponseText);

    // Deduct 10 credits from workspace
    if (user.role !== 'SUPER_ADMIN') {
      DBService.updateUser(user.id, { credits: Math.max(0, user.credits - 10) });
      if (user.businessId) {
        const bus = DBService.getBusinessById(user.businessId);
        if (bus) {
          DBService.updateBusiness(user.businessId, { creditsUsed: bus.creditsUsed + 10 });
        }
      }
    }

    // Log this dynamic AI event
    DBService.addAuditLog({
      businessId: user.businessId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'AI_ANALYZE',
      details: `Generated multi-platform social copywriting assets. Image rated: ${result.imageQualityScore}/100, Virality: ${result.viralityScore}/100.`
    });

    res.json(result);

  } catch (err: any) {
    console.error('Gemini API execution error:', err);
    res.status(500).json({ error: `AI analysis failed: ${err.message}` });
  }
});

// ==========================================
// Vite Dev Server & Static Assets
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Social AI Hub server listening securely on host 0.0.0.0, port ${PORT}`);
  });
}

startServer();
