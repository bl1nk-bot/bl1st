"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user: {
    username: string | null;
    avatar: string | null;
  };
}

interface GistCommentsProps {
  gistId: string;
}

export default function GistComments({ gistId }: GistCommentsProps) {
  const { userId, isSignedIn } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load comments
  useEffect(() => {
    const loadComments = async () => {
      try {
        const response = await fetch(`/api/gists/${gistId}/comments`);
        if (!response.ok) throw new Error("Failed to load comments");
        
        const data = await response.json();
        setComments(data);
      } catch (err) {
        console.error("Error loading comments:", err);
        setError("Failed to load comments");
      } finally {
        setLoading(false);
      }
    };

    loadComments();
  }, [gistId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isSignedIn) {
      setError("You must be signed in to comment");
      return;
    }
    
    if (!newComment.trim()) {
      setError("Comment cannot be empty");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`/api/gists/${gistId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newComment }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to add comment");
      }

      const newCommentData = await response.json();
      setComments([...comments, newCommentData]);
      setNewComment("");
    } catch (err: any) {
      setError(err.message || "Failed to add comment");
      console.error("Error adding comment:", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-8">
      <h3 className="text-xl font-semibold mb-4">Comments ({comments.length})</h3>
      
      {isSignedIn ? (
        <form onSubmit={handleSubmit} className="mb-6">
          <div className="mb-2">
            <Textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              rows={3}
              disabled={submitting}
            />
          </div>
          <div className="flex justify-between items-center">
            <div>
              {error && <p className="text-red-500 text-sm">{error}</p>}
            </div>
            <Button type="submit" disabled={submitting || !newComment.trim()}>
              {submitting ? "Posting..." : "Post Comment"}
            </Button>
          </div>
        </form>
      ) : (
        <p className="text-gray-500 mb-6">Sign in to add a comment</p>
      )}

      {loading ? (
        <p className="text-gray-500">Loading comments...</p>
      ) : error && !comments.length ? (
        <p className="text-red-500">Failed to load comments</p>
      ) : comments.length === 0 ? (
        <p className="text-gray-500">No comments yet. Be the first to comment!</p>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment.id} className="border-b pb-4 last:border-0 last:pb-0">
              <div className="flex items-start gap-3">
                <div className="bg-gray-200 border-2 border-dashed rounded-xl w-8 h-8" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium">
                      {comment.user.username || "Anonymous"}
                    </span>
                    <span className="text-gray-500 text-sm">
                      {new Date(comment.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-gray-700">{comment.content}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}