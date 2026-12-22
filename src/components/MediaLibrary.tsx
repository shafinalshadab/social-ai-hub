/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  FolderOpen, Search, Image as ImageIcon, Sparkles, Sliders, Crop, 
  Layers, Minimize, Trash2, Check, AlertTriangle, FileImage
} from 'lucide-react';

interface MediaItem {
  id: string;
  name: string;
  url: string;
  tags: string[];
  size: string;
  resolution: string;
}

export default function MediaLibrary() {
  const [search, setSearch] = useState('');
  const [selectedFolder, setSelectedFolder] = useState<string>('all');
  const [selectedAsset, setSelectedAsset] = useState<MediaItem | null>(null);
  
  // Interactive mock states
  const [compressing, setCompressing] = useState(false);
  const [backgroundRemoving, setBackgroundRemoving] = useState(false);
  const [cropActive, setCropActive] = useState(false);
  const [actionDone, setActionDone] = useState<string | null>(null);

  const [assets, setAssets] = useState<MediaItem[]>([
    {
      id: 'm-1',
      name: 'Acme Growth Dashboard Mockup.jpg',
      url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=400&q=80',
      tags: ['dashboard', 'tech', 'infographic'],
      size: '2.4 MB',
      resolution: '2400 x 1600'
    },
    {
      id: 'm-2',
      name: 'Startup Team Working.jpg',
      url: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=400&q=80',
      tags: ['team', 'office', 'collaboration'],
      size: '1.8 MB',
      resolution: '1920 x 1080'
    },
    {
      id: 'm-3',
      name: 'Visual Creative Roadmap.jpg',
      url: 'https://images.unsplash.com/photo-1542744094-3a31f103e35f?auto=format&fit=crop&w=400&q=80',
      tags: ['board', 'strategy', 'planner'],
      size: '3.1 MB',
      resolution: '3000 x 2000'
    },
    {
      id: 'm-4',
      name: 'Modern Office Lobby Workspace.jpg',
      url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=400&q=80',
      tags: ['workspace', 'interiors', 'acme'],
      size: '1.2 MB',
      resolution: '1920 x 1280'
    }
  ]);

  const folders = [
    { id: 'all', name: 'All Media Assets', count: assets.length },
    { id: 'campaigns', name: 'Campaign Mockups', count: 2 },
    { id: 'spotlights', name: 'Team Spotlights', count: 1 },
    { id: 'banners', name: 'Banners & Layouts', count: 1 }
  ];

  const filteredAssets = assets.filter(asset => {
    const matchesSearch = asset.name.toLowerCase().includes(search.toLowerCase()) || 
                          asset.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
    
    if (selectedFolder === 'all') return matchesSearch;
    if (selectedFolder === 'campaigns') return matchesSearch && (asset.id === 'm-1' || asset.id === 'm-3');
    if (selectedFolder === 'spotlights') return matchesSearch && asset.id === 'm-2';
    if (selectedFolder === 'banners') return matchesSearch && asset.id === 'm-4';
    return matchesSearch;
  });

  const handleDuplicateCheck = () => {
    alert('AI Duplicate Finder scanned the library. 0 exact duplicate binary signatures were identified.');
  };

  // Image editing tools
  const triggerBackgroundRemoval = () => {
    setBackgroundRemoving(true);
    setActionDone(null);
    setTimeout(() => {
      setBackgroundRemoving(false);
      setActionDone('Background Removed Successfully! Visual layers detached.');
    }, 1500);
  };

  const triggerCompression = () => {
    if (!selectedAsset) return;
    setCompressing(true);
    setActionDone(null);
    setTimeout(() => {
      setCompressing(false);
      setAssets(assets.map(a => {
        if (a.id === selectedAsset.id) {
          return { ...a, size: '420 KB (Compressed by 80%)' };
        }
        return a;
      }));
      setActionDone('Lossless Compression complete. Size optimized for web standards.');
    }, 1200);
  };

  return (
    <div className="space-y-6">
      
      {/* Folder Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight font-display text-slate-900">Workspace Library</h2>
          <p className="text-sm text-slate-500">Organize static assets, run bulk search filters, and access built-in image tuning workflows.</p>
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <button 
            onClick={handleDuplicateCheck}
            className="flex-1 sm:flex-initial px-3.5 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
            Duplicate Scan
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Sidebar Nav */}
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs space-y-2">
            <h3 className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide px-2">Folders</h3>
            
            {folders.map(f => (
              <button
                key={f.id}
                onClick={() => setSelectedFolder(f.id)}
                className={`w-full flex items-center justify-between p-2.5 rounded-lg text-xs font-semibold transition-colors ${
                  selectedFolder === f.id 
                    ? 'bg-blue-50 text-blue-600' 
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2">
                  <FolderOpen className="w-4 h-4" />
                  {f.name}
                </span>
                <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full text-[10px]">
                  {f.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Gallery Grid */}
        <div className="lg:col-span-3 space-y-4">
          
          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input 
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search assets by filename, tags or categories..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-400 text-sm bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {filteredAssets.map(asset => (
              <div 
                key={asset.id} 
                onClick={() => {
                  setSelectedAsset(asset);
                  setActionDone(null);
                }}
                className={`bg-white rounded-2xl border transition-all overflow-hidden cursor-pointer group ${
                  selectedAsset?.id === asset.id ? 'border-blue-500 ring-2 ring-blue-100' : 'border-slate-100 hover:border-slate-200'
                }`}
              >
                <div className="aspect-video relative overflow-hidden bg-slate-50">
                  <img 
                    src={asset.url} 
                    alt={asset.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                  <span className="absolute top-2 right-2 bg-slate-900/60 text-white text-[9px] font-mono px-2 py-0.5 rounded-md backdrop-blur-xs">
                    {asset.resolution}
                  </span>
                </div>
                <div className="p-3.5 space-y-2">
                  <div className="text-xs font-semibold text-slate-800 truncate" title={asset.name}>
                    {asset.name}
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>{asset.size}</span>
                    <span className="flex gap-1">
                      {asset.tags.slice(0, 2).map(t => (
                        <span key={t} className="bg-slate-50 border border-slate-200/50 px-1.5 py-0.5 rounded-md text-[9px]">#{t}</span>
                      ))}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Asset Info Draw Tool Drawer */}
          {selectedAsset && (
            <div className="bg-slate-900 text-white p-5 rounded-2xl border border-white/10 shadow-lg space-y-4 animate-in fade-in slide-in-from-bottom-5 duration-200">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-white/10 pb-3">
                <div>
                  <h4 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
                    <FileImage className="w-4 h-4 text-blue-400" />
                    {selectedAsset.name}
                  </h4>
                  <p className="text-[10px] text-slate-400">Resolution: {selectedAsset.resolution} | Size: {selectedAsset.size}</p>
                </div>
                <button 
                  onClick={() => setSelectedAsset(null)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Dismiss Workspace Toolbelt
                </button>
              </div>

              {/* Editing controls panel */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <button 
                  onClick={triggerBackgroundRemoval}
                  disabled={backgroundRemoving}
                  className="p-3 bg-white/5 hover:bg-white/10 rounded-xl border border-white/5 transition-all text-left flex flex-col justify-between h-24 disabled:opacity-50 cursor-pointer"
                >
                  <Sparkles className="w-5 h-5 text-purple-400" />
                  <div>
                    <div className="text-xs font-semibold text-slate-200">Background Removal</div>
                    <div className="text-[9px] text-slate-400">AI cutout mapping</div>
                  </div>
                </button>

                <button 
                  onClick={triggerCompression}
                  disabled={compressing}
                  className="p-3 bg-white/5 hover:bg-white/10 rounded-xl border border-white/5 transition-all text-left flex flex-col justify-between h-24 disabled:opacity-50 cursor-pointer"
                >
                  <Minimize className="w-5 h-5 text-blue-400" />
                  <div>
                    <div className="text-xs font-semibold text-slate-200">Compress Image</div>
                    <div className="text-[9px] text-slate-400">Reduce payload size</div>
                  </div>
                </button>

                <button 
                  onClick={() => {
                    setCropActive(!cropActive);
                    setActionDone(null);
                  }}
                  className={`p-3 rounded-xl border transition-all text-left flex flex-col justify-between h-24 cursor-pointer ${
                    cropActive ? 'bg-blue-600/20 border-blue-500' : 'bg-white/5 hover:bg-white/10 border-white/5'
                  }`}
                >
                  <Crop className="w-5 h-5 text-emerald-400" />
                  <div>
                    <div className="text-xs font-semibold text-slate-200">Interactive Crop</div>
                    <div className="text-[9px] text-slate-400">Aspect adjustments</div>
                  </div>
                </button>

                <button 
                  onClick={() => {
                    setActionDone('Image resized to standard 1:1 Instagram Box guidelines.');
                  }}
                  className="p-3 bg-white/5 hover:bg-white/10 rounded-xl border border-white/5 transition-all text-left flex flex-col justify-between h-24 cursor-pointer"
                >
                  <Sliders className="w-5 h-5 text-amber-400" />
                  <div>
                    <div className="text-xs font-semibold text-slate-200">Smart Resize</div>
                    <div className="text-[9px] text-slate-400">Standard feed scales</div>
                  </div>
                </button>
              </div>

              {/* Action outputs feedback */}
              {actionDone && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-medium">
                  <Check className="w-4 h-4" />
                  {actionDone}
                </div>
              )}

              {backgroundRemoving && (
                <div className="flex items-center gap-2 text-xs text-purple-300">
                  <div className="animate-pulse h-2 w-2 rounded-full bg-purple-400"></div>
                  Generating high-contrast visual foreground mask... please wait.
                </div>
              )}

              {compressing && (
                <div className="flex items-center gap-2 text-xs text-blue-300">
                  <div className="animate-pulse h-2 w-2 rounded-full bg-blue-400"></div>
                  Performing lossless visual downsampling...
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
