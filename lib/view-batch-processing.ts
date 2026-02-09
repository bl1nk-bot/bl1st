import { Cron } from 'croner';
import { prisma } from '@/lib/prisma';

// Interface for pending view counts
interface PendingView {
  gistId: string;
  count: number;
}

// In-memory storage for pending view counts
// In production, this would be replaced with Redis or a database table
const pendingViews = new Map<string, number>();

/**
 * Add a view to the pending batch
 */
export function addToViewBatch(gistId: string): void {
  const currentCount = pendingViews.get(gistId) || 0;
  pendingViews.set(gistId, currentCount + 1);
}

/**
 * Batch update view counts in the database
 */
export async function processViewBatch(): Promise<void> {
  if (pendingViews.size === 0) {
    console.log('No pending views to process');
    return;
  }

  console.log(`Processing ${pendingViews.size} gists for view count updates`);

  // Process each gist in the batch
  for (const [gistId, count] of pendingViews.entries()) {
    try {
      await prisma.$transaction(async (tx) => {
        // Update the gist's view count by the accumulated amount
        await tx.gist.update({
          where: { id: gistId },
          data: { views: { increment: count } },
        });

        console.log(`Updated gist ${gistId} view count by ${count}`);
      });

      // Remove from pending after successful update
      pendingViews.delete(gistId);
    } catch (error) {
      console.error(`Failed to update view count for gist ${gistId}:`, error);
      // In a real implementation, you might want to implement retry logic
      // or move failed items to a dead letter queue
    }
  }
}

/**
 * Initialize the view count batching system
 */
export function initializeViewBatching(): void {
  console.log('Initializing view count batching system');

  // Schedule the batch processor to run every 5 minutes
  new Cron('*/5 * * * *', async () => {
    console.log('Running scheduled view count batch update');
    await processViewBatch();
  });

  // Optional: Process on exit to flush any remaining items
  process.on('SIGTERM', async () => {
    console.log('Received SIGTERM, processing remaining view counts');
    await processViewBatch();
    process.exit(0);
  });

  process.on('SIGINT', async () => {
    console.log('Received SIGINT, processing remaining view counts');
    await processViewBatch();
    process.exit(0);
  });
}

export { pendingViews };