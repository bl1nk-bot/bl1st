export function mockStreamChat(prompt: string, callback: (chunk: string) => void) {
  // Simulate streaming response
  const response = `Mock response to: ${prompt}`;
  callback(response);
  return Promise.resolve();
}

export function mockHandleBigPaste(content: string) {
  return Promise.resolve({ filePath: "/mock/path", preview: content.substring(0, 100) });
}

export function mockImportUrl(url: string) {
  return Promise.resolve(`Mock content from ${url}`);
}
