// app/lib/init.ts
import { initializeViewBatching } from './view-batch-processing';

// Initialize background jobs when the application starts
export function initializeBackgroundJobs() {
  initializeViewBatching();
  console.log('Background jobs initialized');
}

// Initialize on module load
initializeBackgroundJobs();