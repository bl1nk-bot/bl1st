import { prisma } from "@/lib/prisma";

// GET /api/gists/[id]/status - Get status information for a gist
export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const gist = await prisma.gist.findUnique({
      where: { id },
      select: {
        updatedAt: true,
        views: true,
        _count: {
          select: {
            comments: true,
            favorites: true,
          },
        },
      },
    });

    if (!gist) {
      return new Response("Gist not found", { status: 404 });
    }

    // Calculate days since last activity
    const now = new Date();
    const updatedAt = new Date(gist.updatedAt);
    const daysSinceUpdate = Math.floor((now.getTime() - updatedAt.getTime()) / (1000 * 60 * 60 * 24));

    // Determine status based on recency of activity
    let status = "inactive";
    let statusText = "Inactive";
    let statusColor = "gray";
    
    if (daysSinceUpdate <= 7) {
      status = "fresh";
      statusText = "🔥 Fresh";
      statusColor = "red";
    } else if (daysSinceUpdate <= 30) {
      status = "active";
      statusText = "Active";
      statusColor = "green";
    } else if (daysSinceUpdate <= 90) {
      status = "stale";
      statusText = "Stale";
      statusColor = "yellow";
    }

    return Response.json({
      status,
      statusText,
      statusColor,
      daysSinceUpdate,
      views: gist.views,
      comments: gist._count.comments,
      favorites: gist._count.favorites,
    });
  } catch (error) {
    console.error("Error fetching gist status:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}