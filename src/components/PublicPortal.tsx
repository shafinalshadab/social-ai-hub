/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Sparkles, Globe, Heart, Shield, Award, Users, ArrowRight, Zap, CheckCircle2, 
  DollarSign, Calculator, ChevronRight, HelpCircle, ShoppingBag, CreditCard, 
  Check, Percent, Mail, Star, Building, Lock, RefreshCcw
} from 'lucide-react';
import { Business } from '../types';

interface PublicPortalProps {
  currentBusiness: Business | null;
  onPurchaseSuccess: () => void;
  onEnterWorkspace: () => void;
}

export default function PublicPortal({ currentBusiness, onPurchaseSuccess, onEnterWorkspace }: PublicPortalProps) {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');
  
  // Custom calculator state
  const [customSeats, setCustomSeats] = useState(5);
  const [customCredits, setCustomCredits] = useState(2500);
  const [customSLA, setCustomSLA] = useState(false);

  // Checkout modal state
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState<'STARTER' | 'BUSINESS' | 'AGENCY' | 'ENTERPRISE'>('BUSINESS');
  const [checkoutPrice, setCheckoutPrice] = useState(149);
  const [checkoutCredits, setCheckoutCredits] = useState(1000);

  // Form inputs
  const [companyName, setCompanyName] = useState(currentBusiness?.name || '');
  const [email, setEmail] = useState('sashadab06@gmail.com');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCVC, setCardCVC] = useState('321');
  const [promoCode, setPromoCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [promoSuccess, setPromoSuccess] = useState<string | null>(null);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [purchaseStep, setPurchaseStep] = useState<'form' | 'success'>('form');
  const [purchasedInvoiceId, setPurchasedInvoiceId] = useState('');

  // Active Interactive Tab for Features Showcase
  const [activeFeatureTab, setActiveFeatureTab] = useState<'studio' | 'calendar' | 'graph' | 'approvals'>('studio');

  const basePlans = {
    STARTER: { name: 'Starter Plan', monthly: 49, yearly: 39, credits: 200, features: ['2 Connected Feeds', 'AI Post Generation', 'Simple Calendar', 'Standard Analytics'] },
    BUSINESS: { name: 'Business Plan', monthly: 149, yearly: 119, credits: 1000, features: ['6 Connected Connected Feeds', 'Full Brand Kit matching', 'Team Approvals', 'Advanced PDF Reporting'] },
    AGENCY: { name: 'Agency Plan', monthly: 499, yearly: 399, credits: 5000, features: ['Unlimited Connected Feeds', 'Multi-tenant Workspaces', 'White-labeling', 'Dedicated AI workers'] },
    ENTERPRISE: { name: 'Enterprise Contract', monthly: 1200, yearly: 960, credits: 25000, features: ['Custom Integrations', 'Unlimited Workspaces', '24/7 Priority SLA', 'Dedicated Account Executive'] }
  };

  const handleOpenCheckout = (planKey: 'STARTER' | 'BUSINESS' | 'AGENCY' | 'ENTERPRISE') => {
    const plan = basePlans[planKey];
    const price = billingPeriod === 'monthly' ? plan.monthly : plan.yearly;
    setCheckoutPlan(planKey);
    setCheckoutPrice(price);
    setCheckoutCredits(plan.credits);
    setCompanyName(currentBusiness?.name || '');
    setPurchaseStep('form');
    setShowCheckoutModal(true);
  };

  const applyPromoCode = () => {
    setPromoError(null);
    setPromoSuccess(null);
    const code = promoCode.trim().toUpperCase();
    if (code === 'STUDIO30') {
      setDiscountPercent(30);
      setPromoSuccess('Promo code "STUDIO30" applied! 30% recurring discount active.');
    } else if (code === 'WELCOME50') {
      setDiscountPercent(50);
      setPromoSuccess('Promo code "WELCOME50" applied! 50% discount on your first month.');
    } else if (code) {
      setPromoError('Invalid coupon code. Try entering "STUDIO30" or "WELCOME50".');
      setDiscountPercent(0);
    }
  };

  const executeSaaSPurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) {
      alert('Please enter your business organization name.');
      return;
    }
    setIsSubmitting(true);
    
    const finalPrice = Math.round(checkoutPrice * (1 - discountPercent / 100));
    const randomInv = `INV-2026-${Math.floor(100 + Math.random() * 900)}`;

    try {
      // Direct REST API POST back to the full-stack server
      const res = await fetch('/api/business', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: companyName.trim(),
          plan: checkoutPlan,
          billingPeriod: billingPeriod.toUpperCase(),
          creditsTotal: checkoutCredits,
          creditsUsed: 0,
          customPricingActive: discountPercent > 0 || checkoutPlan === 'ENTERPRISE',
          priceOverride: finalPrice,
          customPricingNotes: discountPercent > 0 
            ? `Customer purchased via Public Portal checkout using promotion discount (${discountPercent}% off).` 
            : undefined
        })
      });

      if (res.ok) {
        setPurchasedInvoiceId(randomInv);
        setPurchaseStep('success');
        onPurchaseSuccess();
      } else {
        alert('Could not synchronize multi-tenant transaction.');
      }
    } catch (err) {
      console.error(err);
      alert('Error recording SaaS subscription purchase.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Dynamic cost calculator calculations
  const calculateCustomPrice = () => {
    const seatCost = customSeats * 15;
    const creditCost = (customCredits / 100) * 1.5;
    const slaCost = customSLA ? 100 : 0;
    const baseSum = seatCost + creditCost + slaCost;
    return billingPeriod === 'monthly' ? Math.round(baseSum) : Math.round(baseSum * 0.8);
  };

  const handleBuyCustomCalculatorPlan = () => {
    const finalPrice = calculateCustomPrice();
    setCheckoutPlan('ENTERPRISE');
    setCheckoutPrice(finalPrice);
    setCheckoutCredits(customCredits);
    setCompanyName(currentBusiness?.name || '');
    setPurchaseStep('form');
    setShowCheckoutModal(true);
  };

  return (
    <div className="space-y-16 py-4 animate-in fade-in duration-500">
      
      {/* 1. HERO BANNED SECTION */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-950 text-white p-8 md:p-14 border border-white/5 shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl -z-10" />
        
        <div className="max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-indigo-400 text-xs font-semibold border border-white/10">
            <Sparkles className="w-3.5 h-3.5" /> Next-Generation SaaS Platform
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight font-display leading-tight text-slate-50">
            Automate Social Media <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-blue-400 to-emerald-400">
              With Deep Creative AI
            </span>
          </h1>

          <p className="text-md md:text-lg text-slate-400 leading-relaxed max-w-2xl">
            Social AI Hub is an enterprise-grade SaaS designed for modern social media teams, creators, and digital agencies. Synthesize captivating post copy, analyze images on the fly, auto-schedule editorial pipelines, and streamline workflow approvals.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button
              onClick={() => {
                const element = document.getElementById('pricing-plans');
                element?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all hover:scale-[1.02]"
            >
              <ShoppingBag className="w-4 h-4" /> Explore SaaS Plans
            </button>
            <button
              onClick={onEnterWorkspace}
              className="px-6 py-3.5 bg-slate-900 border border-white/10 hover:bg-slate-850 text-slate-200 font-semibold rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              Enter Client Dashboard <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Floating statistics cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12 pt-10 border-t border-white/10">
          <div>
            <div className="text-2xl md:text-3xl font-extrabold text-white font-mono">1.2M+</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Captions Drafted by AI</div>
          </div>
          <div>
            <div className="text-2xl md:text-3xl font-extrabold text-emerald-400 font-mono">99.98%</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Graph API Integration Uptime</div>
          </div>
          <div>
            <div className="text-2xl md:text-3xl font-extrabold text-indigo-400 font-mono">15,000+</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Connected Official Handles</div>
          </div>
          <div>
            <div className="text-2xl md:text-3xl font-extrabold text-amber-400 font-mono">$12.5M</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Total Venture Capital Raised</div>
          </div>
        </div>
      </section>

      {/* 2. CORPORATE OVERVIEW / "ABOUT THE COMPANY" */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        <div className="lg:col-span-1 space-y-4">
          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider block">Who We Are</span>
          <h2 className="text-2xl md:text-3xl font-bold font-display text-slate-850 tracking-tight">
            About Social AI Hub Inc.
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Founded in early 2026, Social AI Hub was established with a singular objective: to dismantle the friction points of modern corporate brand publishing. We believe content creators deserve intelligent drafting companions, while social media managers require bulletproof approval guardrails.
          </p>
          
          <div className="p-4 bg-slate-50 border border-slate-200/60 rounded-2xl flex items-start gap-3">
            <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl mt-0.5">
              <Shield className="w-4 h-4" />
            </span>
            <div>
              <div className="text-xs font-bold text-slate-800">Compliance & Security First</div>
              <p className="text-[11px] text-slate-500 mt-0.5">Every connection sandbox employs bank-grade OAuth credential handling with fully-auditable platform logs.</p>
            </div>
          </div>
        </div>

        {/* Corporate core team cards */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-800 tracking-wider uppercase flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-500" /> Our Founders & Leadership Team
            </h3>
            <span className="text-[10px] text-slate-400">Based out of San Francisco, CA</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-3">
              <img 
                src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=120&h=120&q=80" 
                alt="Alexander Mercer" 
                className="w-full h-32 object-cover rounded-xl border border-slate-200 shadow-sm"
              />
              <div>
                <div className="text-xs font-bold text-slate-800">Alexander Mercer</div>
                <div className="text-[10px] text-indigo-600 font-semibold">Chief Executive Officer</div>
                <p className="text-[10px] text-slate-400 mt-1">Former VP of Product at Buffer, passionate about multi-tenant workflow scaling.</p>
              </div>
            </div>

            <div className="space-y-3">
              <img 
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&h=120&q=80" 
                alt="Marcus Chen" 
                className="w-full h-32 object-cover rounded-xl border border-slate-200 shadow-sm"
              />
              <div>
                <div className="text-xs font-bold text-slate-800">Marcus Chen</div>
                <div className="text-[10px] text-indigo-600 font-semibold">Chief of AI Research</div>
                <p className="text-[10px] text-slate-400 mt-1">Socio-linguistic model researcher with 8+ years refining Gemini copywriting agent frameworks.</p>
              </div>
            </div>

            <div className="space-y-3">
              <img 
                src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&h=120&q=80" 
                alt="Elena Rostova" 
                className="w-full h-32 object-cover rounded-xl border border-slate-200 shadow-sm"
              />
              <div>
                <div className="text-xs font-bold text-slate-800">Elena Rostova</div>
                <div className="text-[10px] text-indigo-600 font-semibold">Head of Customer Delight</div>
                <p className="text-[10px] text-slate-400 mt-1">Dedicated to onboarding agency clients with flawless brand voice customization.</p>
              </div>
            </div>
          </div>
        </div>

      </section>

      {/* 3. INTERACTIVE SaaS SUITE SHOWCASE */}
      <section className="space-y-6">
        <div className="text-center space-y-2">
          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider block">Unified SaaS Solution</span>
          <h2 className="text-2xl md:text-3xl font-bold font-display text-slate-850 tracking-tight">Explore the SaaS Modules</h2>
          <p className="text-xs text-slate-500 max-w-xl mx-auto">One centralized subscription replaces four disconnected tools. See how our modules harmonize to elevate your marketing output.</p>
        </div>

        <div className="flex justify-center flex-wrap gap-2 pt-2">
          <button 
            onClick={() => setActiveFeatureTab('studio')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeFeatureTab === 'studio' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white border border-slate-200 hover:bg-slate-50 text-slate-600'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> AI Copywriter Studio
          </button>
          <button 
            onClick={() => setActiveFeatureTab('calendar')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeFeatureTab === 'calendar' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white border border-slate-200 hover:bg-slate-50 text-slate-600'
            }`}
          >
            <Zap className="w-3.5 h-3.5" /> Editorial Calendar
          </button>
          <button 
            onClick={() => setActiveFeatureTab('graph')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeFeatureTab === 'graph' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white border border-slate-200 hover:bg-slate-50 text-slate-600'
            }`}
          >
            <Globe className="w-3.5 h-3.5" /> Connected Graph API
          </button>
          <button 
            onClick={() => setActiveFeatureTab('approvals')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeFeatureTab === 'approvals' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white border border-slate-200 hover:bg-slate-50 text-slate-600'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> Approvals Board
          </button>
        </div>

        {/* Feature Tab Content cards */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-xs">
          {activeFeatureTab === 'studio' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center animate-in fade-in duration-200">
              <div className="space-y-4">
                <span className="p-2 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-lg text-xs font-bold inline-block">Module 01</span>
                <h3 className="text-xl font-bold font-display text-slate-850">Deep Copywriting & Image Synthesis</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Leverage our cutting-edge model pipeline. Upload assets directly, define custom target tones, and get instantly structured social copy fitted perfectly for LinkedIn, Instagram, or Facebook parameters.
                </p>
                <ul className="space-y-2">
                  {['Intelligent brand kit lookup and font/color pairings.', 'One-click hashtags and emoji layout structures.', 'Zero-latency visual analytics logs.'].map((f, i) => (
                    <li key={i} className="text-xs text-slate-600 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-slate-950 p-6 rounded-2xl border border-white/5 font-mono text-[10px] text-slate-300 space-y-3">
                <div className="text-indigo-400 font-bold"># AI Synthesis Request</div>
                <div className="text-slate-500">// Processing prompt with Acme brand tone guidelines</div>
                <div className="bg-white/5 p-3 rounded-lg border border-white/10 text-white italic">
                  "Ready to scale your microservices? Our direct Graph API integrations sync in real-time, reducing latency buffer to sub-10ms."
                </div>
                <div className="flex justify-between items-center text-[9px] text-slate-400 pt-2 border-t border-white/10">
                  <span>Tokens used: 384</span>
                  <span className="text-emerald-400">Response code: 200 OK</span>
                </div>
              </div>
            </div>
          )}

          {activeFeatureTab === 'calendar' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center animate-in fade-in duration-200">
              <div className="space-y-4">
                <span className="p-2 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-lg text-xs font-bold inline-block">Module 02</span>
                <h3 className="text-xl font-bold font-display text-slate-850">Visual Editorial Calendar</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Never miss a publication deadline. Plan campaigns across complex cross-network parameters using our high-density calendar grid. Easily visualize scheduled, drafted, and published campaign threads.
                </p>
                <ul className="space-y-2">
                  {['Drag-and-drop rescheduling workflows.', 'Filter posts by specific connected brand handle.', 'Instant publication triggers in one-click.'].map((f, i) => (
                    <li key={i} className="text-xs text-slate-600 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50 grid grid-cols-3 gap-2">
                {['Mon 12', 'Tue 13', 'Wed 14'].map((day, dIdx) => (
                  <div key={dIdx} className="bg-white p-3 rounded-lg border border-slate-200/60 min-h-24 flex flex-col justify-between">
                    <span className="text-[9px] font-bold text-slate-400">{day}</span>
                    <div className="p-1.5 bg-blue-50 border border-blue-100 rounded-md text-[8px] font-semibold text-blue-700">
                      Campaign Launch
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeFeatureTab === 'graph' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center animate-in fade-in duration-200">
              <div className="space-y-4">
                <span className="p-2 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-lg text-xs font-bold inline-block">Module 03</span>
                <h3 className="text-xl font-bold font-display text-slate-850">Connected Graph Channel APIs</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Authorize channels securely using modern credentials. Clicking on any connected channel routes you instantly to live pages on Facebook, Instagram, LinkedIn, or Pinterest to check audience comments.
                </p>
                <ul className="space-y-2">
                  {['Interactive redirection hyperlinks for direct monitoring.', 'Sandboxed token refresh checks.', 'No custom coding or API registrations required.'].map((f, i) => (
                    <li key={i} className="text-xs text-slate-600 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between p-2.5 bg-white border border-slate-200 rounded-lg text-xs">
                  <span className="font-bold text-slate-800">Facebook Integration</span>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">ACTIVE</span>
                </div>
                <div className="flex items-center justify-between p-2.5 bg-white border border-slate-200 rounded-lg text-xs">
                  <span className="font-bold text-slate-800">Instagram Professional</span>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">ACTIVE</span>
                </div>
              </div>
            </div>
          )}

          {activeFeatureTab === 'approvals' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center animate-in fade-in duration-200">
              <div className="space-y-4">
                <span className="p-2 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-lg text-xs font-bold inline-block">Module 04</span>
                <h3 className="text-xl font-bold font-display text-slate-850">Pending Approvals Board</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Bridge content creators and campaign managers. Creators can draft copy, upload assets, and hit submit. Workspace managers review requests, return items with specific edit guidelines, or approve and schedule with ease.
                </p>
                <ul className="space-y-2">
                  {['In-place live copy editors.', 'Specific feedback logging with author notification flags.', 'Auditable compliance tracking.'].map((f, i) => (
                    <li key={i} className="text-xs text-slate-600 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-white p-4 border border-slate-200 rounded-2xl space-y-2 shadow-xs">
                <div className="text-[10px] font-bold text-slate-400">PENDING REVIEW</div>
                <p className="text-xs font-semibold text-slate-800">"Acme Autumn Promo campaign copy draft."</p>
                <div className="flex gap-1.5 justify-end">
                  <span className="px-2 py-1 bg-red-50 text-red-700 text-[9px] font-bold rounded-lg border border-red-100">Reject</span>
                  <span className="px-2 py-1 bg-emerald-50 text-emerald-700 text-[9px] font-bold rounded-lg border border-emerald-100">Approve</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. SAAS PRICING AND VALUE MATRIX */}
      <section id="pricing-plans" className="space-y-8">
        <div className="text-center space-y-2">
          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider block">Pricing Models</span>
          <h2 className="text-2xl md:text-3xl font-bold font-display text-slate-850 tracking-tight">Flexible Multitenant Plans</h2>
          <p className="text-xs text-slate-500 max-w-xl mx-auto">Select a subscription tier to activate sandbox accounts instantly. Cancel or upgrade anytime inside your client dashboard.</p>
          
          <div className="flex items-center justify-center gap-2 pt-4">
            <span className={`text-xs font-semibold ${billingPeriod === 'monthly' ? 'text-slate-800 font-bold' : 'text-slate-400'}`}>Monthly Billing</span>
            <button 
              onClick={() => setBillingPeriod(billingPeriod === 'monthly' ? 'yearly' : 'monthly')}
              className="w-10 h-6 bg-indigo-600 rounded-full p-0.5 transition-all relative cursor-pointer"
            >
              <div className={`w-5 h-5 bg-white rounded-full transition-transform ${billingPeriod === 'yearly' ? 'translate-x-4' : ''}`} />
            </button>
            <span className={`text-xs font-semibold flex items-center gap-1 ${billingPeriod === 'yearly' ? 'text-slate-800 font-bold' : 'text-slate-400'}`}>
              Yearly (Save 20%) <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-md font-bold">Deal</span>
            </span>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {(Object.keys(basePlans) as Array<keyof typeof basePlans>).map((key) => {
            const plan = basePlans[key];
            const price = billingPeriod === 'monthly' ? plan.monthly : plan.yearly;
            const isCurrent = currentBusiness?.plan === key;

            return (
              <div 
                key={key} 
                className={`bg-white border rounded-3xl p-6 flex flex-col justify-between h-[420px] transition-all relative ${
                  key === 'BUSINESS' ? 'border-indigo-600 ring-4 ring-indigo-50 shadow-md scale-102 z-10' : 'border-slate-200'
                }`}
              >
                {key === 'BUSINESS' && (
                  <span className="absolute -top-3 left-6 bg-indigo-600 text-white text-[9px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide">
                    Best Value
                  </span>
                )}
                {isCurrent && (
                  <span className="absolute -top-3 right-6 bg-emerald-600 text-white text-[9px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide">
                    Active Plan
                  </span>
                )}

                <div className="space-y-4">
                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">{key} TIER</h3>
                    <h4 className="text-lg font-bold text-slate-800 mt-1">{plan.name}</h4>
                  </div>

                  <div className="flex items-baseline gap-1 pt-2 border-t border-slate-50">
                    <span className="text-3xl font-extrabold text-slate-900 font-display">${price}</span>
                    <span className="text-slate-400 text-xs">/ mo</span>
                  </div>

                  <p className="text-[10px] text-slate-500">Includes {plan.credits} AI credits monthly quota.</p>

                  <ul className="space-y-2 pt-2">
                    {plan.features.map((feat, idx) => (
                      <li key={idx} className="text-xs text-slate-500 flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                        <span className="truncate">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => handleOpenCheckout(key)}
                  className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    key === 'BUSINESS' 
                      ? 'bg-indigo-600 hover:bg-indigo-700 text-white' 
                      : 'bg-slate-900 hover:bg-slate-850 text-white'
                  }`}
                >
                  Purchase {plan.name.split(' ')[0]}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. INTERACTIVE SaaS COST CALCULATOR */}
      <section className="bg-slate-50 rounded-3xl border border-slate-200 p-6 md:p-10 space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <h3 className="text-xs font-bold text-indigo-600 uppercase tracking-wider flex items-center gap-1.5">
              <Calculator className="w-4 h-4" /> Customized Value Planner
            </h3>
            <h4 className="text-xl font-bold font-display text-slate-850">Interactive Enterprise Calculator</h4>
            <p className="text-xs text-slate-500">Configure exact quotas, seat licenses, and custom SLAs for volume discounts.</p>
          </div>

          <div className="bg-indigo-600/10 text-indigo-700 font-bold text-sm px-4 py-2 rounded-xl">
            Contract Rate: ${calculateCustomPrice()} / mo
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
          
          <div className="space-y-4">
            <div className="flex justify-between">
              <label className="text-xs font-bold text-slate-700 uppercase">Team Seat Licenses</label>
              <span className="text-xs font-mono font-bold text-indigo-600">{customSeats} Members</span>
            </div>
            <input 
              type="range"
              min="1"
              max="50"
              value={customSeats}
              onChange={(e) => setCustomSeats(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
            <p className="text-[10px] text-slate-400">$15 / seat monthly charge base rate.</p>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between">
              <label className="text-xs font-bold text-slate-700 uppercase">Monthly AI Generation Credits</label>
              <span className="text-xs font-mono font-bold text-indigo-600">{customCredits} CR</span>
            </div>
            <input 
              type="range"
              min="100"
              max="50000"
              step="100"
              value={customCredits}
              onChange={(e) => setCustomCredits(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
            <p className="text-[10px] text-slate-400">Allocated toward caption drafts & visual kits.</p>
          </div>

          <div className="space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox"
                  checked={customSLA}
                  onChange={(e) => setCustomSLA(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-indigo-500 border-slate-200"
                />
                <span className="text-xs font-bold text-slate-700 uppercase">24/7 Priority SLA support</span>
              </label>
              <p className="text-[10px] text-slate-400">Guaranteed sub-1 hour priority engineer responses ($100 override charge).</p>
            </div>

            <button
              onClick={handleBuyCustomCalculatorPlan}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              Configure & Purchase Custom SaaS <ChevronRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      </section>

      {/* 6. IMMERSIVE SANDBOX STRIPE-LIKE CHECKOUT MODAL */}
      {showCheckoutModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-xl w-full overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
            
            {/* Header */}
            <div className="bg-slate-950 text-white p-6 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-indigo-500/15 text-indigo-400 rounded-lg border border-indigo-500/20">
                  <CreditCard className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold">Secure SaaS Checkout Gateway</h3>
                  <p className="text-[10px] text-slate-400">Fully compliant sandbox multi-tenant billing protocol</p>
                </div>
              </div>
              
              <button 
                onClick={() => setShowCheckoutModal(false)}
                className="text-slate-400 hover:text-white text-xs font-bold border border-white/10 rounded-lg px-2 py-1"
              >
                Cancel
              </button>
            </div>

            {purchaseStep === 'form' ? (
              <form onSubmit={executeSaaSPurchase} className="p-6 space-y-6">
                
                {/* Order Summary banner */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex justify-between items-center text-xs">
                  <div>
                    <div className="font-bold text-slate-800">
                      {basePlans[checkoutPlan]?.name || 'Custom Plan'} ({billingPeriod})
                    </div>
                    <div className="text-[10px] text-slate-500">Allocated Quota: {checkoutCredits} AI Credits</div>
                  </div>
                  <div className="text-right">
                    {discountPercent > 0 && (
                      <div className="text-[10px] text-slate-400 line-through font-mono">${checkoutPrice}</div>
                    )}
                    <div className="font-extrabold text-slate-900 font-mono text-sm">
                      ${Math.round(checkoutPrice * (1 - discountPercent / 100))} / mo
                    </div>
                  </div>
                </div>

                {/* Left/Right Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Account detail form */}
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">01. Organization Settings</h4>
                    
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-600 uppercase">Acme Team Workspace Name</label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5">
                          <Building className="w-3.5 h-3.5 text-slate-400" />
                        </span>
                        <input
                          type="text"
                          required
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          placeholder="e.g. Acme Agency LLC"
                          className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:border-indigo-400"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-600 uppercase">Billing Email Address</label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                        </span>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="e.g. billing@acme.com"
                          className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:border-indigo-400"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Payment Simulator */}
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                      <span>02. Payment Card Simulator</span>
                      <span className="text-[9px] text-emerald-600 font-bold flex items-center gap-0.5">
                        <Lock className="w-2.5 h-2.5" /> Secure SSL
                      </span>
                    </h4>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-600 uppercase">Card Number</label>
                      <input
                        type="text"
                        required
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:border-indigo-400 font-mono"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-600 uppercase">Expiry</label>
                        <input
                          type="text"
                          required
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:border-indigo-400 font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-600 uppercase">CVC</label>
                        <input
                          type="text"
                          required
                          value={cardCVC}
                          onChange={(e) => setCardCVC(e.target.value)}
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:border-indigo-400 font-mono"
                        />
                      </div>
                    </div>
                  </div>

                </div>

                {/* Promo Code applicator */}
                <div className="pt-4 border-t border-slate-100 space-y-2">
                  <label className="text-[10px] font-bold text-slate-600 uppercase">Have a Coupon?</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="Try: STUDIO30 (30% off recurring)"
                      className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:border-indigo-400 font-mono"
                    />
                    <button
                      type="button"
                      onClick={applyPromoCode}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold"
                    >
                      Apply
                    </button>
                  </div>
                  {promoError && <p className="text-[10px] font-bold text-red-600">{promoError}</p>}
                  {promoSuccess && <p className="text-[10px] font-bold text-emerald-600 flex items-center gap-0.5"><Percent className="w-3 h-3" /> {promoSuccess}</p>}
                </div>

                {/* Checkout CTA */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div className="text-left">
                    <div className="text-[10px] text-slate-400 uppercase font-bold">Total charged today</div>
                    <div className="text-lg font-extrabold text-slate-900 font-mono">
                      ${Math.round(checkoutPrice * (1 - discountPercent / 100))}
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCcw className="w-3.5 h-3.5 animate-spin" /> Transacting ...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Authorize Sandbox Charge
                      </>
                    )}
                  </button>
                </div>

              </form>
            ) : (
              /* Success screen receipt */
              <div className="p-8 text-center space-y-6">
                <div className="w-16 h-16 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-full flex items-center justify-center mx-auto shadow-md">
                  <Check className="w-8 h-8 stroke-[3]" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-slate-800">SaaS Plan Purchase Successful!</h3>
                  <p className="text-xs text-slate-500">
                    Your multi-tenant workspace credentials have been synchronized successfully. Order confirmation details have been posted below.
                  </p>
                </div>

                {/* Invoice slip */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 text-left font-mono text-[11px] text-slate-600 space-y-2 max-w-xs mx-auto">
                  <div className="font-bold text-slate-800 border-b border-slate-200 pb-1.5 flex justify-between">
                    <span>SOCIAL AI HUB INC</span>
                    <span>RECEIPT</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Invoice ID:</span>
                    <span className="font-bold text-slate-800">{purchasedInvoiceId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>SaaS Tier:</span>
                    <span className="font-bold uppercase text-slate-800">{checkoutPlan}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Monthly Rate:</span>
                    <span className="font-bold text-slate-800">${Math.round(checkoutPrice * (1 - discountPercent / 100))}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Quota Allotted:</span>
                    <span className="font-bold text-indigo-600">{checkoutCredits} credits</span>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-slate-200 pt-1.5 font-bold text-slate-800 text-xs">
                    <span>Status:</span>
                    <span className="text-emerald-600">PAID</span>
                  </div>
                </div>

                <div className="flex gap-2 justify-center pt-2">
                  <button
                    onClick={() => {
                      setShowCheckoutModal(false);
                      onEnterWorkspace();
                    }}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Enter Fully-Unlocked Workspace Dashboard
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
