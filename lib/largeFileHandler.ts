export class LargeFileHandler {
  static getThreshold(): number {
    return 1000; // characters
  }

  static async handleLargePaste(content: string) {
    if (content.length <= this.getThreshold()) {
      return null;
    }

    // Return a reference to the large file
    return {
      filePath: `/tmp/large-file-${Date.now()}.txt`,
      preview: content.substring(0, 200),
      originalSize: content.length
    };
  }
}
