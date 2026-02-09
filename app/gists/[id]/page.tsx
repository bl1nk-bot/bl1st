import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import GistFavoriteButton from "@/components/GistFavoriteButton";
import GistComments from "@/components/GistComments";
import GistAIFeatures from "@/components/GistAIFeatures";
import GistStatusIndicator from "@/components/GistStatusIndicator";
import ErrorBoundary from "@/components/ErrorBoundary";

interface Params {
  params: {
    id: string;
  };
}

export default async function GistPage({ params }: Params) {
  const { userId } = await auth();
  
  const gist = await prisma.gist.findUnique({
    where: { id: params.id },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          avatar: true,
        },
      },
      _count: {
        select: {
          comments: true,
          favorites: true,
        },
      },
    },
  });

  if (!gist) {
    notFound();
  }

  // Check if current user is the owner of the gist
  let isOwner = false;
  if (userId) {
    const currentUser = await prisma.user.findUnique({
      where: { clerkId: userId },
    });
    isOwner = currentUser?.id === gist.userId;
  }

  // Increment view count
  await prisma.gist.update({
    where: { id: params.id },
    data: { views: { increment: 1 } },
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <h1 className="text-3xl font-bold">{gist.title}</h1>
              <GistStatusIndicator gistId={gist.id} />
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              {gist.user?.username ? (
                <span>by {gist.user.username}</span>
              ) : (
                <span>Anonymous</span>
              )}
              <span>•</span>
              <span>{new Date(gist.createdAt).toLocaleString()}</span>
            </div>
          </div>
          <Badge variant={gist.isPublic ? "default" : "secondary"}>
            {gist.isPublic ? "Public" : "Private"}
          </Badge>
        </div>

        <div className="flex flex-wrap gap-4 mb-6">
          <GistFavoriteButton 
            gistId={gist.id} 
            initialCount={gist._count.favorites}
          />
          <span className="text-muted-foreground flex items-center">
            <svg className="mr-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            {gist._count.comments} comments
          </span>
          <span className="text-muted-foreground flex items-center">
            <svg className="mr-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            {gist.views} views
          </span>
          
          {isOwner && (
            <Link href={`/gists/${gist.id}/edit`}>
              <Button variant="outline">Edit</Button>
            </Link>
          )}
        </div>

        <ErrorBoundary fallback={<div className="glass-card p-4 mb-6 text-center">Error loading code editor</div>}>
          <div className="glass-card rounded-lg overflow-hidden mb-6 border-0">
            <div className="bg-muted/50 px-4 py-2 text-sm flex justify-between items-center border-b">
              <span className="font-mono">{gist.language}</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  Copy
                </Button>
              </div>
            </div>
            <pre className="p-4 overflow-x-auto text-sm bg-background/30 font-mono whitespace-pre-wrap">
              {gist.code}
            </pre>
          </div>
        </ErrorBoundary>

        {gist.description && (
          <div className="glass-card p-6 mb-8 rounded-lg border-0">
            <h3 className="font-semibold text-lg mb-2">Description</h3>
            <p className="text-muted-foreground">{gist.description}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <ErrorBoundary fallback={<div className="glass-card p-4 text-center">Error loading comments</div>}>
              <GistComments gistId={gist.id} />
            </ErrorBoundary>
          </div>
          
          <div>
            <ErrorBoundary fallback={<div className="glass-card p-4 text-center">Error loading AI features</div>}>
              <GistAIFeatures gistId={gist.id} code={gist.code} />
            </ErrorBoundary>
          </div>
        </div>
      </div>
    </div>
  );
}