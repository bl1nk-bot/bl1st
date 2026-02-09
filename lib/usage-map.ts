import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

interface UsageMap {
  totalGists: number;
  totalUsers: number;
  totalComments: number;
  totalFavorites: number;
  activeGists: number; // Gists with activity in the last 30 days
  popularGists: Array<{
    id: string;
    title: string;
    views: number;
    favorites: number;
    comments: number;
    activityScore: number;
  }>;
  userEngagement: {
    avgGistsPerUser: number;
    avgCommentsPerUser: number;
    avgFavoritesPerUser: number;
  };
  weeklyStats: Array<{
    week: string;
    gistsCreated: number;
    commentsPosted: number;
    favoritesGiven: number;
  }>;
}

export async function getUsageMap(): Promise<UsageMap> {
  const { userId } = await auth();
  
  // Get total counts
  const totalGists = await prisma.gist.count();
  const totalUsers = await prisma.user.count();
  const totalComments = await prisma.comment.count();
  const totalFavorites = await prisma.favorite.count();
  
  // Get active gists (updated in last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const activeGists = await prisma.gist.count({
    where: {
      updatedAt: {
        gte: thirtyDaysAgo,
      },
    },
  });
  
  // Get popular gists (top 10 by activity score)
  const popularGists = await prisma.gist.findMany({
    take: 10,
    include: {
      _count: {
        select: {
          comments: true,
          favorites: true,
        },
      },
    },
    orderBy: {
      views: 'desc',
    },
  });
  
  // Calculate activity scores and format
  const formattedPopularGists = popularGists.map(gist => ({
    id: gist.id,
    title: gist.title,
    views: gist.views,
    favorites: gist._count.favorites,
    comments: gist._count.comments,
    activityScore: gist.views * 0.1 + gist._count.favorites * 5 + gist._count.comments * 3, // Weighted score
  })).sort((a, b) => b.activityScore - a.activityScore);
  
  // Calculate user engagement metrics
  const avgGistsPerUser = totalUsers > 0 ? totalGists / totalUsers : 0;
  const avgCommentsPerUser = totalUsers > 0 ? totalComments / totalUsers : 0;
  const avgFavoritesPerUser = totalUsers > 0 ? totalFavorites / totalUsers : 0;
  
  // Get weekly stats for the last 8 weeks
  const weeklyStats = [];
  for (let i = 7; i >= 0; i--) {
    const endDate = new Date();
    endDate.setDate(endDate.getDate() - (i * 7));
    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - 7);
    
    const gistsCreated = await prisma.gist.count({
      where: {
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
    });
    
    const commentsPosted = await prisma.comment.count({
      where: {
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
    });
    
    const favoritesGiven = await prisma.favorite.count({
      where: {
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
    });
    
    weeklyStats.push({
      week: `${startDate.toISOString().split('T')[0]} to ${endDate.toISOString().split('T')[0]}`,
      gistsCreated,
      commentsPosted,
      favoritesGiven,
    });
  }
  
  return {
    totalGists,
    totalUsers,
    totalComments,
    totalFavorites,
    activeGists,
    popularGists: formattedPopularGists,
    userEngagement: {
      avgGistsPerUser,
      avgCommentsPerUser,
      avgFavoritesPerUser,
    },
    weeklyStats,
  };
}