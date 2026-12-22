/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Sparkles, Calendar, Image as ImageIcon, Link2, BarChart3, 
  Settings, Shield, Users, Award, BookOpen, User, DollarSign, LayoutDashboard,
  Globe, ArrowRight
} from 'lucide-react';
import { UserRole, TeamPermission } from '../types';

interface SidebarProps {
  currentRole: UserRole;
  currentPermission?: TeamPermission;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onRoleSwitch: (role: UserRole, permission?: TeamPermission) => void;
  credits: number;
  onViewPublic?: () => void;
}

export default function Sidebar({ 
  currentRole, currentPermission, activeTab, setActiveTab, onRoleSwitch, credits, onViewPublic 
}: SidebarProps) {
  
  // Define nav items depending on active workspace persona
  const ownerItems = [
    { id: 'ai-studio', label: 'AI Copywriter Studio', icon: Sparkles },
    { id: 'calendar', label: 'Editorial Calendar', icon: Calendar },
    { id: 'media', label: 'Media Assets', icon: ImageIcon },
    { id: 'connections', label: 'Social Integrations', icon: Link2 },
    { id: 'analytics', label: 'Performance Analytics', icon: BarChart3 },
    { id: 'brand-kit', label: 'Brand Kit', icon: Award },
    { id: 'team', label: 'Team Workspace', icon: Users },
    { id: 'billing', label: 'Billing & Invoices', icon: DollarSign }
  ];

  const teamItems = [
    { id: 'team', label: 'Review approvals', icon: Users },
    { id: 'ai-studio', label: 'AI drafting', icon: Sparkles },
    { id: 'media', label: 'Upload assets', icon: ImageIcon }
  ];

  const adminItems = [
    { id: 'admin-overview', label: 'Admin Hypervisor', icon: LayoutDashboard },
    { id: 'ai-studio', label: 'Inspect AI Studio', icon: Sparkles }
  ];

  const getNavItems = () => {
    if (currentRole === 'SUPER_ADMIN') return adminItems;
    if (currentRole === 'TEAM_MEMBER') return teamItems;
    return ownerItems;
  };

  const navItems = getNavItems();

  return (
    <div className="w-full lg:w-64 bg-slate-900 text-white flex flex-col justify-between p-4 lg:min-h-screen border-r border-white/5 shadow-md">
      <div className="space-y-6">
        
        {/* Main Logo brand header */}
        <div className="flex items-center gap-2.5 px-2">
          <span className="p-2 bg-blue-600 rounded-lg shadow-sm">
            <Sparkles className="w-5 h-5 text-white" />
          </span>
          <div>
            <h1 className="font-bold text-sm tracking-tight font-display text-white">Social AI Hub</h1>
            <span className="text-[9px] font-mono font-bold text-slate-400">Enterprise SaaS v2.0</span>
          </div>
        </div>

        {/* View Public Portal Switcher */}
        {onViewPublic && (
          <div className="px-1">
            <button
              onClick={onViewPublic}
              className="w-full flex items-center justify-between gap-2 px-3 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer transition-all hover:translate-y-[-1px] active:translate-y-[0px]"
            >
              <span className="flex items-center gap-2">
                <Globe className="w-3.5 h-3.5" /> Public SaaS Portal
              </span>
              <ArrowRight className="w-3 h-3 text-indigo-200" />
            </button>
          </div>
        )}

        {/* Role Multi-Tenant Switcher */}
        <div className="space-y-1.5 p-2 bg-white/5 rounded-xl border border-white/5">
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block px-1">Active Persona Selector</span>
          <select 
            value={currentRole === 'TEAM_MEMBER' ? `TEAM_MEMBER:${currentPermission}` : currentRole}
            onChange={(e) => {
              const val = e.target.value;
              if (val.startsWith('TEAM_MEMBER:')) {
                const perm = val.split(':')[1] as TeamPermission;
                onRoleSwitch('TEAM_MEMBER', perm);
              } else {
                onRoleSwitch(val as UserRole);
              }
            }}
            className="w-full text-xs font-semibold px-2 py-1.5 bg-slate-800 border border-white/10 rounded-lg text-slate-200 focus:outline-hidden cursor-pointer"
          >
            <option value="SUPER_ADMIN">👑 Super Admin Dashboard</option>
            <option value="COMPANY_OWNER">🏢 Business Owner (Admin)</option>
            <option value="TEAM_MEMBER:CREATOR">🎨 Team: Content Creator</option>
          </select>
        </div>

        {/* Dynamic Sidebar Nav Segment */}
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block px-2.5 pb-2">Navigation Workspace</span>
          
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-xs' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Credit allocation footer bar */}
      <div className="mt-8 pt-4 border-t border-white/5 space-y-3">
        <div className="p-3 bg-white/5 rounded-xl border border-white/5 space-y-1">
          <div className="flex items-center justify-between text-[10px] text-slate-400">
            <span>AI Studio Balance</span>
            <span className="font-bold font-mono text-emerald-400">Active</span>
          </div>
          <div className="text-sm font-bold font-mono text-slate-100">
            {currentRole === 'SUPER_ADMIN' ? 'Unlimited Credits' : `${credits} / 1000 CR`}
          </div>
          {currentRole !== 'SUPER_ADMIN' && (
            <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${(credits/1000)*100}%` }} />
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 px-2 text-[10px] text-slate-500 font-mono">
          <User className="w-3.5 h-3.5" /> {currentRole === 'SUPER_ADMIN' ? 'Sarah (Admin)' : 'Alexander (Owner)'}
        </div>
      </div>

    </div>
  );
}
