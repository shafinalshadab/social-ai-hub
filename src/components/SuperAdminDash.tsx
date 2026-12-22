/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, Server, Database, Activity, DollarSign, Users, Award, 
  Terminal, ShieldAlert, CheckCircle, Flame, RefreshCcw, Settings, LifeBuoy,
  BadgeAlert, Sparkles, Send, CheckSquare, Plus, ShoppingBag, Coins, TrendingUp
} from 'lucide-react';
import { AuditLog, SystemHealth, Business } from '../types';

interface SuperAdminDashProps {
  auditLogs: AuditLog[];
  onRefreshLogs: () => void;
}

export default function SuperAdminDash({ auditLogs, onRefreshLogs }: SuperAdminDashProps) {
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [loading, setLoading] = useState(false);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Form state for selling subscription models
  const [selectedBizId, setSelectedBizId] = useState('');
  const [targetPlan, setTargetPlan] = useState<'FREE' | 'STARTER' | 'BUSINESS' | 'AGENCY' | 'ENTERPRISE'>('BUSINESS');
  const [customCredits, setCustomCredits] = useState(1000);
  const [customPriceActive, setCustomPriceActive] = useState(false);
  const [priceOverride, setPriceOverride] = useState(149);
  const [pricingNotes, setPricingNotes] = useState('');
  
  // Sales feedback
  const [salesSuccessMessage, setSalesSuccessMessage] = useState<string | null>(null);
  const [salesError, setSalesError] = useState<string | null>(null);

  const fetchHealth = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/system/health');
      if (res.ok) {
        const data = await res.json();
        setHealth(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchBusinesses = async () => {
    try {
      const res = await fetch('/api/admin/businesses');
      if (res.ok) {
        const data = await res.json();
        setBusinesses(data);
        if (data.length > 0 && !selectedBizId) {
          setSelectedBizId(data[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to load businesses:', err);
    }
  };

  useEffect(() => {
    fetchHealth();
    fetchBusinesses();
  }, [refreshTrigger]);

  const handleSellSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    setSalesSuccessMessage(null);
    setSalesError(null);

    if (!selectedBizId) {
      setSalesError('Please select a business tenant workspace.');
      return;
    }

    try {
      const res = await fetch(`/api/admin/businesses/${selectedBizId}/sell`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan: targetPlan,
          creditsTotal: customCredits,
          customPricingActive: customPriceActive,
          priceOverride: customPriceActive ? priceOverride : undefined,
          customPricingNotes: pricingNotes.trim()
        })
      });

      if (res.ok) {
        const updated = await res.json();
        setSalesSuccessMessage(`Successfully sold subscription plan! Workspace ${updated.name} updated to ${targetPlan} with ${customCredits} credits.`);
        setPricingNotes('');
        setRefreshTrigger(prev => prev + 1);
        onRefreshLogs();
      } else {
        setSalesError('Failed to record custom subscription sales agreement.');
      }
    } catch (err: any) {
      setSalesError(`Error executing sale: ${err.message}`);
    }
  };

  // Mock system diagnostics 
  const errorLogs = [
    { source: 'Meta Graph Webhook', msg: 'OAuth token handshake expired for tenant. Prompting automatic background re-auth.', time: '10 mins ago' },
    { source: 'Gemini 3.5 Flash Proxy', msg: 'Rate limit buffer optimized; executing image analysis pipelines at 98.4% accuracy.', time: '1 hour ago' },
    { source: 'BullMQ Publisher', msg: 'Uptime Sweep: successfully compiled scheduled content publishing queue.', time: '1 hour ago' }
  ];

  return (
    <div className="space-y-6">
      
      {/* Admin Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <span className="p-2 bg-slate-950 text-indigo-400 rounded-xl">
            <ShieldCheck className="w-6 h-6" />
          </span>
          <div>
            <h2 className="text-xl font-semibold tracking-tight font-display text-slate-800">Super Admin Control Hub</h2>
            <p className="text-sm text-slate-500">Platform-wide multi-tenant registries, direct subscription sales, and real-time infrastructure telemetry.</p>
          </div>
        </div>

        <button 
          onClick={() => { fetchHealth(); fetchBusinesses(); onRefreshLogs(); }}
          disabled={loading}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <RefreshCcw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Force Telemetry Poll
        </button>
      </div>

      {/* Infrastructure KPI Row */}
      {health && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900 text-white p-5 rounded-2xl border border-white/5 space-y-3 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Server className="w-3.5 h-3.5 text-blue-400" /> API Gateway Load
            </span>
            <div className="flex items-end justify-between">
              <div className="text-2xl font-bold font-mono text-slate-100">{health.cpu}%</div>
              <div className="text-[10px] text-slate-400">Memory: {health.memory}%</div>
            </div>
            <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-400 rounded-full" style={{ width: `${health.cpu}%` }} />
            </div>
          </div>

          <div className="bg-slate-900 text-white p-5 rounded-2xl border border-white/5 space-y-3 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Database className="w-3.5 h-3.5 text-emerald-400" /> DB Latency Buffer
            </span>
            <div className="flex items-end justify-between">
              <div className="text-2xl font-bold font-mono text-slate-100">{health.dbLatencyMs} ms</div>
              <div className="text-[10px] text-emerald-400 font-semibold flex items-center gap-0.5">
                ● High Speed
              </div>
            </div>
            <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-400 rounded-full" style={{ width: '15%' }} />
            </div>
          </div>

          <div className="bg-slate-900 text-white p-5 rounded-2xl border border-white/5 space-y-3 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 text-purple-400" /> BullMQ Workers
            </span>
            <div className="flex items-end justify-between">
              <div className="text-sm font-bold text-slate-100 font-mono">1 Active Queue</div>
              <span className="text-[9px] font-bold text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-md border border-purple-500/20">
                REDIS: ACTIVE
              </span>
            </div>
            <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
              <div className="h-full bg-purple-400 rounded-full" style={{ width: '100%' }} />
            </div>
          </div>

          <div className="bg-slate-900 text-white p-5 rounded-2xl border border-white/5 space-y-3 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5 text-amber-400" /> Platform Revenue (MRR)
            </span>
            <div className="flex items-end justify-between">
              <div className="text-xl font-bold font-mono text-slate-100">
                ${businesses.reduce((sum, b) => sum + (b.priceOverride || (b.plan === 'BUSINESS' ? 149 : b.plan === 'STARTER' ? 49 : b.plan === 'AGENCY' ? 499 : b.plan === 'ENTERPRISE' ? 1200 : 0)), 0)} / mo
              </div>
              <div className="text-[9px] text-slate-400 font-mono">Uptime: {health.uptime.split(',')[0]}</div>
            </div>
            <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
              <div className="h-full bg-amber-400 rounded-full" style={{ width: '75%' }} />
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Active Subscriptions Directory */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="text-xs font-bold text-slate-800 tracking-wider uppercase">Active Tenant Subscription Registry</h3>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-bold bg-slate-50/50">
                  <th className="py-2.5 px-3">Business Tenant</th>
                  <th className="py-2.5 px-3">SaaS Tier</th>
                  <th className="py-2.5 px-3">Monthly Rate</th>
                  <th className="py-2.5 px-3">Custom Pricing</th>
                  <th className="py-2.5 px-3 text-right">Quota Allocation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600 font-medium">
                {businesses.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/40">
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-800">{b.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{b.id}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold ${
                        b.plan === 'ENTERPRISE' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' :
                        b.plan === 'AGENCY' ? 'bg-purple-50 text-purple-700 border border-purple-100' :
                        'bg-blue-50 text-blue-700 border border-blue-100'
                      }`}>
                        {b.plan}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-800 font-mono">
                      ${b.priceOverride || (b.plan === 'BUSINESS' ? 149 : b.plan === 'STARTER' ? 49 : b.plan === 'AGENCY' ? 499 : b.plan === 'ENTERPRISE' ? 1200 : 0)} / mo
                    </td>
                    <td className="py-3 px-3">
                      {b.customPricingActive ? (
                        <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          YES (Contract Override)
                        </span>
                      ) : (
                        <span className="text-[9px] text-slate-400">No (Standard rate)</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-slate-800 font-mono">
                      {b.creditsTotal} AI Credits
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sell Subscription / Custom Override Panel */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="space-y-1">
            <h3 className="text-xs font-bold text-slate-800 tracking-wider uppercase flex items-center gap-1.5">
              <ShoppingBag className="w-4 h-4 text-indigo-500" /> Sell Custom Subscription
            </h3>
            <p className="text-[11px] text-slate-400">Generate a custom pricing contract, sell additional credits packages, or upgrade enterprise plans on behalf of customers.</p>
          </div>

          <form onSubmit={handleSellSubscription} className="space-y-4 pt-1">
            
            {/* Choose Tenant */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-600 uppercase">Select Business Workspace</label>
              <select
                value={selectedBizId}
                onChange={(e) => setSelectedBizId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
              >
                <option value="">-- Choose Workspace --</option>
                {businesses.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>

            {/* Select SaaS Plan Tier */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-600 uppercase">Target SaaS Tier</label>
              <select
                value={targetPlan}
                onChange={(e) => setTargetPlan(e.target.value as any)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
              >
                <option value="STARTER">Starter Plan ($49/mo)</option>
                <option value="BUSINESS">Business Plan ($149/mo)</option>
                <option value="AGENCY">Agency Plan ($499/mo)</option>
                <option value="ENTERPRISE">Enterprise Plan ($1,200/mo)</option>
              </select>
            </div>

            {/* AI credits allocation */}
            <div className="space-y-1">
              <div className="flex justify-between">
                <label className="text-[10px] font-bold text-slate-600 uppercase">AI Studio Credit Allocation</label>
                <span className="text-[10px] text-indigo-600 font-semibold font-mono">{customCredits} units</span>
              </div>
              <input
                type="range"
                min="100"
                max="50000"
                step="100"
                value={customCredits}
                onChange={(e) => setCustomCredits(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>

            {/* Price Override Toggle */}
            <div className="space-y-2 pt-1 border-t border-slate-50">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={customPriceActive}
                  onChange={(e) => setCustomPriceActive(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-indigo-500 border-slate-200 w-3.5 h-3.5"
                />
                <span className="text-[10px] font-bold text-slate-700 uppercase">Enable Price Override</span>
              </label>

              {customPriceActive && (
                <div className="space-y-1 pl-5 animate-in fade-in slide-in-from-top-1 duration-100">
                  <label className="text-[9px] font-semibold text-slate-500 uppercase">Override Monthly Price ($)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-xs text-slate-400">$</span>
                    <input
                      type="number"
                      value={priceOverride}
                      onChange={(e) => setPriceOverride(Number(e.target.value))}
                      className="w-full pl-6 pr-3 py-1.5 text-xs rounded-lg border border-slate-200"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Contract notes */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-600 uppercase">Contractual Notes / Discount Context</label>
              <textarea
                value={pricingNotes}
                onChange={(e) => setPricingNotes(e.target.value)}
                placeholder="e.g. Special custom high-volume agency tier upgrade signed with 15% discount."
                rows={2}
                className="w-full p-2 text-xs border border-slate-200 rounded-lg"
              />
            </div>

            {/* Alerts */}
            {salesSuccessMessage && (
              <div className="p-2.5 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-lg text-[10px] font-semibold">
                {salesSuccessMessage}
              </div>
            )}
            {salesError && (
              <div className="p-2.5 bg-red-50 text-red-800 border border-red-100 rounded-lg text-[10px] font-semibold">
                {salesError}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" /> Sell and Upgrade Tenant
            </button>
          </form>
        </div>

      </div>

      {/* Audit log trial */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <h3 className="text-xs font-bold text-slate-800 tracking-wider uppercase flex items-center justify-between">
          <span>Global Security Audit Trail</span>
          <span className="text-[10px] text-slate-400 font-mono normal-case">Logged to secure compliance database</span>
        </h3>
        
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {auditLogs.map((log) => (
            <div key={log.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors text-xs gap-2">
              <div className="flex items-start gap-3">
                <span className="p-1.5 bg-slate-150 text-slate-700 font-mono text-[9px] rounded-md uppercase font-bold self-start mt-0.5">
                  {log.action}
                </span>
                <div>
                  <div className="font-semibold text-slate-800">{log.details}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    User: {log.userName} ({log.userRole}) | Workspace: Acme Digital Agency
                  </div>
                </div>
              </div>
              <span className="text-[10px] text-slate-400 font-mono self-end sm:self-center">
                {new Date(log.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
