"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";

interface Params {
  params: {
    id: string;
  };
}

export default function EditGist({ params }: Params) {
  const { id } = params;
  const router = useRouter();
  const { userId } = useAuth();
  
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [isPublic, setIsPublic] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load the gist data
  useEffect(() => {
    async function loadGist() {
      try {
        const res = await fetch(`/api/gists/${id}`);
        if (!res.ok) {
          if (res.status === 404) {
            setError("Gist not found");
          } else if (res.status === 403) {
            setError("You don't have permission to edit this gist");
          } else {
            setError("Failed to load gist");
          }
          return;
        }
        
        const gist = await res.json();
        setTitle(gist.title);
        setDescription(gist.description || "");
        setCode(gist.code);
        setLanguage(gist.language);
        setIsPublic(gist.isPublic);
      } catch (err) {
        setError("An error occurred while loading the gist");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    loadGist();
  }, [id]);

  // Auto-save functionality
  useEffect(() => {
    if (!loading && code) {
      const handler = setTimeout(() => {
        saveGist();
      }, 2000); // Save after 2 seconds of inactivity

      return () => clearTimeout(handler);
    }
  }, [title, description, code, language, isPublic, loading]);

  async function saveGist() {
    try {
      const res = await fetch(`/api/gists/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          code,
          language,
          isPublic,
        }),
      });

      if (!res.ok) {
        throw new Error(`Failed to save: ${res.statusText}`);
      }
    } catch (err) {
      console.error("Auto-save failed:", err);
      // Optionally show a notification to the user
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    
    try {
      const res = await fetch(`/api/gists/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          code,
          language,
          isPublic,
        }),
      });

      if (!res.ok) {
        throw new Error(`Failed to update: ${res.statusText}`);
      }

      router.push(`/gists/${id}`);
      router.refresh();
    } catch (err) {
      setError("Failed to update gist");
      console.error(err);
      setLoading(false);
    }
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6 text-center">
        <h1 className="text-2xl font-bold mb-4">Error</h1>
        <p className="text-red-500 mb-4">{error}</p>
        <Button onClick={() => router.back()}>Go Back</Button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6 text-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Edit Gist</h1>
      
      {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="title" className="block text-sm font-medium mb-1">Title</label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Gist title"
            required
          />
        </div>
        
        <div>
          <label htmlFor="description" className="block text-sm font-medium mb-1">Description</label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description of your gist"
          />
        </div>
        
        <div>
          <label htmlFor="language" className="block text-sm font-medium mb-1">Language</label>
          <select
            id="language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full p-2 border rounded"
          >
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
            <option value="cpp">C++</option>
            <option value="html">HTML</option>
            <option value="css">CSS</option>
            <option value="markdown">Markdown</option>
            <option value="other">Other</option>
          </select>
        </div>
        
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="isPublic"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
            className="h-4 w-4"
          />
          <label htmlFor="isPublic" className="text-sm">Make this gist public</label>
        </div>
        
        <div>
          <label htmlFor="code" className="block text-sm font-medium mb-1">Code</label>
          <Textarea
            id="code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Write your code here..."
            rows={20}
            required
          />
        </div>
        
        <div className="flex gap-4">
          <Button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save Gist"}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.push(`/gists/${id}`)}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}