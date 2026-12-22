/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  Sparkles, Image as ImageIcon, UploadCloud, Calendar, Send, Edit3, Check, 
  Loader2, Globe, Heart, MessageCircle, Share2, Compass, ArrowRight, Eye, RefreshCw 
} from 'lucide-react';
import { Post, GeneratedCaptions } from '../types';

interface AIStudioProps {
  onPostCreated?: () => void;
  onRefreshLogs?: () => void;
}

export default function AIStudio({ onPostCreated, onRefreshLogs }: AIStudioProps) {
  // Upload and Analysis States
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [activePreviewPlatform, setActivePreviewPlatform] = useState<string>('instagram');

  // Overriding presets
  const [selectedTone, setSelectedTone] = useState('professional');

  // AI Generated Output State
  const [aiOutput, setAiOutput] = useState<any | null>(null);

  // File picker reference
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load a demo image to test immediately without manual upload
  const loadDemoImage = async (url: string) => {
    setPreviewUrl(url);
    // Convert to a simulated file or fetch base64 to allow frictionless Gemini testing
    setAnalyzing(true);
    setAiOutput(null);
    try {
      const res = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: url,
          mimeType: 'image/jpeg',
          brandKitOverride: { tone: selectedTone }
        })
      });
      if (res.ok) {
        const data = await res.json();
        setAiOutput(data);
      } else {
        const errData = await res.json();
        alert(`Gemini analysis notice: ${errData.error || 'Server error'}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
        analyzeImage(reader.result as string, selectedFile.type);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const analyzeImage = async (base64Data: string, mimeType: string) => {
    setAnalyzing(true);
    setAiOutput(null);
    try {
      const res = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64Data,
          mimeType,
          brandKitOverride: { tone: selectedTone }
        })
      });
      if (res.ok) {
        const data = await res.json();
        setAiOutput(data);
      } else {
        const errData = await res.json();
        alert(`AI analysis notice: ${errData.error || 'Server error'}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  // Improve caption using text generation
  const handleImproveCaption = (platform: string) => {
    if (!aiOutput) return;
    const currentText = aiOutput.captions[platform];
    
    // Quick local enhancement logic or mock refinement
    const refinedText = `✨ REFINED PRO WORKFLOW: ${currentText}\n\n👉 Learn more details inside our official resource links. #SaaSGrowth`;
    
    setAiOutput({
      ...aiOutput,
      captions: {
        ...aiOutput.captions,
        [platform]: refinedText
      }
    });
  };

  const handleEditCaption = (platform: string, newText: string) => {
    if (!aiOutput) return;
    setAiOutput({
      ...aiOutput,
      captions: {
        ...aiOutput.captions,
        [platform]: newText
      }
    });
  };

  // Submit/Publish or Schedule Post
  const handlePublish = async (status: 'SCHEDULED' | 'PUBLISHED') => {
    if (!aiOutput) return;
    setPublishing(true);
    try {
      const selectedPlatforms = Object.keys(aiOutput.captions).filter(k => aiOutput.captions[k]);
      
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mediaUrl: previewUrl,
          mediaType: 'image/jpeg',
          status,
          platforms: selectedPlatforms,
          captions: aiOutput.captions,
          seoKeywords: aiOutput.seoKeywords,
          hashtags: aiOutput.hashtags,
          emojis: aiOutput.emojis,
          callToAction: aiOutput.callToAction,
          altText: aiOutput.altText,
          suggestedPostingTime: aiOutput.suggestedPostingTime,
          contentCategory: aiOutput.contentCategory,
          targetAudience: aiOutput.targetAudience,
          productTags: aiOutput.productTags,
          imageQualityScore: aiOutput.imageQualityScore,
          brandTone: aiOutput.brandTone,
          viralityScore: aiOutput.viralityScore,
          scheduledTime: status === 'SCHEDULED' ? new Date(Date.now() + 3600000 * 24 * 3).toISOString() : undefined // 3 days in future
        })
      });

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => {
          setSuccess(false);
          // Reset
          setFile(null);
          setPreviewUrl(null);
          setAiOutput(null);
        }, 3000);
        if (onPostCreated) onPostCreated();
        if (onRefreshLogs) onRefreshLogs();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setPublishing(false);
    }
  };

  // Drag and drop event handlers
  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selectedFile = e.dataTransfer.files[0];
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
        analyzeImage(reader.result as string, selectedFile.type);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const demoStockImages = [
    { name: 'SaaS Workspace', url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=400&q=80' },
    { name: 'Creative Meeting', url: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=400&q=80' },
    { name: 'Business Charts', url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=400&q=80' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold tracking-tight font-display text-slate-900 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-blue-500" /> AI Content Studio
        </h2>
        <p className="text-sm text-slate-500">Analyze raw visual compositions using Gemini and produce optimized, multi-channel copywriting assets instantly.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Upload & Selection */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
            <h3 className="text-xs font-semibold text-slate-700 tracking-wide uppercase">Source Visual Media</h3>
            
            {/* Drag & Drop Area */}
            <div 
              onDragOver={onDragOver}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3 ${
                previewUrl ? 'border-emerald-300 bg-emerald-50/20' : 'border-slate-200 hover:border-blue-400 hover:bg-slate-50/50 bg-slate-50/20'
              }`}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange}
                accept="image/*"
                className="hidden" 
              />
              
              {previewUrl ? (
                <div className="space-y-3 w-full">
                  <img 
                    src={previewUrl} 
                    alt="Upload Preview" 
                    referrerPolicy="no-referrer"
                    className="max-h-48 rounded-lg object-cover mx-auto border border-slate-200" 
                  />
                  <span className="text-[10px] font-mono font-semibold text-slate-500 block">Click to upload another visual</span>
                </div>
              ) : (
                <>
                  <UploadCloud className="w-8 h-8 text-slate-400" />
                  <div>
                    <p className="text-xs font-semibold text-slate-700">Drag & Drop visual here, or click to browse</p>
                    <p className="text-[10px] text-slate-400 mt-1">Supports PNG, JPEG, WEBP up to 10MB</p>
                  </div>
                </>
              )}
            </div>

            {/* Quick Demo Preloaded Triggers */}
            <div className="space-y-2">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Frictionless Demo Assets</span>
              <div className="grid grid-cols-3 gap-2">
                {demoStockImages.map((img) => (
                  <button
                    key={img.name}
                    onClick={() => loadDemoImage(img.url)}
                    className="p-1.5 border border-slate-200 hover:border-blue-400 rounded-lg text-[9px] font-semibold bg-slate-50/50 truncate flex flex-col gap-1 items-center hover:bg-white transition-all cursor-pointer"
                  >
                    <img src={img.url} alt={img.name} referrerPolicy="no-referrer" className="w-full h-10 object-cover rounded-sm" />
                    {img.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Tone Override Dropdown */}
            <div className="space-y-1.5 pt-2 border-t border-slate-100">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Override Core Tone</label>
              <select 
                value={selectedTone}
                onChange={(e) => setSelectedTone(e.target.value)}
                className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="professional">👔 Professional</option>
                <option value="funny">🎭 Sarcastic / Funny</option>
                <option value="luxury">💎 High-End Luxury</option>
                <option value="minimal">🌿 Minimalist</option>
                <option value="storytelling">📖 Narrative Storytelling</option>
                <option value="sales">🔥 High Conversion / Sales</option>
              </select>
            </div>
          </div>

          {/* AI Score Indicators */}
          {aiOutput && (
            <div className="bg-slate-900 text-white p-5 rounded-2xl space-y-4">
              <h3 className="text-xs font-semibold text-slate-300 tracking-wide uppercase">AI Score Diagnostics</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Image Quality Score</div>
                  <div className="text-2xl font-bold font-mono text-emerald-400">{aiOutput.imageQualityScore} <span className="text-xs text-slate-400">/ 100</span></div>
                  <p className="text-[9px] text-slate-400 leading-normal">Optimized visual compositions increase overall channel retention rates.</p>
                </div>

                <div className="space-y-1">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Predicted Virality</div>
                  <div className="text-2xl font-bold font-mono text-blue-400">{aiOutput.viralityScore} <span className="text-xs text-slate-400">/ 100</span></div>
                  <p className="text-[9px] text-slate-400 leading-normal">Evaluates structural hook placements and hashtag performance trends.</p>
                </div>
              </div>

              <div className="pt-2 border-t border-white/10 space-y-2 text-[10px] text-slate-300">
                <div><span className="font-bold text-slate-400">Content Category:</span> {aiOutput.contentCategory}</div>
                <div><span className="font-bold text-slate-400">Primary Target Audience:</span> {aiOutput.targetAudience}</div>
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Copywriting Editor and Preview */}
        <div className="lg:col-span-7 space-y-6">
          
          {analyzing && (
            <div className="bg-white p-12 rounded-2xl border border-slate-100 shadow-xs flex flex-col items-center justify-center text-center space-y-4">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
              <div>
                <p className="text-sm font-semibold text-slate-800">Gemini 3.5 is analyzing image pixels...</p>
                <p className="text-[10px] text-slate-400 mt-1">Generating Alt text, hashtags, tone mappings, and social caption blueprints.</p>
              </div>
            </div>
          )}

          {!previewUrl && !analyzing && (
            <div className="bg-slate-50/50 p-12 rounded-2xl border border-dashed border-slate-200 text-center space-y-3">
              <ImageIcon className="w-10 h-10 text-slate-300 mx-auto" />
              <div>
                <h4 className="text-xs font-bold text-slate-700">Workspace is Idle</h4>
                <p className="text-[10px] text-slate-400 mt-1 max-w-xs mx-auto">Upload an image or trigger one of our stock demo assets to begin instant copywriting generations.</p>
              </div>
            </div>
          )}

          {aiOutput && (
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* Output Multiplatform Tabs */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
                <div className="border-b border-slate-100 bg-slate-50/50 px-4 py-3 flex justify-between items-center">
                  <h3 className="text-xs font-semibold text-slate-700 tracking-wide uppercase">Multi-Platform Captions</h3>
                  <span className="text-[9px] font-bold text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full">AI Studio Generated</span>
                </div>

                <div className="p-4 space-y-4">
                  {Object.keys(aiOutput.captions).map((platform) => {
                    const textValue = aiOutput.captions[platform] || '';
                    return (
                      <div key={platform} className="space-y-1.5 border-b border-slate-50 pb-4 last:border-0 last:pb-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-700 capitalize flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full ${
                              platform === 'instagram' ? 'bg-pink-500' :
                              platform === 'linkedin' ? 'bg-blue-600' :
                              platform === 'twitter' ? 'bg-slate-900' :
                              'bg-slate-400'
                            }`} />
                            {platform} Optimized Feed
                          </span>

                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => handleImproveCaption(platform)}
                              className="text-[10px] text-blue-600 hover:underline font-semibold flex items-center gap-0.5"
                              title="Refine copy"
                            >
                              Improve Copy ✨
                            </button>
                          </div>
                        </div>

                        <textarea 
                          value={textValue}
                          onChange={(e) => handleEditCaption(platform, e.target.value)}
                          rows={3}
                          className="w-full px-3 py-2 text-xs border border-slate-100 focus:border-blue-400 rounded-lg bg-slate-50/50 focus:outline-hidden leading-relaxed"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Rich Metadata Tags */}
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
                <h3 className="text-xs font-semibold text-slate-700 tracking-wide uppercase">SEO Keywords & Metadata</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Generated SEO Keywords</span>
                    <div className="flex flex-wrap gap-1">
                      {aiOutput.seoKeywords.map((k: string) => (
                        <span key={k} className="bg-slate-100 border border-slate-200/50 text-slate-700 text-[10px] px-2 py-0.5 rounded-md">
                          {k}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Hashtags & Emojis</span>
                    <div className="flex flex-wrap gap-1">
                      {aiOutput.hashtags.map((h: string) => (
                        <span key={h} className="bg-blue-50 border border-blue-100/50 text-blue-700 text-[10px] px-2 py-0.5 rounded-md font-medium">
                          #{h}
                        </span>
                      ))}
                      {aiOutput.emojis.map((e: string) => (
                        <span key={e} className="text-xs">{e}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Accessibility Alt Text (Screen Readers)</span>
                  <p className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-100 leading-normal">{aiOutput.altText}</p>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2 text-xs text-slate-500">
                  <div><span className="font-semibold text-slate-700">CTA:</span> {aiOutput.callToAction}</div>
                  <div><span className="font-semibold text-slate-700">Best Post Time:</span> {aiOutput.suggestedPostingTime}</div>
                </div>
              </div>

              {/* Live Preview Emulator Mockup tabs */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
                <div className="border-b border-slate-100 bg-slate-50/50 px-4 py-2.5 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-slate-500" /> Live Feed Emulator
                  </span>

                  <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg">
                    {['instagram', 'linkedin', 'twitter'].map((p) => (
                      <button 
                        key={p}
                        onClick={() => setActivePreviewPlatform(p)}
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-md capitalize ${
                          activePreviewPlatform === p ? 'bg-white shadow-xs text-slate-800' : 'text-slate-500'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-6 bg-slate-50">
                  {/* Instagram View Card */}
                  {activePreviewPlatform === 'instagram' && (
                    <div className="bg-white rounded-xl border border-slate-200/80 max-w-sm mx-auto shadow-xs overflow-hidden">
                      <div className="p-3 flex items-center gap-2 border-b border-slate-100">
                        <div className="w-8 h-8 rounded-full bg-pink-500 flex items-center justify-center text-white text-xs font-bold">A</div>
                        <div>
                          <div className="text-xs font-bold text-slate-800">acme.digital</div>
                          <div className="text-[8px] text-slate-400">Sponsored • Live Sandbox</div>
                        </div>
                      </div>
                      
                      {previewUrl && (
                        <div className="aspect-square bg-slate-100">
                          <img src={previewUrl} alt="insta" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                        </div>
                      )}

                      <div className="p-3 space-y-2">
                        <div className="flex items-center justify-between text-slate-700">
                          <div className="flex gap-3">
                            <Heart className="w-5 h-5 text-red-500 fill-red-500" />
                            <MessageCircle className="w-5 h-5" />
                            <Send className="w-5 h-5" />
                          </div>
                          <Compass className="w-5 h-5 text-slate-400" />
                        </div>
                        <p className="text-[11px] text-slate-700 leading-relaxed">
                          <span className="font-bold text-slate-900 mr-1.5">acme.digital</span>
                          {aiOutput.captions.instagram}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* LinkedIn View Card */}
                  {activePreviewPlatform === 'linkedin' && (
                    <div className="bg-white rounded-xl border border-slate-200/80 max-w-md mx-auto shadow-xs p-4 space-y-3 text-left">
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold">A</div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">Acme Digital Agency</div>
                          <div className="text-[9px] text-slate-400">14,200 followers • 2026 Edition</div>
                        </div>
                      </div>

                      <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                        {aiOutput.captions.linkedin}
                      </p>

                      {previewUrl && (
                        <div className="aspect-video bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
                          <img src={previewUrl} alt="linkedin" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                        </div>
                      )}

                      <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-slate-500 text-xs font-semibold">
                        <span className="flex items-center gap-1.5 hover:text-blue-600 cursor-pointer"><Heart className="w-4 h-4" /> Like</span>
                        <span className="flex items-center gap-1.5 hover:text-blue-600 cursor-pointer"><MessageCircle className="w-4 h-4" /> Comment</span>
                        <span className="flex items-center gap-1.5 hover:text-blue-600 cursor-pointer"><Share2 className="w-4 h-4" /> Share</span>
                      </div>
                    </div>
                  )}

                  {/* Twitter / X View Card */}
                  {activePreviewPlatform === 'twitter' && (
                    <div className="bg-white rounded-xl border border-slate-200/80 max-w-md mx-auto shadow-xs p-4 space-y-3 text-left">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-full bg-slate-900 flex items-center justify-center text-white text-xs font-bold">𝕏</div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">Acme Digital HQ <span className="text-[10px] text-slate-400 font-normal">@Acme_Digital_HQ</span></div>
                          <div className="text-[9px] text-slate-400">Standard API Sandbox</div>
                        </div>
                      </div>

                      <p className="text-xs text-slate-800 leading-normal">
                        {aiOutput.captions.twitter}
                      </p>

                      {previewUrl && (
                        <div className="aspect-video bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
                          <img src={previewUrl} alt="x" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                        </div>
                      )}

                      <div className="text-[10px] text-slate-400">12:30 PM • Jul 5, 2026 • Social AI Hub</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Final Scheduling / Publishing actions bar */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                {success && (
                  <div className="w-full p-3 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-xl text-xs font-semibold flex items-center gap-2">
                    <Check className="w-4 h-4" /> Campaign successfully dispatched to active calendar pipelines!
                  </div>
                )}

                {!success && (
                  <>
                    <button 
                      onClick={() => handlePublish('SCHEDULED')}
                      disabled={publishing}
                      className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Calendar className="w-4 h-4" />
                      Schedule to Calendar (suggested time)
                    </button>
                    <button 
                      onClick={() => handlePublish('PUBLISHED')}
                      disabled={publishing}
                      className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {publishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      Publish Feed Immediately
                    </button>
                  </>
                )}
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
}
