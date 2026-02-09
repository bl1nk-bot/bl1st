export enum AIProvider {
  GOOGLE = "google",
  OPENAI = "openai",
  ANTHROPIC = "anthropic",
  XAI = "xai"
}

export interface AIServiceConfig {
  provider: AIProvider;
  apiKey: string;
}

export function initializeAIService(config?: AIServiceConfig) {
  // Mock implementation
  console.log(`Initializing AI service with provider: ${config?.provider || 'default'}`);
  return Promise.resolve({});
}

export function chatWithAI(messages: Array<{ role: string; content: string }>) {
  // Mock implementation
  const lastMessage = messages[messages.length - 1]?.content || '';
  return Promise.resolve({ response: `Mock response to: ${lastMessage}` });
}

export function setProvider(provider: AIProvider) {
  // Mock implementation
  return Promise.resolve({});
}
