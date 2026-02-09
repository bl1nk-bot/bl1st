"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";

interface GistFavoriteButtonProps {
  gistId: string;
  initialCount?: number;
  initialFavorited?: boolean;
}

export default function GistFavoriteButton({ 
  gistId, 
  initialCount = 0, 
  initialFavorited = false 
}: GistFavoriteButtonProps) {
  const { userId, isSignedIn } = useAuth();
  const [favorited, setFavorited] = useState(initialFavorited);
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load favorite status on mount if user is signed in
  useEffect(() => {
    if (isSignedIn) {
      const loadFavoriteStatus = async () => {
        try {
          const response = await fetch(`/api/gists/${gistId}/favorites`);
          if (response.ok) {
            const data = await response.json();
            setFavorited(data.favorited);
            setCount(data.count);
          }
        } catch (err) {
          console.error("Error loading favorite status:", err);
        }
      };

      loadFavoriteStatus();
    } else {
      // If not signed in, use initial values
      setFavorited(initialFavorited);
      setCount(initialCount);
    }
  }, [gistId, isSignedIn]);

  const toggleFavorite = async () => {
    if (!isSignedIn) {
      alert("Please sign in to favorite gists");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/gists/${gistId}/favorites`, {
        method: "POST",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to toggle favorite");
      }

      const data = await response.json();
      setFavorited(data.favorited);
      setCount(data.count);
    } catch (err: any) {
      setError(err.message || "An error occurred");
      console.error("Error toggling favorite:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        variant={favorited ? "default" : "outline"}
        size="sm"
        onClick={toggleFavorite}
        disabled={loading}
        className={favorited ? "bg-red-500 hover:bg-red-600" : ""}
      >
        {favorited ? "★" : "☆"} {count}
      </Button>
      {error && <p className="text-red-500 text-sm">{error}</p>}
    </div>
  );
}