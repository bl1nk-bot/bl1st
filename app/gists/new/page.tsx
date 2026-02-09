"use client";

import GistEditor from "@/components/GistEditor";

export default function NewGist() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent mb-4">
            Create New Gist
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Share your code snippet with the community or keep it private for your personal reference
          </p>
        </div>
        <GistEditor />
      </div>
    </div>
  );
}