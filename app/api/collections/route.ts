import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

// GET /api/collections - Get all collections for the current user
export async function GET() {
  try {
    const { userId } = await auth();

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

    // Get all collections for this user
    const collections = await prisma.collection.findMany({
      where: {
        userId: user.id,
      },
      include: {
        gists: {
          select: {
            id: true,
            title: true,
            description: true,
            language: true,
            createdAt: true,
          },
          take: 10, // Limit to first 10 gists in each collection
        },
        _count: {
          select: {
            gists: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(collections);
  } catch (error) {
    console.error("Error fetching collections:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

// POST /api/collections - Create a new collection
export async function POST(req: Request) {
  try {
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

    const body = await req.json();
    const { name, description } = body;

    if (!name || name.trim().length === 0) {
      return new NextResponse("Collection name is required", { status: 400 });
    }

    if (name.length > 100) {
      return new NextResponse("Collection name is too long (max 100 characters)", { status: 400 });
    }

    const collection = await prisma.collection.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        userId: user.id,
      },
    });

    return NextResponse.json(collection);
  } catch (error) {
    console.error("Error creating collection:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}