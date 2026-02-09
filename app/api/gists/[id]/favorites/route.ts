import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/gists/[id]/favorites - Get favorite status for current user
export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { userId } = await auth();
    const { id: gistId } = params;

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Get the user
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return new NextResponse("User not found", { status: 404 });
    }

    // Check if user has favorited this gist
    const favorite = await prisma.favorite.findUnique({
      where: {
        userId_gistId: {
          userId: user.id,
          gistId,
        },
      },
    });

    // Get total favorite count
    const totalCount = await prisma.favorite.count({
      where: { gistId },
    });

    return NextResponse.json({
      favorited: !!favorite,
      count: totalCount,
    });
  } catch (error) {
    console.error("Error fetching favorite status:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

// POST /api/gists/[id]/favorites - Toggle favorite status
export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { userId } = await auth();
    const { id: gistId } = params;

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Get the user
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return new NextResponse("User not found", { status: 404 });
    }

    // Check if favorite already exists
    const existingFavorite = await prisma.favorite.findUnique({
      where: {
        userId_gistId: {
          userId: user.id,
          gistId,
        },
      },
    });

    if (existingFavorite) {
      // Remove favorite
      await prisma.favorite.delete({
        where: {
          userId_gistId: {
            userId: user.id,
            gistId,
          },
        },
      });
      
      // Get updated count
      const count = await prisma.favorite.count({
        where: { gistId },
      });
      
      return NextResponse.json({ 
        favorited: false, 
        count,
        message: "Favorite removed" 
      });
    } else {
      // Add favorite
      await prisma.favorite.create({
        data: {
          userId: user.id,
          gistId,
        },
      });
      
      // Get updated count
      const count = await prisma.favorite.count({
        where: { gistId },
      });
      
      return NextResponse.json({ 
        favorited: true, 
        count,
        message: "Favorite added" 
      });
    }
  } catch (error) {
    console.error("Error toggling favorite:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}