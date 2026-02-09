import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

// GET /api/gists/[id]/tags - Get all tags for a gist
export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // Get all tags associated with the gist
    const tags = await prisma.tag.findMany({
      where: {
        gists: {
          some: {
            id: id
          }
        }
      }
    });

    return NextResponse.json(tags);
  } catch (error) {
    console.error("Error fetching tags:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

// POST /api/gists/[id]/tags - Add tags to a gist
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

    // Verify user owns the gist
    const gist = await prisma.gist.findUnique({
      where: { id },
    });

    if (!gist) {
      return new NextResponse("Gist not found", { status: 404 });
    }

    const currentUser = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!currentUser || gist.userId !== currentUser.id) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const { tags: tagNames } = await req.json();

    if (!Array.isArray(tagNames) || tagNames.length === 0) {
      return new NextResponse("Invalid tags", { status: 400 });
    }

    // Limit number of tags
    if (tagNames.length > 10) {
      return new NextResponse("Too many tags (max 10)", { status: 400 });
    }

    // Validate tag names
    for (const tagName of tagNames) {
      if (typeof tagName !== 'string' || tagName.length < 1 || tagName.length > 50) {
        return new NextResponse("Invalid tag name", { status: 400 });
      }
    }

    // Create or connect tags
    const createdTags = await Promise.all(
      tagNames.map(async (tagName) => {
        return prisma.tag.upsert({
          where: { name: tagName.toLowerCase() },
          update: {},
          create: { name: tagName.toLowerCase() },
        });
      })
    );

    // Connect tags to the gist
    await prisma.gist.update({
      where: { id },
      data: {
        tags: {
          connect: createdTags.map(tag => ({ id: tag.id }))
        }
      }
    });

    return NextResponse.json(createdTags);
  } catch (error) {
    console.error("Error adding tags:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

// DELETE /api/gists/[id]/tags - Remove tags from a gist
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

    // Verify user owns the gist
    const gist = await prisma.gist.findUnique({
      where: { id },
    });

    if (!gist) {
      return new NextResponse("Gist not found", { status: 404 });
    }

    const currentUser = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!currentUser || gist.userId !== currentUser.id) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const { tags: tagNames } = await req.json();

    if (!Array.isArray(tagNames) || tagNames.length === 0) {
      return new NextResponse("Invalid tags", { status: 400 });
    }

    // Disconnect tags from the gist
    await prisma.gist.update({
      where: { id },
      data: {
        tags: {
          disconnect: tagNames.map((tagName: string) => ({ name: tagName.toLowerCase() }))
        }
      }
    });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("Error removing tags:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}