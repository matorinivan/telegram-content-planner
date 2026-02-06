/**
 * Cron Job Runner for Docker deployment
 * Runs scheduled tasks that would normally be handled by Vercel Cron
 */

const cron = require('node-cron');

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://app:3000';

console.log(`[CRON] Starting scheduler with BASE_URL: ${BASE_URL}`);

// Publish scheduled posts - every minute
cron.schedule('* * * * *', async () => {
  const timestamp = new Date().toISOString();
  try {
    const response = await fetch(`${BASE_URL}/api/cron/publish-scheduled`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      if (data.published > 0) {
        console.log(`[CRON] ${timestamp} - publish-scheduled: ${data.published} posts published`);
      }
    } else {
      console.error(`[CRON] ${timestamp} - publish-scheduled error: HTTP ${response.status}`);
    }
  } catch (error) {
    console.error(`[CRON] ${timestamp} - publish-scheduled error:`, error.message);
  }
});

// Fetch trends - every 30 minutes
cron.schedule('*/30 * * * *', async () => {
  const timestamp = new Date().toISOString();
  try {
    const response = await fetch(`${BASE_URL}/api/cron/fetch-trends`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      console.log(`[CRON] ${timestamp} - fetch-trends: ${data.totalFetched || 0} trends fetched`);
    } else {
      console.error(`[CRON] ${timestamp} - fetch-trends error: HTTP ${response.status}`);
    }
  } catch (error) {
    console.error(`[CRON] ${timestamp} - fetch-trends error:`, error.message);
  }
});

console.log('[CRON] Scheduler started successfully');
console.log('[CRON] - publish-scheduled: every minute');
console.log('[CRON] - fetch-trends: every 30 minutes');

// Keep the process alive
process.on('SIGTERM', () => {
  console.log('[CRON] Received SIGTERM, shutting down...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('[CRON] Received SIGINT, shutting down...');
  process.exit(0);
});
