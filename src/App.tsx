/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Bell, HelpCircle, Activity, Sparkles, LogOut, ArrowRight, CheckCircle2, Globe 
} from 'lucide-react';

// Subcomponents
import Sidebar from './components/Sidebar';
import AIStudio from './components/AIStudio';
import CalendarView from './components/CalendarView';
import AnalyticsDash from './components/AnalyticsDash';
import MediaLibrary from './components/MediaLibrary';
import ConnectedAccounts from './components/ConnectedAccounts';
import BrandKitDash from './components/BrandKitDash';
import TeamDash from './components/TeamDash';
import SuperAdminDash from './components/SuperAdminDash';
import BillingDash from './components/BillingDash';
import PublicPortal from './components/PublicPortal';

import { User, Business, AuditLog, UserRole, TeamPermission } from './types';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentBusiness, setCurrentBusiness] = useState<Business | null>(null);
  const [activeTab, setActiveTab] = useState('ai-studio');
  const [isPublicMode, setIsPublicMode] = useState(true);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);

  // Sync session context from Express API
  const fetchSession = async () => {
    try {
      const res = await fetch('/api/auth/session');
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
        setCurrentBusiness(data.business);
      }
    } catch (err) {
      console.error('Session sync error:', err);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      const res = await fetch('/api/system/audit-logs');
      if (res.ok) {
        const data = await res.json();
        setAuditLogs(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/system/notifications');
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
        setUnreadNotifications(data.filter((n: any) => !n.read).length);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSession();
    fetchAuditLogs();
    fetchNotifications();
  }, []);

  const handleRoleSwitch = async (role: UserRole, permission?: TeamPermission) => {
    try {
      const res = await fetch('/api/auth/switch-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, permission })
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
        setCurrentBusiness(data.business);
        
        // Logical default tabs on switch
        if (role === 'SUPER_ADMIN') {
          setActiveTab('admin-overview');
        } else if (role === 'TEAM_MEMBER') {
          setActiveTab('team');
        } else {
          setActiveTab('ai-studio');
        }

        fetchAuditLogs();
        fetchNotifications();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const markNotificationsAsRead = async () => {
    try {
      await fetch('/api/system/notifications/read', { method: 'POST' });
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-6 text-center space-y-4">
        <div className="space-y-2">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto"></div>
          <p className="text-sm font-semibold text-slate-300">Synchronizing secure multi-tenant hypervisor...</p>
        </div>
      </div>
    );
  }

  // Active section renderer
  const renderActiveSection = () => {
    switch (activeTab) {
      case 'ai-studio':
        return <AIStudio onPostCreated={fetchSession} onRefreshLogs={fetchAuditLogs} />;
      case 'calendar':
        return <CalendarView />;
      case 'media':
        return <MediaLibrary />;
      case 'connections':
        return <ConnectedAccounts onRefreshLogs={fetchAuditLogs} />;
      case 'analytics':
        return <AnalyticsDash />;
      case 'brand-kit':
        return <BrandKitDash />;
      case 'team':
        return <TeamDash currentRole={currentUser.role} onRefreshLogs={fetchAuditLogs} />;
      case 'billing':
        return <BillingDash />;
      case 'admin-overview':
        return <SuperAdminDash auditLogs={auditLogs} onRefreshLogs={fetchAuditLogs} />;
      default:
        return <AIStudio onPostCreated={fetchSession} onRefreshLogs={fetchAuditLogs} />;
    }
  };

  if (isPublicMode) {
    return (
      <div className="min-h-screen bg-slate-50/50 flex flex-col">
        {/* Sticky Global Corporate Header */}
        <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-slate-200/60 z-50">
          <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
            {/* Logo brand */}
            <div className="flex items-center gap-2.5">
              <span className="p-2 bg-indigo-600 rounded-lg shadow-sm text-white">
                <Sparkles className="w-4.5 h-4.5" />
              </span>
              <div>
                <span className="font-bold text-sm tracking-tight text-slate-900 block">Social AI Hub</span>
                <span className="text-[9px] font-mono font-bold text-slate-400">Enterprise SaaS Suite</span>
              </div>
            </div>

            {/* Middle Quick Links */}
            <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600">
              <button 
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }} 
                className="hover:text-indigo-600 transition-colors cursor-pointer"
              >
                About Us
              </button>
              <button 
                onClick={() => {
                  const el = document.getElementById('pricing-plans');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }} 
                className="hover:text-indigo-600 transition-colors cursor-pointer"
              >
                SaaS Features
              </button>
              <button 
                onClick={() => {
                  const el = document.getElementById('pricing-plans');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }} 
                className="hover:text-indigo-600 transition-colors cursor-pointer"
              >
                Subscription Pricing
              </button>
            </nav>

            {/* Right CTAs */}
            <div className="flex items-center gap-3">
              {currentBusiness?.plan && (
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-100 rounded-full text-[10px] font-bold text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Active Plan: {currentBusiness.plan}
                </div>
              )}
              
              <button
                onClick={() => setIsPublicMode(false)}
                className="px-4 py-2 bg-slate-950 hover:bg-slate-850 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer transition-all hover:translate-y-[-1px]"
              >
                Enter Client Workspace <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </header>

        {/* Public Landing Canvas */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 space-y-16">
          <PublicPortal 
            currentBusiness={currentBusiness} 
            onPurchaseSuccess={fetchSession} 
            onEnterWorkspace={() => setIsPublicMode(false)} 
          />
        </main>

        {/* Corporate Footer */}
        <footer className="bg-slate-900 border-t border-white/5 text-slate-400 py-10 px-6 mt-16 text-xs">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2.5">
              <span className="p-1.5 bg-indigo-600 rounded-lg text-white">
                <Sparkles className="w-4 h-4" />
              </span>
              <div>
                <div className="font-bold text-slate-100">Social AI Hub Inc.</div>
                <div className="text-[10px] text-slate-500 font-mono">Empowering automated brand workflows. Built with 100% full-stack React.</div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-6 text-slate-400 font-medium items-center text-[11px]">
              <div>Email: <span className="text-slate-200">sashadab06@gmail.com</span></div>
              <div>Server Status: <span className="text-emerald-400 font-mono font-bold">● ONLINE</span></div>
              <div className="text-slate-500 font-mono">Local Time: 2026-07-20 UTC</div>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50/50">
      
      {/* Sidebar Nav */}
      <Sidebar 
        currentRole={currentUser.role} 
        currentPermission={currentUser.permission}
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onRoleSwitch={handleRoleSwitch}
        credits={currentUser.credits}
        onViewPublic={() => setIsPublicMode(true)}
      />

      {/* Main Workspace Frame */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        
        {/* Global Toolbar Header */}
        <header className="bg-white border-b border-slate-100 px-6 py-3.5 flex justify-between items-center z-10">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-400">Current Workspace:</span>
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5 bg-slate-50 border border-slate-200/50 px-2.5 py-1 rounded-lg">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              {currentBusiness ? currentBusiness.name : 'System-Wide Administration'}
            </span>
          </div>

          <div className="flex items-center gap-3 relative">
            
            {/* View Public Button */}
            <button
              onClick={() => setIsPublicMode(true)}
              className="hidden md:flex items-center gap-1 px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-semibold cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-500" /> View Public Face
            </button>

            {/* Notifications Trigger */}
            <button 
              onClick={() => {
                setShowNotifications(!showNotifications);
                if (!showNotifications) markNotificationsAsRead();
              }}
              className="p-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-500 hover:text-slate-700 transition-colors relative cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[8px] font-bold h-4 w-4 rounded-full flex items-center justify-center border-2 border-white animate-bounce">
                  {unreadNotifications}
                </span>
              )}
            </button>

            {/* Notifications Panel Dropdown */}
            {showNotifications && (
              <div className="absolute right-0 top-11 bg-white border border-slate-150 rounded-2xl shadow-xl w-80 p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Workspace Alerts</h4>
                  <button onClick={() => setShowNotifications(false)} className="text-[10px] text-slate-400 hover:text-slate-600">Close</button>
                </div>
                
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {notifications.length === 0 ? (
                    <p className="text-[10px] text-slate-400 text-center py-4">No new alerts.</p>
                  ) : (
                    notifications.map((n) => (
                      <div key={n.id} className="p-2 bg-slate-50 border border-slate-100 rounded-lg space-y-1 text-left">
                        <div className="text-[10px] font-bold text-slate-700">{n.title}</div>
                        <p className="text-[10px] text-slate-500 leading-relaxed">{n.message}</p>
                        <span className="text-[8px] text-slate-400 font-mono">{new Date(n.createdAt).toLocaleTimeString()}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            <span className="h-5 w-px bg-slate-200" />

            {/* User Profile Block */}
            <div className="flex items-center gap-2">
              <img 
                src={currentUser.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=100&q=80'} 
                alt="user avatar" 
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full border border-slate-200 object-cover"
              />
              <div className="hidden sm:block text-left">
                <div className="text-xs font-bold text-slate-800">{currentUser.name}</div>
                <div className="text-[9px] font-semibold text-slate-400 tracking-wide uppercase">{currentUser.role.replace('_', ' ')}</div>
              </div>
            </div>

          </div>
        </header>

        {/* Workspace Canvas Frame */}
        <main className="flex-1 p-6 overflow-y-auto max-w-7xl w-full mx-auto space-y-8 pb-12">
          {renderActiveSection()}
        </main>
      </div>

    </div>
  );
}
