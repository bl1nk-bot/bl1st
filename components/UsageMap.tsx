import { prisma } from "@/lib/prisma";

export default async function UsageMap() {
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
  
  // Get popular gists (most favorites)
  const popularGists = await prisma.gist.findMany({
    take: 5,
    include: {
      _count: {
        select: {
          favorites: true,
          comments: true,
        },
      },
      user: {
        select: {
          username: true,
        },
      },
    },
    orderBy: {
      favorites: {
        _count: 'desc',
      },
    },
  });
  
  // Get weekly stats for the last 4 weeks
  const weeklyStats = [];
  for (let i = 3; i >= 0; i--) {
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
    
    const commentsCreated = await prisma.comment.count({
      where: {
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
    });
    
    const favoritesCreated = await prisma.favorite.count({
      where: {
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
    });
    
    weeklyStats.push({
      week: `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`,
      gists: gistsCreated,
      comments: commentsCreated,
      favorites: favoritesCreated,
    });
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card p-4 rounded-lg text-center">
          <h3 className="text-2xl font-bold">{totalGists}</h3>
          <p className="text-sm text-muted-foreground">Total Gists</p>
        </div>
        <div className="glass-card p-4 rounded-lg text-center">
          <h3 className="text-2xl font-bold">{totalUsers}</h3>
          <p className="text-sm text-muted-foreground">Total Users</p>
        </div>
        <div className="glass-card p-4 rounded-lg text-center">
          <h3 className="text-2xl font-bold">{activeGists}</h3>
          <p className="text-sm text-muted-foreground">Active (30d)</p>
        </div>
        <div className="glass-card p-4 rounded-lg text-center">
          <h3 className="text-2xl font-bold">{totalComments}</h3>
          <p className="text-sm text-muted-foreground">Comments</p>
        </div>
      </div>

      <div className="glass-card p-6 rounded-xl">
        <h2 className="text-xl font-semibold mb-4">Popular Gists</h2>
        <div className="space-y-3">
          {popularGists.map((gist) => (
            <div key={gist.id} className="flex justify-between items-center border-b pb-2 last:border-0 last:pb-0">
              <div>
                <h3 className="font-medium truncate max-w-xs">{gist.title}</h3>
                <p className="text-sm text-muted-foreground">by {gist.user?.username || 'Anonymous'}</p>
              </div>
              <div className="flex gap-4 text-sm">
                <span className="flex items-center">
                  <span className="mr-1">★</span> {gist._count.favorites}
                </span>
                <span className="flex items-center">
                  <span className="mr-1">💬</span> {gist._count.comments}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card p-6 rounded-xl">
        <h2 className="text-xl font-semibold mb-4">Weekly Activity</h2>
        <div className="space-y-3">
          {weeklyStats.map((week, index) => (
            <div key={index} className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">{week.week}</span>
              <div className="flex gap-4 text-sm">
                <span>{week.gists} gists</span>
                <span>{week.comments} comments</span>
                <span>{week.favorites} favorites</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}