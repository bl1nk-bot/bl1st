import { prisma } from "@/lib/prisma";

export async function createGist(userId, data) {
  return prisma.gist.create({
    data: { ...data, userId },
  });
}

export async function getGist(id) {
  return prisma.gist.findUnique({ where: { id } });
}
