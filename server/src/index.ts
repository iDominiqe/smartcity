import { buildApp } from './app.js';
import { env } from './config/env.js';

async function main(): Promise<void> {
  const ctx = await buildApp(env);

  await ctx.app.listen({
    port: env.PORT,
    host: env.HOST
  });

  ctx.app.log.info(
    `Smart-City-Led Platform listening on http://${env.HOST}:${env.PORT} (DB_DRIVER=${env.DB_DRIVER})`
  );

  const shutdown = async (signal: string) => {
    ctx.app.log.info(`Received ${signal}, shutting down gracefully...`);
    ctx.stopWatchdog();
    await ctx.app.close();
    await ctx.db.close();
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

main().catch((err) => {
  console.error('Failed to start Smart-City-Led backend:', err);
  process.exit(1);
});
