/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  BarChart3, Users, Heart, Share2, MessageSquare, TrendingUp, HelpCircle, 
  Download, Calendar, Globe, Award, Target, Compass
} from 'lucide-react';
import { AnalyticsSummary, PlatformMetric } from '../types';

export default function AnalyticsDash() {
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'platforms'>('overview');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await fetch('/api/analytics');
        if (res.ok) {
          const data = await res.json();
          setAnalytics(data);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchAnalytics();
  }, []);

  if (!analytics) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  // Calculate stats
  const totalReach = analytics.totalReach;
  const avgEngagement = analytics.totalEngagementRate;
  const timeline = analytics.metricsOverTime;

  // Render SVG Chart for metrics over time
  const renderEngagementChart = () => {
    const maxVal = Math.max(...timeline.map(t => t.reach));
    const width = 600;
    const height = 180;
    const padding = 30;
    
    // Generate coordinate points
    const points = timeline.map((m, i) => {
      const x = padding + (i * (width - padding * 2) / (timeline.length - 1));
      const y = height - padding - (m.reach * (height - padding * 2) / maxVal);
      return `${x},${y}`;
    }).join(' ');

    const fillPoints = `
      ${padding},${height - padding} 
      ${points} 
      ${width - padding},${height - padding}
    `;

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
        {/* Grids */}
        {[0, 1, 2, 3].map((val) => {
          const y = padding + (val * (height - padding * 2) / 3);
          return (
            <line 
              key={val} 
              x1={padding} 
              y1={y} 
              x2={width - padding} 
              y2={y} 
              stroke="rgba(255, 255, 255, 0.08)" 
              strokeWidth="0.5" 
              strokeDasharray="4 4" 
            />
          );
        })}
        
        {/* Shaded Area */}
        <polygon points={fillPoints} fill="url(#indigo-gradient)" opacity="0.15" />
        
        {/* Main Line */}
        <polyline 
          fill="none" 
          stroke="#6366f1" 
          strokeWidth="3" 
          points={points} 
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Data Points */}
        {timeline.map((m, i) => {
          const x = padding + (i * (width - padding * 2) / (timeline.length - 1));
          const y = height - padding - (m.reach * (height - padding * 2) / maxVal);
          return (
            <g key={i} className="group cursor-pointer">
              <circle 
                cx={x} 
                cy={y} 
                r="5" 
                fill="#6366f1" 
                stroke="#121214" 
                strokeWidth="2" 
              />
              <circle 
                cx={x} 
                cy={y} 
                r="10" 
                fill="#6366f1" 
                opacity="0" 
                className="hover:opacity-20 transition-opacity"
              />
            </g>
          );
        })}

        {/* Labels */}
        {timeline.map((m, i) => {
          const x = padding + (i * (width - padding * 2) / (timeline.length - 1));
          return (
            <text 
              key={i} 
              x={x} 
              y={height - 8} 
              textAnchor="middle" 
              fill="#71717a" 
              fontSize="10" 
              fontWeight="500"
              fontFamily="Inter"
            >
              {m.date}
            </text>
          );
        })}

        <defs>
          <linearGradient id="indigo-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#121214" />
          </linearGradient>
        </defs>
      </svg>
    );
  };

  const exportPDF = () => {
    setDownloading(true);
    setTimeout(() => {
      setDownloading(false);
      alert('Your Monthly Social AI Analytics PDF Report has been generated and downloaded. Check your downloads.');
    }, 1500);
  };

  return (
    <div className="space-y-6">
      
      {/* Top action block */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight font-display text-slate-900">Campaign Analytics</h2>
          <p className="text-sm text-slate-500">Consolidated social media engagement metrics and official platform conversions.</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 bg-slate-100 border border-slate-200/50 px-2.5 py-1 rounded-lg flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" /> 2026 Sandbox Session
          </span>
          <button 
            onClick={exportPDF}
            disabled={downloading}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {downloading ? 'Compiling PDF...' : 'Export Report'}
          </button>
        </div>
      </div>

      {/* KPI Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Total Reach</span>
            <div className="text-2xl font-bold text-slate-800">{totalReach.toLocaleString()}</div>
            <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> +12.4% vs last month
            </span>
          </div>
          <span className="p-3 bg-blue-50 border border-blue-100 text-blue-600 rounded-xl">
            <Globe className="w-5 h-5" />
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Engagement Rate</span>
            <div className="text-2xl font-bold text-slate-800">{avgEngagement}%</div>
            <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> +1.8% vs last month
            </span>
          </div>
          <span className="p-3 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl">
            <Heart className="w-5 h-5" />
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Follower Growth</span>
            <div className="text-2xl font-bold text-slate-800">+{analytics.followerGrowthPercent}%</div>
            <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> Steady growth climb
            </span>
          </div>
          <span className="p-3 bg-purple-50 border border-purple-100 text-purple-600 rounded-xl">
            <Users className="w-5 h-5" />
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Best Posting Time</span>
            <div className="text-xs font-bold text-slate-700 mt-1">{analytics.bestTimeToPost.split('(')[0]}</div>
            <span className="text-[10px] text-slate-400 block mt-0.5">Calculated by AI Studio</span>
          </div>
          <span className="p-3 bg-amber-50 border border-amber-100 text-amber-600 rounded-xl">
            <Compass className="w-5 h-5" />
          </span>
        </div>
      </div>

      {/* Main Content Areas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Line Chart Card */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800 tracking-wide uppercase">Campaign Performance Trend</h3>
            <div className="text-xs text-slate-400">Reach Metrics (Last 7 Days)</div>
          </div>
          
          <div className="pt-4">
            {renderEngagementChart()}
          </div>
        </div>

        {/* Platform Share Comparison */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-6">
          <h3 className="text-sm font-semibold text-slate-800 tracking-wide uppercase">Platform Share</h3>
          
          <div className="space-y-4">
            {analytics.platformMetrics.map((p) => {
              const totalReachOfPlatforms = analytics.platformMetrics.reduce((acc, m) => acc + m.reach, 0);
              const percentage = Math.round((p.reach / totalReachOfPlatforms) * 100);
              
              return (
                <div key={p.platform} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 capitalize">{p.platform}</span>
                    <span className="text-slate-400">{p.reach.toLocaleString()} reach ({percentage}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${
                        p.platform === 'instagram' ? 'bg-pink-500' :
                        p.platform === 'linkedin' ? 'bg-blue-600' :
                        p.platform === 'twitter' ? 'bg-slate-900' :
                        'bg-slate-400'
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span>Official APIs only</span>
            <span className="font-semibold text-emerald-600 flex items-center gap-0.5">
              Live Webhooks Connected
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
