import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

// POST /api/collections/[collectionId]/gists - Add a gist to a collection
export async function POST(
  req: Request,
  { params }: { params: { collectionId: string } }
) {
  try {
    const { collectionId } = params;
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

    const { gistId } = await req.json();

    // Verify that the collection belongs to the user
    const collection = await prisma.collection.findUnique({
      where: {
        id: collectionId,
        userId: user.id,
      },
    });

    if (!collection) {
      return new NextResponse("Collection not found or doesn't belong to user", { status: 404 });
    }

    // Verify that the gist exists and belongs to the user
    const gist = await prisma.gist.findUnique({
      where: { id: gistId },
    });

    if (!gist) {
      return new NextResponse("Gist not found", { status: 404 });
    }

    // Check if gist already in collection
    const existingRelation = await prisma.collection.findFirst({
      where: {
        id: collectionId,
        gists: {
          some: {
            id: gistId
          }
        }
      }
    });

    if (existingRelation) {
      return new NextResponse("Gist already in collection", { status: 409 });
    }

    // Add gist to collection
    await prisma.collection.update({
      where: { id: collectionId },
      data: {
        gists: {
          connect: { id: gistId }
        }
      }
    });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("Error adding gist to collection:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

// DELETE /api/collections/[collectionId]/gists - Remove a gist from a collection
export async function DELETE(
  req: Request,
  { params }: { params: { collectionId: string } }
) {
  try {
    const { collectionId } = params;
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

    const { gistId } = await req.json();

    // Verify that the collection belongs to the user
    const collection = await prisma.collection.findUnique({
      where: {
        id: collectionId,
        userId: user.id,
      },
    });

    if (!collection) {
      return new NextResponse("Collection not found or doesn't belong to user", { status: 404 });
    }

    // Remove gist from collection
    await prisma.collection.update({
      where: { id: collectionId },
      data: {
        gists: {
          disconnect: { id: gistId }
        }
      }
    });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("Error removing gist from collection:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}