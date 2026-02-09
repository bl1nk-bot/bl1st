import { prisma } from "@/lib/prisma";

interface GistStatus {
  id: string;
  title: string;
  updatedAt: Date;
  lastActivity: Date; // Last comment, favorite, or view
  status: 'fresh' | 'active' | 'stale' | 'inactive';
  daysSinceActivity: number;
  activityScore: number; // Based on recent comments, views, favorites
}

export async function getGistStatus(gistId: string): Promise<GistStatus> {
  const gist = await prisma.gist.findUnique({
    where: { id: gistId },
    include: {
      comments: {
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
      favorites: {
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
  });

  if (!gist) {
    throw new Error('Gist not found');
  }

  // Calculate last activity (comment, favorite, or view)
  const lastComment = gist.comments[0]?.createdAt || new Date(0);
  const lastFavorite = gist.favorites[0]?.createdAt || new Date(0);
  // For views, we'll use the updatedAt as a proxy since we batch update views
  const lastActivity = new Date(Math.max(
    lastComment.getTime(),
    lastFavorite.getTime(),
    gist.updatedAt.getTime()
  ));

  const now = new Date();
  const daysSinceActivity = Math.floor((now.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24));

  // Calculate activity score (based on recent activity)
  let activityScore = 0;
  const daysSinceUpdate = Math.floor((now.getTime() - gist.updatedAt.getTime()) / (1000 * 60 * 60 * 24));
  
  // Recent updates boost score
  if (daysSinceUpdate < 7) activityScore += 30;
  else if (daysSinceUpdate < 30) activityScore += 20;
  else if (daysSinceUpdate < 90) activityScore += 10;
  
  // Recent comments boost score
  const daysSinceComment = Math.floor((now.getTime() - lastComment.getTime()) / (1000 * 60 * 60 * 24));
  if (daysSinceComment < 7) activityScore += 25;
  else if (daysSinceComment < 30) activityScore += 15;
  
  // Recent favorites boost score
  const daysSinceFavorite = Math.floor((now.getTime() - lastFavorite.getTime()) / (1000 * 60 * 60 * 24));
  if (daysSinceFavorite < 7) activityScore += 15;
  else if (daysSinceFavorite < 30) activityScore += 10;

  // Determine status based on activity
  let status: 'fresh' | 'active' | 'stale' | 'inactive';
  if (daysSinceActivity <= 7) {
    status = 'fresh';
  } else if (daysSinceActivity <= 30) {
    status = 'active';
  } else if (daysSinceActivity <= 90) {
    status = 'stale';
  } else {
    status = 'inactive';
  }

  return {
    id: gist.id,
    title: gist.title,
    updatedAt: gist.updatedAt,
    lastActivity,
    status,
    daysSinceActivity,
    activityScore,
  };
}

// Function to get status for multiple gists
export async function getGistsStatus(gistIds: string[]): Promise<GistStatus[]> {
  const statuses = await Promise.all(
    gistIds.map(id => getGistStatus(id))
  );
  
  return statuses.sort((a, b) => b.activityScore - a.activityScore);
}