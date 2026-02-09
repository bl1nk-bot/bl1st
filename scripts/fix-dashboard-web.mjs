import fs from "fs";
import path from "path";

/* =====================================================
 * 1. Force single import style → alias only (@/)
 * ===================================================== */
function normalizeImports(file) {
  let c = fs.readFileSync(file, "utf8");

  c = c
    .replace(/\.\.\/lib\//g, "@/lib/")
    .replace(/\.\.\/state\//g, "@/state/")
    .replace(/\.\.\/api\//g, "@/api/");

  fs.writeFileSync(file, c);
}

const dashboardDir = "components/dashboard";
fs.readdirSync(dashboardDir)
  .filter((f) => f.endsWith(".tsx"))
  .forEach((f) => normalizeImports(path.join(dashboardDir, f)));

console.log("✓ normalized imports to alias");

/* =====================================================
 * 2. Hard remove ALL tauri imports
 * ===================================================== */
function stripTauri(file) {
  let c = fs.readFileSync(file, "utf8");
  c = c.replace(/import .*@tauri-apps.*\n/g, "");
  fs.writeFileSync(file, c);
}

[
  "components/dashboard/MonacoEditor.tsx",
  "components/dashboard/RightPanel.tsx",
].forEach((f) => fs.existsSync(f) && stripTauri(f));

console.log("✓ removed tauri imports");

/* =====================================================
 * 3. Provide canonical mock modules (alias paths)
 * ===================================================== */
const mocks = {
  "lib/aiProviders.ts": `
export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export function createAIProvider() {
  return {
    chat: async (_messages: ChatMessage[]): Promise<ChatMessage> => ({
      role: "assistant",
      content: "mock response",
    }),
  };
}
`.trim(),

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

  "api/aiService.ts": `
export type AIProvider = "mock";
export function initializeAIService() {}
export function chatWithAI() {}
export function setProvider() {}
`.trim(),

  "lib/largeFileHandler.ts": `
export class LargeFileHandler {}
`.trim(),
};

for (const [file, content] of Object.entries(mocks)) {
  if (!fs.existsSync(file)) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
    console.log("✓ mock created:", file);
  }
}

/* =====================================================
 * 4. Remove local ChatMessage type shadowing
 * ===================================================== */
const aiChat = "components/dashboard/AIChat.tsx";
if (fs.existsSync(aiChat)) {
  let c = fs.readFileSync(aiChat, "utf8");

  // remove any local ChatMessage definition
  c = c.replace(/type ChatMessage\s*=\s*{[\s\S]*?};\n?/g, "");

  fs.writeFileSync(aiChat, c);
  console.log("✓ unified ChatMessage type");
}

console.log("DONE — dashboard web-only mode");
