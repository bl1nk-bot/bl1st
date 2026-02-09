import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

// Define thread types
export type ThreadType = 'comment' | 'issue' | 'discussion' | 'question' | 'feedback';

// Define thread status
export type ThreadStatus = 'open' | 'in-progress' | 'resolved' | 'closed' | 'needs-info';

interface Thread {
  id: string;
  title: string;
  content: string;
  type: ThreadType;
  status: ThreadStatus;
  authorId: string;
  createdAt: Date;
  updatedAt: Date;
  resolvedAt?: Date;
  resolverId?: string;
  gistId?: string; // Optional - for threads related to specific gists
  relatedCommentId?: string; // Optional - for threads about specific comments
  participants: string[]; // User IDs involved in the thread
  tags: string[]; // Optional tags for categorization
}

interface CreateThreadData {
  title: string;
  content: string;
  type: ThreadType;
  gistId?: string;
  relatedCommentId?: string;
  tags?: string[];
}

interface UpdateThreadData {
  status?: ThreadStatus;
  content?: string;
  tags?: string[];
}

export async function createThread(data: CreateThreadData): Promise<Thread> {
  const { userId } = await auth();
  
  if (!userId) {
    throw new Error('User not authenticated');
  }

  // Get the internal user ID
  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
  });

  if (!user) {
    throw new Error('User not found');
  }

  // Create the thread
  const thread = await prisma.thread.create({
    data: {
      title: data.title,
      content: data.content,
      type: data.type,
      status: 'open',
      authorId: user.id,
      gistId: data.gistId,
      relatedCommentId: data.relatedCommentId,
      tags: data.tags || [],
      participants: [user.id],
    },
  });

  return {
    id: thread.id,
    title: thread.title,
    content: thread.content,
    type: thread.type as ThreadType,
    status: thread.status as ThreadStatus,
    authorId: thread.authorId,
    createdAt: thread.createdAt,
    updatedAt: thread.updatedAt,
    participants: thread.participants as string[],
    tags: thread.tags as string[],
  };
}

export async function getThread(threadId: string): Promise<Thread | null> {
  const thread = await prisma.thread.findUnique({
    where: { id: threadId },
  });

  if (!thread) {
    return null;
  }

  return {
    id: thread.id,
    title: thread.title,
    content: thread.content,
    type: thread.type as ThreadType,
    status: thread.status as ThreadStatus,
    authorId: thread.authorId,
    createdAt: thread.createdAt,
    updatedAt: thread.updatedAt,
    resolvedAt: thread.resolvedAt || undefined,
    resolverId: thread.resolverId || undefined,
    gistId: thread.gistId || undefined,
    relatedCommentId: thread.relatedCommentId || undefined,
    participants: thread.participants as string[],
    tags: thread.tags as string[],
  };
}

export async function updateThread(threadId: string, data: UpdateThreadData): Promise<Thread> {
  const { userId } = await auth();
  
  if (!userId) {
    throw new Error('User not authenticated');
  }

  // Get the internal user ID
  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
  });

  if (!user) {
    throw new Error('User not found');
  }

  // Prepare update data
  const updateData: any = {
    content: data.content,
    tags: data.tags,
    updatedAt: new Date(),
  };

  // If status is being updated to resolved/closed, set resolver and resolvedAt
  if (data.status) {
    updateData.status = data.status;
    if (data.status === 'resolved' || data.status === 'closed') {
      updateData.resolvedAt = new Date();
      updateData.resolverId = user.id;
    }
  }

  // Update the thread
  const updatedThread = await prisma.thread.update({
    where: { id: threadId },
    data: updateData,
  });

  return {
    id: updatedThread.id,
    title: updatedThread.title,
    content: updatedThread.content,
    type: updatedThread.type as ThreadType,
    status: updatedThread.status as ThreadStatus,
    authorId: updatedThread.authorId,
    createdAt: updatedThread.createdAt,
    updatedAt: updatedThread.updatedAt,
    resolvedAt: updatedThread.resolvedAt || undefined,
    resolverId: updatedThread.resolverId || undefined,
    gistId: updatedThread.gistId || undefined,
    relatedCommentId: updatedThread.relatedCommentId || undefined,
    participants: updatedThread.participants as string[],
    tags: updatedThread.tags as string[],
  };
}

export async function getUnresolvedThreads(): Promise<Thread[]> {
  const threads = await prisma.thread.findMany({
    where: {
      status: {
        in: ['open', 'in-progress', 'needs-info'],
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return threads.map(thread => ({
    id: thread.id,
    title: thread.title,
    content: thread.content,
    type: thread.type as ThreadType,
    status: thread.status as ThreadStatus,
    authorId: thread.authorId,
    createdAt: thread.createdAt,
    updatedAt: thread.updatedAt,
    resolvedAt: thread.resolvedAt || undefined,
    resolverId: thread.resolverId || undefined,
    gistId: thread.gistId || undefined,
    relatedCommentId: thread.relatedCommentId || undefined,
    participants: thread.participants as string[],
    tags: thread.tags as string[],
  }));
}

export async function getThreadsByType(type: ThreadType): Promise<Thread[]> {
  const threads = await prisma.thread.findMany({
    where: { type },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return threads.map(thread => ({
    id: thread.id,
    title: thread.title,
    content: thread.content,
    type: thread.type as ThreadType,
    status: thread.status as ThreadStatus,
    authorId: thread.authorId,
    createdAt: thread.createdAt,
    updatedAt: thread.updatedAt,
    resolvedAt: thread.resolvedAt || undefined,
    resolverId: thread.resolverId || undefined,
    gistId: thread.gistId || undefined,
    relatedCommentId: thread.relatedCommentId || undefined,
    participants: thread.participants as string[],
    tags: thread.tags as string[],
  }));
}

export async function getThreadsByStatus(status: ThreadStatus): Promise<Thread[]> {
  const threads = await prisma.thread.findMany({
    where: { status },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return threads.map(thread => ({
    id: thread.id,
    title: thread.title,
    content: thread.content,
    type: thread.type as ThreadType,
    status: thread.status as ThreadStatus,
    authorId: thread.authorId,
    createdAt: thread.createdAt,
    updatedAt: thread.updatedAt,
    resolvedAt: thread.resolvedAt || undefined,
    resolverId: thread.resolverId || undefined,
    gistId: thread.gistId || undefined,
    relatedCommentId: thread.relatedCommentId || undefined,
    participants: thread.participants as string[],
    tags: thread.tags as string[],
  }));
}

export async function addParticipantToThread(threadId: string, userId: string): Promise<void> {
  const thread = await prisma.thread.findUnique({
    where: { id: threadId },
    select: {
      participants: true,
    },
  });

  if (!thread) {
    throw new Error('Thread not found');
  }

  const participants = thread.participants as string[];
  if (!participants.includes(userId)) {
    participants.push(userId);
    
    await prisma.thread.update({
      where: { id: threadId },
      data: {
        participants,
      },
    });
  }
}