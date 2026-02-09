import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/gists/[id]/favorites/check - Check if current user has favorited this gist
export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const { userId } = await auth();
    
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Get the current user's ID from the database
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return new NextResponse("User not found", { status: 404 });
    }

    // Check if the user has favorited this gist
    const favorite = await prisma.favorite.findUnique({
      where: {
        userId_gistId: {
          userId: user.id,
          gistId: id,
        },
      },
    });

    return NextResponse.json({ favorited: !!favorite });
  } catch (error) {
    console.error("Error checking favorite status:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}