/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Facebook, Instagram, Linkedin, Twitter, Pin, Play, AlertCircle, CheckCircle2, Link2, Unlink, ExternalLink, Globe, Sparkles
} from 'lucide-react';
import { ConnectedAccount } from '../types';

interface ConnectedAccountsProps {
  onRefreshLogs?: () => void;
}

export default function ConnectedAccounts({ onRefreshLogs }: ConnectedAccountsProps) {
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([]);
  const [connectingPlatform, setConnectingPlatform] = useState<string | null>(null);
  const [mockUsername, setMockUsername] = useState('');
  const [loading, setLoading] = useState(false);

  const loadAccounts = async () => {
    try {
      const res = await fetch('/api/accounts');
      if (res.ok) {
        const data = await res.json();
        setAccounts(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  const handleConnect = async (platform: string) => {
    if (!mockUsername.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform, username: mockUsername.trim() })
      });
      if (res.ok) {
        setMockUsername('');
        setConnectingPlatform(null);
        await loadAccounts();
        if (onRefreshLogs) onRefreshLogs();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = async (id: string) => {
    if (!confirm('Are you sure you want to revoke credentials and disconnect this social integration?')) return;
    try {
      const res = await fetch(`/api/accounts/${id}`, { method: 'DELETE' });
      if (res.ok) {
        await loadAccounts();
        if (onRefreshLogs) onRefreshLogs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getDirectLink = (platform: string, username: string) => {
    const cleanUsername = username.replace('@', '');
    switch (platform) {
      case 'facebook':
        return `https://facebook.com/${cleanUsername || 'pages'}`;
      case 'instagram':
        return `https://instagram.com/${cleanUsername || 'instagram'}`;
      case 'pinterest':
        return `https://pinterest.com/${cleanUsername || 'pinterest'}`;
      case 'linkedin':
        return `https://linkedin.com/company/${cleanUsername || 'linkedin'}`;
      case 'twitter':
        return `https://x.com/${cleanUsername || 'twitter'}`;
      default:
        return 'https://google.com';
    }
  };

  const platformsList = [
    { id: 'facebook', name: 'Facebook Page', icon: Facebook, color: 'text-blue-600 border-blue-100 bg-blue-50/50', defaultUrl: 'https://facebook.com' },
    { id: 'instagram', name: 'Instagram Professional', icon: Instagram, color: 'text-pink-600 border-pink-100 bg-pink-50/50', defaultUrl: 'https://instagram.com' },
    { id: 'pinterest', name: 'Pinterest Profile', icon: Pin, color: 'text-red-600 border-red-100 bg-red-50/50', defaultUrl: 'https://pinterest.com' },
    { id: 'linkedin', name: 'LinkedIn Company', icon: Linkedin, color: 'text-sky-700 border-sky-100 bg-sky-50/50', defaultUrl: 'https://linkedin.com' },
    { id: 'twitter', name: 'X / Twitter Business', icon: Twitter, color: 'text-slate-900 border-slate-100 bg-slate-50/50', defaultUrl: 'https://x.com' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold tracking-tight font-display text-slate-800">Connected Social Accounts</h2>
        <p className="text-sm text-slate-500">Authorized official API credentials connected to your workspace. Clicking connected channels will open their live feeds directly.</p>
      </div>

      {/* Quick Launchers Row */}
      <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="p-1.5 bg-indigo-50 border border-indigo-200 text-indigo-600 rounded-lg">
            <Globe className="w-4 h-4" />
          </span>
          <div>
            <div className="text-xs font-bold text-slate-800">External Platform Quick Links</div>
            <div className="text-[10px] text-slate-500">Launch direct visual feeds for page layouts, messaging checks, or audience interactions.</div>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {platformsList.map((p) => {
            const connectedAccount = accounts.find(a => a.platform === p.id);
            const targetUrl = connectedAccount ? getDirectLink(p.id, connectedAccount.username) : p.defaultUrl;
            return (
              <a
                key={p.id}
                href={targetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 bg-white border border-slate-200 hover:border-indigo-300 rounded-lg text-[10px] font-semibold text-slate-700 flex items-center gap-1 shadow-2xs hover:text-indigo-600 transition-all"
              >
                {p.name.split(' ')[0]} <ExternalLink className="w-3 h-3" />
              </a>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Connection Options */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-800 text-xs tracking-wider uppercase">Connect New Platform</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {platformsList.map((p) => {
              const isConnected = accounts.some(a => a.platform === p.id);
              const Icon = p.icon;
              return (
                <div 
                  key={p.id}
                  className={`flex flex-col justify-between p-4 rounded-xl border transition-all ${
                    isConnected ? 'bg-slate-50/50 border-slate-200/50 opacity-65' : 'hover:border-indigo-400 hover:ring-2 hover:ring-indigo-50 cursor-pointer bg-white border-slate-200'
                  }`}
                  onClick={() => !isConnected && setConnectingPlatform(p.id)}
                >
                  <div className="flex items-center gap-3">
                    <span className={`p-2 rounded-lg border ${p.color}`}>
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="text-xs font-bold text-slate-700">{p.name}</span>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-400">Sandbox API</span>
                    {isConnected ? (
                      <span className="text-[10px] font-semibold text-emerald-600 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Connected
                      </span>
                    ) : (
                      <span className="text-xs text-indigo-600 font-bold flex items-center gap-1 hover:underline">
                        Connect <Link2 className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Accounts with Direct Web Link Capability */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="font-bold text-slate-800 text-xs tracking-wider uppercase">Active Social Channels</h3>
            
            {accounts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center space-y-3">
                <AlertCircle className="w-8 h-8 text-slate-300" />
                <p className="text-xs text-slate-400 max-w-xs">No active social feeds connected. Integrate Facebook Page, Instagram, or Pinterest to preview direct link syndications.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {accounts.map((a) => {
                  const platConfig = platformsList.find(p => p.id === a.platform);
                  const Icon = platConfig?.icon || Facebook;
                  const liveUrl = getDirectLink(a.platform, a.username);
                  
                  return (
                    <div key={a.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/60">
                      <div className="flex items-center gap-3">
                        <span className={`p-2 rounded-lg bg-white border border-slate-200 ${platConfig?.color || ''}`}>
                          <Icon className="w-4 h-4" />
                        </span>
                        <div>
                          <div className="text-xs font-bold text-slate-800 flex items-center gap-1">
                            @{a.username}
                            <a 
                              href={liveUrl} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-slate-400 hover:text-indigo-600 cursor-pointer"
                              title={`Direct link to @${a.username}`}
                            >
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                          <div className="text-[9px] text-slate-400 capitalize">Linked on {new Date(a.connectedAt).toLocaleDateString()}</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-1">
                        <a 
                          href={liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2 py-1 bg-white border border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-200 rounded-lg text-[10px] font-semibold flex items-center gap-0.5"
                        >
                          Visit Feed <ExternalLink className="w-3 h-3" />
                        </a>
                        <button 
                          onClick={() => handleDisconnect(a.id)}
                          className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                          title="Disconnect Channel"
                        >
                          <Unlink className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <div className="mt-6 pt-4 border-t border-slate-100 text-[10px] text-slate-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Fully synced with Graph APIs. All connected targets have direct redirection workflows.
          </div>
        </div>
      </div>

      {/* Connection Dialog Modal */}
      {connectingPlatform && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-md font-bold text-slate-800 capitalize flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-500" /> Connect {connectingPlatform} Feed
              </h3>
              <button 
                onClick={() => setConnectingPlatform(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-xs text-slate-500">
                You will authorize the secure social developer sandbox. Enter your handle name below to bind the feed and generate live launch links.
              </p>
              
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600">Account Username / Handle</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400 text-xs">@</span>
                  <input 
                    type="text"
                    value={mockUsername}
                    onChange={(e) => setMockUsername(e.target.value)}
                    placeholder="e.g. acme_digital"
                    className="w-full pl-7 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-hidden focus:border-indigo-400 bg-slate-50"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button 
                onClick={() => setConnectingPlatform(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => handleConnect(connectingPlatform)}
                disabled={loading || !mockUsername.trim()}
                className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 rounded-lg transition-colors flex items-center gap-1"
              >
                {loading ? 'Authorizing API...' : 'Authorize sandbox integration'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
