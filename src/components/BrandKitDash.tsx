/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Save, Sparkles, Building2, Globe2, MessageSquare, AlertCircle, Trash2 } from 'lucide-react';
import { BrandKit } from '../types';

export default function BrandKitDash() {
  const [brandKit, setBrandKit] = useState<BrandKit>({
    businessId: '',
    logo: '',
    primaryColor: '#0f172a',
    secondaryColor: '#3b82f6',
    tone: 'professional',
    businessDescription: '',
    website: '',
    competitors: [],
    industry: ''
  });

  const [newCompetitor, setNewCompetitor] = useState('');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchKit = async () => {
      try {
        const res = await fetch('/api/brand-kit');
        if (res.ok) {
          const data = await res.json();
          setBrandKit(data);
        }
      } catch (err) {
        console.error('Error fetching brand kit: ', err);
      }
    };
    fetchKit();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);
    try {
      const res = await fetch('/api/brand-kit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(brandKit)
      });
      if (res.ok) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const addCompetitor = () => {
    if (!newCompetitor.trim()) return;
    if (brandKit.competitors.includes(newCompetitor.trim())) return;
    setBrandKit({
      ...brandKit,
      competitors: [...brandKit.competitors, newCompetitor.trim()]
    });
    setNewCompetitor('');
  };

  const removeCompetitor = (name: string) => {
    setBrandKit({
      ...brandKit,
      competitors: brandKit.competitors.filter(c => c !== name)
    });
  };

  const tonePresets = [
    { value: 'professional', label: '👔 Professional', desc: 'Authoritative, concise, informative and industry-vetted.' },
    { value: 'funny', label: '🎭 Humorous & Quirky', desc: 'Sarcastic, meme-friendly, witty, conversational and trendy.' },
    { value: 'luxury', label: '💎 Premium / Luxury', desc: 'Refined, sophisticated, elite, subtle and design-forward.' },
    { value: 'minimal', label: '🌿 Minimalist', desc: 'Direct, clear, punchy, avoiding flowery marketing fluff.' },
    { value: 'storytelling', label: '📖 Narrative Storyteller', desc: 'Immersive, emotion-centered, relatable and hook-driven.' },
    { value: 'sales', label: '🔥 Action / High Conversion', desc: 'Punchy call-to-actions, urgent, promotional, benefit-oriented.' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold tracking-tight font-display text-slate-900">Brand Kit Assets</h2>
        <p className="text-sm text-slate-500">Provide core assets and company profiles. Social AI Hub injects these parameters into Gemini so your copy matches your exact brand voice.</p>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Brand identity profile details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-6">
            <h3 className="text-sm font-semibold text-slate-800 tracking-wide uppercase flex items-center gap-2">
              <Building2 className="w-4 h-4 text-slate-500" /> Organization Profile
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600">Company Website</label>
                <div className="relative">
                  <Globe2 className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input 
                    type="url"
                    value={brandKit.website}
                    onChange={(e) => setBrandKit({ ...brandKit, website: e.target.value })}
                    placeholder="https://acme-digital.io"
                    className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-slate-200 focus:outline-hidden focus:border-blue-400 bg-slate-50/50"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600">Target Industry</label>
                <input 
                  type="text"
                  value={brandKit.industry}
                  onChange={(e) => setBrandKit({ ...brandKit, industry: e.target.value })}
                  placeholder="e.g. Digital Marketing & Design Services"
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 focus:outline-hidden focus:border-blue-400 bg-slate-50/50"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600">Business / Product Description</label>
              <textarea 
                value={brandKit.businessDescription}
                onChange={(e) => setBrandKit({ ...brandKit, businessDescription: e.target.value })}
                rows={4}
                placeholder="Describe your core products, services, value proposition, and visual aesthetics..."
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 focus:outline-hidden focus:border-blue-400 bg-slate-50/50"
                required
              />
              <p className="text-[10px] text-slate-400">Provide rich details for highly customized, context-aware caption generations.</p>
            </div>
          </div>

          {/* Competitors kit */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
            <h3 className="text-sm font-semibold text-slate-800 tracking-wide uppercase">Competitor Tracking</h3>
            <p className="text-xs text-slate-500">Provide competitors list. AI analyzes their writing tones to ensure yours is highly distinct.</p>
            
            <div className="flex gap-2">
              <input 
                type="text"
                value={newCompetitor}
                onChange={(e) => setNewCompetitor(e.target.value)}
                placeholder="Add competitor..."
                className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-hidden focus:border-blue-400"
              />
              <button 
                type="button"
                onClick={addCompetitor}
                className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800"
              >
                Add Competitor
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-2">
              {brandKit.competitors.length === 0 ? (
                <span className="text-xs text-slate-400">No competitors added yet.</span>
              ) : (
                brandKit.competitors.map((comp) => (
                  <span key={comp} className="inline-flex items-center gap-1 bg-slate-100 border border-slate-200/50 text-slate-700 px-2.5 py-1 rounded-lg text-xs font-medium">
                    {comp}
                    <button type="button" onClick={() => removeCompetitor(comp)} className="text-slate-400 hover:text-slate-600">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </span>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Color themes and Tone Presets */}
        <div className="space-y-6">
          {/* Aesthetic Color Palettes */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
            <h3 className="text-sm font-semibold text-slate-800 tracking-wide uppercase">Aesthetic Colors</h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-slate-700">Primary Branding Color</div>
                  <div className="text-[10px] text-slate-400">Applied to layout templates</div>
                </div>
                <input 
                  type="color"
                  value={brandKit.primaryColor}
                  onChange={(e) => setBrandKit({ ...brandKit, primaryColor: e.target.value })}
                  className="w-10 h-10 rounded-lg border border-slate-200 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-slate-700">Secondary Branding Color</div>
                  <div className="text-[10px] text-slate-400">Interactive link colors</div>
                </div>
                <input 
                  type="color"
                  value={brandKit.secondaryColor}
                  onChange={(e) => setBrandKit({ ...brandKit, secondaryColor: e.target.value })}
                  className="w-10 h-10 rounded-lg border border-slate-200 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Core Writing Tone selection */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
            <h3 className="text-sm font-semibold text-slate-800 tracking-wide uppercase flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-slate-500" /> Default Brand Tone
            </h3>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {tonePresets.map((t) => (
                <div 
                  key={t.value}
                  onClick={() => setBrandKit({ ...brandKit, tone: t.value })}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                    brandKit.tone === t.value 
                      ? 'border-blue-500 bg-blue-50/50 shadow-xs' 
                      : 'border-slate-100 hover:border-slate-200 bg-white'
                  }`}
                >
                  <div className="text-xs font-semibold text-slate-800">{t.label}</div>
                  <div className="text-[10px] text-slate-500 mt-1 leading-relaxed">{t.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Trigger */}
          <div className="space-y-3">
            {success && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-100 text-xs font-medium">
                <Sparkles className="w-4 h-4 text-emerald-600" /> Brand kit updated successfully!
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-sm transition-colors flex items-center justify-center gap-2 disabled:bg-slate-300 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Brand Assets'}
            </button>
          </div>
        </div>

      </form>
    </div>
  );
}
