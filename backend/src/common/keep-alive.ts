const PING_INTERVAL_MS = 10 * 60 * 1000;

export const startKeepAlive = (): void => {
  const baseUrl = process.env.RENDER_EXTERNAL_URL;

  if (!baseUrl || process.env.KEEP_ALIVE === 'false') {
    return;
  }

  const url = `${baseUrl.replace(/\/$/, '')}/health`;

  const ping = async (): Promise<void> => {
    try {
      await fetch(url, { signal: AbortSignal.timeout(10000) });
    } catch (error) {
      console.warn('[keep-alive] ping failed', error instanceof Error ? error.message : error);
    }
  };

  setInterval(ping, PING_INTERVAL_MS).unref();
  console.log('[keep-alive] pinging', url, 'every 10 minutes');
};
