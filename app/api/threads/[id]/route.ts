import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/threads/[id] - Get a specific thread
export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const thread = await prisma.thread.findUnique({
      where: { id },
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
    });

    if (!thread) {
      return new NextResponse("Thread not found", { status: 404 });
    }

    return NextResponse.json(thread);
  } catch (error) {
    console.error("Error fetching thread:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

// PUT /api/threads/[id] - Update a specific thread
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
    const { title, content, status } = body;

    // Get the user
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return new NextResponse("User not found", { status: 404 });
    }

    // Get the thread
    const thread = await prisma.thread.findUnique({
      where: { id },
    });

    if (!thread) {
      return new NextResponse("Thread not found", { status: 404 });
    }

    // Check if user is the author
    if (thread.authorId !== user.id) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    // Update the thread
    const updatedThread = await prisma.thread.update({
      where: { id },
      data: {
        title: title?.trim() || thread.title,
        content: content?.trim() || thread.content,
        status: status || thread.status,
        updatedAt: new Date(),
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

    return NextResponse.json(updatedThread);
  } catch (error) {
    console.error("Error updating thread:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

// DELETE /api/threads/[id] - Delete a specific thread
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

    // Get the user
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return new NextResponse("User not found", { status: 404 });
    }

    // Get the thread
    const thread = await prisma.thread.findUnique({
      where: { id },
    });

    if (!thread) {
      return new NextResponse("Thread not found", { status: 404 });
    }

    // Check if user is the author
    if (thread.authorId !== user.id) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    // Delete the thread
    await prisma.thread.delete({
      where: { id },
    });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("Error deleting thread:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}