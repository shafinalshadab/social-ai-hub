/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Users, CheckCircle2, AlertCircle, Eye, ThumbsUp, Send, Loader2, 
  Clock, Check, X, FileEdit, MessageSquare, CornerDownRight, Save, Edit2
} from 'lucide-react';
import { Post, PostStatus } from '../types';

interface TeamDashProps {
  currentRole: 'COMPANY_OWNER' | 'TEAM_MEMBER';
  onRefreshLogs?: () => void;
}

export default function TeamDash({ currentRole, onRefreshLogs }: TeamDashProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  // Rejection feedback state
  const [feedbackPostId, setFeedbackPostId] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState('');

  // Creator in-place edit state
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [editingCaption, setEditingCaption] = useState('');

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

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleUpdateStatus = async (id: string, newStatus: PostStatus) => {
    setLoadingId(id);
    try {
      const res = await fetch(`/api/posts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          status: newStatus,
          // If approved, we can clear old feedback
          ...(newStatus === 'SCHEDULED' ? { feedbackComment: null, feedbackBy: null } : {})
        })
      });
      if (res.ok) {
        await fetchPosts();
        if (onRefreshLogs) onRefreshLogs();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingId(null);
    }
  };

  const handleRejectWithFeedback = async (id: string) => {
    if (!feedbackText.trim()) return;
    setLoadingId(id);
    try {
      const res = await fetch(`/api/posts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'DRAFT',
          feedbackComment: feedbackText.trim(),
          feedbackBy: currentRole === 'COMPANY_OWNER' ? 'Alexander Mercer (Company Owner)' : 'Social Media Manager'
        })
      });
      if (res.ok) {
        setFeedbackPostId(null);
        setFeedbackText('');
        await fetchPosts();
        if (onRefreshLogs) onRefreshLogs();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingId(null);
    }
  };

  const handleSaveAndResubmit = async (id: string) => {
    if (!editingCaption.trim() || !editingPost) return;
    setLoadingId(id);
    try {
      // Find active platform key
      const activePlatform = editingPost.platforms[0] || 'linkedin';
      const updatedCaptions = {
        ...editingPost.captions,
        [activePlatform]: editingCaption.trim()
      };

      const res = await fetch(`/api/posts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          captions: updatedCaptions,
          status: 'PENDING_APPROVAL',
          feedbackComment: null, // Clear feedback on resubmission
          feedbackBy: null
        })
      });
      if (res.ok) {
        setEditingPost(null);
        setEditingCaption('');
        await fetchPosts();
        if (onRefreshLogs) onRefreshLogs();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingId(null);
    }
  };

  // Mock team members
  const teamMembers = [
    { name: 'Alexander Mercer', role: 'Company Owner', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=80&q=80' },
    { name: 'Marcus Chen', role: 'Content Creator', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&q=80' },
    { name: 'Elena Rostova', role: 'Designer / Copywriter', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80' }
  ];

  const pendingApprovals = posts.filter(p => p.status === 'PENDING_APPROVAL');
  const draftPosts = posts.filter(p => p.status === 'DRAFT');

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold tracking-tight font-display text-slate-800">Collaboration & Approvals Board</h2>
        <p className="text-sm text-slate-400">Track assigned campaigns, submit drafts, review revision feedback, and launch live social media content with manager approvals.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Approvals/Work queue */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Active Review Queue */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-800 tracking-wider uppercase flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500" /> Review Queue ({pendingApprovals.length})
              </span>
              <span className="text-[10px] text-slate-400 normal-case font-normal">
                {currentRole === 'COMPANY_OWNER' ? 'You have full approval authority' : 'Viewing queue as content creator'}
              </span>
            </h3>

            {pendingApprovals.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center text-slate-400 border border-dashed border-slate-200 rounded-xl bg-slate-50/20">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-2" />
                <p className="text-xs font-semibold text-slate-700">No posts waiting for review!</p>
                <p className="text-[10px] text-slate-400 mt-0.5">All campaigns are approved or scheduled.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingApprovals.map((p) => (
                  <div key={p.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/40 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        {p.mediaUrl && (
                          <img src={p.mediaUrl} alt="post" referrerPolicy="no-referrer" className="w-12 h-12 object-cover rounded-lg border border-slate-200" />
                        )}
                        <div>
                          <div className="text-xs font-bold text-slate-800">Submitted by: {p.authorName}</div>
                          <div className="text-[10px] text-slate-400 capitalize">Platforms: {p.platforms.join(', ')}</div>
                        </div>
                      </div>
                      
                      <span className="text-[9px] uppercase font-bold text-amber-600 bg-amber-50 border border-amber-200/50 px-2.5 py-0.5 rounded-full">
                        Pending Approval
                      </span>
                    </div>

                    <div className="bg-white p-3 rounded-lg border border-slate-200/60 text-xs text-slate-600 leading-relaxed italic">
                      "{p.captions.linkedin || p.captions.instagram || p.captions.twitter || p.captions.facebook}"
                    </div>

                    {/* Inline feedback writer form */}
                    {feedbackPostId === p.id ? (
                      <div className="p-3 bg-red-50/50 border border-red-100 rounded-lg space-y-2 animate-in fade-in slide-in-from-top-1">
                        <label className="text-[10px] font-bold text-red-700 flex items-center gap-1">
                          <MessageSquare className="w-3 h-3" /> Specify Revision Guidelines & Required Changes
                        </label>
                        <textarea
                          value={feedbackText}
                          onChange={(e) => setFeedbackText(e.target.value)}
                          placeholder="e.g. Please use more action-oriented verbs, reduce hashtags to 3 max, and mention our custom pricing launch."
                          className="w-full p-2 text-xs border border-slate-200 rounded-md focus:border-red-400 bg-white"
                          rows={2}
                        />
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => { setFeedbackPostId(null); setFeedbackText(''); }}
                            className="px-2.5 py-1 text-[10px] border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-md font-semibold cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleRejectWithFeedback(p.id)}
                            disabled={loadingId === p.id || !feedbackText.trim()}
                            className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white rounded-md text-[10px] font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            {loadingId === p.id ? 'Submitting...' : 'Return with Revision Request'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* Approver action buttons */
                      <div className="flex justify-end gap-2 pt-1">
                        {currentRole === 'COMPANY_OWNER' ? (
                          <>
                            <button 
                              onClick={() => { setFeedbackPostId(p.id); setFeedbackText(''); }}
                              disabled={loadingId === p.id}
                              className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5 text-red-500" /> Request Edits
                            </button>
                            <button 
                              onClick={() => handleUpdateStatus(p.id, 'SCHEDULED')}
                              disabled={loadingId === p.id}
                              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                            >
                              {loadingId === p.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ThumbsUp className="w-3.5 h-3.5" />}
                              Approve & Schedule
                            </button>
                          </>
                        ) : (
                          <div className="text-[10px] text-slate-400 flex items-center gap-1 bg-slate-100/80 px-2.5 py-1 rounded-md">
                            <AlertCircle className="w-3 h-3 text-slate-500" /> Approval requires Workspace Company Owner role
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Drafts List */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-800 tracking-wider uppercase flex items-center gap-2">
              <FileEdit className="w-4 h-4 text-slate-500" /> Active Drafts & Content Creator Workspace ({draftPosts.length})
            </h3>

            {draftPosts.length === 0 ? (
              <p className="text-xs text-slate-400 py-2">No active drafts found in this workspace. Create custom captions in the AI generation tab.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {draftPosts.map((p) => {
                  const isPostEditing = editingPost?.id === p.id;
                  const activeCaptionText = p.captions.linkedin || p.captions.instagram || p.captions.twitter || p.captions.facebook || '';
                  
                  return (
                    <div key={p.id} className="py-4 space-y-3 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {p.mediaUrl && (
                            <img src={p.mediaUrl} alt="draft" referrerPolicy="no-referrer" className="w-10 h-10 object-cover rounded-md border border-slate-200" />
                          )}
                          <div>
                            <div className="text-xs font-bold text-slate-800 max-w-xs truncate">
                              {activeCaptionText || 'Untitled Draft Post'}
                            </div>
                            <div className="text-[9px] text-slate-400">Created by {p.authorName} • Platforms: <span className="capitalize font-semibold text-slate-500">{p.platforms.join(', ')}</span></div>
                          </div>
                        </div>

                        {!isPostEditing && (
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => {
                                setEditingPost(p);
                                setEditingCaption(activeCaptionText);
                              }}
                              className="p-1.5 hover:bg-slate-50 border border-slate-200 rounded-lg text-slate-500 hover:text-slate-800 cursor-pointer"
                              title="Direct edit caption"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => handleUpdateStatus(p.id, 'PENDING_APPROVAL')}
                              className="px-2.5 py-1.5 border border-slate-200 hover:border-blue-300 hover:bg-blue-50/20 text-blue-600 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Send className="w-3 h-3" /> Submit for Review
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Display feedback box if rejected */}
                      {p.feedbackComment && (
                        <div className="p-3 bg-red-50/50 border border-red-100 text-[11px] rounded-lg text-red-900 space-y-1">
                          <div className="flex items-center gap-1 font-bold">
                            <AlertCircle className="w-3.5 h-3.5 text-red-500" /> Revisions Requested by {p.feedbackBy || 'Approver'}
                          </div>
                          <p className="italic text-slate-600 pl-4">"{p.feedbackComment}"</p>
                        </div>
                      )}

                      {/* Creator Direct Caption Editor */}
                      {isPostEditing && (
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5 animate-in fade-in slide-in-from-top-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-slate-700 flex items-center gap-1">
                              <CornerDownRight className="w-3.5 h-3.5 text-slate-400" /> Live Editor for {p.platforms[0] || 'Social Caption'} Feed
                            </span>
                            <span className="text-[9px] text-slate-400">Edits automatically clear review rejection logs</span>
                          </div>
                          <textarea
                            value={editingCaption}
                            onChange={(e) => setEditingCaption(e.target.value)}
                            className="w-full p-2.5 text-xs border border-slate-200 rounded-md focus:border-blue-400 bg-white"
                            rows={3}
                          />
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => { setEditingPost(null); setEditingCaption(''); }}
                              className="px-2.5 py-1 text-[10px] border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-md font-semibold cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleSaveAndResubmit(p.id)}
                              disabled={loadingId === p.id || !editingCaption.trim()}
                              className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
                            >
                              <Save className="w-3.5 h-3.5" /> Save & Resubmit
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Team roster bar */}
        <div className="space-y-4">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-800 tracking-wider uppercase flex items-center gap-2">
              <Users className="w-4 h-4 text-slate-500" /> Workspace Team
            </h3>

            <div className="space-y-4">
              {teamMembers.map((member, i) => (
                <div key={i} className="flex items-center gap-3">
                  <img src={member.avatar} alt={member.name} referrerPolicy="no-referrer" className="w-10 h-10 object-cover rounded-full border border-slate-200" />
                  <div>
                    <div className="text-xs font-bold text-slate-800">{member.name}</div>
                    <div className="text-[10px] text-slate-400">{member.role}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-100">
              <button 
                onClick={() => alert('Invite new workspace team member with role permissions?') }
                className="w-full py-2 border border-dashed border-slate-300 hover:border-slate-400 text-slate-600 rounded-lg text-xs font-semibold cursor-pointer"
              >
                + Invite Collaborator
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
