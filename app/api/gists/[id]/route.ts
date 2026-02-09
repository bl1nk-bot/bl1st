import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { viewRateLimit } from "@/lib/rate-limit";
import { addToViewBatch } from "@/lib/view-batch-processing";

// GET /api/gists/[id] - Get a specific gist
export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    // Rate limiting for views - we'll implement this differently for GET requests
    // For now, we'll add the view to the batch but not enforce rate limits on GET
    
    // Fetch the gist with user information
    const gist = await prisma.gist.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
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

    // Add view to batch for later processing
    addToViewBatch(id);

    return NextResponse.json(gist);
  } catch (error) {
    console.error("Error fetching gist:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

// PUT /api/gists/[id] - Update a specific gist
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

    const body = await req.json();
    const { title, description, code, language, isPublic, lastSavedAt } = body;

    // Check if the current user owns this gist
    const currentUser = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!currentUser) {
      return new NextResponse("User not found", { status: 404 });
    }

    const gist = await prisma.gist.findUnique({
      where: { id },
    });

    if (!gist) {
      return new NextResponse("Gist not found", { status: 404 });
    }

    if (gist.userId !== currentUser.id) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    // Add optimistic locking with updatedAt guard
    // If the client sent a lastSavedAt timestamp, compare it with the current updatedAt
    if (lastSavedAt) {
      const gistUpdatedAt = new Date(gist.updatedAt).getTime();
      const clientLastSavedAt = new Date(lastSavedAt).getTime();
      
      // If the gist was updated after the client last saved, there's a conflict
      if (gistUpdatedAt > clientLastSavedAt) {
        return new NextResponse("Edit conflict detected. Please refresh and try again.", { status: 409 });
      }
    }

    // Update the gist
    const updatedGist = await prisma.gist.update({
      where: { id },
      data: {
        title,
        description,
        code,
        language,
        isPublic,
      },
    });

    return NextResponse.json(updatedGist);
  } catch (error) {
    console.error("Error updating gist:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

// DELETE /api/gists/[id] - Delete a specific gist
export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const { userId } = await auth();
    
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Check if the current user owns this gist
    const currentUser = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!currentUser) {
      return new NextResponse("User not found", { status: 404 });
    }

    const gist = await prisma.gist.findUnique({
      where: { id },
    });

    if (!gist) {
      return new NextResponse("Gist not found", { status: 404 });
    }

    if (gist.userId !== currentUser.id) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    // Delete the gist
    await prisma.gist.delete({
      where: { id },
    });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("Error deleting gist:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}