/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  CreditCard, ShieldCheck, Tag, Gift, Copy, CheckCircle2, Ticket, 
  HelpCircle, DollarSign, Download, ExternalLink, Sparkles, AlertCircle
} from 'lucide-react';
import { Business } from '../types';

export default function BillingDash() {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');
  const [coupon, setCoupon] = useState('');
  const [discountApplied, setDiscountApplied] = useState<string | null>(null);
  const [referralCopied, setReferralCopied] = useState(false);
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchBusiness = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/business');
      if (res.ok) {
        const data = await res.json();
        setBusiness(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBusiness();
  }, []);

  const plans = [
    { key: 'STARTER', name: 'Starter Plan', price: billingPeriod === 'monthly' ? 49 : 39, credits: 200, features: ['2 Connected Feeds', 'AI Post Generation', 'Simple Calendar', 'Standard Analytics'] },
    { key: 'BUSINESS', name: 'Business Plan', price: billingPeriod === 'monthly' ? 149 : 119, credits: 1000, features: ['6 Connected Feeds', 'Full Brand Kit matching', 'Team Approvals', 'Advanced PDF Reporting'], badge: 'Most Popular' },
    { key: 'AGENCY', name: 'Agency Plan', price: billingPeriod === 'monthly' ? 499 : 399, credits: 5000, features: ['Unlimited Feeds', 'Multi-tenant Workspaces', 'White-labeling', 'Dedicated AI workers'] }
  ];

  const invoices = [
    { id: 'INV-2026-003', date: 'Jul 1, 2026', plan: `${business?.plan || 'Business'} Plan (${business?.billingPeriod || 'Monthly'})`, amount: business?.priceOverride || (business?.plan === 'BUSINESS' ? 149 : business?.plan === 'STARTER' ? 49 : 499), status: 'PAID' },
    { id: 'INV-2026-002', date: 'Jun 1, 2026', plan: 'Business Plan (Monthly)', amount: 149.00, status: 'PAID' },
    { id: 'INV-2026-001', date: 'May 1, 2026', plan: 'Business Plan (Monthly)', amount: 149.00, status: 'PAID' }
  ];

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (coupon.trim().toUpperCase() === 'STUDIO30') {
      setDiscountApplied('30% recurring discount applied successfully via "STUDIO30"!');
    } else {
      alert('Invalid coupon code. Try entering "STUDIO30" for testing.');
    }
  };

  const copyReferral = () => {
    navigator.clipboard.writeText('https://socialai.com/ref/acme-growth-2026');
    setReferralCopied(true);
    setTimeout(() => setReferralCopied(false), 3000);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold tracking-tight font-display text-slate-800">Billing & Subscriptions</h2>
        <p className="text-sm text-slate-500">Manage your subscription, view platform-administered overrides, apply promotional codes, and track dynamic invoices.</p>
      </div>

      {/* Admin Price Override Highlight */}
      {business?.customPricingActive && (
        <div className="p-4 bg-emerald-50 text-emerald-800 border border-emerald-200/60 rounded-2xl text-xs space-y-1.5 shadow-xs animate-in fade-in zoom-in-95">
          <div className="font-bold flex items-center gap-1.5 text-sm text-emerald-900">
            <ShieldCheck className="w-4 h-4 text-emerald-600 animate-pulse" /> Custom Negotiated Pricing Model Active
          </div>
          <p>
            Your workspace is enjoying a custom platform contract. Your tier is upgraded to <span className="font-bold">{business.plan}</span> at a contracted billing override of <span className="font-bold text-emerald-950 font-mono">${business.priceOverride}/month</span> (originally ${business.plan === 'BUSINESS' ? 149 : business.plan === 'AGENCY' ? 499 : business.plan === 'STARTER' ? 49 : 1200}).
          </p>
          {business.customPricingNotes && (
            <div className="mt-2 pl-3 border-l-2 border-emerald-400 italic text-emerald-700 text-[11px]">
              "{business.customPricingNotes}"
            </div>
          )}
        </div>
      )}

      {/* Quota overview */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl border border-white/5 space-y-4 shadow-sm">
        <div className="flex justify-between items-center">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">AI Generation Credits</span>
            <h3 className="text-2xl font-bold font-mono text-slate-50">
              {business ? (business.creditsTotal - business.creditsUsed) : 850} / {business?.creditsTotal || 1000} remaining
            </h3>
          </div>
          <span className="p-2 bg-indigo-500/15 text-indigo-400 rounded-xl">
            <Sparkles className="w-5 h-5" />
          </span>
        </div>
        
        <div className="space-y-1.5">
          <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
            <div 
              className="h-full bg-indigo-400 rounded-full transition-all duration-500" 
              style={{ width: `${business ? Math.min(100, ((business.creditsTotal - business.creditsUsed) / business.creditsTotal) * 100) : 85}%` }} 
            />
          </div>
          <div className="flex justify-between text-[10px] text-slate-400 font-medium">
            <span>Deducts 10 credits per high-fidelity image analysis & copywriting run</span>
            <span>Refreshes next billing cycle</span>
          </div>
        </div>
      </div>

      {/* Pricing Toggle & Plans */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-800 tracking-wide uppercase">Workspace Plan Matrix</h3>
            <p className="text-xs text-slate-500 mt-1">Change or upgrade your standard tiers inside the testing sandbox.</p>
          </div>

          <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
            <button 
              onClick={() => setBillingPeriod('monthly')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                billingPeriod === 'monthly' ? 'bg-white shadow-xs text-slate-800' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Monthly Billing
            </button>
            <button 
              onClick={() => setBillingPeriod('yearly')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                billingPeriod === 'yearly' ? 'bg-white shadow-xs text-slate-800' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Yearly (Save 20%)
            </button>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((p) => {
            const isCurrentPlan = business?.plan === p.key;
            return (
              <div 
                key={p.name}
                className={`p-6 rounded-2xl border flex flex-col justify-between h-96 relative transition-all ${
                  isCurrentPlan ? 'border-indigo-600 bg-indigo-50/10 shadow-xs ring-2 ring-indigo-100' : 'border-slate-200 bg-white'
                }`}
              >
                {isCurrentPlan && (
                  <span className="absolute -top-3 left-6 bg-indigo-600 text-white text-[9px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide">
                    Active Subscription
                  </span>
                )}
                {!isCurrentPlan && p.badge && (
                  <span className="absolute -top-3 left-6 bg-blue-600 text-white text-[9px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide">
                    {p.badge}
                  </span>
                )}

                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">{p.name}</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">{p.credits} AI Studio Credits / mo</p>
                  </div>

                  <div className="flex items-baseline gap-1 pt-2">
                    <span className="text-3xl font-extrabold font-display text-slate-900">
                      {isCurrentPlan && business.priceOverride ? `$${business.priceOverride}` : `$${p.price}`}
                    </span>
                    <span className="text-slate-400 text-xs font-semibold">/ mo</span>
                  </div>

                  <ul className="space-y-2 pt-2 border-t border-slate-50">
                    {p.features.map((f, i) => (
                      <li key={i} className="text-xs text-slate-500 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>

                <button 
                  onClick={async () => {
                    if (isCurrentPlan) return;
                    try {
                      const res = await fetch('/api/business', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          plan: p.key,
                          creditsTotal: p.credits,
                          customPricingActive: false, // Reset custom on manual change
                          priceOverride: undefined,
                          customPricingNotes: undefined
                        })
                      });
                      if (res.ok) {
                        alert(`Successfully changed workspace tier to ${p.name}!`);
                        fetchBusiness();
                      }
                    } catch (err) {
                      console.error(err);
                    }
                  }}
                  disabled={isCurrentPlan}
                  className={`w-full py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isCurrentPlan ? 'bg-indigo-600 text-white font-bold cursor-default' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {isCurrentPlan ? 'Current Active Plan' : 'Change Plan'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Promotion & Coupon System */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="text-sm font-semibold text-slate-800 tracking-wide uppercase flex items-center gap-1.5">
            <Ticket className="w-4 h-4 text-slate-500" /> Apply Coupon Code
          </h3>
          <p className="text-xs text-slate-500">Have a promotional coupon? Enter it here to claim recurring subscription discounts.</p>
          
          <form onSubmit={handleApplyCoupon} className="flex gap-2">
            <input 
              type="text"
              value={coupon}
              onChange={(e) => setCoupon(e.target.value)}
              placeholder="Try code: STUDIO30"
              className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:border-blue-400"
            />
            <button 
              type="submit"
              className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 cursor-pointer"
            >
              Apply
            </button>
          </form>

          {discountApplied && (
            <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-lg text-xs font-semibold">
              {discountApplied}
            </div>
          )}
        </div>

        {/* Referral System */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="text-sm font-semibold text-slate-800 tracking-wide uppercase flex items-center gap-1.5">
            <Gift className="w-4 h-4 text-slate-500" /> Affiliate Referral Network
          </h3>
          <p className="text-xs text-slate-500">Invite new brands. Earn <span className="font-bold text-emerald-600">20% recurring monthly payouts</span> for every referral who upgrades to a paid account!</p>
          
          <div className="flex gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200/50">
            <input 
              type="text"
              readOnly
              value="https://socialai.com/ref/acme-growth-2026"
              className="flex-1 bg-transparent text-xs text-slate-600 font-mono focus:outline-hidden"
            />
            <button 
              onClick={copyReferral}
              className="p-1.5 bg-white border border-slate-200 rounded-lg text-xs hover:bg-slate-50 text-slate-600 cursor-pointer"
              title="Copy referral link"
            >
              {referralCopied ? 'Copied!' : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

      </div>

      {/* Invoices List */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <h3 className="text-sm font-semibold text-slate-800 tracking-wide uppercase flex items-center gap-1.5">
          <CreditCard className="w-4 h-4 text-slate-500" /> Invoices & Receipts
        </h3>

        <div className="divide-y divide-slate-100">
          {invoices.map((inv) => (
            <div key={inv.id} className="py-3 flex items-center justify-between text-xs font-medium">
              <div className="space-y-1">
                <div className="font-bold text-slate-800">{inv.id}</div>
                <div className="text-[10px] text-slate-400">{inv.date} • {inv.plan}</div>
              </div>

              <div className="flex items-center gap-4">
                <span className="font-mono font-bold text-slate-800">${Number(inv.amount).toFixed(2)}</span>
                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-md text-[9px] font-bold">
                  {inv.status}
                </span>
                <button 
                  onClick={() => alert(`Downloading PDF copy of Invoice ${inv.id}`)}
                  className="p-1.5 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-600"
                  title="Download Invoice"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
