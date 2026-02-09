import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { gistCreationRateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return new NextResponse("Unauthorized", { status: 401 });

  // Rate limiting for gist creation
  const ip = req.headers.get("x-forwarded-for")?.split(',')[0].trim() || 
             req.headers.get("x-real-ip") || 
             req.headers.get("cf-connecting-ip") || 
             "unknown";
  const identifier = userId ? `gist_creation_${userId}` : `gist_creation_${ip}`;
  
  const { success } = await gistCreationRateLimit.limit(identifier);
  if (!success) {
    return new NextResponse("Too many requests", { status: 429 });
  }

  const body = await req.json();
  const { title, description, code, language, isPublic } = body;

  // Input validation
  if (!title || title.trim().length === 0) {
    return new NextResponse("Title is required", { status: 400 });
  }

  if (!code || code.trim().length === 0) {
    return new NextResponse("Code is required", { status: 400 });
  }

  if (title.length > 200) {
    return new NextResponse("Title is too long (max 200 characters)", { status: 400 });
  }

  if (description && description.length > 1000) {
    return new NextResponse("Description is too long (max 1000 characters)", { status: 400 });
  }

  if (code.length > 100000) { // 100KB limit
    return new NextResponse("Code is too large (max 100KB)", { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
  });

  if (!user) return new NextResponse("User not found", { status: 404 });

  const gist = await prisma.gist.create({
    data: {
      title,
      description,
      code,
      language: language || "javascript",
      isPublic: isPublic !== undefined ? isPublic : true,
      userId: user.id,
    },
  });

  return NextResponse.json(gist);
}