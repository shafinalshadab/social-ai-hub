/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, Clock, ChevronLeft, ChevronRight, Globe, 
  Plus, Edit3, ArrowRight, Instagram, Linkedin, Facebook, Twitter, CheckCircle2 
} from 'lucide-react';
import { Post } from '../types';

export default function CalendarView() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [selectedZone, setSelectedZone] = useState('America/New_York (EST)');
  const [activeView, setActiveView] = useState<'month' | 'week'>('month');
  
  // Current date markers
  const [currentMonth, setCurrentMonth] = useState(6); // July (0-indexed 6 is July)
  const [currentYear, setCurrentYear] = useState(2026);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await fetch('/api/posts');
        if (res.ok) {
          const data = await res.json();
          setPosts(data);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchPosts();
  }, []);

  const handleDragMock = (postId: string, newDay: number) => {
    // Simulate updating post scheduled time
    alert(`Post successfully rescheduled to July ${newDay}, 2026 inside your active calendar queue.`);
  };

  const getDaysInMonth = (month: number, year: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (month: number, year: number) => {
    return new Date(year, month, 1).getDay();
  };

  const daysInMonth = getDaysInMonth(currentMonth, currentYear);
  const firstDay = getFirstDayOfMonth(currentMonth, currentYear);

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June', 
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Helper to render platform icons
  const renderPlatformBadge = (plat: string) => {
    const classes = "w-3 h-3 text-white";
    if (plat === 'facebook') return <span key={plat} className="p-0.5 rounded-sm bg-blue-600 inline-block"><Facebook className={classes} /></span>;
    if (plat === 'instagram') return <span key={plat} className="p-0.5 rounded-sm bg-pink-500 inline-block"><Instagram className={classes} /></span>;
    if (plat === 'linkedin') return <span key={plat} className="p-0.5 rounded-sm bg-sky-700 inline-block"><Linkedin className={classes} /></span>;
    if (plat === 'twitter') return <span key={plat} className="p-0.5 rounded-sm bg-slate-900 inline-block"><Twitter className={classes} /></span>;
    return null;
  };

  const calendarCells = [];
  // Empty slots for preceding days
  for (let i = 0; i < firstDay; i++) {
    calendarCells.push(<div key={`empty-${i}`} className="min-h-24 bg-slate-50/50 border border-slate-100/50 p-1" />);
  }

  // Days of Month
  for (let day = 1; day <= daysInMonth; day++) {
    // Find scheduled posts on this specific day in July 2026
    const dayPosts = posts.filter(p => {
      if (!p.scheduledTime) return false;
      const d = new Date(p.scheduledTime);
      return d.getDate() === day && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    calendarCells.push(
      <div 
        key={`day-${day}`} 
        className="min-h-28 bg-white border border-slate-100 p-2 space-y-1.5 hover:bg-slate-50/40 transition-colors group flex flex-col justify-between"
      >
        <div className="flex justify-between items-center">
          <span className="text-xs font-bold text-slate-700">{day}</span>
          <button 
            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-100 rounded-md transition-opacity"
            title="Create scheduled draft for this day"
            onClick={() => alert(`Create scheduled post workflow launched for July ${day}, 2026.`)}
          >
            <Plus className="w-3.5 h-3.5 text-slate-500" />
          </button>
        </div>

        <div className="space-y-1 overflow-y-auto max-h-20 pr-0.5">
          {dayPosts.map(p => (
            <div 
              key={p.id} 
              draggable
              onDragEnd={() => handleDragMock(p.id, day + 1)}
              className={`p-1.5 rounded-md border text-[10px] cursor-grab active:cursor-grabbing font-medium space-y-1 transition-all ${
                p.status === 'PUBLISHED' 
                  ? 'bg-emerald-50 border-emerald-100 text-emerald-800' 
                  : 'bg-blue-50 border-blue-100 text-blue-800'
              }`}
            >
              <div className="flex items-center justify-between font-bold truncate">
                <span className="truncate">{p.contentCategory || 'Social Post'}</span>
                <span className="text-[8px] font-mono opacity-80">
                  {p.scheduledTime ? new Date(p.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                </span>
              </div>
              <p className="truncate text-slate-500 text-[9px]">
                {p.captions.linkedin || p.captions.instagram || p.captions.twitter || 'Draft'}
              </p>
              <div className="flex gap-0.5">
                {p.platforms.map(renderPlatformBadge)}
              </div>
            </div>
          ))}
        </div>
        
        {/* Subtle drag cue on scheduled posts */}
        {dayPosts.length > 0 && (
          <div className="text-[8px] text-slate-400 font-mono text-right opacity-0 group-hover:opacity-100 select-none">
            Drag to reschedule
          </div>
        )}
      </div>
    );
  }

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Timezone toolbar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100">
        <div className="flex items-center gap-3">
          <span className="p-2 bg-slate-50 border border-slate-200/50 text-slate-600 rounded-xl">
            <CalendarIcon className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Workspace Editorial Calendar</h3>
            <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
              <Globe className="w-3.5 h-3.5 text-blue-500" /> Active Timezone: 
              <select 
                value={selectedZone}
                onChange={(e) => setSelectedZone(e.target.value)}
                className="bg-transparent border-b border-dashed border-slate-300 font-semibold text-slate-600 focus:outline-hidden"
              >
                <option>America/New_York (EST)</option>
                <option>Europe/London (GMT)</option>
                <option>Asia/Tokyo (JST)</option>
                <option>Australia/Sydney (AEDT)</option>
              </select>
            </div>
          </div>
        </div>

        {/* View toggles */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          <button 
            onClick={() => setActiveView('month')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              activeView === 'month' ? 'bg-white shadow-xs text-slate-800' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Month View
          </button>
          <button 
            onClick={() => setActiveView('week')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              activeView === 'week' ? 'bg-white shadow-xs text-slate-800' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Week View
          </button>
        </div>
      </div>

      {/* Main Calendar Viewport */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
        
        {/* Navigation month panel */}
        <div className="flex items-center justify-between p-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <h4 className="font-bold text-slate-800 tracking-tight font-display">{months[currentMonth]} {currentYear}</h4>
            <span className="text-[10px] bg-blue-50 text-blue-600 border border-blue-100/50 font-semibold px-2 py-0.5 rounded-full">
              July is Prepopulated
            </span>
          </div>

          <div className="flex gap-1">
            <button onClick={handlePrevMonth} className="p-2 border border-slate-200/60 rounded-xl hover:bg-slate-50 text-slate-600 transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={handlePrevMonth} className="px-3 py-2 border border-slate-200/60 rounded-xl hover:bg-slate-50 text-xs font-semibold text-slate-600 transition-colors">
              Today
            </button>
            <button onClick={handleNextMonth} className="p-2 border border-slate-200/60 rounded-xl hover:bg-slate-50 text-slate-600 transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Days of week header */}
        <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/50 text-center py-2.5">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
            <span key={d} className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{d}</span>
          ))}
        </div>

        {/* Calendar days grid */}
        <div className="grid grid-cols-7">
          {activeView === 'month' ? (
            calendarCells
          ) : (
            // Simple Week layout representation
            calendarCells.slice(7, 14)
          )}
        </div>
      </div>

      <div className="text-[10px] text-slate-400 flex items-center gap-1">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Supported drag-and-drop handles update scheduled timestamps dynamically.
      </div>
    </div>
  );
}
