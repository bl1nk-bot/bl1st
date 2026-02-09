import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

// GET /api/gists/[id]/ai/detect - Detect issues in the gist code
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

    // In a real implementation, this would call an AI service to detect issues in the code
    // For now, we'll return a mock response
    const issues = [
      {
        type: "potential_bug",
        severity: "medium",
        line: 1,
        description: "Consider adding input validation to prevent potential issues",
        suggestion: "Add validation checks for inputs"
      },
      {
        type: "performance",
        severity: "low",
        line: 5,
        description: "This function could be optimized for better performance",
        suggestion: "Consider using memoization or caching"
      }
    ];

    // Calculate complexity score (mock implementation)
    const complexity = Math.min(10, Math.floor(gist.code.length / 100));

    return NextResponse.json({ issues, complexity });
  } catch (error) {
    console.error("Error detecting issues in gist:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}