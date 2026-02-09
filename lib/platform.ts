export function runAnalyzeOrSidecar() {
  // Mock implementation
  return Promise.resolve({});
}

export function toMindmap(title: string, bullets: string[]): string {
  // Mock implementation
  return `graph TD\n  A[${title}] --> B(${bullets.join('\\n')})`;
}

export function runPaletteItem(item: any) {
  // Mock implementation
  return Promise.resolve({});
}
