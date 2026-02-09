import fs from "fs";

/* --------------------------------------------------
 * 1. Fix Clerk auth() usage (App Router)
 * -------------------------------------------------- */
const gistApi = "app/api/gists/route.ts";
if (fs.existsSync(gistApi)) {
  fs.writeFileSync(
    gistApi,
    `
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const { userId } = await auth();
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
`.trim()
  );
  console.log("✓ fixed clerk auth");
}

/* --------------------------------------------------
 * 2. Remove Tauri imports (web-only)
 * -------------------------------------------------- */
function stripTauri(file) {
  let c = fs.readFileSync(file, "utf8");
  if (c.includes("@tauri-apps")) {
    c = c.replace(/import .*@tauri-apps.*\n/g, "");
    fs.writeFileSync(file, c);
    console.log("✓ stripped tauri from", file);
  }
}

[
  "components/dashboard/MonacoEditor.tsx",
  "components/dashboard/RightPanel.tsx",
].forEach((f) => fs.existsSync(f) && stripTauri(f));

/* --------------------------------------------------
 * 3. Provide real mock modules with exports
 * -------------------------------------------------- */
const mocks = {
  "state/store.ts": `
export const useAppStore = () => ({
  leftPalette: [],
  rightPalette: [],
  tasks: [],
});
`.trim(),

  "lib/mockApi.ts": `
export function mockStreamChat() {}
export function mockHandleBigPaste() {}
export function mockImportUrl() {}
`.trim(),

  "lib/platform.ts": `
export function runAnalyzeOrSidecar() {}
export function toMindmap() { return ""; }
export function runPaletteItem() {}
`.trim(),

  "lib/metrics.ts": `
export function analyzeText() {
  return { keywords: [] };
}
`.trim(),

  "lib/aiProviders.ts": `
export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export function createAIProvider() {
  return {
    chat: async (_messages: ChatMessage[]) => ({
      role: "assistant",
      content: "mock response",
    }),
  };
}
`.trim(),

  "api/aiService.ts": `
export type AIProvider = "mock";

export function initializeAIService() {}
export function chatWithAI() {}
export function setProvider() {}
`.trim(),

  "lib/tauri.ts": `
export class CraftFileManager {}
`.trim(),

  "lib/largeFileHandler.ts": `
export class LargeFileHandler {}
`.trim(),
};

for (const [file, content] of Object.entries(mocks)) {
  if (!fs.existsSync(file)) {
    fs.mkdirSync(file.split("/").slice(0, -1).join("/"), { recursive: true });
    fs.writeFileSync(file, content);
    console.log("✓ mock", file);
  }
}

/* --------------------------------------------------
 * 4. Patch ChatMessage type collisions
 * -------------------------------------------------- */
const aiChat = "components/dashboard/AIChat.tsx";
if (fs.existsSync(aiChat)) {
  let c = fs.readFileSync(aiChat, "utf8");
  c = c.replace(
    /type ChatMessage = .*?};/s,
    ""
  );
  fs.writeFileSync(aiChat, c);
  console.log("✓ removed local ChatMessage type");
}

console.log("DONE (web-only mode)");
