import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

// GET /api/gists/[id]/ai/explain - Explain the gist code
export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const { userId } = await auth();

    // Verify user has access to the gist
    const gist = await prisma.gist.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });

    if (!gist) {
      return new NextResponse("Gist not found", { status: 404 });
    }

    // Check if the gist is public or if the current user is the owner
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

    // In a real implementation, this would call an AI service to explain the code
    // For now, we'll return a mock response
    const explanation = `This gist titled "${gist.title}" contains ${gist.code.length} characters of ${gist.language} code. 
It appears to be a ${gist.language} snippet that serves the purpose described in its title. 
The code follows common ${gist.language} patterns and conventions.`;

    return NextResponse.json({ explanation });
  } catch (error) {
    console.error("Error explaining gist:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

// POST /api/gists/[id]/ai/refactor - Refactor the gist code
export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const { userId } = await auth();

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Verify user has access to the gist
    const gist = await prisma.gist.findUnique({
      where: { id },
    });

    if (!gist) {
      return new NextResponse("Gist not found", { status: 404 });
    }

    // Check if the current user is the owner
    const currentUser = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!currentUser || gist.userId !== currentUser.id) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    // In a real implementation, this would call an AI service to refactor the code
    // For now, we'll return a mock response
    const refactoredCode = `// Refactored version of the original code\n${gist.code}`;

    return NextResponse.json({ refactoredCode });
  } catch (error) {
    console.error("Error refactoring gist:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}