"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface Thread {
  id: string;
  title: string;
  content: string;
  type: 'comment' | 'issue' | 'discussion' | 'question' | 'feedback';
  status: 'open' | 'in-progress' | 'resolved' | 'closed' | 'needs-info';
  authorId: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  resolverId?: string;
  gistId?: string;
  relatedCommentId?: string;
  participants: string[];
  tags: string[];
  author: {
    username: string | null;
    avatar: string | null;
  };
}

interface ThreadListProps {
  gistId?: string;
  showForm?: boolean;
}

export default function ThreadList({ gistId, showForm = true }: ThreadListProps) {
  const { userId, isSignedIn } = useAuth();
  const [threads, setThreads] = useState<Thread[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newThreadTitle, setNewThreadTitle] = useState("");
  const [newThreadContent, setNewThreadContent] = useState("");
  const [newThreadType, setNewThreadType] = useState<"discussion" | "question" | "issue" | "feedback" | "comment">("discussion");
  const [creating, setCreating] = useState(false);

  // Load threads
  useEffect(() => {
    const loadThreads = async () => {
      try {
        let url = "/api/threads";
        if (gistId) {
          url += `?gistId=${gistId}`;
        }
        
        const response = await fetch(url);
        if (!response.ok) throw new Error("Failed to load threads");
        
        const data = await response.json();
        setThreads(data);
      } catch (err) {
        console.error("Error loading threads:", err);
        setError("Failed to load threads");
      } finally {
        setLoading(false);
      }
    };

    loadThreads();
  }, [gistId]);

  const handleCreateThread = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isSignedIn) {
      setError("You must be signed in to create a thread");
      return;
    }
    
    if (!newThreadTitle.trim() || !newThreadContent.trim()) {
      setError("Title and content are required");
      return;
    }

    setCreating(true);
    setError(null);

    try {
      const response = await fetch("/api/threads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newThreadTitle,
          content: newThreadContent,
          type: newThreadType,
          ...(gistId && { gistId }),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to create thread");
      }

      const newThread = await response.json();
      setThreads([newThread, ...threads]);
      setNewThreadTitle("");
      setNewThreadContent("");
      setNewThreadType("discussion");
    } catch (err: any) {
      setError(err.message || "Failed to create thread");
      console.error("Error creating thread:", err);
    } finally {
      setCreating(false);
    }
  };

  const handleUpdateStatus = async (threadId: string, newStatus: ThreadStatus) => {
    try {
      const response = await fetch(`/api/threads/${threadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update thread");
      }

      const updatedThread = await response.json();
      setThreads(threads.map(t => t.id === threadId ? updatedThread : t));
    } catch (err: any) {
      setError(err.message || "Failed to update thread");
      console.error("Error updating thread:", err);
    }
  };

  // Helper to get status badge variant
  const getStatusVariant = (status: ThreadStatus) => {
    switch (status) {
      case 'open': return 'bg-gray-100 text-gray-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'closed': return 'bg-red-100 text-red-800';
      case 'needs-info': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {showForm && isSignedIn && (
        <form onSubmit={handleSubmit} className="glass-card p-6 rounded-xl border-0">
          <h3 className="text-lg font-semibold mb-4">Start a new thread</h3>
          <div className="space-y-4">
            <Input
              value={newThreadTitle}
              onChange={(e) => setNewThreadTitle(e.target.value)}
              placeholder="Thread title"
              required
            />
            <select
              value={newThreadType}
              onChange={(e) => setNewThreadType(e.target.value as any)}
              className="w-full p-2 border rounded bg-background/50 backdrop-blur"
            >
              <option value="discussion">Discussion</option>
              <option value="question">Question</option>
              <option value="issue">Issue</option>
              <option value="feedback">Feedback</option>
              <option value="comment">Comment</option>
            </select>
            <Textarea
              value={newThreadContent}
              onChange={(e) => setNewThreadContent(e.target.value)}
              placeholder="Describe your thread..."
              rows={4}
              required
            />
            <div className="flex justify-between items-center">
              <div>
                {error && <p className="text-red-500 text-sm">{error}</p>}
              </div>
              <Button type="submit" disabled={creating}>
                {creating ? "Creating..." : "Create Thread"}
              </Button>
            </div>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-center py-4">Loading threads...</p>
      ) : error && !threads.length ? (
        <p className="text-center py-4 text-red-500">Error: {error}</p>
      ) : threads.length === 0 ? (
        <p className="text-center py-4 text-gray-500">No threads found</p>
      ) : (
        <div className="space-y-4">
          {threads.map((thread) => (
            <div key={thread.id} className="glass-card p-4 rounded-lg border-0">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-semibold">{thread.title}</h4>
                <span className={`text-xs px-2 py-1 rounded-full ${getStatusVariant(thread.status)}`}>
                  {thread.status}
                </span>
              </div>
              <div className="flex items-center text-sm text-muted-foreground mb-3">
                <span>by {thread.author.username || 'Anonymous'}</span>
                <span className="mx-2">•</span>
                <span>{new Date(thread.createdAt).toLocaleDateString()}</span>
                {thread.type && (
                  <>
                    <span className="mx-2">•</span>
                    <span>{thread.type}</span>
                  </>
                )}
              </div>
              <p className="text-sm mb-4">{thread.content}</p>
              <div className="flex justify-between items-center">
                <div className="flex gap-2">
                  {thread.status !== 'resolved' && thread.status !== 'closed' && (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleUpdateStatus(thread.id, 'resolved')}
                    >
                      Mark Resolved
                    </Button>
                  )}
                  {thread.status === 'resolved' && (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleUpdateStatus(thread.id, 'open')}
                    >
                      Reopen
                    </Button>
                  )}
                </div>
                <div className="text-xs text-muted-foreground">
                  {thread._count?.comments || 0} comments
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}