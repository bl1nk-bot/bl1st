import fs from "fs";
import path from "path";

const files = {
  "lib/prisma.ts": `
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ log: ["error"] });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
`.trim(),

  "app/api/auth/webhook/route.ts": `
import { headers } from "next/headers";
import { Webhook } from "svix";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const secret = process.env.CLERK_WEBHOOK_SECRET;

export async function POST(req) {
  const payload = await req.text();
  const h = headers();

  const wh = new Webhook(secret);
  let evt;

  try {
    evt = wh.verify(payload, {
      "svix-id": h.get("svix-id"),
      "svix-timestamp": h.get("svix-timestamp"),
      "svix-signature": h.get("svix-signature"),
    });
  } catch {
    return new NextResponse("Invalid signature", { status: 400 });
  }

  const { type, data } = evt;

  if (type === "user.created") {
    await prisma.user.create({
      data: {
        clerkId: data.id,
        email: data.email_addresses[0].email_address,
        username: data.username,
        avatar: data.image_url,
      },
    });
  }

  if (type === "user.updated") {
    await prisma.user.update({
      where: { clerkId: data.id },
      data: {
        email: data.email_addresses[0].email_address,
        username: data.username,
        avatar: data.image_url,
      },
    });
  }

  if (type === "user.deleted") {
    await prisma.user.delete({ where: { clerkId: data.id } });
  }

  return NextResponse.json({ ok: true });
}
`.trim(),

  "app/api/gists/route.ts": `
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req) {
  const { userId } = auth();
  if (!userId) return new NextResponse("Unauthorized", { status: 401 });

  const body = await req.json();
  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
  });

  if (!user) return new NextResponse("User not found", { status: 404 });

  const gist = await prisma.gist.create({
    data: { ...body, userId: user.id },
  });

  return NextResponse.json(gist);
}
`.trim(),

  "app/api/gists/[id]/route.ts": `
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_, { params }) {
  const gist = await prisma.gist.findUnique({
    where: { id: params.id },
  });

  if (!gist) return new NextResponse("Not found", { status: 404 });
  return NextResponse.json(gist);
}
`.trim(),

  "app/gists/new/page.tsx": `
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function NewGist() {
  const [title, setTitle] = useState("");
  const [code, setCode] = useState("");

  async function submit() {
    await fetch("/api/gists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        code,
        language: "javascript",
        isPublic: true,
      }),
    });
  }

  return (
    <div className="max-w-xl mx-auto space-y-4">
      <Input value={title} onChange={e => setTitle(e.target.value)} />
      <Textarea rows={10} value={code} onChange={e => setCode(e.target.value)} />
      <Button onClick={submit}>Create</Button>
    </div>
  );
}
`.trim(),
};

for (const [file, content] of Object.entries(files)) {
  if (fs.existsSync(file)) {
    console.log("skip:", file);
    continue;
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  console.log("create:", file);
}
