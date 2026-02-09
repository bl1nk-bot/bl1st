export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export interface AIMessage {
  role: "user" | "assistant";
  content: string;
}

export function createAIProvider() {
  return {
    chat: async (_messages: ChatMessage[]): Promise<ChatMessage> => ({
      role: "assistant",
      content: "mock response",
    }),
  };
}

export const aiProviderManager = {
  getAvailableProviders: () => [{ name: "ollama", models: ["llama3.1:8b"] }],
  getDefaultProvider: () => ({ name: "ollama" }),
  getProvider: (name: string) => {
    if (name === "ollama") {
      return {
        getAvailableModels: () => Promise.resolve(["llama3.1:8b"])
      };
    }
    return null;
  },
  testAllConnections: () => Promise.resolve([])
};

export async function generateText(prompt: string, model: string, provider: string): Promise<string> {
  return `Mock response to: ${prompt}`;
}

export async function generateCode(description: string, lang: string, model: string, provider: string): Promise<string> {
  return `// Mock ${lang} code for: ${description}`;
}

export async function analyzeContent(content: string, type: string, model: string, provider: string): Promise<string> {
  return `Analysis of content: ${content}`;
}
