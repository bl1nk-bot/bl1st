"use client";

import { useState, useEffect } from "react";

interface GistStatusIndicatorProps {
  gistId: string;
}

export default function GistStatusIndicator({ gistId }: GistStatusIndicatorProps) {
  const [status, setStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/gists/${gistId}/status`);
        if (!response.ok) throw new Error("Failed to fetch status");
        
        const data = await response.json();
        setStatus(data);
      } catch (err) {
        console.error("Error fetching gist status:", err);
        setError("Failed to load status");
      } finally {
        setLoading(false);
      }
    };

    fetchStatus();
  }, [gistId]);

  if (loading) {
    return <span className="text-sm">Loading...</span>;
  }

  if (error || !status) {
    return <span className="text-sm text-red-500">Error</span>;
  }

  // Determine status color based on status
  let statusColor = "bg-gray-500";
  switch (status.statusColor) {
    case "red":
      statusColor = "bg-red-500";
      break;
    case "green":
      statusColor = "bg-green-500";
      break;
    case "yellow":
      statusColor = "bg-yellow-500";
      break;
  }

  return (
    <div className="flex items-center gap-2 text-sm">
      <span className={`inline-block h-2 w-2 rounded-full ${statusColor}`}></span>
      <span>{status.statusText} ({status.daysSinceUpdate} days ago)</span>
    </div>
  );
}