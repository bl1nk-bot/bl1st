"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import ErrorBoundary from "@/components/ErrorBoundary";
import MonacoEditor from "@monaco-editor/react";

interface GistEditorProps {
  initialGist?: {
    id?: string;
    title: string;
    description?: string;
    code: string;
    language?: string;
    isPublic?: boolean;
    updatedAt?: string;
  };
  onSaveSuccess?: (gist: any) => void;
}

export default function GistEditor({ initialGist, onSaveSuccess }: GistEditorProps) {
  const { userId, isSignedIn } = useAuth();
  const router = useRouter();

  const [title, setTitle] = useState(initialGist?.title || "");
  const [description, setDescription] = useState(initialGist?.description || "");
  const [code, setCode] = useState(initialGist?.code || "");
  const [language, setLanguage] = useState(initialGist?.language || "javascript");
  const [isPublic, setIsPublic] = useState(initialGist?.isPublic ?? true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState(initialGist?.updatedAt || null);
  const [hasConflicts, setHasConflicts] = useState(false);

  // Auto-save functionality
  useEffect(() => {
    if (isSignedIn && code && !hasConflicts) {
      const handler = setTimeout(async () => {
        await saveGist(true); // auto-save
      }, 3000); // Auto-save after 3 seconds of inactivity

      return () => clearTimeout(handler);
    }
  }, [title, description, code, language, isPublic, isSignedIn, hasConflicts]);

  const saveGist = async (isAutoSave = false) => {
    if (!isSignedIn) {
      setError("You must be signed in to save a gist");
      return;
    }

    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    if (!code.trim()) {
      setError("Code is required");
      return;
    }

    setSaving(true);
    if (!isAutoSave) setSaveStatus("saving");

    try {
      const gistData = {
        title,
        description,
        code,
        language,
        isPublic,
      };

      let response;
      if (initialGist?.id) {
        // Update existing gist
        response = await fetch(`/api/gists/${initialGist.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(gistData),
        });
      } else {
        // Create new gist
        response = await fetch("/api/gists", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(gistData),
        });
      }

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Failed to ${initialGist?.id ? 'update' : 'create'} gist`);
      }

      const savedGist = await response.json();

      if (!isAutoSave) {
        setSaveStatus("saved");
        setError(null);
        setHasConflicts(false);

        if (onSaveSuccess) {
          onSaveSuccess(savedGist);
        } else {
          // Redirect to the gist page after saving
          router.push(`/gists/${savedGist.id}`);
          router.refresh();
        }
      } else {
        setSaveStatus("saved");
      }
    } catch (err: any) {
      console.error("Save error:", err);
      setError(err.message || "An error occurred while saving");
    } finally {
      setSaving(false);

      // Reset saved status after 2 seconds
      if (!isAutoSave) {
        setTimeout(() => setSaveStatus("idle"), 2000);
      } else {
        setTimeout(() => {
          if (saveStatus === "saved") {
            setSaveStatus("idle");
          }
        }, 2000);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveGist(false); // Manual save
  };

  const handleRefresh = () => {
    // Refresh the page to get the latest version
    window.location.reload();
  };

  if (hasConflicts) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="glass-card rounded-xl p-6 border-0">
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-6">
            <div className="flex items-start">
              <svg className="h-6 w-6 text-red-500 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div>
                <h3 className="text-red-500 font-bold text-lg">Edit Conflict Detected</h3>
                <p className="text-red-500/80 mt-2">
                  Another user has modified this gist. Your changes are preserved, but you'll need to refresh to see the latest version.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button onClick={handleRefresh}>Refresh and Continue</Button>
                  <Button variant="outline" onClick={() => router.back()}>Go Back</Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary fallback={<div className="glass-card p-4 text-center">Error loading editor</div>}>
      <div className="glass-card rounded-xl p-6 border-0">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="title" className="block text-sm font-medium mb-2">Title *</label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Gist title"
              required
              disabled={hasConflicts}
              className="bg-background/50 backdrop-blur"
            />
          </div>
          
          <div>
            <label htmlFor="description" className="block text-sm font-medium mb-2">Description</label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of your gist"
              disabled={hasConflicts}
              className="bg-background/50 backdrop-blur"
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="language" className="block text-sm font-medium mb-2">Language</label>
              <select
                id="language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full p-2 border rounded bg-background/50 backdrop-blur"
                disabled={hasConflicts}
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
            
            <div className="flex items-center gap-3 pt-6">
              <input
                type="checkbox"
                id="isPublic"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="h-4 w-4"
                disabled={hasConflicts}
              />
              <label htmlFor="isPublic" className="text-sm">Make this gist public</label>
            </div>
          </div>
          
          <div className="rounded-lg overflow-hidden border border-border/50">
            <div className="bg-muted/50 px-4 py-2 text-sm flex justify-between items-center border-b">
              <span className="font-mono">{language}</span>
              <div className="flex gap-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm"
                  onClick={() => saveGist(false)}
                  disabled={saving || hasConflicts}
                >
                  {saving ? "Saving..." : "Save Gist"}
                </Button>
              </div>
            </div>
            <div className="h-96">
              <div className={hasConflicts ? "opacity-50 pointer-events-none" : ""}>
                <MonacoEditor
                  value={code}
                  onChange={setCode}
                  language={language.toLowerCase()}
                  height="100%"
                  disabled={hasConflicts}
                />
              </div>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <div className="flex flex-wrap gap-2">
              {saveStatus === "saving" && (
                <p className="text-yellow-600 flex items-center">
                  <svg className="mr-1 h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </p>
              )}
              {saveStatus === "saved" && (
                <p className="text-green-600 flex items-center">
                  <svg className="mr-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  Saved!
                </p>
              )}
              {error && (
                <p className="text-red-600 flex items-center">
                  <svg className="mr-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                  {error}
                </p>
              )}
              {hasConflicts && (
                <p className="text-red-600 flex items-center">
                  <svg className="mr-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                  </svg>
                  Conflict detected - refresh required
                </p>
              )}
            </div>
            
            <div className="flex flex-wrap gap-2 justify-end">
              <Button type="submit" disabled={saving || hasConflicts}>
                {initialGist?.id ? "Update Gist" : "Create Gist"}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.back()} disabled={hasConflicts}>
                Cancel
              </Button>
            </div>
          </div>
        </form>
      </div>
    </ErrorBoundary>
  );
}