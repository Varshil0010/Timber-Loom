import type { Instrumentation } from 'next';

export const onRequestError: Instrumentation.onRequestError = async (error, _request, context) => {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { logEvent } = await import('@/lib/logger');
  await logEvent('error', `server_${context.routeType}_error`, error);
};
