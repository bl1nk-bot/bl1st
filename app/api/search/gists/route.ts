import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/search/gists - Search gists by various criteria
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('q') || '';
    const language = searchParams.get('language') || '';
    const username = searchParams.get('username') || '';
    const tags = searchParams.getAll('tags') || [];
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    
    // Basic validation
    if (query.length < 2 && !language && !username && tags.length === 0) {
      return NextResponse.json({ 
        gists: [], 
        total: 0, 
        page, 
        totalPages: 0 
      });
    }

    // Build the where clause for Prisma query
    const whereClause: any = {
      isPublic: true, // Only search public gists
    };

    if (query) {
      whereClause.OR = [
        { title: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
        { code: { contains: query, mode: 'insensitive' } },
      ];
    }

    if (language) {
      whereClause.language = { contains: language, mode: 'insensitive' };
    }

    if (username) {
      whereClause.user = {
        username: { contains: username, mode: 'insensitive' }
      };
    }

    // Count total results
    const total = await prisma.gist.count({ where: whereClause });

    // Fetch the gists with pagination
    const gists = await prisma.gist.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            username: true,
          },
        },
        _count: {
          select: {
            comments: true,
            favorites: true,
          },
        },
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
    });

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      gists,
      total,
      page,
      totalPages,
    });
  } catch (error) {
    console.error("Error searching gists:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}