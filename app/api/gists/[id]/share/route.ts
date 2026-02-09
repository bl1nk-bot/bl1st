import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

// GET /api/gists/[id]/share - Get share information for a gist
export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // Get the gist
    const gist = await prisma.gist.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            username: true,
          },
        },
      },
    });

    if (!gist) {
      return new NextResponse("Gist not found", { status: 404 });
    }

    // Check if the gist is public or if the current user is the owner
    const { userId } = await auth();
    let isOwner = false;
    
    if (userId) {
      const currentUser = await prisma.user.findUnique({
        where: { clerkId: userId },
      });
      isOwner = currentUser?.id === gist.userId;
    }

    if (!gist.isPublic && !isOwner) {
      return new NextResponse("Unauthorized", { status: 403 });
    }

    // Generate share URL
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const shareUrl = `${baseUrl}/gists/${id}`;
    const embedCode = `<iframe src="${shareUrl}/embed" width="100%" height="400px"></iframe>`;

    return NextResponse.json({
      id: gist.id,
      title: gist.title,
      description: gist.description,
      author: gist.user?.username || 'Anonymous',
      url: shareUrl,
      embedCode,
      isPublic: gist.isPublic,
    });
  } catch (error) {
    console.error("Error getting share info:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

// PUT /api/gists/[id]/share - Update share settings for a gist
export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const { userId } = await auth();

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return new NextResponse("User not found", { status: 404 });
    }

    const { isPublic } = await req.json();

    // Verify that the gist belongs to the user
    const gist = await prisma.gist.findUnique({
      where: { id },
    });

    if (!gist) {
      return new NextResponse("Gist not found", { status: 404 });
    }

    if (gist.userId !== user.id) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    // Update the gist's public status
    const updatedGist = await prisma.gist.update({
      where: { id },
      data: { isPublic },
    });

    return NextResponse.json({
      id: updatedGist.id,
      isPublic: updatedGist.isPublic,
    });
  } catch (error) {
    console.error("Error updating share settings:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}