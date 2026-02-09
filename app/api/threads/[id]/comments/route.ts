import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/threads/[id]/comments - Get all comments for a thread
export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id: threadId } = params;

    const comments = await prisma.comment.findMany({
      where: { threadId },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    return NextResponse.json(comments);
  } catch (error) {
    console.error("Error fetching thread comments:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

// POST /api/threads/[id]/comments - Add a comment to a thread
export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id: threadId } = params;
    const { userId } = await auth();

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const { content } = body;

    if (!content?.trim()) {
      return new NextResponse("Comment content is required", { status: 400 });
    }

    // Get the user
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return new NextResponse("User not found", { status: 404 });
    }

    // Verify thread exists
    const thread = await prisma.thread.findUnique({
      where: { id: threadId },
    });

    if (!thread) {
      return new NextResponse("Thread not found", { status: 404 });
    }

    // Create the comment
    const comment = await prisma.comment.create({
      data: {
        content: content.trim(),
        userId: user.id,
        threadId,
      },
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

    // Add user to thread participants if not already included
    const threadParticipants = thread.participants as string[];
    if (!threadParticipants.includes(user.id)) {
      await prisma.thread.update({
        where: { id: threadId },
        data: {
          participants: {
            push: user.id
          }
        }
      });
    }

    return NextResponse.json(comment);
  } catch (error) {
    console.error("Error adding comment to thread:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}