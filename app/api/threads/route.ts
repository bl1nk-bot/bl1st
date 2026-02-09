import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/threads - Get threads with optional filters
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const gistId = searchParams.get("gistId");
    const type = searchParams.get("type");
    const status = searchParams.get("status");
    
    // Build query filters
    const whereClause: any = {};
    
    if (gistId) {
      whereClause.gistId = gistId;
    }
    
    if (type) {
      whereClause.type = type;
    }
    
    if (status) {
      whereClause.status = status;
    }

    // Fetch threads with user information
    const threads = await prisma.thread.findMany({
      where: whereClause,
      include: {
        author: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            comments: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(threads);
  } catch (error) {
    console.error("Error fetching threads:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

// POST /api/threads - Create a new thread
export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const { title, content, type, gistId } = body;

    // Validate required fields
    if (!title?.trim()) {
      return new NextResponse("Title is required", { status: 400 });
    }

    if (!content?.trim()) {
      return new NextResponse("Content is required", { status: 400 });
    }

    // Get the user
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return new NextResponse("User not found", { status: 404 });
    }

    // Validate gist exists if provided
    if (gistId) {
      const gist = await prisma.gist.findUnique({
        where: { id: gistId },
      });

      if (!gist) {
        return new NextResponse("Gist not found", { status: 404 });
      }
    }

    // Create the thread
    const thread = await prisma.thread.create({
      data: {
        title: title.trim(),
        content: content.trim(),
        type: type || "discussion",
        status: "open",
        authorId: user.id,
        gistId: gistId || undefined,
        participants: [user.id], // Add creator as first participant
        tags: [], // Initialize with empty tags array
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
    });

    return NextResponse.json(thread);
  } catch (error) {
    console.error("Error creating thread:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}