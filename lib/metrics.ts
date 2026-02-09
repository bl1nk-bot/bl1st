export function analyzeText(text: string) {
  // Simple text analysis
  const words = text.split(/\s+/).filter(word => word.length > 0);
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);
  
  return {
    wordCount: words.length,
    sentenceCount: sentences.length,
    paragraphCount: paragraphs.length,
    keywords: words
      .filter(word => word.length > 4) // Only words longer than 4 chars
      .sort((a, b) => b.length - a.length) // Sort by length
      .slice(0, 10), // Top 10
    readingTime: Math.ceil(words.length / 200) // Average reading speed: 200 wpm
  };
}
